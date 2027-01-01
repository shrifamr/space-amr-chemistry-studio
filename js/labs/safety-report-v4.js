// Space Amr v4.1 — Safety SDS/GHS Quick Sheet (#6) & Full Session Report Exporter (#8)
(function () {
  const escapeHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const SDS_DB = [
    { id: 'h2so4', name: 'Sulfuric Acid (H₂SO₄)', sig: 'DANGER', ghs: '☠️ Corrosive (GHS05)', ppe: 'Goggles, face shield, acid gloves, fume hood', firstAid: 'Rinse skin/eyes 15+ min with water; seek medical care immediately.' },
    { id: 'hcl', name: 'Hydrochloric Acid (HCl)', sig: 'DANGER', ghs: 'Corrosive / Irritant (GHS05, GHS07)', ppe: 'Goggles, nitrile gloves, lab coat, fume hood', firstAid: 'Flush with copious water 15 min; move to fresh air if inhaled.' },
    { id: 'naoh', name: 'Sodium Hydroxide (NaOH)', sig: 'DANGER', ghs: 'Corrosive (GHS05)', ppe: 'Chemical splash goggles, heavy gloves, lab coat', firstAid: 'Irrigate affected area with water 20 min; do NOT neutralize on skin.' },
    { id: 'hno3', name: 'Nitric Acid (HNO₃)', sig: 'DANGER', ghs: 'Oxidizer / Corrosive (GHS03, GHS05)', ppe: 'Face shield, acid-resistant gloves, fume hood', firstAid: 'Remove contaminated clothing, flush 20 min; keep away from organics.' },
    { id: 'acetone', name: 'Acetone (CH₃COCH₃)', sig: 'DANGER', ghs: 'Flammable / Irritant (GHS02, GHS07)', ppe: 'Safety glasses, nitrile gloves; keep away from sparks', firstAid: 'Fresh air for inhalation; wash skin/eyes with water.' },
    { id: 'ethanol', name: 'Ethanol (C₂H₅OH)', sig: 'DANGER', ghs: 'Flammable (GHS02)', ppe: 'Safety glasses, gloves; no open flames', firstAid: 'Flush eyes 15 min; fresh air if drowsy from vapors.' },
    { id: 'kmno4', name: 'Potassium Permanganate (KMnO₄)', sig: 'DANGER', ghs: 'Oxidizer / Health / Env (GHS03, GHS05, GHS09)', ppe: 'Goggles, gloves, dust mask for solid', firstAid: 'Rinse thoroughly; isolate from reducing agents & organics.' },
    { id: 'chcl3', name: 'Chloroform (CHCl₃)', sig: 'DANGER', ghs: 'Acute Tox / Health (GHS06, GHS08)', ppe: 'Fume hood mandatory, PVA/Viton gloves, goggles', firstAid: 'Move to fresh air immediately; seek urgent medical attention.' },
    { id: 'benzene', name: 'Benzene (C₆H₆)', sig: 'DANGER', ghs: 'Flammable / Carcinogen (GHS02, GHS08)', ppe: 'Fume hood mandatory, Viton gloves, goggles', firstAid: 'Emergency ventilation & immediate medical evaluation.' },
    { id: 'nh3', name: 'Ammonia Solution (NH₃ aq)', sig: 'DANGER', ghs: 'Corrosive / Env (GHS05, GHS09)', ppe: 'Fume hood, splash goggles, nitrile gloves', firstAid: 'Flush eyes/skin 15 min; fresh air immediately.' },
    { id: 'h2o2', name: 'Hydrogen Peroxide (H₂O₂ 30%)', sig: 'DANGER', ghs: 'Oxidizer / Corrosive (GHS03, GHS05)', ppe: 'Goggles, face shield, nitrile gloves', firstAid: 'Flush skin/eyes 15 min; store away from organics & heat.' },
    { id: 'ch3cooh', name: 'Acetic Acid (Glacial CH₃COOH)', sig: 'DANGER', ghs: 'Flammable / Corrosive (GHS02, GHS05)', ppe: 'Splash goggles, gloves, fume hood', firstAid: 'Rinse 15 min with water; move to fresh air.' },
    { id: 'ch3oh', name: 'Methanol (CH₃OH)', sig: 'DANGER', ghs: 'Flammable / Toxic (GHS02, GHS06, GHS08)', ppe: 'Fume hood, nitrile gloves, safety glasses', firstAid: 'URGENT medical care if swallowed or inhaled.' },
    { id: 'koh', name: 'Potassium Hydroxide (KOH)', sig: 'DANGER', ghs: 'Corrosive (GHS05)', ppe: 'Splash goggles, heavy gloves, lab coat', firstAid: 'Flush with water 20 min; exothermic dissolution!' },
    { id: 'agno3', name: 'Silver Nitrate (AgNO₃)', sig: 'DANGER', ghs: 'Oxidizer / Corrosive / Env (GHS03, GHS05, GHS09)', ppe: 'Goggles, gloves (stains skin black)', firstAid: 'Flush 15 min with water; dispose as heavy metal waste.' },
    { id: 'nacl', name: 'Sodium Chloride (NaCl)', sig: 'INFO', ghs: 'Non-hazardous (Standard Lab Salt)', ppe: 'Basic safety glasses', firstAid: 'Rinse eyes if dust enters.' },
  ];

  function exportSessionReport() {
    let eln = null;
    try { eln = JSON.parse(localStorage.getItem('space_amr_eln_v31') || 'null'); } catch (_) {}
    const now = new Date().toLocaleString();
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Space Amr v4.1 Session Report</title>
      <style>body{font-family:system-ui,sans-serif;max-width:860px;margin:28px auto;padding:0 20px;line-height:1.6;color:#0f172a}
      h1{margin:0;color:#1d4ed8} .meta{font-size:13px;color:#475569;margin-bottom:18px}
      .card{border:1px solid #cbd5e1;border-radius:12px;padding:14px 16px;margin:14px 0;background:#f8fafc}
      pre{background:#fff;border:1px solid #e2e8f0;padding:10px;border-radius:8px;white-space:pre-wrap;font-size:13px}</style></head>
      <body><h1>Space Amr v4.1 — Lab & Engineering Report</h1>
      <div class="meta">Generated: ${now} · Offline Free Suite</div>
      <div class="card"><h3>Electronic Lab Notebook (ELN)</h3>${
        eln ? `<p><b>Title:</b> ${escapeHtml(eln.title || '—')} | <b>Date:</b> ${escapeHtml(eln.date || '—')} | <b>Chemist:</b> ${escapeHtml(eln.author || '—')}</p>
               <p><b>Theoretical Yield:</b> ${Number(eln.theo || 0).toFixed(3)} g | <b>Actual Yield:</b> ${escapeHtml(eln.actualYield || '—')} g | <b>% Yield:</b> ${Number(eln.pct || 0).toFixed(1)}%</p>
               <pre>${escapeHtml(eln.notes || 'No notes saved.')}</pre>`
            : `<p>No saved ELN session yet. Open <b>MS & ELN Pro</b> to save your experiment data.</p>`
      }</div>
      <div class="card"><h3>Active Space Amr v4.1 Modules</h3>
      <p>Curve Fitter · IR & ¹H NMR · MS & ELN Pro · Distillation (McCabe–Thiele) · Reactor & HX · Flowsheet EOS · Python Lab (No-Code + WASM) · Math & Balance (Exact RREF + Stoichiometry) · Analytical Suite (Titration, HPLC/GC, Ksp) · Thermo/VLE/Pipe Pro · SDS/GHS Quick Sheet.</p></div>
      <p style="font-size:12px;color:#64748b;text-align:center;">Space Amr v4.1 — Free Forever & 100% Offline</p></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
    return html;
  }

  function injectStyles() {
    if (document.getElementById('saSdsStyle')) return;
    const st = document.createElement('style');
    st.id = 'saSdsStyle';
    st.textContent = `
      #saSdsModal{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);padding:14px;}
      #saSdsCard{width:min(820px,96vw);max-height:92vh;overflow:auto;border-radius:16px;padding:18px 20px;background:#111827;color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:inherit;}
      body.light-theme #saSdsCard{background:#ffffff;color:#0f172a;border-color:#cbd5e1;}
      #saSdsCard select{width:100%;box-sizing:border-box;border-radius:9px;padding:8px 10px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#e2e8f0;font-size:13px;}
      body.light-theme #saSdsCard select{background:#f8fafc;color:#0f172a;border-color:#cbd5e1;}
      #saSdsCard .sd-btn{padding:7px 12px;border-radius:9px;border:1px solid rgba(244,63,94,0.5);background:#e11d48;color:#fff;font-weight:700;font-size:12px;cursor:pointer;}
      #saSdsCard .sd-btn.sec{background:transparent;color:inherit;border-color:rgba(148,163,184,0.4);}
      #saSdsCard .sd-box{padding:12px 14px;border-radius:10px;border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.45);font-size:13px;line-height:1.6;margin-top:10px;}
      body.light-theme #saSdsCard .sd-box{background:#f1f5f9;}
      @media(max-width:640px){#saSdsCard{width:97vw;padding:13px;}}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    injectStyles();
    let m = document.getElementById('saSdsModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'saSdsModal';
    m.innerHTML = `
      <div id="saSdsCard" role="dialog" aria-label="SDS Safety Cards and Session Report">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:16px;font-weight:800;">🛡️ SDS Safety & Full Report <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#e11d48;color:#fff;vertical-align:middle;">GHS · Print</span></div>
            <div style="font-size:12px;opacity:.75;">Instant offline safety quick sheets (GHS, PPE, First Aid) + one-click full session report.</div>
          </div>
          <button type="button" class="sd-btn sec" id="saSdClose">✕</button>
        </div>
        <div style="margin-top:12px;">
          <select id="sdSel">${SDS_DB.map((c, i) => `<option value="${i}">${c.name}</option>`).join('')}</select>
          <div id="sdOut" class="sd-box"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
            <button type="button" class="sd-btn" id="sdPrintCard">🖨 Print Safety Card</button>
            <button type="button" class="sd-btn sec" id="sdFullRep">📄 Export Full Session Report</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
    const g = s => m.querySelector(s);
    m.addEventListener('click', e => { if (e.target === m) m.style.display = 'none'; });
    g('#saSdClose').onclick = () => { m.style.display = 'none'; };
    function render() {
      const c = SDS_DB[Number(g('#sdSel').value) || 0];
      g('#sdOut').innerHTML = `<div style="font-size:15px;font-weight:800;margin-bottom:4px;">${c.name} <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#e11d48;color:#fff;">${c.sig}</span></div>
        <div><b>GHS Hazard:</b> ${c.ghs}</div>
        <div><b>Required PPE:</b> ${c.ppe}</div>
        <div><b>First Aid:</b> ${c.firstAid}</div>`;
    }
    g('#sdSel').onchange = render;
    g('#sdPrintCard').onclick = () => {
      const c = SDS_DB[Number(g('#sdSel').value) || 0];
      const w = window.open('', '_blank');
      if (w) { w.document.write(`<html><head><title>SDS: ${c.name}</title><style>body{font-family:sans-serif;padding:24px;line-height:1.7}</style></head><body><h1>${c.name} (${c.sig})</h1><p><b>GHS:</b> ${c.ghs}</p><p><b>PPE:</b> ${c.ppe}</p><p><b>First Aid:</b> ${c.firstAid}</p></body></html>`); w.document.close(); w.print(); }
    };
    g('#sdFullRep').onclick = exportSessionReport;
    render();
    return m;
  }

  window.SPACE_AMR_SAFETY4 = {
    openModal() { ensureModal().style.display = 'flex'; },
    exportSessionReport, escapeHtml, SDS_DB
  };
})();
