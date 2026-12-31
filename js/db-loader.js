// Space Amr — Offline JSON Database Loader + Live UI Wiring
window.SPACE_AMR_DB = { compounds: [], fluids: [], spectraRef: null, compatibility: [] };
(async function loadOfflineDB() {
  const map = {
    compounds: './data/compounds.json',
    fluids: './data/fluids.json',
    spectraRef: './data/spectra_ref.json',
    compatibility: './data/compatibility.json'
  };
  try {
    const entries = await Promise.all(
      Object.entries(map).map(async ([k, url]) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(url + ' HTTP ' + res.status);
        return [k, await res.json()];
      })
    );
    entries.forEach(([k, data]) => { window.SPACE_AMR_DB[k] = data; });
    window.dispatchEvent(new CustomEvent('spaceamr:db-ready', { detail: window.SPACE_AMR_DB }));
    wireOfflineDB();
  } catch (err) {
    console.warn('[Space Amr DB] Offline JSON fetch skipped:', err.message);
  }
})();

function wireOfflineDB() {
  const { compounds, fluids } = window.SPACE_AMR_DB;
  // 1) Attach SMILES datalist autocomplete to 2D Draw input
  const smiIn = document.getElementById('cdSmilesIn');
  if (smiIn && compounds.length) {
    let dl = document.getElementById('spaceAmrSmilesList');
    if (!dl) {
      dl = document.createElement('datalist');
      dl.id = 'spaceAmrSmilesList';
      document.body.appendChild(dl);
    }
    dl.innerHTML = compounds
      .filter(c => c.smiles)
      .map(c => `<option value="${c.smiles}">${c.name} (${c.formula}, MW ${c.mw})</option>`)
      .join('');
    smiIn.setAttribute('list', 'spaceAmrSmilesList');
  }
  // 2) Attach OmniSolver compound autocomplete if present
  const omniIn = document.getElementById('omniInput') || document.querySelector('input[placeholder*="Omni"], input[placeholder*="pubchem"]');
  if (omniIn && compounds.length) {
    let dl2 = document.getElementById('spaceAmrCompoundsList');
    if (!dl2) {
      dl2 = document.createElement('datalist');
      dl2.id = 'spaceAmrCompoundsList';
      document.body.appendChild(dl2);
    }
    dl2.innerHTML = compounds
      .map(c => `<option value="${c.name}">${c.formula} — MW ${c.mw} (${c.category})</option>`)
      .join('');
    omniIn.setAttribute('list', 'spaceAmrCompoundsList');
  }
  // 3) Subtle console summary
  console.info(`[Space Amr DB] Wired ${compounds.length} compounds & ${fluids.length} fluids into live studio controls.`);
}
