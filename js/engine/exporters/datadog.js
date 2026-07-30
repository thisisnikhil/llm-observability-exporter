/**
 * Datadog APM Traces & Metrics API Exporter Generator
 */

export function exportToDatadog(parsedTrace, config) {
  const service = parsedTrace.serviceName;
  const env = parsedTrace.environment;
  const tags = [`env:${env}`, `service:${service}`, `agent:${parsedTrace.agentName}`];

  // 1. Datadog APM Trace Spans (v0.4 format)
  const ddSpans = parsedTrace.rawSpans.map(span => {
    const startMs = Number(BigInt(span.startTimeUnixNano) / 1000000n);
    const durationMs = Number((BigInt(span.endTimeUnixNano) - BigInt(span.startTimeUnixNano)) / 1000000n);
    const spanTags = {
      env,
      service,
      'gen_ai.system': span.attributes['gen_ai.system'] || 'agent',
      'gen_ai.request.model': span.attributes['gen_ai.request.model'] || '',
      'gen_ai.usage.input_tokens': String(span.attributes['gen_ai.usage.input_tokens'] || 0),
      'gen_ai.usage.output_tokens': String(span.attributes['gen_ai.usage.output_tokens'] || 0),
      'tool.name': span.attributes['tool.name'] || ''
    };

    return {
      trace_id: convertHexToBigInt(span.traceId.slice(0, 16)),
      span_id: convertHexToBigInt(span.spanId),
      parent_id: span.parentSpanId ? convertHexToBigInt(span.parentSpanId) : 0,
      name: span.name,
      resource: span.attributes['gen_ai.prompt.user'] || span.name,
      service: span.attributes['gen_ai.agent.sub_agent'] ? `${service}-subagent` : service,
      type: span.attributes['gen_ai.request.model'] ? 'llm' : 'custom',
      start: startMs * 1000000, // Nano
      duration: durationMs * 1000000,
      error: span.status?.code === 'STATUS_CODE_ERROR' ? 1 : 0,
      meta: spanTags,
      metrics: {
        'llm.tokens.prompt': Number(span.attributes['gen_ai.usage.input_tokens'] || 0),
        'llm.tokens.completion': Number(span.attributes['gen_ai.usage.output_tokens'] || 0)
      }
    };
  });

  // 2. Datadog v2 Custom Metrics payload
  const now = Math.floor(Date.now() / 1000);
  const m = parsedTrace.metrics;

  const ddMetrics = {
    series: [
      {
        metric: 'llm.tokens.total',
        type: 1, // Count
        interval: 10,
        points: [[now, m.totalTokens]],
        tags: [...tags, 'type:total']
      },
      {
        metric: 'llm.tokens.prompt',
        type: 1,
        interval: 10,
        points: [[now, m.totalPromptTokens]],
        tags: [...tags, 'type:prompt']
      },
      {
        metric: 'llm.tokens.completion',
        type: 1,
        interval: 10,
        points: [[now, m.totalCompletionTokens]],
        tags: [...tags, 'type:completion']
      },
      {
        metric: 'llm.cost.usd',
        type: 1,
        interval: 10,
        points: [[now, m.totalCostUsd]],
        tags
      },
      {
        metric: 'llm.agent.duration_ms',
        type: 3, // Gauge
        interval: 10,
        points: [[now, m.totalDurationMs]],
        tags
      }
    ]
  };

  return JSON.stringify({
    datadog_apm_traces_v04: [ddSpans],
    datadog_metrics_v2: ddMetrics
  }, null, 2);
}

function convertHexToBigInt(hexStr) {
  if (!hexStr) return 0;
  try {
    return parseInt(hexStr.slice(-12), 16) || 1001;
  } catch (e) {
    return 1001;
  }
}
