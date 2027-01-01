// Space Amr v2.1 — Workspace Save/Load JSON + Light Mode Polish for v2.0 Modals + Last Lab Memory
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_WS = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  function serializeState(doc) {
    const inputs = {};
    doc.querySelectorAll('input[id], select[id], textarea[id]').forEach(el => {
      if (el.type === 'file' || el.type === 'password') return;
      inputs[el.id] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return {
      app: 'Space Amr',
      version: '2.1.0',
      savedAt: new Date().toISOString(),
      theme: doc.body.classList.contains('light-theme') ? 'light' : 'dark',
      inputs
    };
  }

  function applyState(doc, data) {
    if (!data || typeof data !== 'object' || !data.inputs) return 0;
    if (data.theme === 'light') doc.body.classList.add('light-theme');
    else if (data.theme === 'dark') doc.body.classList.remove('light-theme');
    let count = 0;
    Object.entries(data.inputs).forEach(([id, val]) => {
      const el = doc.getElementById(id);
      if (!el || el.type === 'file' || el.type === 'password') return;
      if (el.type === 'checkbox') el.checked = !!val;
      else el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      count++;
    });
    return count;
  }

  function initV21() {
    // 1. Crisp Light Mode theme rules for v2.0 modals & dock
    if (!document.getElementById('saV21Style')) {
      const st = document.createElement('style');
      st.id = 'saV21Style';
      st.textContent = `
        body.light-theme #saFlowModal > div,
        body.light-theme #saPyModal > div,
        body.light-theme #saDrillModal > div,
        body.light-theme #saBufModal > div,
        body.light-theme #saPrepModal > div,
        body.light-theme #saStoichModal > div,
        body.light-theme #saSolveModal > div {
          background: #ffffff !important;
          color: #0f172a !important;
          border-color: rgba(15, 23, 42, 0.22) !important;
        }
        body.light-theme #saFlowModal select,
        body.light-theme #saFlowModal input,
        body.light-theme #saPyModal select,
        body.light-theme #saSolveModal select,
        body.light-theme #saBufModal input,
        body.light-theme #saBufModal select,
        body.light-theme #saPrepModal input,
        body.light-theme #saPrepModal select,
        body.light-theme #saStoichModal input,
        body.light-theme #saSolveModal input {
          background: #f8fafc !important;
          color: #0f172a !important;
          border-color: rgba(15, 23, 42, 0.22) !important;
        }
        body.light-theme #bfOut,
        body.light-theme #unOut,
        body.light-theme #prOut,
        body.light-theme #svOut {
          background: #f8fafc !important;
          color: #0f172a !important;
          border-color: rgba(15, 23, 42, 0.18) !important;
        }
        body.light-theme #saV2Dock button {
          background: #ffffff !important;
          color: #0f172a !important;
          border-color: rgba(15, 23, 42, 0.24) !important;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.10);
        }
      `;
      document.head.appendChild(st);
    }

    // 2. Add Save / Load Session buttons to #saV2Dock
    const dock = document.getElementById('saV2Dock');
    if (dock && !document.getElementById('saWsSave')) {
      const saveBtn = document.createElement('button');
      saveBtn.id = 'saWsSave'; saveBtn.type = 'button'; saveBtn.textContent = '💾 Save';
      saveBtn.title = 'Save current workspace inputs & theme as JSON';
      saveBtn.style.cssText = 'padding:7px 11px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid rgba(96,165,250,0.45);background:rgba(15,23,42,0.92);color:#e0f2fe;touch-action:manipulation;';
      saveBtn.onclick = () => {
        const data = serializeState(document);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        a.download = `space_amr_workspace_${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };

      const fileInp = document.createElement('input');
      fileInp.type = 'file'; fileInp.accept = '.json,application/json'; fileInp.style.display = 'none';
      fileInp.onchange = () => {
        const f = fileInp.files && fileInp.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          try {
            const parsed = JSON.parse(String(rd.result || '{}'));
            const n = applyState(document, parsed);
            loadBtn.textContent = `✅ Loaded (${n})`;
            setTimeout(() => loadBtn.textContent = '📂 Load', 1800);
          } catch (e) {
            loadBtn.textContent = '❌ Invalid JSON';
            setTimeout(() => loadBtn.textContent = '📂 Load', 1800);
          }
        };
        rd.readAsText(f);
        fileInp.value = '';
      };

      const loadBtn = document.createElement('button');
      loadBtn.id = 'saWsLoad'; loadBtn.type = 'button'; loadBtn.textContent = '📂 Load';
      loadBtn.title = 'Restore saved workspace JSON';
      loadBtn.style.cssText = saveBtn.style.cssText;
      loadBtn.onclick = () => fileInp.click();

      dock.appendChild(saveBtn);
      dock.appendChild(loadBtn);
      dock.appendChild(fileInp);
    }

    // 3. Remember last opened lab safely in localStorage
    try {
      document.addEventListener('click', e => {
        const b = e.target && e.target.closest && e.target.closest('[data-tab]');
        if (b && b.dataset.tab) localStorage.setItem('space_amr_last_tab', b.dataset.tab);
      }, { passive: true });
    } catch (_) {}
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initV21, 180));
    else setTimeout(initV21, 180);
  }

  return { serializeState, applyState };
});
