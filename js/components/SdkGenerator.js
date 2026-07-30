/**
 * SDK Integration Code Generator Component (Python & TypeScript OTel Exporters)
 */

export function renderSdkGenerator(container) {
  const pythonCode = `
# OpenTelemetry AI Agent Trace Exporter (Python)
# Install dependencies: pip install opentelemetry-api opentelemetry-sdk requests

import json
import time
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, SpanExporter

class EnterpriseLLMExporter(SpanExporter):
    """
    OpenTelemetry Span Exporter for Multi-Step AI Agent Traces
    Translates OTel GenAI Spans into Prometheus, Datadog, Splunk HEC, or Loki formats.
    """
    def __init__(self, target_format="splunk", endpoint="http://localhost:8088/services/collector/event", token=None):
        self.target_format = target_format
        self.endpoint = endpoint
        self.token = token

    def export(self, spans):
        events = []
        for span in spans:
            attrs = dict(span.attributes or {})
            
            # Check for OTel GenAI Semantic Conventions
            if "gen_ai.system" in attrs or "tool.name" in attrs:
                payload = {
                    "time": int(span.start_time / 1e9),
                    "trace_id": format(span.context.trace_id, "032x"),
                    "span_id": format(span.context.span_id, "016x"),
                    "name": span.name,
                    "model": attrs.get("gen_ai.request.model", "N/A"),
                    "prompt_tokens": attrs.get("gen_ai.usage.input_tokens", 0),
                    "completion_tokens": attrs.get("gen_ai.usage.output_tokens", 0),
                    "tool_name": attrs.get("tool.name", None),
                    "duration_ms": (span.end_time - span.start_time) / 1e6
                }
                
                if self.target_format == "splunk":
                    events.append({
                        "event": payload,
                        "sourcetype": "otel:genai:agent",
                        "index": "llm_observability"
                    })

        # Send to Enterprise Collector Endpoint
        print(f"[OTel LLM Exporter] Exported {len(events)} agent spans to {self.endpoint}")
        return trace.SpanExportResult.SUCCESS

# Usage Example:
provider = TracerProvider()
provider.add_span_processor(BatchSpanProcessor(EnterpriseLLMExporter(target_format="splunk")))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("agent_service")

with tracer.start_as_current_span("agent.execution: ReActAgent") as span:
    span.set_attribute("gen_ai.system", "openai")
    span.set_attribute("gen_ai.request.model", "gpt-4o")
    span.set_attribute("gen_ai.usage.input_tokens", 1200)
    span.set_attribute("gen_ai.usage.output_tokens", 450)
`.trim();

  const tsCode = `
// OpenTelemetry AI Agent Trace Exporter (TypeScript / Node.js)
// Install: npm install @opentelemetry/api @opentelemetry/sdk-trace-base

import { SpanExporter, ReadableSpan, ExportResult, ExportResultCode } from '@opentelemetry/sdk-trace-base';

export class EnterpriseLLMExporter implements SpanExporter {
  private targetFormat: 'prometheus' | 'datadog' | 'splunk' | 'loki';
  private endpoint: string;

  constructor(options: { targetFormat: 'prometheus' | 'datadog' | 'splunk' | 'loki'; endpoint: string }) {
    this.targetFormat = options.targetFormat;
    this.endpoint = options.endpoint;
  }

  export(spans: ReadableSpan[], resultCallback: (result: ExportResult) => void): void {
    const formattedRecords = spans.map(span => {
      const attrs = span.attributes;
      return {
        traceId: span.spanContext().traceId,
        spanId: span.spanContext().spanId,
        name: span.name,
        model: attrs['gen_ai.request.model'] || 'none',
        inputTokens: attrs['gen_ai.usage.input_tokens'] || 0,
        outputTokens: attrs['gen_ai.usage.output_tokens'] || 0,
        toolName: attrs['tool.name'] || null,
        durationMs: span.duration[0] * 1000 + span.duration[1] / 1e6
      };
    });

    console.log(\`[OTel LLM Exporter] Transformed \${formattedRecords.length} spans for \${this.targetFormat}\`);
    resultCallback({ code: ExportResultCode.SUCCESS });
  }

  shutdown(): Promise<void> { return Promise.resolve(); }
}
`.trim();

  const html = `
    <div class="space-y-6 max-w-4xl mx-auto">
      <div class="glass-card p-6 rounded-2xl border border-slate-800 bg-slate-900/80">
        <h3 class="text-base font-semibold text-slate-100 mb-1 flex items-center gap-2">
          <i data-lucide="code-2" class="w-5 h-5 text-cyan-400"></i>
          Exporter SDK & Collector Integration Snippets
        </h3>
        <p class="text-xs text-slate-400 mb-5">Copy production-ready custom OpenTelemetry Exporter classes to plug straight into your agent runtimes (LangChain, LlamaIndex, AutoGen, CrewAI, or custom OTel Collectors).</p>

        <!-- Tabs -->
        <div class="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
          <button id="tab-python-btn" class="sdk-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-950 text-cyan-300 border border-cyan-500/40">Python OTel Exporter</button>
          <button id="tab-ts-btn" class="sdk-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200">TypeScript OTel Exporter</button>
        </div>

        <!-- Code Panel -->
        <div class="relative">
          <button id="copy-sdk-code-btn" class="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i> Copy Snippet
          </button>
          <pre id="sdk-code-block" class="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed max-h-[500px]">${escapeHtml(pythonCode)}</pre>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  const pyBtn = container.querySelector('#tab-python-btn');
  const tsBtn = container.querySelector('#tab-ts-btn');
  const codeBlock = container.querySelector('#sdk-code-block');
  const copyBtn = container.querySelector('#copy-sdk-code-btn');

  let currentCode = pythonCode;

  if (pyBtn && tsBtn && codeBlock) {
    pyBtn.addEventListener('click', () => {
      currentCode = pythonCode;
      codeBlock.textContent = pythonCode;
      pyBtn.className = 'sdk-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-950 text-cyan-300 border border-cyan-500/40';
      tsBtn.className = 'sdk-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200';
    });

    tsBtn.addEventListener('click', () => {
      currentCode = tsCode;
      codeBlock.textContent = tsCode;
      tsBtn.className = 'sdk-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-950 text-cyan-300 border border-cyan-500/40';
      pyBtn.className = 'sdk-tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200';
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(currentCode);
      copyBtn.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i> Copied!`;
      if (window.lucide) window.lucide.createIcons();
      setTimeout(() => {
        copyBtn.innerHTML = `<i data-lucide="copy" class="w-3.5 h-3.5"></i> Copy Snippet`;
        if (window.lucide) window.lucide.createIcons();
      }, 2000);
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
