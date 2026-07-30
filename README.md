# 📡 OpenTelemetry LLM Observability Exporter

> An Open-Source OpenTelemetry (OTel) Exporter and Interactive Workbench specifically engineered for parsing multi-step AI Agent traces and translating them into standard enterprise monitoring formats: **Prometheus / OpenMetrics**, **Datadog APM & Metrics**, **StatsD / DogStatsD**, **Elasticsearch / OpenSearch**, **Grafana Loki**, and **Splunk HEC**.

---

## 🚀 Key Features

- **OTel Generative AI Semantic Conventions**: Parses trace spans matching `gen_ai.system`, `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.agent.step`, `tool.name`, `tool.parameters`, and sub-agent span relations.
- **6 Enterprise Monitoring Formats**:
  1. **Splunk HEC (HTTP Event Collector)**: Formatted `/services/collector/event` JSON objects with index `llm_observability` and sourcetype `otel:genai:agent`.
  2. **Prometheus / OpenMetrics**: Time-series counters and gauges (`genai_agent_tokens_total`, `genai_agent_cost_usd_total`, `genai_agent_step_duration_seconds`).
  3. **Datadog APM & Metrics API**: APM trace payload (`v0.4/traces`) and v2 series metrics payload with service tags.
  4. **StatsD / DogStatsD**: Line protocol UDP datagram format (`metric:val|type|#tags`).
  5. **Elasticsearch / OpenSearch**: Structured JSON documents for `_bulk` index API.
  6. **Grafana Loki**: Log streams push payload (`/loki/api/v1/push`) with structured stream labels.
- **Interactive Multi-Step Trace DAG & Tree Visualizer**: Explore ReAct reasoning loops, RAG vector database queries, tool call results, and sub-agent delegations.
- **PII & Sensitive Data Redactor**: Automatic regex-based masking for API keys, bearer tokens, customer email addresses, credit card numbers, SSNs, and IP addresses.
- **Model Cost Calculation Engine**: Pre-configured token pricing tables for GPT-4o, Claude 3.5 Sonnet, Llama 3.1 405B, DeepSeek R1, and Gemini 1.5 Pro with custom pricing override support.
- **Grafana Enterprise Board Simulator**: Real-time simulated monitoring dashboard with Chart.js visualization of token burn rates, latency distributions, and cost breakdowns.
- **Python CLI & Integration SDK Snippets**: Clean copyable Python and TypeScript exporter modules for OpenTelemetry Collectors and custom AI Agent frameworks (LangChain, AutoGen, CrewAI, LlamaIndex).

---

## 🛠 Project Structure

```
llm-observability-exporter/
├── index.html                       # Interactive Web Application & Workbench UI
├── exporter.py                      # Standalone Python CLI Trace Exporter
├── css/
│   └── styles.css                   # Tailwind & Glassmorphism Design System
├── js/
│   ├── types.js                     # Constants & Format Specifications
│   ├── sampleTraces.js              # Realistic OTel AI Agent Trace Payloads
│   ├── engine/
│   │   ├── otelParser.js            # OTel Trace & Span Hierarchy Parser
│   │   ├── costCalculator.js        # Model Cost Engine
│   │   ├── piiRedactor.js           # PII Sanitization Redactor
│   │   └── exporters/
│   │       ├── prometheus.js        # Prometheus OpenMetrics Generator
│   │       ├── datadog.js           # Datadog APM & Metrics Generator
│   │       ├── statsd.js            # StatsD Line Protocol Generator
│   │       ├── elasticsearch.js     # Elasticsearch Bulk Document Generator
│   │       ├── loki.js              # Grafana Loki Push Stream Generator
│   │       └── splunk.js            # Splunk HEC Event Stream Generator
│   └── components/
│       ├── TraceVisualizer.js       # Step DAG & Tree Component
│       ├── ExporterStudio.js        # Dual-Panel Split Code Workbench
│       ├── DashboardSimulator.js    # Simulated Grafana Dashboard Component
│       ├── ConfigPipeline.js        # Pipeline Configurator Component
│       └── SdkGenerator.js          # Python & TS SDK Snippet Component
```

---

## 🖥 Quick Start

### 1. Launch Web Application Workbench
Run Python's built-in HTTP server:
```bash
python -m http.server 8000
```
Open `http://localhost:8000` in your web browser.

### 2. Run Standalone CLI Exporter
Convert OpenTelemetry traces directly from the command line:

```bash
# Export to Prometheus Exposition Format
python exporter.py --format prometheus --input trace.json

# Export to Splunk HTTP Event Collector Format
python exporter.py --format splunk --input trace.json
```

---

## 📄 License
MIT License - Open Source Software.
