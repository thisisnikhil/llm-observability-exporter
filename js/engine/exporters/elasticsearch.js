/**
 * Elasticsearch / OpenSearch _bulk Document Exporter Generator
 */

export function exportToElasticsearch(parsedTrace, config) {
  const index = config.elasticsearchIndex || 'genai-agent-traces-v1';
  const bulkLines = [];

  // 1. Trace Summary Document
  const indexHeader = { index: { _index: index, _id: parsedTrace.traceId } };
  const traceDocument = {
    '@timestamp': new Date().toISOString(),
    trace_id: parsedTrace.traceId,
    service_name: parsedTrace.serviceName,
    environment: parsedTrace.environment,
    agent_name: parsedTrace.agentName,
    user_prompt: parsedTrace.userPrompt,
    span_count: parsedTrace.spanCount,
    metrics: parsedTrace.metrics,
    type: 'agent_trace_summary'
  };

  bulkLines.push(JSON.stringify(indexHeader));
  bulkLines.push(JSON.stringify(traceDocument));

  // 2. Individual Span Documents
  parsedTrace.rawSpans.forEach(span => {
    const spanHeader = { index: { _index: `${index}-spans`, _id: `${parsedTrace.traceId}-${span.spanId}` } };
    const spanDocument = {
      '@timestamp': new Date().toISOString(),
      trace_id: parsedTrace.traceId,
      span_id: span.spanId,
      parent_span_id: span.parentSpanId,
      span_name: span.name,
      service_name: parsedTrace.serviceName,
      agent_name: parsedTrace.agentName,
      model: span.attributes['gen_ai.request.model'] || null,
      input_tokens: Number(span.attributes['gen_ai.usage.input_tokens'] || 0),
      output_tokens: Number(span.attributes['gen_ai.usage.output_tokens'] || 0),
      tool_name: span.attributes['tool.name'] || null,
      attributes: span.attributes,
      type: 'agent_span_detail'
    };

    bulkLines.push(JSON.stringify(spanHeader));
    bulkLines.push(JSON.stringify(spanDocument));
  });

  return bulkLines.join('\n');
}
