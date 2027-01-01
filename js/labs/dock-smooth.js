// Space Amr v2.4 — Smooth Collapsible Pro Tools Drawer & Global Esc Modal Close
(function () {
  function initSmoothDock() {
    const dock = document.getElementById('saV2Dock');
    if (!dock || document.getElementById('saProToggle')) return;

    const st = document.createElement('style');
    st.id = 'saSmoothDockStyle';
    st.textContent = `
      #saProToggle {
        position: fixed; left: 14px; bottom: 14px; z-index: 9010;
        padding: 8px 14px; border-radius: 999px; font-size: 12px; font-weight: 700;
        cursor: pointer; border: 1px solid rgba(96,165,250,0.5);
        background: #2563eb; color: #ffffff; touch-action: manipulation;
        box-shadow: 0 4px 12px rgba(37,99,235,0.35);
      }
      body.light-theme #saProToggle {
        background: #1d4ed8; color: #ffffff;
      }
      #saV2Dock {
        position: fixed !important; left: 14px !important; bottom: 58px !important;
        z-index: 9009 !important;
        display: none !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 6px !important;
        padding: 10px !important;
        border-radius: 14px !important;
        background: rgba(15,23,42,0.96) !important;
        border: 1px solid rgba(96,165,250,0.4) !important;
        box-shadow: 0 12px 30px rgba(0,0,0,0.45) !important;
        max-width: min(230px, 82vw) !important;
        transform: translateY(6px);
        transition: opacity 0.14s ease, transform 0.14s ease;
      }
      #saV2Dock.open {
        display: flex !important;
        transform: translateY(0);
      }
      body.light-theme #saV2Dock {
        background: rgba(255,255,255,0.98) !important;
        border-color: rgba(15,23,42,0.2) !important;
        box-shadow: 0 12px 28px rgba(15,23,42,0.16) !important;
      }
      #saV2Dock button {
        width: 100% !important;
        text-align: left !important;
        padding: 8px 12px !important;
        border-radius: 9px !important;
      }
    `;
    document.head.appendChild(st);

    const toggle = document.createElement('button');
    toggle.id = 'saProToggle';
    toggle.type = 'button';
    toggle.textContent = '⚡ Pro Tools';
    toggle.setAttribute('aria-expanded', 'false');
    document.body.appendChild(toggle);

    function setOpen(open) {
      dock.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '✕ Close Tools' : '⚡ Pro Tools';
    }

    toggle.onclick = e => {
      e.stopPropagation();
      setOpen(!dock.classList.contains('open'));
    };

    dock.addEventListener('click', e => {
      if (e.target && e.target.closest('button')) setOpen(false);
    });

    document.addEventListener('click', e => {
      if (dock.classList.contains('open') && !dock.contains(e.target) && e.target !== toggle) {
        setOpen(false);
      }
    }, { passive: true });

    // Global Esc closes drawer AND any open v2.0–v2.3 modal smoothly
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (dock.classList.contains('open')) setOpen(false);
      ['saFlowModal', 'saPyModal', 'saSolveModal', 'saStoichModal', 'saPrepModal'].forEach(id => {
        const m = document.getElementById(id);
        if (m && m.style.display !== 'none') m.style.display = 'none';
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initSmoothDock, 260));
  else setTimeout(initSmoothDock, 260);
})();
