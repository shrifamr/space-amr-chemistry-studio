// Space Amr v3.4 — Polished Gallery-Grade Pro Tools Hub (Categorized Tabs + Recent Strip + Mobile Bottom Sheet)
(function () {
  const MODAL_IDS = [
    'saFlowModal', 'saPyModal', 'saSolveModal', 'saStoichModal', 'saPrepModal',
    'saBufModal', 'saDrillModal', 'saFitModal', 'saDistModal', 'saMsElnModal',
    'saSpecModal', 'saRhxModal', 'saMathModal', 'saAnaModal', 'saProc4Modal', 'saSdsModal'
  ];

  const RECENT_KEY = 'space_amr_recent_tools_v34';

  const GROUPS = [
    {
      id: 'spectra',
      tab: '📊 Data & Spectra',
      title: 'Data, Spectra & Lab',
      accent: '#0ea5e9',
      soft: 'rgba(14,165,233,0.14)',
      items: [
        { id: 'fit', icon: '📈', label: 'Curve Fitter', desc: 'Regression, R², residuals & SVG plot', badge: 'OriginLab', fn: () => window.SPACE_AMR_FIT?.openModal() },
        { id: 'spectra', icon: '📡', label: 'IR & ¹H NMR', desc: 'FT-IR transmittance & n+1 multiplets', badge: 'MestReNova', fn: () => window.SPACE_AMR_SPECTRA?.openModal() },
        { id: 'analytical', icon: '🧪', label: 'Analytical Suite', desc: 'Titration, HPLC/GC & Ksp solubility', badge: 'Lab Pro', fn: () => window.SPACE_AMR_ANALYTICAL?.openModal() },
        { id: 'mseln', icon: '🧾', label: 'MS & ELN Pro', desc: 'Isotope peaks & printable lab notebook', badge: 'Benchling', fn: () => window.SPACE_AMR_MSELN?.openModal() }
      ]
    },
    {
      id: 'process',
      tab: '🏭 Process & ChemE',
      title: 'Process & Chemical Engineering',
      accent: '#10b981',
      soft: 'rgba(16,185,129,0.14)',
      items: [
        { id: 'distill', icon: '🗼', label: 'Distillation', desc: 'McCabe–Thiele, Rmin, Nmin & feed tray', badge: 'Aspen', fn: () => window.SPACE_AMR_DISTILL?.openModal() },
        { id: 'rhx', icon: '🔥', label: 'Reactor & HX', desc: 'CSTR/PFR Levenspiel & LMTD sizing', badge: 'HYSYS', fn: () => window.SPACE_AMR_REACTOR_HX?.openModal() },
        { id: 'proc4', icon: '⚙️', label: 'Thermo / VLE / Pipe', desc: 'ΔG(T), Antoine Txy & Colebrook ΔP', badge: 'ChemE', fn: () => window.SPACE_AMR_PROC4?.openModal() },
        { id: 'flowsheet', icon: '🏭', label: 'Flowsheet EOS', desc: '5-stream plant with Peng–Robinson EOS', badge: 'PRO/II', fn: () => window.SPACE_AMR_FLOWSHEET?.openModal() }
      ]
    },
    {
      id: 'solvers',
      tab: '🧮 Solvers & Lab',
      title: 'Solvers, Prep & Studio',
      accent: '#8b5cf6',
      soft: 'rgba(139,92,246,0.14)',
      items: [
        { id: 'mathbe', icon: '⚖️', label: 'Math & Balance', desc: 'Equation balancer, RK4 ODE & stack', badge: 'Backend', fn: () => window.SPACE_AMR_MATH_BACKEND?.openModal() },
        { id: 'python', icon: '🐍', label: 'Python Lab', desc: 'No-code templates + lazy Pyodide WASM', badge: 'WASM', fn: () => window.SPACE_AMR_PYLAB?.openModal() },
        { id: 'solver', icon: '🧮', label: 'Step Solver', desc: 'Worked textbook derivations & copy', badge: 'Mathcad', fn: () => window.SPACE_AMR_SOLVER?.openModal() },
        { id: 'stoich', icon: '🧪', label: 'Formula Lab', desc: 'Nested brackets, hydrates & mass %', badge: 'ChemCalc', fn: () => window.SPACE_AMR_STOICH?.openModal() },
        { id: 'prep', icon: '⚗️', label: 'Solution Prep', desc: 'Dilution, purity & weighing recipes', badge: 'Bench', fn: () => window.SPACE_AMR_PREP?.openModal() },
        { id: 'buffer', icon: '🧫', label: 'Buffer & Units', desc: 'Henderson–Hasselbalch & unit converter', badge: 'Thermo', fn: () => window.SPACE_AMR_BUFFER?.openModal() },
        { id: 'sds4', icon: '🛡️', label: 'SDS & Report', desc: 'GHS safety cards & full PDF report', badge: 'GHS', fn: () => window.SPACE_AMR_SAFETY4?.openModal() },
        { id: 'consts', icon: '📐', label: 'Constants', desc: '12 fundamental physical constants', badge: 'NIST', fn: () => window.SPACE_AMR_DRILL?.openModal() }
      ]
    }
  ];

  const ALL_ITEMS = GROUPS.flatMap(g => g.items.map(it => ({ ...it, group: g })));

  function loadRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter(Boolean).slice(0, 3); }
    catch (_) { return []; }
  }
  function pushRecent(id) {
    try {
      const next = [id].concat(loadRecent().filter(x => x !== id)).slice(0, 3);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch (_) {}
  }

  function initSmoothDock() {
    let dock = document.getElementById('saV2Dock');
    if (document.getElementById('saProToggle')) return;
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'saV2Dock';
      document.body.appendChild(dock);
    }

    const st = document.createElement('style');
    st.id = 'saSmoothDockStyle';
    st.textContent = `
      #saProToggle {
        position: fixed; left: 16px; bottom: max(16px, env(safe-area-inset-bottom)); z-index: 9010;
        padding: 10px 16px; border-radius: 999px; font-size: 12.5px; font-weight: 800;
        letter-spacing: 0.01em; cursor: pointer;
        border: 1px solid rgba(167,139,250,0.45);
        background: linear-gradient(135deg, #2563eb 0%, #6d28d9 100%);
        color: #ffffff; touch-action: manipulation;
        box-shadow: 0 6px 18px rgba(37,99,235,0.32);
        transition: transform 0.14s ease;
      }
      #saProToggle:hover { transform: translateY(-1px); }
      #saProToggle:active { transform: scale(0.97); }
      #saProBackdrop {
        position: fixed; inset: 0; z-index: 9008; display: none;
        background: rgba(2,6,23,0.58);
      }
      #saProBackdrop.open { display: block; }

      /* Centered Studio Hub on Desktop */
      #saV2Dock {
        position: fixed !important; left: 50% !important; top: 50% !important;
        bottom: auto !important; right: auto !important;
        transform: translate(-50%, -50%) !important;
        z-index: 9009 !important; display: none !important;
        flex-direction: column !important; align-items: stretch !important;
        gap: 12px !important; padding: 18px 20px !important;
        border-radius: 20px !important;
        width: min(760px, 94vw) !important; max-width: 94vw !important;
        max-height: 86vh !important; overflow-y: auto !important;
        background: #0f1120 !important; color: #f1f5f9 !important;
        border: 1px solid rgba(148,163,184,0.24) !important;
        box-shadow: 0 24px 60px rgba(0,0,0,0.6) !important;
        box-sizing: border-box !important;
      }
      #saV2Dock.open { display: flex !important; }
      body.light-theme #saV2Dock {
        background: #ffffff !important; color: #0f172a !important;
        border-color: #cbd5e1 !important;
        box-shadow: 0 20px 52px rgba(15,23,42,0.18) !important;
      }

      .sa-hub-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .sa-hub-title { display: flex; align-items: center; gap: 9px; font-size: 16.5px; font-weight: 800; }
      .sa-hub-pill {
        font-size: 10.5px; font-weight: 700; padding: 3px 9px; border-radius: 999px;
        background: rgba(56,189,248,0.16); color: #38bdf8; border: 1px solid rgba(56,189,248,0.3);
      }
      body.light-theme .sa-hub-pill { background: #e0f2fe; color: #0369a1; border-color: #bae6fd; }
      .sa-hub-x {
        width: 34px !important; height: 34px !important; min-height: 34px !important;
        padding: 0 !important; border-radius: 999px !important;
        border: 1px solid rgba(148,163,184,0.3) !important;
        background: transparent !important; color: inherit !important;
        font-size: 15px !important; cursor: pointer !important;
      }

      .sa-dock-search {
        width: 100%; box-sizing: border-box; padding: 10px 14px;
        border-radius: 12px; border: 1px solid rgba(148,163,184,0.3);
        background: #171b2e; color: #f1f5f9; font-size: 13px; outline: none;
      }
      .sa-dock-search:focus { border-color: #38bdf8; }
      body.light-theme .sa-dock-search { background: #f8fafc; color: #0f172a; border-color: #cbd5e1; }

      .sa-hub-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
      .sa-hub-tab {
        padding: 6px 12px !important; border-radius: 999px !important;
        font-size: 11.5px !important; font-weight: 700 !important; cursor: pointer !important;
        border: 1px solid rgba(148,163,184,0.28) !important;
        background: transparent !important; color: inherit !important; opacity: 0.8;
      }
      .sa-hub-tab.active {
        background: #2563eb !important; color: #ffffff !important;
        border-color: #2563eb !important; opacity: 1 !important;
      }

      .sa-recent-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .sa-recent-label { font-size: 10.5px; font-weight: 700; opacity: 0.65; margin-right: 2px; }
      .sa-recent-chip {
        padding: 4px 10px !important; border-radius: 999px !important;
        font-size: 11px !important; font-weight: 700 !important; cursor: pointer !important;
        border: 1px solid rgba(167,139,250,0.38) !important;
        background: rgba(139,92,246,0.14) !important; color: inherit !important;
      }

      .sa-dock-group-title {
        display: flex; align-items: center; gap: 8px;
        font-size: 11.5px; font-weight: 800; letter-spacing: 0.03em;
        margin: 4px 0 6px; opacity: 0.92;
      }
      .sa-dock-dot { width: 8px; height: 8px; border-radius: 999px; display: inline-block; }

      .sa-dock-grid {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px;
      }
      @media (max-width: 720px) { .sa-dock-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

      .sa-dock-item {
        display: flex !important; align-items: flex-start !important; gap: 10px !important;
        width: 100% !important; min-height: 68px !important; box-sizing: border-box !important;
        padding: 10px 11px !important; border-radius: 13px !important;
        border: 1px solid rgba(148,163,184,0.22) !important;
        background: #171b2e !important; color: #f8fafc !important;
        cursor: pointer !important; text-align: left !important; touch-action: manipulation !important;
        transition: border-color 0.14s ease, transform 0.14s ease !important;
      }
      .sa-dock-item:hover { border-color: var(--sa-accent, #38bdf8) !important; transform: translateY(-1px); }
      .sa-dock-item:active { transform: scale(0.985); }
      body.light-theme .sa-dock-item {
        background: #f8fafc !important; color: #0f172a !important; border-color: #e2e8f0 !important;
      }
      .sa-ico {
        width: 34px; height: 34px; flex: 0 0 34px; border-radius: 10px;
        display: flex; align-items: center; justify-content: center;
        font-size: 17px; background: var(--sa-soft, rgba(56,189,248,0.14));
      }
      .sa-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
      .sa-name-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .sa-name { font-size: 12.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .sa-badge {
        font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 999px;
        background: var(--sa-soft, rgba(56,189,248,0.15)); color: var(--sa-accent, #38bdf8);
        white-space: nowrap; flex-shrink: 0;
      }
      .sa-desc { font-size: 10.5px; line-height: 1.32; opacity: 0.72; }

      .sa-hub-foot {
        text-align: center; font-size: 11px; opacity: 0.62; padding-top: 6px;
        border-top: 1px solid rgba(148,163,184,0.18);
      }
      .sa-dock-handle {
        display: none; width: 40px; height: 4px; border-radius: 999px;
        background: rgba(148,163,184,0.45); margin: 0 auto 2px;
      }

      /* Mobile Bottom Sheet */
      @media (max-width: 640px) {
        #saV2Dock {
          left: 0 !important; right: 0 !important; bottom: 0 !important; top: auto !important;
          transform: none !important;
          width: 100vw !important; max-width: 100vw !important;
          border-radius: 20px 20px 0 0 !important;
          padding: 10px 14px max(18px, env(safe-area-inset-bottom)) !important;
          max-height: 82vh !important;
        }
        .sa-dock-handle { display: block; }
        .sa-dock-grid { grid-template-columns: 1fr !important; }
        .sa-dock-item { min-height: 54px !important; }
        #saFitCard, #saDistCard, #saMsElnCard, #saSpecCard, #saRhxCard,
        #saFlowCard, #saPyCard, #saSolveCard, #saStoichCard, #saPrepCard, #saBufCard, #saDrillCard {
          width: 97vw !important; max-height: 92vh !important; padding: 13px !important;
        }
      }
    `;
    document.head.appendChild(st);

    dock.innerHTML = '';
    const handle = document.createElement('div');
    handle.className = 'sa-dock-handle';
    dock.appendChild(handle);

    // Header
    const head = document.createElement('div');
    head.className = 'sa-hub-head';
    head.innerHTML = `<div class="sa-hub-title">⚡ Pro Tools Studio <span class="sa-hub-pill">${ALL_ITEMS.length} Free Tools</span></div>`;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sa-hub-x';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', 'Close Pro Tools');
    closeBtn.onclick = () => setOpen(false);
    const langBtn = document.createElement('button');
    langBtn.type = 'button'; langBtn.id = 'saHubLang';
    langBtn.style.cssText = 'padding:5px 10px;border-radius:999px;font-size:11px;font-weight:800;cursor:pointer;border:1px solid rgba(148,163,184,0.35);background:transparent;color:inherit;margin-left:auto;';
    const AR_MAP = {
      fit: ['ملاءمة المنحنيات', 'انحدار، R²، أخطاء ورسم SVG'],
      spectra: ['أطياف IR و ¹H NMR', 'نفاذية FT-IR وتقسيم n+1'],
      analytical: ['التحليلية الشاملة', 'معايرة، HPLC/GC وذوبانية Ksp'],
      mseln: ['مطياف الكتلة و ELN', 'توزيع النظائر ومفكرة معمل'],
      distill: ['التقطير (McCabe)', 'Rmin، Nmin وصينية التغذية'],
      rhx: ['المفاعلات والمبادلات', 'CSTR/PFR و LMTD'],
      proc4: ['ثيرمو و VLE وأنابيب', 'ΔG(T)، Txy وفاقد الضغط ΔP'],
      flowsheet: ['مخطط العمليات EOS', '5 تيارات بمعادلة Peng-Robinson'],
      mathbe: ['الرياضيات والموازنة', 'وزن المعادلات، RK4 وبايثون'],
      python: ['مختبر بايثون', 'قوالب بدون كود + WASM'],
      solver: ['حل بالخطوات', 'اشتقاقات رياضية مفصّلة'],
      stoich: ['معمل الصيغ', 'أقواس، hydrates ونسب كتلة'],
      prep: ['تحضير المحاليل', 'تخفيف ووزن حسب النقاوة'],
      buffer: ['المحاليل المنظمة', 'Henderson-Hasselbalch ووحدات'],
      sds4: ['السلامة والتقرير', 'بطاقات GHS وتقرير شامل'],
      consts: ['الثوابت العلمية', '12 ثابت فيزيائي أساسي']
    };
    const applyLang = () => {
      const ar = localStorage.getItem('space_amr_hub_lang') === 'ar';
      langBtn.textContent = ar ? 'EN' : 'عربي';
      dock.dir = ar ? 'rtl' : 'ltr';
      search.placeholder = ar ? 'ابحث عن أداة (مثل NMR، Aspen، Python، معايرة)...' : 'Search tools (e.g. NMR, Aspen, Origin, Python, pH)...';
      foot.textContent = ar ? 'Ctrl+K بحث سريع · Esc إغلاق · 100% مجاني وأوفلاين' : 'Ctrl + K Quick Jump · Esc to close · 100% Free & Offline';
      const tabEn = [`All (${ALL_ITEMS.length})`, ...GROUPS.map(g => g.tab)];
      const tabAr = [`الكل (${ALL_ITEMS.length})`, '📊 بيانات وأطياف', '🏭 عمليات وهندسة', '🧮 حسابات ومختبر'];
      tabBtns.forEach((tb, i) => { tb.textContent = ar ? tabAr[i] : tabEn[i]; });
      groupEls.forEach(({ btnEls }, gi) => {
        const gObj = GROUPS[gi];
        btnEls.forEach((b, bi) => {
          const it = gObj.items[bi];
          const nEl = b.querySelector('.sa-name');
          const dEl = b.querySelector('.sa-desc');
          if (nEl && dEl) {
            if (ar && AR_MAP[it.id]) { nEl.textContent = AR_MAP[it.id][0]; dEl.textContent = AR_MAP[it.id][1]; }
            else { nEl.textContent = it.label; dEl.textContent = it.desc; }
          }
        });
      });
    };
    langBtn.onclick = () => {
      const next = localStorage.getItem('space_amr_hub_lang') === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem('space_amr_hub_lang', next); } catch (_) {}
      applyLang();
    };
    head.appendChild(langBtn);
    head.appendChild(closeBtn);
    setTimeout(applyLang, 0);
    dock.appendChild(head);

    // Search
    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'sa-dock-search';
    search.placeholder = 'Search tools (e.g. NMR, Aspen, Origin, Python, pH)...';
    search.setAttribute('aria-label', 'Search Pro Tools');
    dock.appendChild(search);

    // Category Tabs
    let activeCat = 'all';
    const tabsWrap = document.createElement('div');
    tabsWrap.className = 'sa-hub-tabs';
    const tabDefs = [{ id: 'all', label: `All (${ALL_ITEMS.length})` }].concat(GROUPS.map(g => ({ id: g.id, label: g.tab })));
    const tabBtns = tabDefs.map(td => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sa-hub-tab' + (td.id === 'all' ? ' active' : '');
      b.textContent = td.label;
      b.onclick = () => {
        activeCat = td.id;
        tabBtns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        applyFilter();
      };
      tabsWrap.appendChild(b);
      return b;
    });
    dock.appendChild(tabsWrap);

    // Recent strip
    const recentWrap = document.createElement('div');
    recentWrap.className = 'sa-recent-row';
    recentWrap.style.display = 'none';
    dock.appendChild(recentWrap);

    function renderRecent() {
      const ids = loadRecent();
      if (!ids.length) { recentWrap.style.display = 'none'; return; }
      recentWrap.innerHTML = '<span class="sa-recent-label">Recent:</span>';
      ids.forEach(id => {
        const it = ALL_ITEMS.find(x => x.id === id);
        if (!it) return;
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'sa-recent-chip';
        c.textContent = `${it.icon} ${it.label}`;
        c.onclick = () => launch(it);
        recentWrap.appendChild(c);
      });
      recentWrap.style.display = 'flex';
    }

    function launch(item) {
      pushRecent(item.id);
      setOpen(false);
      item.fn();
    }

    // Tool Groups
    const groupEls = [];
    GROUPS.forEach(g => {
      const wrap = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'sa-dock-group-title';
      title.innerHTML = `<span class="sa-dock-dot" style="background:${g.accent};"></span><span>${g.title}</span>`;
      const grid = document.createElement('div');
      grid.className = 'sa-dock-grid';
      const btnEls = g.items.map(item => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sa-dock-item';
        b.style.setProperty('--sa-accent', g.accent);
        b.style.setProperty('--sa-soft', g.soft);
        b.dataset.q = `${item.label} ${item.desc} ${item.badge} ${g.title}`.toLowerCase();
        b.innerHTML = `<span class="sa-ico">${item.icon}</span><span class="sa-meta"><span class="sa-name-row"><span class="sa-name">${item.label}</span><span class="sa-badge">${item.badge}</span></span><span class="sa-desc">${item.desc}</span></span>`;
        b.onclick = () => launch(item);
        grid.appendChild(b);
        return b;
      });
      wrap.appendChild(title);
      wrap.appendChild(grid);
      dock.appendChild(wrap);
      groupEls.push({ id: g.id, wrap, btnEls });
    });

    const emptyMsg = document.createElement('div');
    emptyMsg.style.cssText = 'display:none;text-align:center;padding:18px;font-size:12.5px;opacity:0.7;';
    emptyMsg.textContent = 'No matching tools found.';
    dock.appendChild(emptyMsg);

    const foot = document.createElement('div');
    foot.className = 'sa-hub-foot';
    foot.textContent = 'Ctrl + K Quick Jump · Esc to close · 100% Free & Offline';
    dock.appendChild(foot);

    function applyFilter() {
      const q = search.value.trim().toLowerCase();
      let totalShown = 0;
      groupEls.forEach(({ id, wrap, btnEls }) => {
        const catOk = activeCat === 'all' || activeCat === id || !!q;
        let shown = 0;
        btnEls.forEach(b => {
          const ok = catOk && (!q || b.dataset.q.includes(q));
          b.style.display = ok ? 'flex' : 'none';
          if (ok) { shown++; totalShown++; }
        });
        wrap.style.display = shown ? 'block' : 'none';
      });
      emptyMsg.style.display = totalShown ? 'none' : 'block';
    }
    search.addEventListener('input', applyFilter);

    const backdrop = document.createElement('div');
    backdrop.id = 'saProBackdrop';
    document.body.appendChild(backdrop);

    const toggle = document.createElement('button');
    toggle.id = 'saProToggle';
    toggle.type = 'button';
    toggle.textContent = '⚡ Pro Tools';
    toggle.setAttribute('aria-expanded', 'false');
    document.body.appendChild(toggle);

    function setOpen(open) {
      dock.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '✕ Close' : '⚡ Pro Tools';
      if (open) {
        search.value = '';
        activeCat = 'all';
        tabBtns.forEach((x, i) => x.classList.toggle('active', i === 0));
        renderRecent();
        applyFilter();
      }
    }

    toggle.onclick = e => { e.stopPropagation(); setOpen(!dock.classList.contains('open')); };
    backdrop.onclick = () => setOpen(false);

    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (dock.classList.contains('open')) setOpen(false);
      MODAL_IDS.forEach(id => {
        const m = document.getElementById(id);
        if (m && m.style.display !== 'none') m.style.display = 'none';
      });
    });
  }

  
  // Global publication-ready SVG download helper for any chart modal (Curve Fitter, Distillation, IR/NMR, Titration, HPLC, VLE, RK4, Levenspiel)
  function addSvgDownloadButtons() {
    document.querySelectorAll('#saFitCard,#saDistCard,#saMsElnCard,#saSpecCard,#saRhxCard,#saMathCard,#saAnaCard,#saProc4Card').forEach(card => {
      if (card.querySelector('.sa-dl-svg-btn')) return;
      const svg = card.querySelector('svg');
      if (!svg) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sa-dl-svg-btn';
      b.textContent = '⬇ Download SVG';
      b.style.cssText = 'margin-top:8px;padding:6px 11px;border-radius:8px;border:1px solid rgba(56,189,248,0.45);background:transparent;color:inherit;font-size:11.5px;font-weight:700;cursor:pointer;';
      b.onclick = () => {
        const cur = card.querySelector('svg');
        if (!cur) return;
        const xml = new XMLSerializer().serializeToString(cur);
        const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `space_amr_${card.id}_${Date.now()}.svg`;
        a.click();
      };
      card.appendChild(b);
    });
  }
  window.saExportActiveSVG = addSvgDownloadButtons;
  document.addEventListener('click', () => setTimeout(addSvgDownloadButtons, 180), { passive: true });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initSmoothDock, 150));
  else setTimeout(initSmoothDock, 150);
})();
