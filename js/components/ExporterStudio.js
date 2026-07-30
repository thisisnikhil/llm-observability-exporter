/**
 * Exporter Studio Component (Dual Split View: OTel JSON vs Target Output)
 */
import { EXPORTER_TARGETS, TARGET_INFO } from '../types.js';
import { exportToPrometheus } from '../engine/exporters/prometheus.js';
import { exportToDatadog } from '../engine/exporters/datadog.js';
import { exportToStatsD } from '../engine/exporters/statsd.js';
import { exportToElasticsearch } from '../engine/exporters/elasticsearch.js';
import { exportToLoki } from '../engine/exporters/loki.js';
import { exportToSplunk } from '../engine/exporters/splunk.js';

export function renderExporterStudio(container, parsedTrace, config, activeTarget, onTargetChange) {
  if (!parsedTrace) return;

  const targetMeta = TARGET_INFO[activeTarget] || TARGET_INFO[EXPORTER_TARGETS.PROMETHEUS];
  let exportedContent = '';

  try {
    switch (activeTarget) {
      case EXPORTER_TARGETS.PROMETHEUS:
        exportedContent = exportToPrometheus(parsedTrace, config);
        break;
      case EXPORTER_TARGETS.DATADOG:
        exportedContent = exportToDatadog(parsedTrace, config);
        break;
      case EXPORTER_TARGETS.STATSD:
        exportedContent = exportToStatsD(parsedTrace, config);
        break;
      case EXPORTER_TARGETS.ELASTICSEARCH:
        exportedContent = exportToElasticsearch(parsedTrace, config);
        break;
      case EXPORTER_TARGETS.LOKI:
        exportedContent = exportToLoki(parsedTrace, config);
        break;
      case EXPORTER_TARGETS.SPLUNK:
        exportedContent = exportToSplunk(parsedTrace, config);
        break;
      default:
        exportedContent = exportToPrometheus(parsedTrace, config);
    }
  } catch (err) {
    exportedContent = `// Export Error: ${err.message}`;
  }

  const html = `
    <div class="space-y-5">
      <!-- Exporter Target Selector Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        ${Object.entries(TARGET_INFO).map(([key, info]) => {
          const isActive = key === activeTarget;
          const activeClass = isActive 
            ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200 shadow-lg shadow-cyan-950/50' 
            : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200';

          return `
            <button data-target-key="${key}" class="exporter-target-btn p-3 rounded-xl border text-left transition-all ${activeClass}">
              <div class="flex items-center justify-between">
                <i data-lucide="${info.icon}" class="w-4 h-4" style="color: ${info.color}"></i>
                <span class="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800/80">${info.badge}</span>
              </div>
              <div class="text-xs font-semibold mt-2.5 truncate">${info.name}</div>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Target Info Banner -->
      <div class="glass-card p-4 rounded-xl border border-slate-800 bg-slate-900/80 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <i data-lucide="${targetMeta.icon}" class="w-5 h-5" style="color: ${targetMeta.color}"></i>
          </div>
          <div>
            <div class="text-sm font-semibold text-slate-100">${targetMeta.name}</div>
            <div class="text-xs text-slate-400 mt-0.5">${targetMeta.description}</div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button id="copy-export-btn" class="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-md">
            <i data-lucide="copy" class="w-4 h-4"></i>
            Copy Output
          </button>
          <button id="download-export-btn" class="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-all border border-slate-700">
            <i data-lucide="download" class="w-4 h-4"></i>
            Export File
          </button>
        </div>
      </div>

      <!-- Dual Split Editor Studio -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Left: Raw OpenTelemetry Trace Input -->
        <div class="glass-card rounded-2xl border border-slate-800 bg-slate-950 flex flex-col h-[560px] overflow-hidden">
          <div class="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
            <div class="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <i data-lucide="file-json" class="w-4 h-4 text-cyan-400"></i>
              OpenTelemetry OTLP GenAI Trace (Input)
            </div>
            <span class="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-900">
              ${config.enablePiiMasking ? 'PII Sanitized' : 'Raw Content'}
            </span>
          </div>
          <div class="p-4 flex-1 overflow-auto">
            <pre class="text-xs font-mono text-cyan-300 leading-relaxed">${escapeHtml(JSON.stringify(parsedTrace.rawSpans, null, 2))}</pre>
          </div>
        </div>

        <!-- Right: Transformed Enterprise Target Output -->
        <div class="glass-card rounded-2xl border border-slate-800 bg-slate-950 flex flex-col h-[560px] overflow-hidden">
          <div class="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
            <div class="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <i data-lucide="send" class="w-4 h-4 text-emerald-400"></i>
              Transformed ${targetMeta.name} Output Payload
            </div>
            <span class="text-[10px] font-mono text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-900">
              Target: ${activeTarget}
            </span>
          </div>
          <div class="p-4 flex-1 overflow-auto bg-slate-950">
            <pre class="text-xs font-mono text-emerald-400 leading-relaxed whitespace-pre-wrap">${escapeHtml(exportedContent)}</pre>
          </div>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  // Attach event listeners
  container.querySelectorAll('.exporter-target-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-target-key');
      if (key && onTargetChange) onTargetChange(key);
    });
  });

  const copyBtn = container.querySelector('#copy-export-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(exportedContent);
      copyBtn.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i> Copied!`;
      if (window.lucide) window.lucide.createIcons();
      setTimeout(() => {
        copyBtn.innerHTML = `<i data-lucide="copy" class="w-4 h-4"></i> Copy Output`;
        if (window.lucide) window.lucide.createIcons();
      }, 2000);
    });
  }

  const downloadBtn = container.querySelector('#download-export-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const extMap = {
        prometheus: 'prom',
        datadog: 'json',
        statsd: 'statsd',
        elasticsearch: 'json',
        loki: 'json',
        splunk: 'log'
      };
      const blob = new Blob([exportedContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `agent-trace-${activeTarget}.${extMap[activeTarget] || 'txt'}`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
