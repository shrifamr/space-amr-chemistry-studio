// Space Amr — Fundamental Scientific Constants Reference (Zero-CPU)
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_DRILL = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  const CONSTANTS = [
    { sym: 'R',   name: 'Ideal Gas Constant',      val: '8.314462618', unit: 'J/(mol·K)' },
    { sym: 'R',   name: 'Gas Constant (L·atm)',    val: '0.082057366', unit: 'L·atm/(mol·K)' },
    { sym: 'Nₐ',  name: 'Avogadro Constant',       val: '6.02214076e23', unit: 'mol⁻¹' },
    { sym: 'F',   name: 'Faraday Constant',        val: '96485.33212', unit: 'C/mol' },
    { sym: 'h',   name: 'Planck Constant',         val: '6.62607015e-34', unit: 'J·s' },
    { sym: 'c',   name: 'Speed of Light',          val: '2.99792458e8', unit: 'm/s' },
    { sym: 'k_B', name: 'Boltzmann Constant',      val: '1.380649e-23', unit: 'J/K' },
    { sym: 'σ',   name: 'Stefan–Boltzmann',        val: '5.670374419e-8', unit: 'W/(m²·K⁴)' },
    { sym: 'K_w', name: 'Water Auto-ionization',   val: '1.0e-14', unit: 'M² (at 25 °C)' },
    { sym: 'g',   name: 'Standard Gravity',        val: '9.80665', unit: 'm/s²' },
    { sym: 'V_m', name: 'Molar Gas Volume (STP)',  val: '22.414', unit: 'L/mol' },
    { sym: 'P°',  name: 'Standard Atmosphere',     val: '101325', unit: 'Pa' }
  ];

  function openModal() {
    let ov = document.getElementById('saDrillModal');
    if (ov) { ov.style.display = 'flex'; return; }
    ov = document.createElement('div');
    ov.id = 'saDrillModal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(2,6,23,0.72);display:flex;align-items:center;justify-content:center;padding:14px;';
    ov.innerHTML = `<div style="width:min(720px,100%);max-height:90vh;overflow-y:auto;background:#0f172a;color:#f1f5f9;border:1px solid rgba(96,165,250,0.45);border-radius:14px;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;font-size:1.15rem;">📐 Fundamental Constants Reference</h2>
        <button id="saDrClose" class="btn-mini" type="button">✕ Close</button>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
        <thead><tr style="border-bottom:1px solid rgba(148,163,184,0.3);text-align:left;">
          <th style="padding:6px;">Symbol</th><th style="padding:6px;">Constant</th><th style="padding:6px;">Value</th><th style="padding:6px;">Unit</th><th></th>
        </tr></thead><tbody>
        ${CONSTANTS.map((c, i) => `<tr style="border-bottom:1px solid rgba(148,163,184,0.16);">
          <td style="padding:6px;font-weight:700;color:#60a5fa;">${c.sym}</td>
          <td style="padding:6px;">${c.name}</td>
          <td style="padding:6px;font-family:ui-monospace,monospace;">${c.val}</td>
          <td style="padding:6px;opacity:0.8;">${c.unit}</td>
          <td style="padding:6px;"><button type="button" class="btn-mini dr-cp" data-i="${i}">Copy</button></td>
        </tr>`).join('')}</tbody></table>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if (e.target === ov) ov.style.display = 'none'; };
    document.getElementById('saDrClose').onclick = () => ov.style.display = 'none';
    ov.querySelectorAll('.dr-cp').forEach(b => b.onclick = () => {
      navigator.clipboard?.writeText(CONSTANTS[+b.dataset.i].val);
      b.textContent = '✓'; setTimeout(() => b.textContent = 'Copy', 900);
    });
  }

  function initDockBtn() {
    const dock = document.getElementById('saV2Dock');
    if (!dock || document.getElementById('saDrDockBtn')) return;
    const b = document.createElement('button');
    b.id = 'saDrDockBtn'; b.type = 'button'; b.textContent = '📐 Constants';
    b.style.cssText = 'padding:7px 11px;border-radius:999px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid rgba(96,165,250,0.45);background:rgba(15,23,42,0.92);color:#e0f2fe;touch-action:manipulation;';
    b.onclick = openModal;
    dock.appendChild(b);
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initDockBtn, 250));
    else setTimeout(initDockBtn, 250);
  }

  return { CONSTANTS, openModal };
});
