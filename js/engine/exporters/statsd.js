/**
 * StatsD / DogStatsD Line Protocol Exporter Generator
 */

export function exportToStatsD(parsedTrace, config) {
  const prefix = config.metricPrefix || 'genai_agent';
  const tags = `#env:${parsedTrace.environment},service:${parsedTrace.serviceName},agent:${parsedTrace.agentName}`;
  const m = parsedTrace.metrics;

  const lines = [
    `# StatsD / DogStatsD UDP Metrics Datagrams`,
    `${prefix}.tokens.prompt:${m.totalPromptTokens}|c|${tags},token_type:prompt`,
    `${prefix}.tokens.completion:${m.totalCompletionTokens}|c|${tags},token_type:completion`,
    `${prefix}.tokens.total:${m.totalTokens}|c|${tags},token_type:total`,
    `${prefix}.cost.usd:${m.totalCostUsd}|c|${tags}`,
    `${prefix}.duration_ms:${m.totalDurationMs}|h|${tags}`,
    `${prefix}.llm_calls:${m.totalLlmCalls}|c|${tags}`,
    `${prefix}.tool_calls:${m.totalToolCalls}|c|${tags}`,
    `${prefix}.errors:${m.totalErrors}|c|${tags}`
  ];

  // Per-span StatsD events
  parsedTrace.rawSpans.forEach(span => {
    if (span.attributes?.['gen_ai.request.model']) {
      const model = span.attributes['gen_ai.request.model'];
      const duration = span.durationMs || 100;
      lines.push(`${prefix}.model.latency:${duration}|ms|${tags},model:${model}`);
    }
  });

  return lines.join('\n');
}
