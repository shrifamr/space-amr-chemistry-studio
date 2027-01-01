// Space Amr — Visible, Tasteful Animated Chemistry Background (Light Mode ONLY)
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
  style.textContent = `
    #chemBgCanvas {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none !important;
      z-index: 0 !important;
      opacity: 0 !important;
      transition: opacity 0.35s ease !important;
      border: none !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      background: transparent !important;
    }
    body.light-theme #chemBgCanvas {
      opacity: 1 !important;
      background: transparent !important;
      border: none !important;
    }
    body.light-theme header,
    body.light-theme .omni-box,
    body.light-theme .omni-bar,
    body.light-theme .sidebar-rail,
    body.light-theme .sidebar {
      background: rgba(255, 255, 255, 0.88) !important;
      backdrop-filter: blur(4px) !important;
      -webkit-backdrop-filter: blur(4px) !important;
    }
    body.light-theme .card {
      background: rgba(255, 255, 255, 0.96) !important;
    }
    header, .omni-box, .omni-bar, .app-shell, .layout, .sidebar-rail, main, .main-stage, .panel {
      position: relative;
      z-index: 1;
    }
  `;
  document.head.appendChild(style);

  const ctx = cv.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frameInterval = 1000 / 30;
  let w = 0, h = 0, dpr = 1, raf = null, lastFrame = 0;

  function resize() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const SHAPES = ['hex', 'hex2', 'water', 'atom', 'bubble', 'chain'];
  const COLORS = ['rgba(37,99,235,', 'rgba(109,40,217,', 'rgba(14,116,144,'];
  const itemCount = window.matchMedia('(max-width: 760px)').matches ? 8 : 14;
  const items = Array.from({ length: itemCount }, (_, i) => ({
    kind: SHAPES[i % SHAPES.length],
    x: Math.random() * (w || 1280),
    y: Math.random() * (h || 800),
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.14 - Math.random() * 0.25,
    r: 22 + Math.random() * 34,
    ang: Math.random() * Math.PI * 2,
    vang: (Math.random() - 0.5) * 0.004,
    col: COLORS[i % COLORS.length],
    a: 0.20 + Math.random() * 0.14
  }));

  function drawHex(r, dbl) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const th = i * Math.PI / 3;
      const px = Math.cos(th) * r, py = Math.sin(th) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    if (dbl) {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawFrame(now = 0) {
    if (!document.body.classList.contains('light-theme') || document.hidden || reducedMotion.matches) {
      ctx.clearRect(0, 0, w, h);
      raf = null;
      return;
    }
    if (now - lastFrame < frameInterval) {
      raf = requestAnimationFrame(drawFrame);
      return;
    }
    lastFrame = now;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    items.forEach(it => {
      it.x += it.vx; it.y += it.vy; it.ang += it.vang;
      if (it.y < -it.r * 2) { it.y = h + it.r * 1.6; it.x = Math.random() * w; }
      if (it.x < -it.r * 2) it.x = w + it.r;
      if (it.x > w + it.r * 2) it.x = -it.r;

      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.ang);
      ctx.strokeStyle = `${it.col}${it.a})`;
      ctx.fillStyle = `${it.col}${it.a * 0.65})`;

      if (it.kind === 'hex') drawHex(it.r, false);
      else if (it.kind === 'hex2') drawHex(it.r, true);
      else if (it.kind === 'water') {
        const d = it.r * 0.72, a1 = -0.92, a2 = 0.92;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a1) * d, Math.sin(a1) * d);
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a2) * d, Math.sin(a2) * d);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(Math.cos(a1) * d, Math.sin(a1) * d, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(Math.cos(a2) * d, Math.sin(a2) * d, 4.2, 0, Math.PI * 2); ctx.fill();
      } else if (it.kind === 'atom') {
        for (let k = 0; k < 2; k++) {
          ctx.save(); ctx.rotate(k * Math.PI / 2.4);
          ctx.beginPath(); ctx.ellipse(0, 0, it.r, it.r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      } else if (it.kind === 'chain') {
        ctx.beginPath();
        ctx.moveTo(-it.r * 0.8, 0);
        ctx.lineTo(-it.r * 0.25, -it.r * 0.35);
        ctx.lineTo(it.r * 0.25, it.r * 0.35);
        ctx.lineTo(it.r * 0.8, 0);
        ctx.stroke();
        [[-0.8,0],[-0.25,-0.35],[0.25,0.35],[0.8,0]].forEach(([px,py]) => {
          ctx.beginPath(); ctx.arc(px*it.r, py*it.r, 3.6, 0, Math.PI*2); ctx.fill();
        });
      } else {
        ctx.beginPath(); ctx.arc(0, 0, it.r * 0.42, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    });
    raf = requestAnimationFrame(drawFrame);
  }

  function sync() {
    const shouldRun = document.body.classList.contains('light-theme') &&
      !document.hidden && !reducedMotion.matches;
    if (shouldRun) {
      if (!raf) {
        lastFrame = 0;
        raf = requestAnimationFrame(drawFrame);
      }
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
      ctx.clearRect(0, 0, w, h);
    }
  }
  const obs = new MutationObserver(sync);
  obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', sync);
  } else if (typeof reducedMotion.addListener === 'function') {
    reducedMotion.addListener(sync);
  }
  sync();
})();
