/**
 * Grafana Loki Log Streams Push API Exporter Generator
 */

export function exportToLoki(parsedTrace, config) {
  const job = config.lokiJob || 'otel-genai-exporter';
  const nanoNow = (BigInt(Date.now()) * 1000000n).toString();

  const streams = [
    {
      stream: {
        job,
        service_name: parsedTrace.serviceName,
        environment: parsedTrace.environment,
        agent_name: parsedTrace.agentName,
        trace_id: parsedTrace.traceId,
        level: parsedTrace.metrics.totalErrors > 0 ? 'error' : 'info'
      },
      values: [
        [
          nanoNow,
          JSON.stringify({
            message: `Agent execution completed: ${parsedTrace.agentName}`,
            trace_id: parsedTrace.traceId,
            prompt: parsedTrace.userPrompt,
            total_tokens: parsedTrace.metrics.totalTokens,
            cost_usd: parsedTrace.metrics.totalCostUsd,
            duration_ms: parsedTrace.metrics.totalDurationMs,
            llm_calls: parsedTrace.metrics.totalLlmCalls,
            tool_calls: parsedTrace.metrics.totalToolCalls,
            errors: parsedTrace.metrics.totalErrors
          })
        ]
      ]
    }
  ];

  // Per-span Loki logs
  parsedTrace.rawSpans.forEach(span => {
    streams.push({
      stream: {
        job,
        service_name: parsedTrace.serviceName,
        span_name: span.name,
        span_id: span.spanId,
        model: span.attributes['gen_ai.request.model'] || 'none',
        tool_name: span.attributes['tool.name'] || 'none',
        level: span.status?.code === 'STATUS_CODE_ERROR' ? 'error' : 'info'
      },
      values: [
        [
          nanoNow,
          JSON.stringify({
            span_id: span.spanId,
            name: span.name,
            attributes: span.attributes
          })
        ]
      ]
    });
  });

  return JSON.stringify({ streams }, null, 2);
}
