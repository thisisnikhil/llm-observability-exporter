/**
 * Agent Trace DAG & Step Tree Visualizer Component
 */

export function renderTraceVisualizer(container, parsedTrace) {
  if (!parsedTrace || !parsedTrace.rootSpan) {
    container.innerHTML = `<div class="p-8 text-center text-slate-400">No trace data available</div>`;
    return;
  }

  const m = parsedTrace.metrics;

  const html = `
    <div class="space-y-6">
      <!-- Summary Bar -->
      <div class="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div class="glass-card p-3 rounded-xl border border-slate-700/60 bg-slate-900/60">
          <div class="text-xs font-medium text-slate-400">Agent Name</div>
          <div class="text-sm font-semibold text-cyan-400 truncate mt-1">${parsedTrace.agentName}</div>
        </div>
        <div class="glass-card p-3 rounded-xl border border-slate-700/60 bg-slate-900/60">
          <div class="text-xs font-medium text-slate-400">Total Duration</div>
          <div class="text-sm font-semibold text-amber-400 mt-1">${(m.totalDurationMs / 1000).toFixed(2)}s</div>
        </div>
        <div class="glass-card p-3 rounded-xl border border-slate-700/60 bg-slate-900/60">
          <div class="text-xs font-medium text-slate-400">Total Tokens</div>
          <div class="text-sm font-semibold text-emerald-400 mt-1">${m.totalTokens.toLocaleString()}</div>
        </div>
        <div class="glass-card p-3 rounded-xl border border-slate-700/60 bg-slate-900/60">
          <div class="text-xs font-medium text-slate-400">Est. Cost</div>
          <div class="text-sm font-semibold text-indigo-400 mt-1">$${m.totalCostUsd.toFixed(5)}</div>
        </div>
        <div class="glass-card p-3 rounded-xl border border-slate-700/60 bg-slate-900/60">
          <div class="text-xs font-medium text-slate-400">Tool Calls</div>
          <div class="text-sm font-semibold text-purple-400 mt-1">${m.totalToolCalls}</div>
        </div>
        <div class="glass-card p-3 rounded-xl border border-slate-700/60 bg-slate-900/60">
          <div class="text-xs font-medium text-slate-400">Trace Spans</div>
          <div class="text-sm font-semibold text-sky-400 mt-1">${parsedTrace.spanCount} spans</div>
        </div>
      </div>

      <!-- User Prompt Banner -->
      <div class="glass-card p-4 rounded-xl border border-slate-800 bg-slate-900/80 flex items-start gap-3">
        <div class="p-2 rounded-lg bg-sky-500/10 text-sky-400">
          <i data-lucide="message-square" class="w-5 h-5"></i>
        </div>
        <div class="flex-1">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">User Prompt / Entry Trigger</div>
          <div class="text-slate-200 text-sm mt-1 font-mono bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">${parsedTrace.userPrompt}</div>
        </div>
      </div>

      <!-- Trace Step Hierarchy (DAG / Tree View) -->
      <div class="glass-card p-5 rounded-2xl border border-slate-800 bg-slate-900/70">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-base font-semibold text-slate-200 flex items-center gap-2">
            <i data-lucide="git-merge" class="w-5 h-5 text-cyan-400"></i>
            Multi-Step Agent Execution Hierarchy
          </h3>
          <span class="text-xs text-slate-400">Click any step node to inspect full OTel span attributes</span>
        </div>

        <div class="space-y-3 relative pl-2" id="span-tree-root">
          ${renderSpanNode(parsedTrace.rootSpan, 0)}
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  // Attach click handlers to span nodes
  container.querySelectorAll('.span-node-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const spanId = btn.getAttribute('data-span-id');
      const span = parsedTrace.rawSpans.find(s => s.spanId === spanId);
      if (span) {
        showSpanDetailsModal(span);
      }
    });
  });
}

function renderSpanNode(span, depth = 0) {
  if (!span) return '';
  const isRoot = depth === 0;
  const isLlm = span.isLlmCall;
  const isTool = span.isToolCall;
  const isSub = span.isSubAgent;

  let badgeColor = 'bg-slate-800 text-slate-300 border-slate-700';
  let iconName = 'cpu';

  if (isRoot) {
    badgeColor = 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    iconName = 'bot';
  } else if (isLlm) {
    badgeColor = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    iconName = 'sparkles';
  } else if (isTool) {
    badgeColor = 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    iconName = 'wrench';
  } else if (isSub) {
    badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    iconName = 'users';
  }

  const durationSec = (span.durationMs / 1000).toFixed(2);

  let detailsSnippet = '';
  if (span.model !== 'N/A') {
    detailsSnippet += `<span class="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950 text-indigo-300 border border-indigo-800">${span.model}</span>`;
  }
  if (span.totalTokens > 0) {
    detailsSnippet += `<span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">${span.totalTokens} tok</span>`;
  }
  if (span.attributes?.['tool.name']) {
    detailsSnippet += `<span class="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-800">Tool: ${span.attributes['tool.name']}</span>`;
  }

  const childTree = span.children && span.children.length > 0 
    ? `<div class="pl-6 border-l-2 border-slate-800/80 space-y-2 mt-2">
        ${span.children.map(c => renderSpanNode(c, depth + 1)).join('')}
       </div>`
    : '';

  return `
    <div class="relative">
      <div data-span-id="${span.spanId}" class="span-node-btn cursor-pointer p-3 rounded-xl border ${badgeColor} hover:border-cyan-400/50 hover:bg-slate-800/80 transition-all group flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <i data-lucide="${iconName}" class="w-4 h-4"></i>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-medium text-slate-200 text-sm group-hover:text-cyan-300">${span.name}</span>
              ${detailsSnippet}
            </div>
            <div class="text-xs text-slate-400 font-mono mt-0.5">spanId: ${span.spanId}</div>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <span class="text-xs font-mono text-amber-400 bg-amber-950/40 px-2 py-1 rounded border border-amber-900/50">${durationSec}s</span>
          <i data-lucide="chevron-right" class="w-4 h-4 text-slate-500 group-hover:text-slate-200"></i>
        </div>
      </div>
      ${childTree}
    </div>
  `;
}

function showSpanDetailsModal(span) {
  let modal = document.getElementById('span-details-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'span-details-modal';
    modal.className = 'fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      <div class="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
        <div class="flex items-center gap-2">
          <i data-lucide="code" class="w-5 h-5 text-cyan-400"></i>
          <h3 class="font-semibold text-slate-100">${span.name}</h3>
        </div>
        <button id="close-modal-btn" class="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-5 overflow-y-auto space-y-4">
        <div class="grid grid-cols-2 gap-3 text-xs font-mono">
          <div class="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <span class="text-slate-400">Trace ID:</span>
            <div class="text-slate-200 truncate mt-1">${span.traceId}</div>
          </div>
          <div class="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <span class="text-slate-400">Span ID:</span>
            <div class="text-slate-200 truncate mt-1">${span.spanId}</div>
          </div>
        </div>

        <div>
          <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Attributes (OTel GenAI)</h4>
          <pre class="bg-slate-950 p-4 rounded-xl text-xs font-mono text-emerald-400 border border-slate-800 overflow-x-auto">${JSON.stringify(span.attributes, null, 2)}</pre>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-modal-btn')?.addEventListener('click', () => {
    modal.remove();
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}
