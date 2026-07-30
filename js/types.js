/**
 * Open-Source LLM Observability Exporter - Types & Constants
 */

export const EXPORTER_TARGETS = {
  PROMETHEUS: 'prometheus',
  DATADOG: 'datadog',
  STATSD: 'statsd',
  ELASTICSEARCH: 'elasticsearch',
  LOKI: 'loki',
  SPLUNK: 'splunk'
};

export const TARGET_INFO = {
  [EXPORTER_TARGETS.PROMETHEUS]: {
    name: 'Prometheus / OpenMetrics',
    badge: 'Time-Series',
    color: '#E6522C',
    icon: 'bar-chart-2',
    description: 'Standard text exposition format for Prometheus scraping endpoints (# HELP / # TYPE metrics).'
  },
  [EXPORTER_TARGETS.DATADOG]: {
    name: 'Datadog APM & Metrics',
    badge: 'APM & Metrics',
    color: '#632CA6',
    icon: 'activity',
    description: 'Datadog v0.4 APM trace spans payload and v2 series custom metrics payload.'
  },
  [EXPORTER_TARGETS.STATSD]: {
    name: 'StatsD / DogStatsD',
    badge: 'Line Protocol',
    color: '#00A88F',
    icon: 'zap',
    description: 'High-frequency metric line datagram format with key:value|type|#tags.'
  },
  [EXPORTER_TARGETS.ELASTICSEARCH]: {
    name: 'Elasticsearch / OpenSearch',
    badge: 'JSON Documents',
    color: '#005571',
    icon: 'database',
    description: 'Flattened indexable document payload formatted for Elasticsearch _bulk indexing.'
  },
  [EXPORTER_TARGETS.LOKI]: {
    name: 'Grafana Loki',
    badge: 'Log Streams',
    color: '#F47820',
    icon: 'align-left',
    description: 'Grafana Loki push API log stream payload (/loki/api/v1/push) with labels.'
  },
  [EXPORTER_TARGETS.SPLUNK]: {
    name: 'Splunk HEC',
    badge: 'HTTP Event Collector',
    color: '#ED1C24',
    icon: 'server',
    description: 'Splunk HEC event streams (/services/collector/event) with sourcetype otel:genai:agent.'
  }
};

export const DEFAULT_MODEL_PRICING = {
  'gpt-4o': { prompt: 0.000005, completion: 0.000015 },
  'gpt-4o-mini': { prompt: 0.00000015, completion: 0.0000006 },
  'claude-3-5-sonnet': { prompt: 0.000003, completion: 0.000015 },
  'claude-3-haiku': { prompt: 0.00000025, completion: 0.00000125 },
  'llama-3.1-405b': { prompt: 0.000003, completion: 0.000003 },
  'llama-3.1-70b': { prompt: 0.0000009, completion: 0.0000009 },
  'deepseek-r1': { prompt: 0.00000055, completion: 0.00000219 },
  'gemini-1.5-pro': { prompt: 0.00000125, completion: 0.000005 }
};

export const DEFAULT_CONFIG = {
  serviceName: 'ai-agent-service',
  environment: 'production',
  enablePiiMasking: true,
  maskEmails: true,
  maskApiKeys: true,
  maskCreditCards: true,
  metricPrefix: 'genai_agent',
  splunkIndex: 'llm_observability',
  splunkSourcetype: 'otel:genai:agent',
  lokiJob: 'otel-genai-exporter',
  elasticsearchIndex: 'genai-agent-traces-v1'
};
