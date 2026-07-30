/**
 * Enterprise Grafana / Datadog Monitoring Dashboard Visualizer Component
 */

export function renderDashboardSimulator(container, parsedTrace) {
  if (!parsedTrace) return;

  const m = parsedTrace.metrics;

  const html = `
    <div class="space-y-6">
      <!-- Top Metrics Dashboard Header -->
      <div class="flex items-center justify-between bg-slate-900/90 p-4 rounded-xl border border-slate-800">
        <div class="flex items-center gap-3">
          <div class="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
            <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-semibold text-slate-100 flex items-center gap-2">
              Grafana Enterprise LLM Observability Board
              <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> LIVE
              </span>
            </h3>
            <p class="text-xs text-slate-400">Simulated visualization of metrics exported to Prometheus / Grafana / Datadog / Splunk</p>
          </div>
        </div>

        <div class="flex items-center gap-3 text-xs font-mono">
          <span class="text-slate-400">Environment: <strong class="text-slate-200">${parsedTrace.environment}</strong></span>
          <span class="text-slate-400">Service: <strong class="text-cyan-400">${parsedTrace.serviceName}</strong></span>
        </div>
      </div>

      <!-- Stat Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="glass-card p-4 rounded-2xl border border-slate-800 bg-slate-900/70">
          <div class="flex items-center justify-between text-xs text-slate-400">
            <span>Token Throughput</span>
            <i data-lucide="zap" class="w-4 h-4 text-emerald-400"></i>
          </div>
          <div class="text-2xl font-bold text-slate-100 mt-2">${m.totalTokens.toLocaleString()}</div>
          <div class="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <span>${m.totalPromptTokens} prompt</span> • <span>${m.totalCompletionTokens} completion</span>
          </div>
        </div>

        <div class="glass-card p-4 rounded-2xl border border-slate-800 bg-slate-900/70">
          <div class="flex items-center justify-between text-xs text-slate-400">
            <span>Accumulated Cost</span>
            <i data-lucide="dollar-sign" class="w-4 h-4 text-indigo-400"></i>
          </div>
          <div class="text-2xl font-bold text-slate-100 mt-2">$${m.totalCostUsd.toFixed(5)}</div>
          <div class="text-[11px] text-indigo-300 mt-1">
            Avg. $${(m.totalCostUsd / (m.totalLlmCalls || 1)).toFixed(5)} per call
          </div>
        </div>

        <div class="glass-card p-4 rounded-2xl border border-slate-800 bg-slate-900/70">
          <div class="flex items-center justify-between text-xs text-slate-400">
            <span>Step Latency (P95)</span>
            <i data-lucide="clock" class="w-4 h-4 text-amber-400"></i>
          </div>
          <div class="text-2xl font-bold text-slate-100 mt-2">${(m.totalDurationMs / 1000).toFixed(2)}s</div>
          <div class="text-[11px] text-amber-300 mt-1">
            ${m.totalLlmCalls} LLM steps, ${m.totalToolCalls} tool execution steps
          </div>
        </div>

        <div class="glass-card p-4 rounded-2xl border border-slate-800 bg-slate-900/70">
          <div class="flex items-center justify-between text-xs text-slate-400">
            <span>Error / Failure Rate</span>
            <i data-lucide="alert-triangle" class="w-4 h-4 text-rose-400"></i>
          </div>
          <div class="text-2xl font-bold text-slate-100 mt-2">${m.errorRatePct}%</div>
          <div class="text-[11px] text-emerald-400 mt-1">
            ${m.totalErrors === 0 ? '✓ All spans executed cleanly' : `${m.totalErrors} errors flagged`}
          </div>
        </div>
      </div>

      <!-- Interactive Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Chart 1: Step Latency Breakdown -->
        <div class="glass-card p-5 rounded-2xl border border-slate-800 bg-slate-900/80 flex flex-col">
          <h4 class="text-sm font-semibold text-slate-200 mb-4 flex items-center justify-between">
            <span>Span Latency Distribution (ms)</span>
            <span class="text-xs text-slate-500 font-mono">genai_agent_step_duration</span>
          </h4>
          <div class="h-64 relative flex items-center justify-center">
            <canvas id="latency-chart"></canvas>
          </div>
        </div>

        <!-- Chart 2: Model Token Burn Rate -->
        <div class="glass-card p-5 rounded-2xl border border-slate-800 bg-slate-900/80 flex flex-col">
          <h4 class="text-sm font-semibold text-slate-200 mb-4 flex items-center justify-between">
            <span>Token Consumption by Model</span>
            <span class="text-xs text-slate-500 font-mono">genai_agent_tokens_total</span>
          </h4>
          <div class="h-64 relative flex items-center justify-center">
            <canvas id="tokens-chart"></canvas>
          </div>
        </div>
      </div>

      <!-- Live Log Ingestion Stream -->
      <div class="glass-card p-5 rounded-2xl border border-slate-800 bg-slate-950">
        <h4 class="text-sm font-semibold text-slate-200 mb-3 flex items-center justify-between">
          <span class="flex items-center gap-2">
            <i data-lucide="terminal" class="w-4 h-4 text-emerald-400"></i>
            Live OTel Span Exporter Ingestion Log
          </span>
          <span class="text-xs text-slate-500 font-mono">Splunk HEC / Loki / Elastic Stream</span>
        </h4>
        <div class="space-y-1.5 font-mono text-xs max-h-48 overflow-y-auto p-3 bg-slate-900/90 rounded-xl border border-slate-800">
          ${parsedTrace.rawSpans.map(s => {
            const time = new Date().toISOString();
            const levelClass = s.status?.code === 'STATUS_CODE_ERROR' ? 'text-rose-400' : 'text-emerald-400';
            return `
              <div class="flex items-center gap-3">
                <span class="text-slate-500">${time}</span>
                <span class="${levelClass} font-bold">[${s.status?.code || 'OK'}]</span>
                <span class="text-cyan-300">${s.name}</span>
                <span class="text-slate-400">(${s.durationMs ? s.durationMs.toFixed(0) : 100}ms)</span>
                <span class="text-slate-500 truncate">${JSON.stringify(s.attributes)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  // Render Chart.js charts
  setTimeout(() => {
    initCharts(parsedTrace);
  }, 50);
}

function initCharts(parsedTrace) {
  if (typeof Chart === 'undefined') return;

  // Chart 1: Latency
  const latencyCtx = document.getElementById('latency-chart');
  if (latencyCtx) {
    const labels = parsedTrace.rawSpans.map(s => s.name.length > 20 ? s.name.slice(0, 18) + '...' : s.name);
    const data = parsedTrace.rawSpans.map(s => s.durationMs || 100);

    new Chart(latencyCtx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Duration (ms)',
          data,
          backgroundColor: 'rgba(6, 182, 212, 0.6)',
          borderColor: 'rgba(6, 182, 212, 1)',
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { color: 'rgba(51, 65, 85, 0.4)' } }
        }
      }
    });
  }

  // Chart 2: Tokens
  const tokensCtx = document.getElementById('tokens-chart');
  if (tokensCtx) {
    const modelMap = new Map();
    parsedTrace.rawSpans.forEach(s => {
      if (s.attributes?.['gen_ai.request.model']) {
        const model = s.attributes['gen_ai.request.model'];
        const total = Number(s.attributes['gen_ai.usage.input_tokens'] || 0) + Number(s.attributes['gen_ai.usage.output_tokens'] || 0);
        modelMap.set(model, (modelMap.get(model) || 0) + total);
      }
    });

    const labels = modelMap.size > 0 ? Array.from(modelMap.keys()) : ['gpt-4o'];
    const data = modelMap.size > 0 ? Array.from(modelMap.values()) : [parsedTrace.metrics.totalTokens];

    new Chart(tokensCtx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ['#6366f1', '#a855f7', '#ec4899', '#06b6d4', '#10b981'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { size: 11 } } }
        }
      }
    });
  }
}
