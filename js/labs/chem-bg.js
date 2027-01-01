// Space Amr — Ultra-Smooth 60fps Interactive Real Chemical Molecules Background
(function initChemBg() {
  const old = document.getElementById('chemBgCanvas');
  if (old) old.remove();
  const oldStyle = document.getElementById('chemBgStyle');
  if (oldStyle) oldStyle.remove();

  const cv = document.createElement('canvas');
  cv.id = 'chemBgCanvas';
  cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);

  const style = document.createElement('style');
  style.id = 'chemBgStyle';
  // NOTE: Removed heavy backdrop-filter: blur() from cards over live canvas for silky 60fps!
  style.textContent = `
    #chemBgCanvas {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none !important;
      z-index: 0 !important;
      opacity: 1 !important;
      border: none !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      background: transparent !important;
      transform: translateZ(0);
      will-change: transform;
    }
    body:not(.light-theme) header,
    body:not(.light-theme) .card,
    body:not(.light-theme) .omni-box,
    body:not(.light-theme) .omni-bar,
    body:not(.light-theme) .sidebar-rail,
    body:not(.light-theme) .sidebar {
      background: rgba(12, 14, 22, 0.88) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    body.light-theme header,
    body.light-theme .card,
    body.light-theme .omni-box,
    body.light-theme .omni-bar,
    body.light-theme .sidebar-rail,
    body.light-theme .sidebar {
      background: rgba(255, 255, 255, 0.88) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    header, .omni-box, .omni-bar, .app-shell, .layout, .sidebar-rail, main, .main-stage, .panel {
      position: relative;
      z-index: 1;
    }
  `;
  document.head.appendChild(style);

  // Respect user reduced-motion preference
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const isMobile = window.innerWidth <= 860 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const ctx = cv.getContext('2d', { alpha: true });
  let w = 0, h = 0, raf = null, running = true;
  const mouse = { x: -9999, y: -9999, active: false };
  const ripples = [];

  function resize() {
    // dpr = 1 saves up to 4x GPU/CPU fill-rate on HiDPI screens for soft bg shapes
    w = window.innerWidth; h = window.innerHeight;
    cv.width = w; cv.height = h;
  }
  resize();
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  }, { passive: true });

  const UI_BLOCK = 'button, a, input, select, textarea, label, table, pre, code, canvas, .card, .nav-btn, .pt-cell, .sidebar, .sidebar-rail, header, .omni-bar, .omni-box, #ptProToolbar, #ptDetail, #saCmdBox, [role="button"], [role="dialog"]';
  const isOverUI = target => target && target.closest && !!target.closest(UI_BLOCK);

  window.addEventListener('mousemove', e => {
    if (isOverUI(e.target)) { mouse.active = false; return; }
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
  }, { passive: true });
  window.addEventListener('mouseleave', () => { mouse.active = false; }, { passive: true });
  if (!isMobile) window.addEventListener('touchmove', e => {
    if (isOverUI(e.target)) { mouse.active = false; return; }
    if (e.touches && e.touches[0]) {
      mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; mouse.active = true;
    }
  }, { passive: true });
  window.addEventListener('touchend', () => { mouse.active = false; }, { passive: true });

  window.addEventListener('mousedown', e => {
    if (isOverUI(e.target)) return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 8, a: 0.72 });
    const R2 = 240 * 240;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const dx = it.x - e.clientX, dy = it.y - e.clientY;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1 && d2 < R2) {
        const dist = Math.sqrt(d2);
        const push = (1 - dist / 240) * 2.2;
        it.vx += (dx / dist) * push;
        it.vy += (dy / dist) * push;
      }
    }
  }, { passive: true });

  // Pause completely when tab is hidden
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && !raf) raf = requestAnimationFrame(drawFrame);
    else if (!running && raf) { cancelAnimationFrame(raf); raf = null; }
  });

  const MOLECULES = [
    { kind: 'benzene',  formula: 'C₆H₆',   name: 'Benzene' },
    { kind: 'water',    formula: 'H₂O',    name: 'Water' },
    { kind: 'co2',      formula: 'CO₂',    name: 'Carbon Dioxide' },
    { kind: 'methane',  formula: 'CH₄',    name: 'Methane' },
    { kind: 'ethanol',  formula: 'C₂H₅OH', name: 'Ethanol' },
    { kind: 'ammonia',  formula: 'NH₃',    name: 'Ammonia' },
    { kind: 'toluene',  formula: 'C₇H₈',   name: 'Toluene' },
    { kind: 'acetone',  formula: 'C₃H₆O',  name: 'Acetone' },
    { kind: 'o2',       formula: 'O₂',     name: 'Oxygen' },
    { kind: 'cyclohex', formula: 'C₆H₁₂',  name: 'Cyclohexane' },
    { kind: 'phenol',   formula: 'C₆H₅OH', name: 'Phenol' },
    { kind: 'benzene',  formula: 'C₆H₆',   name: 'Benzene' },
    { kind: 'water',    formula: 'H₂O',    name: 'Water' },
    { kind: 'ethanol',  formula: 'C₂H₅OH', name: 'Ethanol' }
  ];

  const LIGHT_COLORS = ['rgba(37,99,235,', 'rgba(109,40,217,', 'rgba(14,116,144,'];
  const DARK_COLORS  = ['rgba(96,165,250,', 'rgba(167,139,250,', 'rgba(56,189,248,'];

  const items = MOLECULES.map((mol, i) => {
    const bvx = (Math.random() - 0.5) * 0.28;
    const bvy = -0.10 - Math.random() * 0.18;
    return {
      mol, colorIdx: i % 3,
      x: Math.random() * (w || 1280),
      y: Math.random() * (h || 800),
      vx: bvx, vy: bvy, bvx, bvy,
      r: 22 + Math.random() * 20,
      ang: Math.random() * Math.PI * 2,
      vang: (Math.random() - 0.5) * 0.0032,
      aBase: Math.random(),
      near: 0
    };
  });

  function drawHexRing(r, aromatic) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const th = i * 1.04719755;
      const px = Math.cos(th) * r, py = Math.sin(th) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    if (aromatic) {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, 6.2831853); ctx.stroke();
    }
  }
  function dot(x, y, rad) {
    ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2831853); ctx.fill();
  }

  function drawMolecule(it) {
    const r = it.r, k = it.mol.kind;
    if (k === 'benzene') drawHexRing(r, true);
    else if (k === 'cyclohex') drawHexRing(r, false);
    else if (k === 'toluene' || k === 'phenol') {
      drawHexRing(r, true);
      ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(r * 1.5, 0); ctx.stroke();
      dot(r * 1.5, 0, k === 'phenol' ? 5 : 3.8);
    } else if (k === 'water') {
      const d = r * 0.78, a = 0.91;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-a) * d, Math.sin(-a) * d);
      ctx.stroke();
      dot(0, 0, 6); dot(Math.cos(a) * d, Math.sin(a) * d, 3.6); dot(Math.cos(-a) * d, Math.sin(-a) * d, 3.6);
    } else if (k === 'co2') {
      const d = r * 0.85;
      ctx.beginPath(); ctx.moveTo(-d, -2.5); ctx.lineTo(d, -2.5); ctx.moveTo(-d, 2.5); ctx.lineTo(d, 2.5); ctx.stroke();
      dot(0, 0, 5); dot(-d, 0, 4.2); dot(d, 0, 4.2);
    } else if (k === 'o2') {
      const d = r * 0.48;
      ctx.beginPath(); ctx.moveTo(-d, -2.5); ctx.lineTo(d, -2.5); ctx.moveTo(-d, 2.5); ctx.lineTo(d, 2.5); ctx.stroke();
      dot(-d, 0, 5.2); dot(d, 0, 5.2);
    } else if (k === 'methane') {
      const d = r * 0.72;
      for (let i = 0; i < 4; i++) {
        const th = i * 1.5707963 + 0.7853981;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(th) * d, Math.sin(th) * d); ctx.stroke();
        dot(Math.cos(th) * d, Math.sin(th) * d, 3.4);
      }
      dot(0, 0, 5.2);
    } else if (k === 'ammonia') {
      const d = r * 0.72;
      for (let i = 0; i < 3; i++) {
        const th = i * 2.0943951 - 1.5707963;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(th) * d, Math.sin(th) * d); ctx.stroke();
        dot(Math.cos(th) * d, Math.sin(th) * d, 3.4);
      }
      dot(0, 0, 5.4);
    } else if (k === 'ethanol') {
      const d = r * 0.56;
      ctx.beginPath(); ctx.moveTo(-d * 1.1, d * 0.35); ctx.lineTo(-d * 0.15, -d * 0.35); ctx.lineTo(d * 0.85, d * 0.35); ctx.stroke();
      dot(-d * 1.1, d * 0.35, 3.6); dot(-d * 0.15, -d * 0.35, 3.6); dot(d * 0.85, d * 0.35, 5);
    } else if (k === 'acetone') {
      const d = r * 0.62;
      ctx.beginPath();
      ctx.moveTo(-d, d * 0.5); ctx.lineTo(0, 0); ctx.lineTo(d, d * 0.5);
      ctx.moveTo(-2.4, 0); ctx.lineTo(-2.4, -d * 0.9);
      ctx.moveTo(2.4, 0); ctx.lineTo(2.4, -d * 0.9);
      ctx.stroke();
      dot(-d, d * 0.5, 3.6); dot(d, d * 0.5, 3.6); dot(0, 0, 4.2); dot(0, -d * 0.9, 4.8);
    }
  }

  const PULL_R = 210, PULL_R2 = PULL_R * PULL_R;
  const BOND_R = 160, BOND_R2 = BOND_R * BOND_R;

  function drawFrame() {
    if (!running) { raf = null; return; }
    const isLight = document.body.classList.contains('light-theme');
    const palette = isLight ? LIGHT_COLORS : DARK_COLORS;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      it.near = 0;
      if (mouse.active) {
        const dx = mouse.x - it.x, dy = mouse.y - it.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < PULL_R2) {
          const dist = Math.sqrt(d2);
          it.near = 1 - dist / PULL_R;
          if (dist > 28) {
            const pull = it.near * 0.08;
            it.vx += (dx / dist) * pull;
            it.vy += (dy / dist) * pull;
          }
        }
      }
      it.vx += (it.bvx - it.vx) * 0.02;
      it.vy += (it.bvy - it.vy) * 0.02;
      it.x += it.vx; it.y += it.vy; it.ang += it.vang;
      if (it.y < -it.r * 2) { it.y = h + it.r * 1.5; it.x = Math.random() * w; }
      if (it.x < -it.r * 2) it.x = w + it.r;
      else if (it.x > w + it.r * 2) it.x = -it.r;
    }

    // Dynamic bonds (no shadowBlur, squared distance fast path)
    ctx.lineWidth = 1.2;
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (mouse.active && a.near > 0) {
        ctx.strokeStyle = `${palette[a.colorIdx]}${(a.near * (isLight ? 0.36 : 0.44)).toFixed(2)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      for (let j = i + 1; j < items.length; j++) {
        const b = items[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < BOND_R2) {
          const ba = (1 - Math.sqrt(d2) / BOND_R) * (isLight ? 0.14 : 0.18);
          ctx.strokeStyle = `${palette[a.colorIdx]}${ba.toFixed(2)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }

    // Expanding reaction ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 4.5; rp.a -= 0.022;
      if (rp.a <= 0) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = `${palette[2]}${rp.a.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, 6.2831853); ctx.stroke();
    }

    // Draw molecules (ZERO shadowBlur -> silky 60fps!)
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const baseA = isLight ? (0.22 + it.aBase * 0.13) : (0.19 + it.aBase * 0.12);
      const alpha = Math.min(0.85, baseA + it.near * 0.42);
      const col = palette[it.colorIdx];

      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.ang);
      ctx.lineWidth = (isLight ? 2.0 : 1.8) + it.near * 0.5;
      ctx.strokeStyle = `${col}${alpha.toFixed(2)})`;
      ctx.fillStyle = `${col}${(alpha * 0.85).toFixed(2)})`;
      drawMolecule(it);
      ctx.restore();

      const lblA = Math.min(0.95, (isLight ? 0.25 : 0.24) + it.near * 0.65);
      ctx.font = `${it.near > 0.22 ? '700 12px' : '600 10.5px'} system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = isLight ? `rgba(15,23,42,${lblA.toFixed(2)})` : `rgba(226,232,240,${lblA.toFixed(2)})`;
      ctx.fillText(it.near > 0.22 ? `${it.mol.formula} · ${it.mol.name}` : it.mol.formula, it.x, it.y + it.r + 16);
    }

    if (!isMobile) {
      raf = requestAnimationFrame(drawFrame);
    } else {
      raf = null;
    }
  }

  if (isMobile) {
    // Draw gorgeous static real chemical molecules ONCE on mobile (0% CPU/battery during scroll!)
    drawFrame();
    const obs = new MutationObserver(() => drawFrame());
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', () => { resize(); drawFrame(); }, { passive: true });
  } else {
    raf = requestAnimationFrame(drawFrame);
  }
})();
