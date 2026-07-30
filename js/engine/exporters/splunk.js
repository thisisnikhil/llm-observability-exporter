/**
 * Splunk HTTP Event Collector (HEC) Exporter Generator
 */

export function exportToSplunk(parsedTrace, config) {
  const index = config.splunkIndex || 'llm_observability';
  const sourcetype = config.splunkSourcetype || 'otel:genai:agent';
  const source = `otel-exporter:${parsedTrace.serviceName}`;
  const host = 'agent-runtime-node-01';
  const time = Math.floor(Date.now() / 1000);

  const events = [];

  // 1. Overall Agent Execution Summary Event
  events.push({
    time,
    host,
    source,
    sourcetype,
    index,
    event: {
      action: 'agent_trace_completed',
      trace_id: parsedTrace.traceId,
      agent_name: parsedTrace.agentName,
      service_name: parsedTrace.serviceName,
      environment: parsedTrace.environment,
      user_prompt: parsedTrace.userPrompt,
      total_tokens: parsedTrace.metrics.totalTokens,
      prompt_tokens: parsedTrace.metrics.totalPromptTokens,
      completion_tokens: parsedTrace.metrics.totalCompletionTokens,
      cost_usd: parsedTrace.metrics.totalCostUsd,
      duration_ms: parsedTrace.metrics.totalDurationMs,
      llm_calls_count: parsedTrace.metrics.totalLlmCalls,
      tool_calls_count: parsedTrace.metrics.totalToolCalls,
      error_count: parsedTrace.metrics.totalErrors,
      status: parsedTrace.metrics.totalErrors > 0 ? 'ERROR' : 'SUCCESS'
    },
    fields: {
      env: parsedTrace.environment,
      agent: parsedTrace.agentName,
      service: parsedTrace.serviceName
    }
  });

  // 2. Individual Span Events for Splunk SPL correlation
  parsedTrace.rawSpans.forEach(span => {
    events.push({
      time,
      host,
      source,
      sourcetype: `${sourcetype}:span`,
      index,
      event: {
        action: 'agent_span_executed',
        trace_id: parsedTrace.traceId,
        span_id: span.spanId,
        parent_span_id: span.parentSpanId || null,
        span_name: span.name,
        model: span.attributes['gen_ai.request.model'] || null,
        input_tokens: Number(span.attributes['gen_ai.usage.input_tokens'] || 0),
        output_tokens: Number(span.attributes['gen_ai.usage.output_tokens'] || 0),
        tool_name: span.attributes['tool.name'] || null,
        status: span.status?.code || 'STATUS_CODE_OK',
        attributes: span.attributes
      },
      fields: {
        env: parsedTrace.environment,
        model: span.attributes['gen_ai.request.model'] || 'none',
        tool: span.attributes['tool.name'] || 'none'
      }
    });
  });

  // Splunk HEC expects line-delimited JSON objects or a JSON array payload
  return events.map(evt => JSON.stringify(evt)).join('\n');
}
