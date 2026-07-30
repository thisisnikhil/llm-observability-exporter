/**
 * Prometheus / OpenMetrics Exporter Generator
 */

export function exportToPrometheus(parsedTrace, config) {
  const prefix = config.metricPrefix || 'genai_agent';
  const labels = `service="${parsedTrace.serviceName}",environment="${parsedTrace.environment}",agent="${parsedTrace.agentName}"`;
  const m = parsedTrace.metrics;

  const lines = [
    `# HELP ${prefix}_tokens_total Total tokens consumed by AI Agent executions`,
    `# TYPE ${prefix}_tokens_total counter`,
    `${prefix}_tokens_total{${labels},type="prompt"} ${m.totalPromptTokens}`,
    `${prefix}_tokens_total{${labels},type="completion"} ${m.totalCompletionTokens}`,
    `${prefix}_tokens_total{${labels},type="total"} ${m.totalTokens}`,
    '',
    `# HELP ${prefix}_cost_usd_total Accumulated LLM API cost in USD`,
    `# TYPE ${prefix}_cost_usd_total counter`,
    `${prefix}_cost_usd_total{${labels}} ${m.totalCostUsd}`,
    '',
    `# HELP ${prefix}_step_duration_seconds Execution duration of multi-step agent workflow in seconds`,
    `# TYPE ${prefix}_step_duration_seconds gauge`,
    `${prefix}_step_duration_seconds{${labels},trace_id="${parsedTrace.traceId}"} ${(m.totalDurationMs / 1000).toFixed(4)}`,
    '',
    `# HELP ${prefix}_llm_calls_total Number of LLM inference calls executed`,
    `# TYPE ${prefix}_llm_calls_total counter`,
    `${prefix}_llm_calls_total{${labels}} ${m.totalLlmCalls}`,
    '',
    `# HELP ${prefix}_tool_calls_total Number of tool/API invocations executed`,
    `# TYPE ${prefix}_tool_calls_total counter`,
    `${prefix}_tool_calls_total{${labels}} ${m.totalToolCalls}`,
    '',
    `# HELP ${prefix}_errors_total Total errors encountered during agent trace execution`,
    `# TYPE ${prefix}_errors_total counter`,
    `${prefix}_errors_total{${labels}} ${m.totalErrors}`
  ];

  // Per-model metrics
  const modelMap = new Map();
  parsedTrace.rawSpans.forEach(s => {
    if (s.attributes?.['gen_ai.request.model']) {
      const model = s.attributes['gen_ai.request.model'];
      const inTok = Number(s.attributes['gen_ai.usage.input_tokens'] || 0);
      const outTok = Number(s.attributes['gen_ai.usage.output_tokens'] || 0);
      if (!modelMap.has(model)) modelMap.set(model, { inTok: 0, outTok: 0 });
      const cur = modelMap.get(model);
      cur.inTok += inTok;
      cur.outTok += outTok;
    }
  });

  if (modelMap.size > 0) {
    lines.push('', `# HELP ${prefix}_model_tokens_total Tokens grouped by specific model`);
    lines.push(`# TYPE ${prefix}_model_tokens_total counter`);
    modelMap.forEach((v, model) => {
      lines.push(`${prefix}_model_tokens_total{${labels},model="${model}",type="prompt"} ${v.inTok}`);
      lines.push(`${prefix}_model_tokens_total{${labels},model="${model}",type="completion"} ${v.outTok}`);
    });
  }

  return lines.join('\n');
}
