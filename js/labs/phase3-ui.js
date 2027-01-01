// Space Amr — Phase 3 UI: IAPWS Steam Table, Antoine & Darcy-Weisbach Workbench
(function initPhase3UI() {
  const T = window.SPACE_AMR_THERMO;
  const panel = document.getElementById('panel-hxflow');
  if (!T || !panel || document.getElementById('p3SteamCard')) return;

  const card = document.createElement('div');
  card.id = 'p3SteamCard';
  card.className = 'card';
  card.style.gridColumn = '1 / -1';
  card.innerHTML = `
    <h2>Process Thermodynamics &amp; Steam Tables (IAPWS-97 · Antoine · Darcy–Weisbach)</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px;">
      <div>
        <strong style="font-size:12.5px;">Saturated Steam Table (0.01 – 370 °C)</strong>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px;">
          <label style="font-size:12px;">T (°C):</label>
          <input type="number" id="p3SteamT" value="150" min="0.01" max="370" step="5" style="width:88px;" />
        </div>
        <div id="p3SteamOut" style="margin-top:8px;padding:10px;border-radius:8px;border:1px solid var(--border);font-family:ui-monospace,monospace;font-size:12px;line-height:1.6;"></div>
      </div>
      <div>
        <strong style="font-size:12.5px;">Antoine Vapor Pressure (10 Solvents)</strong>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
          <select id="p3AntComp" style="flex:1;min-width:120px;font-size:12px;">
            ${Object.keys(T.ANTOINE).map(k => `<option value="${k}">${k}</option>`).join('')}
          </select>
          <input type="number" id="p3AntT" value="60" step="5" style="width:78px;" title="Temperature °C" />
        </div>
        <div id="p3AntOut" style="margin-top:8px;padding:10px;border-radius:8px;border:1px solid var(--border);font-family:ui-monospace,monospace;font-size:12px;line-height:1.6;"></div>
      </div>
      <div>
        <strong style="font-size:12.5px;">Colebrook / Darcy–Weisbach ΔP (Steel Pipe)</strong>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px;font-size:11.5px;">
          <label>v (m/s)<input type="number" id="p3V" value="2.0" step="0.2" /></label>
          <label>D (mm)<input type="number" id="p3D" value="50" step="5" /></label>
          <label>L (m)<input type="number" id="p3L" value="40" step="5" /></label>
          <label>ρ (kg/m³)<input type="number" id="p3Rho" value="997" step="10" /></label>
        </div>
        <div id="p3PipeOut" style="margin-top:8px;padding:10px;border-radius:8px;border:1px solid var(--border);font-family:ui-monospace,monospace;font-size:12px;line-height:1.6;"></div>
      </div>
    </div>
  `;
  panel.appendChild(card);

  function updSteam() {
    const s = T.steamSatT(parseFloat(document.getElementById('p3SteamT').value) || 100);
    document.getElementById('p3SteamOut').innerHTML =
      `P_sat = <strong>${s.P_bar.toFixed(3)} bar</strong> (${s.P_kPa.toFixed(1)} kPa)<br/>` +
      `h_f = ${s.h_f.toFixed(1)} | h_g = ${s.h_g.toFixed(1)} | h_fg = <strong>${s.h_fg.toFixed(1)} kJ/kg</strong><br/>` +
      `v_g = ${s.v_g.toFixed(4)} m³/kg | s_f = ${s.s_f.toFixed(3)} | s_g = ${s.s_g.toFixed(3)}`;
  }
  function updAnt() {
    const comp = document.getElementById('p3AntComp').value;
    const t = parseFloat(document.getElementById('p3AntT').value) || 25;
    const r = T.antoineP(comp, t);
    document.getElementById('p3AntOut').innerHTML =
      `<strong>${comp}</strong> @ ${t} °C<br/>` +
      `P_sat = <strong>${r.P_kPa.toFixed(2)} kPa</strong> (${r.P_bar.toFixed(4)} bar)<br/>` +
      `${r.P_mmHg.toFixed(1)} mmHg · ${r.P_atm.toFixed(4)} atm`;
  }
  function updPipe() {
    const v = Math.max(0.01, parseFloat(document.getElementById('p3V').value) || 2);
    const D = Math.max(0.001, (parseFloat(document.getElementById('p3D').value) || 50) / 1000);
    const L = Math.max(0.1, parseFloat(document.getElementById('p3L').value) || 40);
    const rho = Math.max(0.1, parseFloat(document.getElementById('p3Rho').value) || 997);
    const r = T.darcyPressureDrop(rho, 0.00089, v, D, L, 0.000045);
    document.getElementById('p3PipeOut').innerHTML =
      `Re = <strong>${r.Re.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong> (${r.regime})<br/>` +
      `f = ${r.f.toFixed(5)} | ΔP = <strong>${r.dP_kPa.toFixed(2)} kPa</strong><br/>` +
      `Head Loss = ${r.headLoss_m.toFixed(2)} m`;
  }
  document.getElementById('p3SteamT').addEventListener('input', updSteam);
  ['p3AntComp', 'p3AntT'].forEach(id => document.getElementById(id).addEventListener('input', updAnt));
  ['p3V', 'p3D', 'p3L', 'p3Rho'].forEach(id => document.getElementById(id).addEventListener('input', updPipe));
  updSteam(); updAnt(); updPipe();
})();
