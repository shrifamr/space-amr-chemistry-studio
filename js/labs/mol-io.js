// Space Amr — Phase 1: Open-Source Cheminformatics Core (mol-io.js)
// Implements covalent-radii bond perception (OpenBabel/3Dmol-style),
// XYZ / MOL V2000 / PDB parsers & exporters, and molecular descriptors.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_MOL = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const ATOM_DATA = {
    H:  { mw: 1.008,  exact: 1.007825, r: 0.31, val: 1, logp: 0.00,  col: '#e2e8f0' },
    C:  { mw: 12.011, exact: 12.00000, r: 0.76, val: 4, logp: 0.45,  col: '#94a3b8' },
    N:  { mw: 14.007, exact: 14.00307, r: 0.71, val: 3, logp: -0.75, col: '#60a5fa' },
    O:  { mw: 15.999, exact: 15.99491, r: 0.66, val: 2, logp: -0.95, col: '#f87171' },
    F:  { mw: 18.998, exact: 18.99840, r: 0.57, val: 1, logp: 0.14,  col: '#4ade80' },
    P:  { mw: 30.974, exact: 30.97376, r: 1.07, val: 3, logp: 0.25,  col: '#c084fc' },
    S:  { mw: 32.060, exact: 31.97207, r: 1.05, val: 2, logp: 0.35,  col: '#facc15' },
    Cl: { mw: 35.450, exact: 34.96885, r: 1.02, val: 1, logp: 0.72,  col: '#22c55e' },
    Br: { mw: 79.904, exact: 78.91834, r: 1.20, val: 1, logp: 0.90,  col: '#fb923c' },
    I:  { mw: 126.90, exact: 126.9045, r: 1.39, val: 1, logp: 1.15,  col: '#a855f7' },
    Si: { mw: 28.085, exact: 27.97693, r: 1.11, val: 4, logp: 0.50,  col: '#cbd5e1' },
    B:  { mw: 10.810, exact: 11.00931, r: 0.84, val: 3, logp: -0.30, col: '#fda4af' }
  };

  function normEl(s) {
    const t = String(s || 'C').trim();
    if (!t) return 'C';
    const two = t[0].toUpperCase() + (t[1] || '').toLowerCase();
    if (ATOM_DATA[two]) return two;
    const one = t[0].toUpperCase();
    return ATOM_DATA[one] ? one : 'C';
  }

  function perceiveBonds(atoms, scale = 1.22) {
    const bonds = [];
    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i];
      const ra = (ATOM_DATA[a.el]?.r || 0.76);
      for (let j = i + 1; j < atoms.length; j++) {
        const b = atoms[j];
        const rb = (ATOM_DATA[b.el]?.r || 0.76);
        const dx = a.x - b.x, dy = a.y - b.y, dz = (a.z || 0) - (b.z || 0);
        const d = Math.hypot(dx, dy, dz);
        if (d > 0.4 && d <= (ra + rb) * scale) {
          bonds.push({ a: i, b: j, order: 1 });
        }
      }
    }
    return bonds;
  }

  function parseXYZ(text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    if (lines.length < 3) throw new Error('XYZ requires at least 3 lines');
    const n = parseInt(lines[0].trim(), 10);
    if (!Number.isFinite(n) || n <= 0) throw new Error('Invalid atom count in XYZ line 1');
    const comment = (lines[1] || '').trim();
    const atoms = [];
    for (let i = 2; i < lines.length && atoms.length < n; i++) {
      const p = lines[i].trim().split(/\s+/);
      if (p.length >= 4) {
        const x = parseFloat(p[1]), y = parseFloat(p[2]), z = parseFloat(p[3]);
        if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
          atoms.push({ el: normEl(p[0]), x, y, z });
        }
      }
    }
    if (!atoms.length) throw new Error('No valid atoms parsed from XYZ');
    return { format: 'XYZ', comment, atoms, bonds: perceiveBonds(atoms) };
  }

  function parseMOL(text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    if (lines.length < 5) throw new Error('Invalid MOL V2000 file');
    const title = (lines[0] || '').trim();
    const counts = lines[3];
    const nAtoms = parseInt(counts.slice(0, 3).trim(), 10);
    const nBonds = parseInt(counts.slice(3, 6).trim(), 10);
    if (!Number.isFinite(nAtoms) || nAtoms <= 0) throw new Error('Invalid MOL atom count');
    const atoms = [];
    for (let i = 0; i < nAtoms; i++) {
      const ln = lines[4 + i] || '';
      const x = parseFloat(ln.slice(0, 10));
      const y = parseFloat(ln.slice(10, 20));
      const z = parseFloat(ln.slice(20, 30));
      const el = normEl(ln.slice(31, 34));
      if (Number.isFinite(x) && Number.isFinite(y)) atoms.push({ el, x, y, z: Number.isFinite(z) ? z : 0 });
    }
    const bonds = [];
    for (let i = 0; i < (Number.isFinite(nBonds) ? nBonds : 0); i++) {
      const ln = lines[4 + nAtoms + i] || '';
      const a = parseInt(ln.slice(0, 3).trim(), 10) - 1;
      const b = parseInt(ln.slice(3, 6).trim(), 10) - 1;
      const order = Math.max(1, Math.min(3, parseInt(ln.slice(6, 9).trim(), 10) || 1));
      if (a >= 0 && b >= 0 && a < atoms.length && b < atoms.length) bonds.push({ a, b, order });
    }
    return { format: 'MOL', comment: title, atoms, bonds: bonds.length ? bonds : perceiveBonds(atoms) };
  }

  function parsePDB(text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    const atoms = [];
    let title = '';
    for (const ln of lines) {
      if (ln.startsWith('HEADER') || ln.startsWith('TITLE')) title = (title + ' ' + ln.slice(10).trim()).trim();
      if (ln.startsWith('ATOM') || ln.startsWith('HETATM')) {
        const x = parseFloat(ln.slice(30, 38));
        const y = parseFloat(ln.slice(38, 46));
        const z = parseFloat(ln.slice(46, 54));
        const elRaw = ln.slice(76, 78).trim() || ln.slice(12, 16).replace(/[^A-Za-z]/g, '').slice(0, 1);
        if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
          atoms.push({ el: normEl(elRaw), x, y, z });
        }
      }
    }
    if (!atoms.length) throw new Error('No ATOM/HETATM records found in PDB');
    return { format: 'PDB', comment: title, atoms, bonds: perceiveBonds(atoms) };
  }

  function parseAuto(text, filename = '') {
    const ext = String(filename).toLowerCase();
    if (ext.endsWith('.mol') || ext.endsWith('.sdf')) return parseMOL(text);
    if (ext.endsWith('.pdb')) return parsePDB(text);
    if (ext.endsWith('.xyz')) return parseXYZ(text);
    if (text.includes('V2000')) return parseMOL(text);
    if (text.includes('ATOM  ') || text.includes('HETATM')) return parsePDB(text);
    return parseXYZ(text);
  }

  function toXYZ(atoms, title = 'Space Amr Structure') {
    const out = [String(atoms.length), title];
    atoms.forEach(a => {
      out.push(`${a.el.padEnd(2)} ${a.x.toFixed(4).padStart(10)} ${a.y.toFixed(4).padStart(10)} ${(a.z || 0).toFixed(4).padStart(10)}`);
    });
    return out.join('\n');
  }

  function toMOL(atoms, bonds, title = 'Space Amr Structure') {
    const out = [
      title.slice(0, 78),
      '  SpaceAmr3D          ',
      '',
      `${String(atoms.length).padStart(3)}${String(bonds.length).padStart(3)}  0  0  0  0  0  0  0  0999 V2000`
    ];
    atoms.forEach(a => {
      out.push(`${a.x.toFixed(4).padStart(10)}${a.y.toFixed(4).padStart(10)}${(a.z || 0).toFixed(4).padStart(10)} ${a.el.padEnd(3)} 0  0  0  0  0  0  0  0  0  0  0  0`);
    });
    bonds.forEach(b => {
      out.push(`${String(b.a + 1).padStart(3)}${String(b.b + 1).padStart(3)}${String(b.order || 1).padStart(3)}  0  0  0  0`);
    });
    out.push('M  END');
    return out.join('\n');
  }

  function computeDescriptors(atoms, bonds = [], addImplicitH = true) {
    const counts = {};
    const bondOrderSum = Array(atoms.length).fill(0);
    bonds.forEach(b => {
      if (atoms[b.a] && atoms[b.b]) {
        const ord = b.order || 1;
        bondOrderSum[b.a] += ord;
        bondOrderSum[b.b] += ord;
      }
    });
    let mw = 0, exactMass = 0, logp = 0, tpsa = 0, hbd = 0, hba = 0, heavy = 0;
    const hasExplicitH = atoms.some(a => a.el === 'H');
    atoms.forEach((a, i) => {
      const info = ATOM_DATA[a.el] || ATOM_DATA.C;
      counts[a.el] = (counts[a.el] || 0) + 1;
      mw += info.mw;
      exactMass += info.exact;
      logp += info.logp;
      if (a.el !== 'H') heavy++;
      let hOnAtom = 0;
      if (addImplicitH && !hasExplicitH && a.el !== 'H') {
        hOnAtom = Math.max(0, info.val - bondOrderSum[i]);
        if (hOnAtom > 0) {
          counts.H = (counts.H || 0) + hOnAtom;
          mw += hOnAtom * ATOM_DATA.H.mw;
          exactMass += hOnAtom * ATOM_DATA.H.exact;
        }
      }
      if (a.el === 'O') { tpsa += hOnAtom > 0 ? 20.23 : 17.07; hba++; if (hOnAtom > 0) hbd++; }
      if (a.el === 'N') { tpsa += hOnAtom > 0 ? 26.02 : 12.36; hba++; if (hOnAtom > 0) hbd++; }
    });
    // Hill system formula
    const keys = Object.keys(counts).filter(k => counts[k] > 0);
    const ordered = [];
    if (counts.C) { ordered.push('C'); if (counts.H) ordered.push('H'); }
    keys.filter(k => !ordered.includes(k)).sort().forEach(k => ordered.push(k));
    const formula = ordered.map(k => k + (counts[k] > 1 ? counts[k] : '')).join('') || '—';
    const C = counts.C || 0, H = counts.H || 0, N = counts.N || 0;
    const X = (counts.F || 0) + (counts.Cl || 0) + (counts.Br || 0) + (counts.I || 0);
    const ihd = C > 0 ? Math.max(0, C + 1 - (H + X - N) / 2) : 0;
    const violations = (mw > 500 ? 1 : 0) + (logp > 5 ? 1 : 0) + (hbd > 5 ? 1 : 0) + (hba > 10 ? 1 : 0);
    return { formula, mw, exactMass, heavy, totalAtoms: atoms.length + (hasExplicitH ? 0 : (counts.H || 0)), logp, tpsa, hbd, hba, ihd, lipinskiPass: violations === 0, violations };
  }

  return { ATOM_DATA, perceiveBonds, parseXYZ, parseMOL, parsePDB, parseAuto, toXYZ, toMOL, computeDescriptors };
});
