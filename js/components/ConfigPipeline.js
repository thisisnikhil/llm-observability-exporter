/**
 * Exporter Pipeline Configurator & Rule Editor Component
 */

export function renderConfigPipeline(container, config, onConfigChange) {
  const html = `
    <div class="space-y-6 max-w-4xl mx-auto">
      <div class="glass-card p-6 rounded-2xl border border-slate-800 bg-slate-900/80">
        <h3 class="text-base font-semibold text-slate-100 mb-1 flex items-center gap-2">
          <i data-lucide="sliders" class="w-5 h-5 text-cyan-400"></i>
          Exporter Pipeline Configuration
        </h3>
        <p class="text-xs text-slate-400 mb-6">Customize tags, PII sanitization regexes, metric prefixes, and enterprise target endpoint settings.</p>

        <form id="config-form" class="space-y-6">
          <!-- General Service Identity -->
          <div class="space-y-4">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">1. Service Identity & Tags</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1">Service Name</label>
                <input type="text" id="cfg-serviceName" value="${config.serviceName}" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-400 font-mono focus:outline-none">
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1">Deployment Environment</label>
                <input type="text" id="cfg-environment" value="${config.environment}" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-400 font-mono focus:outline-none">
              </div>
            </div>
          </div>

          <!-- PII Masking Controls -->
          <div class="space-y-4">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">2. PII Sanitization & Security Redaction</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input type="checkbox" id="cfg-enablePiiMasking" ${config.enablePiiMasking ? 'checked' : ''} class="rounded bg-slate-900 border-slate-700 text-cyan-500">
                <div>
                  <div class="text-xs font-medium text-slate-200">Enable PII Masking</div>
                  <div class="text-[11px] text-slate-400">Mask prompt & completion content before exporting</div>
                </div>
              </label>

              <label class="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input type="checkbox" id="cfg-maskApiKeys" ${config.maskApiKeys ? 'checked' : ''} class="rounded bg-slate-900 border-slate-700 text-cyan-500">
                <div>
                  <div class="text-xs font-medium text-slate-200">Mask API Keys & Bearer Tokens</div>
                  <div class="text-[11px] text-slate-400">Redact sk-..., ghp_..., Bearer tokens</div>
                </div>
              </label>

              <label class="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input type="checkbox" id="cfg-maskEmails" ${config.maskEmails ? 'checked' : ''} class="rounded bg-slate-900 border-slate-700 text-cyan-500">
                <div>
                  <div class="text-xs font-medium text-slate-200">Mask Email Addresses</div>
                  <div class="text-[11px] text-slate-400">Redact customer email addresses in prompts</div>
                </div>
              </label>

              <label class="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
                <input type="checkbox" id="cfg-maskCreditCards" ${config.maskCreditCards ? 'checked' : ''} class="rounded bg-slate-900 border-slate-700 text-cyan-500">
                <div>
                  <div class="text-xs font-medium text-slate-200">Mask Payment Cards & SSNs</div>
                  <div class="text-[11px] text-slate-400">Redact credit card numbers & SSN patterns</div>
                </div>
              </label>
            </div>
          </div>

          <!-- Enterprise Destination Target Settings -->
          <div class="space-y-4">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">3. Destination Specific Parameters</h4>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1">Prometheus Metric Prefix</label>
                <input type="text" id="cfg-metricPrefix" value="${config.metricPrefix}" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-400 font-mono focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1">Splunk HEC Index Name</label>
                <input type="text" id="cfg-splunkIndex" value="${config.splunkIndex}" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-400 font-mono focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1">Splunk Sourcetype</label>
                <input type="text" id="cfg-splunkSourcetype" value="${config.splunkSourcetype}" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-400 font-mono focus:outline-none">
              </div>

              <div>
                <label class="block text-xs font-medium text-slate-300 mb-1">Grafana Loki Job Label</label>
                <input type="text" id="cfg-lokiJob" value="${config.lokiJob}" class="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:border-cyan-400 font-mono focus:outline-none">
              </div>
            </div>
          </div>

          <div class="pt-4 flex items-center justify-end gap-3">
            <button type="submit" class="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-lg shadow-cyan-900/30">
              <i data-lucide="save" class="w-4 h-4"></i>
              Save Pipeline Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  const form = container.querySelector('#config-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const updatedConfig = {
        serviceName: document.getElementById('cfg-serviceName').value,
        environment: document.getElementById('cfg-environment').value,
        enablePiiMasking: document.getElementById('cfg-enablePiiMasking').checked,
        maskApiKeys: document.getElementById('cfg-maskApiKeys').checked,
        maskEmails: document.getElementById('cfg-maskEmails').checked,
        maskCreditCards: document.getElementById('cfg-maskCreditCards').checked,
        metricPrefix: document.getElementById('cfg-metricPrefix').value,
        splunkIndex: document.getElementById('cfg-splunkIndex').value,
        splunkSourcetype: document.getElementById('cfg-splunkSourcetype').value,
        lokiJob: document.getElementById('cfg-lokiJob').value
      };

      if (onConfigChange) onConfigChange(updatedConfig);
    });
  }
}
