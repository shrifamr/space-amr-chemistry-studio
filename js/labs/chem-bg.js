// Space Amr v2.8 — Zero-Canvas Pure-CSS Creative Design (0% CPU, 0 MB Canvas RAM)
(function applyCreativeLiteTheme() {
  const oldCv = document.getElementById('chemBgCanvas'); if (oldCv) oldCv.remove();
  const oldSt = document.getElementById('chemBgStyle'); if (oldSt) oldSt.remove();

  const st = document.createElement('style');
  st.id = 'chemBgStyle';
  st.textContent = `
    /* Dark Mode: Deep Velvet Purple Ambient + Crisp Dot Grid + Matte Carbon Cards */
    body:not(.light-theme) {
      background-color: #0d0a1a !important;
      background-image:
        radial-gradient(circle at 12% 10%, rgba(96, 165, 250, 0.14), transparent 36%),
        radial-gradient(circle at 88% 18%, rgba(167, 139, 250, 0.16), transparent 38%),
        radial-gradient(rgba(148, 163, 184, 0.11) 1px, transparent 1px) !important;
      background-size: 100% 100%, 100% 100%, 26px 26px !important;
      background-attachment: fixed;
    }
    body:not(.light-theme) .card,
    body:not(.light-theme) .omni-box,
    body:not(.light-theme) .omni-bar,
    body:not(.light-theme) .sidebar-rail,
    body:not(.light-theme) .sidebar,
    body:not(.light-theme) header {
      background: #121622 !important;
      border-color: rgba(96, 165, 250, 0.20) !important;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    body:not(.light-theme) .card:hover {
      border-color: rgba(96, 165, 250, 0.36) !important;
    }

    /* Light Mode: Soft Porcelain Ambient + Crisp Cobalt Dot Grid + Pure White Cards */
    body.light-theme {
      background-color: #f4f6fb !important;
      background-image:
        radial-gradient(circle at 10% 8%, rgba(37, 99, 235, 0.08), transparent 34%),
        radial-gradient(circle at 90% 14%, rgba(124, 58, 237, 0.07), transparent 36%),
        radial-gradient(rgba(15, 23, 42, 0.09) 1px, transparent 1px) !important;
      background-size: 100% 100%, 100% 100%, 26px 26px !important;
      background-attachment: fixed;
    }
    body.light-theme .card,
    body.light-theme .omni-box,
    body.light-theme .omni-bar,
    body.light-theme .sidebar-rail,
    body.light-theme .sidebar,
    body.light-theme header {
      background: #ffffff !important;
      border-color: rgba(15, 23, 42, 0.12) !important;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    body.light-theme .card:hover {
      border-color: rgba(37, 99, 235, 0.32) !important;
    }

    /* Disable background-attachment:fixed on mobile for 120fps native scrolling */
    @media (max-width: 860px), (pointer: coarse) {
      body:not(.light-theme), body.light-theme {
        background-attachment: scroll !important;
      }
      .card { box-shadow: none !important; }
    }
  `;
  document.head.appendChild(st);
})();
