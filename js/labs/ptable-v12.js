// Space Amr v1.2 — Bilingual EN/AR, Element Card PNG Export & Compare Bar Chart
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_PTV12 = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  const AR_NAMES = {"1": "هيدروجين", "2": "هيليوم", "3": "ليثيوم", "4": "بيريليوم", "5": "بورون", "6": "كربون", "7": "نيتروجين", "8": "أكسجين", "9": "فلور", "10": "نيون", "11": "صوديوم", "12": "مغنيسيوم", "13": "ألومنيوم", "14": "سيليكون", "15": "فسفور", "16": "كبريت", "17": "كلور", "18": "أرغون", "19": "بوتاسيوم", "20": "كالسيوم", "21": "سكانديوم", "22": "تيتانيوم", "23": "فاناديوم", "24": "كروم", "25": "منغنيز", "26": "حديد", "27": "كوبالت", "28": "نيكل", "29": "نحاس", "30": "زنك", "31": "غاليوم", "32": "جرمانيوم", "33": "زرنيخ", "34": "سيلينيوم", "35": "بروم", "36": "كريبتون", "37": "روبيديوم", "38": "سترونشيوم", "39": "إتريوم", "40": "زركونيوم", "41": "نيوبيوم", "42": "موليبدينوم", "43": "تكنيشيوم", "44": "روثينيوم", "45": "روديوم", "46": "بلاديوم", "47": "فضة", "48": "كادميوم", "49": "إنديوم", "50": "قصدير", "51": "إثمد (أنتيمون)", "52": "تيلوريوم", "53": "يود", "54": "زينون", "55": "سيزيوم", "56": "باريوم", "57": "لانثانوم", "58": "سيريوم", "59": "براسوديميوم", "60": "نيوديميوم", "61": "بروميثيوم", "62": "ساماريوم", "63": "يوروبيوم", "64": "غادولينيوم", "65": "تربيوم", "66": "ديسبروسيوم", "67": "هولميوم", "68": "إربيوم", "69": "ثوليوم", "70": "إتربيوم", "71": "لوتيتيوم", "72": "هافنيوم", "73": "تانتالوم", "74": "تنجستن", "75": "رينيوم", "76": "أوزميوم", "77": "إريديوم", "78": "بلاتين", "79": "ذهب", "80": "زئبق", "81": "ثاليوم", "82": "رصاص", "83": "بزموت", "84": "بولونيوم", "85": "أستاتين", "86": "رادون", "87": "فرانسيوم", "88": "راديوم", "89": "أكتينيوم", "90": "ثوريوم", "91": "بروتكتينيوم", "92": "يورانيوم", "93": "نبتونيوم", "94": "بلوتونيوم", "95": "أمريسيوم", "96": "كوريوم", "97": "بركليوم", "98": "كاليفورنيوم", "99": "أينشتاينيوم", "100": "فرميوم", "101": "مندليفيوم", "102": "نوبليوم", "103": "لورنسيوم", "104": "رذرفورديوم", "105": "دوبنيوم", "106": "سيبورغيوم", "107": "بوريوم", "108": "هاسيوم", "109": "مايتنريوم", "110": "دارمشتاتيوم", "111": "رونتجينيوم", "112": "كوبرنيسيوم", "113": "نيهونيوم", "114": "فليروفيوم", "115": "موسكوفيوم", "116": "ليفرموريوم", "117": "تينيسين", "118": "أوغانيسون"};

  const I18N = {
    en: {
      cardPng: '🖼️ Card PNG',
      langBtn: 'عربي',
      compareTitle: 'Visual Comparison (A vs B)',
      mass: 'Atomic Mass',
      en: 'Electronegativity',
      mp: 'Melting Point (K)',
      tox: 'Toxicity (1–5)',
      tabs: { overview:'Overview & Bohr', safety:'Safety & Reactivity', isotopes:'Isotopes & Uses', trends:'Trends Chart', code:'Code (6 Langs)' }
    },
    ar: {
      cardPng: '🖼️ بطاقة PNG',
      langBtn: 'English',
      compareTitle: 'مقارنة بصرية (A مقابل B)',
      mass: 'الكتلة الذرية',
      en: 'الكهرسالبية',
      mp: 'نقطة الانصهار (K)',
      tox: 'السمّية (1–5)',
      tabs: { overview:'نظرة عامة وبوهر', safety:'الأمان والتفاعلية', isotopes:'النظائر والاستخدامات', trends:'اتجاهات العناصر', code:'الكود (6 لغات)' }
    }
  };

  function getArName(z) { return AR_NAMES[z] || ''; }

  function renderCompareBarsSVG(elA, pA, elB, pB, lang) {
    if (!elA || !elB) return '';
    const L = I18N[lang === 'ar' ? 'ar' : 'en'];
    const metrics = [
      [L.mass, elA.m || 0, elB.m || 0, 300],
      [L.en, elA.en || 0, elB.en || 0, 4.1],
      [L.mp, elA.mp || 0, elB.mp || 0, 4000],
      [L.tox, pA.toxLevel || 1, pB.toxLevel || 1, 5]
    ];
    const W = 460, rowH = 34, H = 26 + metrics.length * rowH;
    const rows = metrics.map(([lbl, a, b, mx], i) => {
      const y = 26 + i * rowH;
      const wa = Math.max(4, Math.min(180, (a / mx) * 180));
      const wb = Math.max(4, Math.min(180, (b / mx) * 180));
      return `
        <text x="8" y="${y + 12}" fill="currentColor" font-size="11" font-weight="600">${lbl}</text>
        <rect x="135" y="${y}" width="${wa.toFixed(1)}" height="10" rx="3" fill="#3b82f6"/>
        <text x="${(140 + wa).toFixed(1)}" y="${y + 9}" fill="currentColor" font-size="10">${a}</text>
        <rect x="135" y="${y + 13}" width="${wb.toFixed(1)}" height="10" rx="3" fill="#a855f7"/>
        <text x="${(140 + wb).toFixed(1)}" y="${y + 22}" fill="currentColor" font-size="10">${b}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:520px;display:block;margin:8px 0;border:1px solid var(--border);border-radius:10px;padding:6px;">
      <text x="8" y="15" fill="currentColor" font-size="11.5" font-weight="700">${L.compareTitle} — 🟦 ${elA.s} vs 🟪 ${elB.s}</text>
      ${rows}
    </svg>`;
  }

  function exportElementCardPNG(el, p) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 640;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1200, 640);
    grad.addColorStop(0, '#150f26'); grad.addColorStop(0.55, '#1e1b4b'); grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1200, 640);

    // Card frame
    ctx.strokeStyle = 'rgba(96,165,250,0.45)'; ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 1152, 592);

    // Brand badge
    ctx.fillStyle = '#60a5fa'; ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('SPACE AMR · PERIODIC TABLE ENCYCLOPEDIA PRO', 56, 70);

    // Big symbol box
    ctx.fillStyle = 'rgba(37,99,235,0.22)';
    ctx.fillRect(56, 108, 250, 260);
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2.5;
    ctx.strokeRect(56, 108, 250, 260);
    ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(`Z = ${el.z}`, 76, 152);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 116px system-ui, sans-serif';
    ctx.fillText(el.s, 76, 278);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(`${el.m} g/mol`, 76, 336);

    // Element names (EN + AR)
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText(el.n, 344, 168);
    ctx.fillStyle = '#93c5fd'; ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(AR_NAMES[el.z] || '', 344, 218);

    // Key properties
    ctx.fillStyle = '#e2e8f0'; ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(`Category: ${el.c}   |   Block: ${p.block}-block   |   Period: ${p.period}`, 344, 272);
    ctx.fillText(`Config: ${p.subshellConfig}`, 344, 312);
    ctx.fillText(`Electronegativity: ${el.en ?? '—'}   |   Oxidation: ${p.ox}   |   Shells: [${p.shells.join(', ')}]`, 344, 352);

    // Divider
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(56, 405); ctx.lineTo(1144, 405); ctx.stroke();

    // Safety & Reactivity
    const sigCol = p.signal === 'DANGER' ? '#ef4444' : (p.signal === 'WARNING' ? '#f59e0b' : '#22c55e');
    ctx.fillStyle = sigCol;
    ctx.fillRect(56, 428, 175, 38);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`GHS: ${p.signal}`, 76, 454);

    ctx.fillStyle = '#f8fafc'; ctx.font = '21px system-ui, sans-serif';
    ctx.fillText(`Toxicity: ${p.tox} (${p.toxLevel}/5)   |   Radioactive: ${p.radioactive ? 'Yes' : 'No'}`, 255, 454);
    ctx.fillStyle = '#a7f3d0'; ctx.font = '19px system-ui, sans-serif';
    ctx.fillText(`Reacts With: ${String(p.reacts).slice(0, 96)}`, 56, 506);
    ctx.fillStyle = '#fecaca';
    ctx.fillText(`Avoid: ${String(p.avoid).slice(0, 102)}`, 56, 542);

    ctx.fillStyle = '#94a3b8'; ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(`Ref: https://pubchem.ncbi.nlm.nih.gov/element/${el.z}   ·   Generated by Space Amr v1.2`, 56, 588);

    canvas.toBlob(blob => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `SpaceAmr_${el.z}_${el.s}_Card.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1200);
    });
  }

  function initV12() {
    const bar = document.getElementById('ptProToolbar');
    if (!bar || document.getElementById('ptV12CardBtn')) return;
    let lang = (document.documentElement.dir === 'rtl') ? 'ar' : 'en';

    const row = bar.firstElementChild;
    const pngBtn = document.createElement('button');
    pngBtn.id = 'ptV12CardBtn'; pngBtn.type = 'button'; pngBtn.className = 'btn-mini';
    pngBtn.textContent = I18N[lang].cardPng;
    pngBtn.onclick = () => {
      const el = window.__lastPtEl || (typeof PT_DATA !== 'undefined' ? PT_DATA[0] : null);
      if (el && window.SPACE_AMR_PTPRO) exportElementCardPNG(el, window.SPACE_AMR_PTPRO.getProfile(el));
    };
    row.appendChild(pngBtn);

    const langBtn = document.createElement('button');
    langBtn.id = 'ptV12LangBtn'; langBtn.type = 'button'; langBtn.className = 'btn-mini';
    langBtn.textContent = I18N[lang].langBtn;
    langBtn.onclick = () => {
      lang = lang === 'en' ? 'ar' : 'en';
      pngBtn.textContent = I18N[lang].cardPng;
      langBtn.textContent = I18N[lang].langBtn;
      const ptDetail = document.getElementById('ptDetail');
      if (ptDetail) {
        const tabMap = I18N[lang].tabs;
        ptDetail.querySelectorAll('.pt-tab').forEach(b => {
          if (tabMap[b.dataset.tab]) b.textContent = tabMap[b.dataset.tab];
        });
        const titleEl = ptDetail.querySelector('strong');
        if (titleEl && window.__lastPtEl) {
          const el = window.__lastPtEl;
          const ar = AR_NAMES[el.z] ? ` · ${AR_NAMES[el.z]}` : '';
          titleEl.textContent = `${el.z} · ${el.s} — ${el.n}${lang === 'ar' ? ar : ''}`;
        }
      }
    };
    row.appendChild(langBtn);

    // Augment Compare table with visual SVG bar chart when Pin A/B clicked
    let lastA = null, lastB = null;
    const hookPin = (id, slot) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', () => {
        if (!window.__lastPtEl) return;
        if (slot === 'A') lastA = window.__lastPtEl;
        else lastB = window.__lastPtEl;
        setTimeout(() => {
          const box = document.getElementById('ptCompare');
          if (box && lastA && lastB && window.SPACE_AMR_PTPRO) {
            let holder = document.getElementById('ptCmpChart');
            if (!holder) {
              holder = document.createElement('div');
              holder.id = 'ptCmpChart';
              box.appendChild(holder);
            }
            holder.innerHTML = renderCompareBarsSVG(
              lastA, window.SPACE_AMR_PTPRO.getProfile(lastA),
              lastB, window.SPACE_AMR_PTPRO.getProfile(lastB),
              lang
            );
          }
        }, 20);
      });
    };
    hookPin('ptPinA', 'A');
    hookPin('ptPinB', 'B');
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(initV12, 160));
    else setTimeout(initV12, 160);
  }

  return { AR_NAMES, getArName, renderCompareBarsSVG, exportElementCardPNG };
});
