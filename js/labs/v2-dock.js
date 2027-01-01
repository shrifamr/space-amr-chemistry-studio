// Space Amr v2.0 Pro Suite Dock Launcher
(function () {
  function initDock() {
    if (document.getElementById('saV2Dock')) return;
    const dock = document.createElement('div');
    dock.id = 'saV2Dock';
    dock.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:9000;display:flex;flex-wrap:wrap;gap:6px;';
    const mk = (txt, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = txt;
      b.style.cssText = 'padding:7px 11px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid rgba(96,165,250,0.45);background:rgba(15,23,42,0.92);color:#e0f2fe;touch-action:manipulation;';
      b.onclick = fn;
      return b;
    };
    dock.appendChild(mk('🏭 Flowsheet EOS', () => window.SPACE_AMR_FLOWSHEET?.openModal()));
    dock.appendChild(mk('🐍 Python WASM',   () => window.SPACE_AMR_PYLAB?.openModal()));
    dock.appendChild(mk('🧮 Step Solver',   () => window.SPACE_AMR_SOLVER?.openModal()));
    document.body.appendChild(dock);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDock);
  else setTimeout(initDock, 120);
})();
