// Space Amr — Phase 1 UI Enhancer (3Dmol-style Import/Viewer + 2D->3D Bridge)
(function initPhase1UI() {
  if (!window.SPACE_AMR_MOL) return;
  const M = window.SPACE_AMR_MOL;

  // --- A) Add Open-Source 3D File Importer (.XYZ / .MOL / .PDB) to VSEPR panel ---
  const vseprPanel = document.getElementById('panel-vsepr');
  if (vseprPanel && !document.getElementById('p1MolImportCard')) {
    const card = document.createElement('div');
    card.id = 'p1MolImportCard';
    card.className = 'card';
    card.style.gridColumn = '1 / -1';
    card.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
        <h2 style="margin:0;border:none;padding:0;">3D Structure Importer &amp; Viewer (<code>.XYZ / .MOL / .PDB</code>)</h2>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
          <input type="file" id="p1FileIn" accept=".xyz,.mol,.sdf,.pdb,.txt" style="font-size:11.5px;max-width:210px;" />
          <select id="p1StyleSel" style="width:auto;font-size:11.5px;padding:5px 8px;">
            <option value="ballstick">Ball &amp; Stick</option>
            <option value="cpk">Spacefill (CPK)</option>
            <option value="wire">Wireframe</option>
          </select>
          <button class="btn" id="p1LoadSample" style="font-size:11.5px;">Sample: Caffeine</button>
          <button class="btn" id="p1ExportXyz" style="font-size:11.5px;">Export .XYZ</button>
          <button class="btn" id="p1ExportMol" style="font-size:11.5px;">Export .MOL</button>
        </div>
      </div>
      <div class="kpis" style="margin-bottom:10px;">
        <div class="kpi"><div class="label">Formula</div><div class="val" id="p1Formula">—</div></div>
        <div class="kpi"><div class="label">MW (g/mol)</div><div class="val" id="p1Mw">—</div></div>
        <div class="kpi"><div class="label">IHD / Unsat.</div><div class="val" id="p1Ihd">—</div></div>
        <div class="kpi"><div class="label">Lipinski Ro5</div><div class="val" id="p1Ro5">—</div></div>
      </div>
      <canvas id="p1ViewerCanvas" style="width:100%;height:300px;cursor:grab;touch-action:none;"></canvas>
      <p class="hint">Drag to rotate 3D · Scroll to zoom · Uses covalent-radii bond perception (OpenBabel/3Dmol-style). Import any <code>.xyz</code>, <code>.mol</code>, or <code>.pdb</code> file locally offline.</p>
    `;
    vseprPanel.appendChild(card);

    let mol = null, rotX = -0.35, rotY = 0.55, zoom = 52, dragging = false, lx = 0, ly = 0;
    const cv = document.getElementById('p1ViewerCanvas');

    function centerAtoms(atoms) {
      const mx = atoms.reduce((s, a) => s + a.x, 0) / atoms.length;
      const my = atoms.reduce((s, a) => s + a.y, 0) / atoms.length;
      const mz = atoms.reduce((s, a) => s + (a.z || 0), 0) / atoms.length;
      return atoms.map(a => ({ ...a, x: a.x - mx, y: a.y - my, z: (a.z || 0) - mz }));
    }
    function proj(a, w, h) {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      let x1 = a.x * cy - a.z * sy;
      let z1 = a.x * sy + a.z * cy;
      let y1 = a.y * cx - z1 * sx;
      let z2 = a.y * sx + z1 * cx;
      const persp = 6 / Math.max(1.5, 6 - z2 * 0.25);
      return { x: w / 2 + x1 * zoom * persp, y: h / 2 - y1 * zoom * persp, z: z2, s: persp };
    }
    function render() {
      if (!cv) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth || 680, h = cv.clientHeight || 300;
      cv.width = w * dpr; cv.height = h * dpr;
      const ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0f141c'; ctx.fillRect(0, 0, w, h);
      if (!mol || !mol.atoms.length) return;
      const style = document.getElementById('p1StyleSel').value;
      const ps = mol.atoms.map(a => ({ a, p: proj(a, w, h) }));
      // Bonds
      if (style !== 'cpk') {
        ctx.lineCap = 'round';
        mol.bonds.forEach(b => {
          const A = ps[b.a].p, B = ps[b.b].p;
          ctx.strokeStyle = style === 'wire' ? '#60a5fa' : '#94a3b8';
          ctx.lineWidth = style === 'wire' ? 1.8 : Math.max(2, (b.order || 1) * 2.4 * ((A.s + B.s) / 2));
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
        });
      }
      // Atoms sorted back-to-front
      ps.sort((u, v) => u.p.z - v.p.z).forEach(({ a, p }) => {
        const info = M.ATOM_DATA[a.el] || M.ATOM_DATA.C;
        const baseR = style === 'cpk' ? info.r * zoom * 0.85 : (style === 'wire' ? 3.5 : Math.max(7, info.r * 16));
        const r = Math.max(3, baseR * p.s);
        const grad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.32, info.col);
        grad.addColorStop(1, '#1e293b');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
        if (style !== 'wire' && r > 9) {
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(a.el, p.x, p.y + 0.5);
        }
      });
    }
    function loadMolecule(parsed) {
      mol = { ...parsed, atoms: centerAtoms(parsed.atoms) };
      const d = M.computeDescriptors(mol.atoms, mol.bonds, true);
      document.getElementById('p1Formula').textContent = d.formula;
      document.getElementById('p1Mw').textContent = d.mw.toFixed(2);
      document.getElementById('p1Ihd').textContent = d.ihd.toFixed(1);
      document.getElementById('p1Ro5').textContent = d.lipinskiPass ? 'PASS ✓' : `${d.violations} viol.`;
      render();
    }
    window.SPACE_AMR_LOAD_3D = loadMolecule;

    cv.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; cv.style.cursor = 'grabbing'; });
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      rotY += (e.clientX - lx) * 0.012; rotX += (e.clientY - ly) * 0.012;
      lx = e.clientX; ly = e.clientY; render();
    });
    window.addEventListener('pointerup', () => { dragging = false; cv.style.cursor = 'grab'; });
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(18, Math.min(130, zoom - e.deltaY * 0.06)); render(); }, { passive: false });
    document.getElementById('p1StyleSel').addEventListener('change', render);
    document.getElementById('p1FileIn').addEventListener('change', e => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { loadMolecule(M.parseAuto(String(r.result), f.name)); } catch (err) { alert(err.message); } };
      r.readAsText(f);
    });
    document.getElementById('p1ExportXyz').addEventListener('click', () => {
      if (!mol) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([M.toXYZ(mol.atoms, 'Space Amr Export')], { type: 'text/plain' }));
      a.download = 'space_amr_molecule.xyz'; a.click();
    });
    document.getElementById('p1ExportMol').addEventListener('click', () => {
      if (!mol) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([M.toMOL(mol.atoms, mol.bonds, 'Space Amr Export')], { type: 'chemical/x-mdl-molfile' }));
      a.download = 'space_amr_molecule.mol'; a.click();
    });
    document.getElementById('p1LoadSample').addEventListener('click', () => {
      // Built-in simplified Caffeine 3D coordinates (14 heavy atoms)
      const caffXYZ = `14
Caffeine (Heavy Atoms)
C   -0.980   1.220   0.000
N   -0.840  -0.140   0.000
C    0.420  -0.710   0.000
C    1.520   0.130   0.000
C    1.360   1.540   0.000
N    0.090   2.020   0.000
O    2.360   2.260   0.000
O   -2.100   1.730   0.000
C   -2.050  -0.970   0.000
C    0.020   3.490   0.000
N    2.770  -0.440   0.000
C    2.500  -1.780   0.000
N    1.150  -1.970   0.000
C    4.060   0.230   0.000`;
      loadMolecule(M.parseXYZ(caffXYZ));
    });
    // Load sample on init
    document.getElementById('p1LoadSample').click();
  }

  // --- B) Add "Send to 3D Viewer →" button inside 2D Draw & SMILES ---
  const cdExportMol = document.getElementById('cdExportMol');
  if (cdExportMol && !document.getElementById('p1Send3dBtn')) {
    const btn = document.createElement('button');
    btn.id = 'p1Send3dBtn';
    btn.className = 'btn btn-primary';
    btn.textContent = 'View in 3D →';
    btn.style.fontSize = '11.5px';
    btn.addEventListener('click', () => {
      if (typeof cdNodes === 'undefined' || !cdNodes.length || !window.SPACE_AMR_LOAD_3D) return;
      const atoms = cdNodes.map(n => ({ el: n.el, x: n.x / 40, y: -n.y / 40, z: (Math.random() - 0.5) * 0.15 }));
      const bonds = (typeof cdBonds !== 'undefined' ? cdBonds : []).map(b => ({ a: b.a, b: b.b, order: b.order }));
      window.SPACE_AMR_LOAD_3D({ format: '2D->3D', atoms, bonds });
      document.querySelector('[data-tab="vsepr"]')?.click();
    });
    cdExportMol.parentNode.appendChild(btn);
  }
})();
