/**
 * OpenTelemetry GenAI Trace Parser
 * Converts OTLP Spans into structured Multi-Step Agent Execution Trees
 */
import { CostCalculator } from './costCalculator.js';
import { PiiRedactor } from './piiRedactor.js';

export class OtelParser {
  constructor(config = {}, customPricing = {}) {
    this.config = config;
    this.costCalculator = new CostCalculator(customPricing);
    this.redactor = new PiiRedactor(config);
  }

  parseTrace(traceData) {
    if (!traceData || !Array.isArray(traceData.spans)) {
      throw new Error('Invalid trace format: missing spans array');
    }

    const spans = traceData.spans;
    const resourceAttrs = traceData.resource?.attributes || {};
    const serviceName = resourceAttrs['service.name'] || this.config.serviceName || 'ai-agent-service';
    const env = resourceAttrs['deployment.environment'] || this.config.environment || 'production';

    // Map spans by spanId
    const spanMap = new Map();
    let rootSpan = null;

    spans.forEach(span => {
      const durationMs = this.calculateDurationMs(span.startTimeUnixNano, span.endTimeUnixNano);
      const isLlmCall = !!(span.attributes?.['gen_ai.system'] || span.attributes?.['gen_ai.request.model']);
      const isToolCall = !!(span.attributes?.['tool.name']);
      const isSubAgent = !!(span.attributes?.['gen_ai.agent.sub_agent']);

      const inputTokens = Number(span.attributes?.['gen_ai.usage.input_tokens'] || 0);
      const outputTokens = Number(span.attributes?.['gen_ai.usage.output_tokens'] || 0);
      const totalTokens = inputTokens + outputTokens;
      const model = span.attributes?.['gen_ai.request.model'] || span.attributes?.['gen_ai.response.model'] || 'N/A';
      
      const cost = this.costCalculator.calculateCost(model, inputTokens, outputTokens);

      const parsedSpan = {
        spanId: span.spanId,
        parentSpanId: span.parentSpanId,
        traceId: span.traceId,
        name: span.name,
        kind: span.kind,
        durationMs,
        isLlmCall,
        isToolCall,
        isSubAgent,
        model,
        inputTokens,
        outputTokens,
        totalTokens,
        costUsd: cost,
        status: span.status?.code || 'STATUS_CODE_OK',
        hasError: span.status?.code === 'STATUS_CODE_ERROR',
        attributes: this.config.enablePiiMasking ? this.redactor.redactObject(span.attributes) : span.attributes,
        children: []
      };

      spanMap.set(span.spanId, parsedSpan);
      if (!span.parentSpanId) {
        rootSpan = parsedSpan;
      }
    });

    // Build hierarchy tree
    spanMap.forEach(span => {
      if (span.parentSpanId && spanMap.has(span.parentSpanId)) {
        spanMap.get(span.parentSpanId).children.push(span);
      }
    });

    if (!rootSpan && spanMap.size > 0) {
      rootSpan = Array.from(spanMap.values())[0];
    }

    // Calculate aggregated trace stats
    let totalPromptTokens = 0;
    let totalCompletionTokens = 0;
    let totalCostUsd = 0;
    let totalLlmCalls = 0;
    let totalToolCalls = 0;
    let totalErrors = 0;

    spanMap.forEach(span => {
      totalPromptTokens += span.inputTokens;
      totalCompletionTokens += span.outputTokens;
      totalCostUsd += span.costUsd;
      if (span.isLlmCall) totalLlmCalls++;
      if (span.isToolCall) totalToolCalls++;
      if (span.hasError) totalErrors++;
    });

    const totalDurationMs = rootSpan ? rootSpan.durationMs : 0;

    return {
      traceId: rootSpan?.traceId || traceData.id,
      serviceName,
      environment: env,
      agentName: rootSpan?.attributes?.['gen_ai.agent.name'] || 'GenAIAgent',
      userPrompt: rootSpan?.attributes?.['gen_ai.prompt.user'] || 'N/A',
      rootSpan,
      spanCount: spans.length,
      metrics: {
        totalPromptTokens,
        totalCompletionTokens,
        totalTokens: totalPromptTokens + totalCompletionTokens,
        totalCostUsd: parseFloat(totalCostUsd.toFixed(6)),
        totalDurationMs,
        totalLlmCalls,
        totalToolCalls,
        totalErrors,
        errorRatePct: spans.length ? parseFloat(((totalErrors / spans.length) * 100).toFixed(1)) : 0
      },
      rawSpans: spans
    };
  }

  calculateDurationMs(startNano, endNano) {
    if (!startNano || !endNano) return 0;
    const start = BigInt(startNano);
    const end = BigInt(endNano);
    const nanoDiff = end - start;
    return Number(nanoDiff) / 1000000;
  }
}
