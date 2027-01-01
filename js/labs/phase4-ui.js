// Space Amr — Phase 4 UI: GHS Hazard Lookup + Official Report Exports
(function initPhase4UI() {
  const S = window.SPACE_AMR_SAFETY;
  if (!S) return;

  // A) GHS Hazard Card inside #panel-bench
  const bench = document.getElementById('panel-bench');
  if (bench && !document.getElementById('p4GhsCard')) {
    const card = document.createElement('div');
    card.id = 'p4GhsCard';
    card.className = 'card';
    card.style.gridColumn = '1 / -1';
    card.innerHTML = `
      <h2>GHS Hazard Classification &amp; PPE Advisor (Offline 100 Compounds)</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
        <input type="text" id="p4GhsSearch" list="p4GhsList" placeholder="Type compound (e.g. Sulfuric Acid, Benzene, Methanol)..." style="flex:1;min-width:220px;" value="Sulfuric Acid" />
        <datalist id="p4GhsList"></datalist>
        <button class="btn btn-primary" id="p4GhsBtn">Check GHS</button>
      </div>
      <div id="p4GhsOut" style="padding:12px;border-radius:10px;border:1px solid var(--border);font-size:13px;line-height:1.6;"></div>
    `;
    bench.appendChild(card);

    function syncList() {
      const comps = window.SPACE_AMR_DB?.compounds || [];
      const dl = document.getElementById('p4GhsList');
      if (dl && comps.length) dl.innerHTML = comps.map(c => `<option value="${c.name}">${c.formula} — ${c.cas}</option>`).join('');
    }
    function renderGhs() {
      const q = (document.getElementById('p4GhsSearch').value || '').trim().toLowerCase();
      const comps = window.SPACE_AMR_DB?.compounds || [];
      const found = comps.find(c => c.name.toLowerCase() === q || c.formula.toLowerCase() === q) ||
                    comps.find(c => c.name.toLowerCase().includes(q));
      const out = document.getElementById('p4GhsOut');
      if (!comps.length) {
        out.innerHTML = '<span class="hint">Offline compound database loads automatically on HTTP/GitHub Pages (e.g. <code>python3 -m http.server 8000</code>).</span>';
        return;
      }
      if (!found) {
        out.innerHTML = '<span class="hint">Compound not found in offline DB. Try Acetone, HCl, Benzene, or Ethanol.</span>';
        return;
      }
      const g = S.classifyGHS(found.hazards);
      const badgeColor = g.signal === 'DANGER' ? '#dc2626' : (g.signal === 'WARNING' ? '#d97706' : '#059669');
      const badges = g.items.map(it => `<span style="display:inline-block;padding:3px 9px;margin:2px 6px 2px 0;border-radius:999px;font-size:11.5px;border:1px solid ${badgeColor};font-weight:600;">${it.icon} ${it.code} · ${it.hazard}</span>`).join('');
      const hs = g.items.map(it => `<li>${it.h}</li>`).join('');
      const ppe = g.ppe.map(p => `<li>${p}</li>`).join('');
      const pubchemUrl = `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(found.name)}`;
      out.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <div><strong style="font-size:15px;">${found.name}</strong> (<code>${found.formula}</code> · CAS <code>${found.cas}</code> · MW ${found.mw})</div>
          <span style="padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:700;background:${badgeColor};color:#fff;">SIGNAL: ${g.signal}</span>
        </div>
        ${g.safe ? '<p>✅ No high-priority GHS hazard flags listed in local quick database. Always verify official SDS.</p>' :
          `<div style="margin-bottom:8px;">${badges}</div>
           <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
             <div><strong>Hazard Statements:</strong><ul style="margin:4px 0;padding-left:18px;">${hs}</ul></div>
             <div><strong>Recommended PPE:</strong><ul style="margin:4px 0;padding-left:18px;">${ppe}</ul></div>
           </div>`}
        <div style="margin-top:8px;font-size:12px;"><a href="${pubchemUrl}" target="_blank" rel="noopener" style="color:var(--cyan);">Open official PubChem SDS / Safety Sheet ↗</a></div>
      `;
    }
    window.addEventListener('spaceamr:db-ready', () => { syncList(); renderGhs(); });
    document.getElementById('p4GhsBtn').addEventListener('click', renderGhs);
    document.getElementById('p4GhsSearch').addEventListener('change', renderGhs);
    syncList(); renderGhs();
  }

  // B) Official Report Export / Import Bar inside #panel-notebook
  const nb = document.getElementById('panel-notebook');
  if (nb && !document.getElementById('p4ReportBar')) {
    const bar = document.createElement('div');
    bar.id = 'p4ReportBar';
    bar.className = 'card';
    bar.style.gridColumn = '1 / -1';
    bar.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
        <div><strong>Official Report Exports &amp; Backup</strong><div class="hint" style="margin:2px 0 0;">Export your saved Lab Notebook snapshots as Markdown, printable HTML/PDF, or restore from JSON.</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn" id="p4ExpMd">📄 Export Markdown (.md)</button>
          <button class="btn btn-primary" id="p4ExpHtml">🖨 Printable Report (.html)</button>
          <label class="btn" style="cursor:pointer;">📥 Import JSON<input type="file" id="p4ImpJson" accept=".json" style="display:none;" /></label>
        </div>
      </div>
    `;
    nb.appendChild(bar);

    function getEntries() {
      try {
        for (const k of ['spaceAmrNotebook', 'chemLabNotebook', 'labNotebook']) {
          const raw = localStorage.getItem(k);
          if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
        }
      } catch {}
      return [{ title: 'Current Space Amr Snapshot', time: new Date().toLocaleString(), summary: 'Saved from active lab studio session.' }];
    }
    document.getElementById('p4ExpMd').addEventListener('click', () => {
      const md = S.toMarkdownReport('Space Amr — Lab Notebook Report', getEntries());
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
      a.download = 'space_amr_lab_report.md'; a.click();
    });
    document.getElementById('p4ExpHtml').addEventListener('click', () => {
      const rep = S.toHtmlReport('Space Amr — Lab Notebook Report', getEntries());
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([rep], { type: 'text/html' }));
      a.download = 'space_amr_lab_report.html'; a.click();
    });
    document.getElementById('p4ImpJson').addEventListener('change', e => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(String(r.result));
          if (!Array.isArray(data)) throw new Error('Expected a JSON array of notebook entries.');
          localStorage.setItem('chemLabNotebook', JSON.stringify(data));
          alert(`Imported ${data.length} Lab Notebook entries. Refresh the page to view all restored notes.`);
        } catch (err) { alert('Import failed: ' + err.message); }
      };
      r.readAsText(f);
    });
  }
})();
