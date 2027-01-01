const I18N = {
      en: {
        title: "Space Amr",
        subtitle: "Industrial Chemistry, Petroleum, Process & Simulation Studio — Offline & Instant",
        exportCsv: "Export CSV",
        tabPetroleum: "🛢️ Petroleum & Refinery",
        tabVle: "🌡️ Antoine & VLE",
        tabKinetics: "⚡ Kinetics & Arrhenius",
        tabReactor: "🏭 CSTR vs PFR",
        tabThermo: "🔥 Thermo & Carnot",
        tabTitration: "🧪 Titration",
        tabRealGas: "💨 Real Gas P–V",
        tabSpeciation: "📊 Polyprotic pH",
        tabIndustrial: "🎯 Uncertainty & Water",
        tabTools: "⚗️ Formula & Units",
        tabElectro: "🔋 Electrochem & Nernst",
        tabSpectro: "🌈 Beer–Lambert & UV",
        tabOrganic: "🧬 Organic & Green",
        tabSolubility: "💎 Buffers & Ksp",
        tabQuantum: "⚛️ Quantum & Spectra",
        tabMaxwell: "📈 Maxwell & Safety",
        tabPtable: "🧬 Periodic Table (118)",
        tabBalancer: "⚖️ Equation Balancer",
        tabNotebook: "📒 Lab Notebook",
        saveSnap: "📌 Save Snapshot",
        langBtn: "العربية"
      },
      ar: {
        title: "Space Amr",
        subtitle: "بيئة مفتوحة المصدر للكيمياء وهندسة العمليات · تعمل من أي مكان",
        exportCsv: "تصدير CSV",
        tabPetroleum: "🛢️ البترول والتكرير",
        tabVle: "🌡️ أنطوان والتقطير",
        tabKinetics: "⚡ الحركية وأرينيوس",
        tabReactor: "🏭 مفاعلات CSTR وPFR",
        tabThermo: "🔥 الديناميكا وكارنو",
        tabTitration: "🧪 المعايرة",
        tabRealGas: "💨 الغازات الحقيقية",
        tabSpeciation: "📊 توزيع الأحماض",
        tabIndustrial: "🎯 الخطأ والمياه",
        tabTools: "⚗️ الكتلة والوحدات",
        tabElectro: "🔋 الكهروكيمياء ونرنست",
        tabSpectro: "🌈 بير لامبرت والطيف",
        tabOrganic: "🧬 العضوية والخضراء",
        tabSolubility: "💎 المحاليل المنظمة وKsp",
        tabQuantum: "⚛️ الكم والأطياف",
        tabMaxwell: "📈 ماكسويل والسلامة",
        tabPtable: "🧬 الجدول الدوري (118)",
        tabBalancer: "⚖️ وزن المعادلات",
        tabNotebook: "📒 دفتر التجارب",
        saveSnap: "📌 حفظ لقطة",
        langBtn: "English"
      }
    };
    let lang = "en", activeTab = "petroleum", lastCsv = { name: "chemlab.csv", text: "" };

    langBtn.onclick = () => {
      lang = lang === "en" ? "ar" : "en";
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
      document.querySelectorAll("[data-i18n]").forEach(el => {
        if (I18N[lang][el.dataset.i18n]) el.textContent = I18N[lang][el.dataset.i18n];
      });
      langBtn.textContent = I18N[lang].langBtn;
      redrawActive();
    };
    exportBtn.onclick = () => {
      if (!lastCsv.text) return;
      const blob = new Blob([lastCsv.text], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = lastCsv.name; a.click();
    };
    document.querySelectorAll(".tab").forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.dataset.tab;
        document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === `panel-${activeTab}`));
        redrawActive();
      };
    });

    function setupCanvas(canvas) {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width || 700), h = Math.max(250, rect.height || 340);
      canvas.width = w * dpr; canvas.height = h * dpr;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      return { ctx, w, h };
    }
    function drawAxes(ctx, w, h, pad, xMin, xMax, yMin, yMax, xLabel, yLabel) {
      const pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
      ctx.strokeStyle = "#1c2b3d"; ctx.lineWidth = 1; ctx.font = "11px Inter, Segoe UI, sans-serif"; ctx.fillStyle = "#7f94ad";
      for (let i = 0; i <= 5; i++) {
        const y = pad.t + (ph * i) / 5;
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
        const val = yMax - ((yMax - yMin) * i) / 5;
        ctx.textAlign = "right"; ctx.fillText(Math.abs(val) >= 100 ? val.toFixed(0) : val.toFixed(1), pad.l - 8, y + 4);
      }
      for (let i = 0; i <= 5; i++) {
        const x = pad.l + (pw * i) / 5;
        ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, h - pad.b); ctx.stroke();
        const val = xMin + ((xMax - xMin) * i) / 5;
        ctx.textAlign = "center"; ctx.fillText(Math.abs(val) >= 10 ? val.toFixed(1) : val.toFixed(2), x, h - pad.b + 17);
      }
      ctx.strokeStyle = "#334861"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b); ctx.stroke();
      ctx.fillStyle = "#9db0c7"; ctx.textAlign = "center"; ctx.fillText(xLabel, pad.l + pw / 2, h - 6);
      ctx.save(); ctx.translate(14, pad.t + ph / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yLabel, 0, 0); ctx.restore();
      return { sx: x => pad.l + ((x - xMin) / (xMax - xMin || 1)) * pw, sy: y => pad.t + ((yMax - y) / (yMax - yMin || 1)) * ph };
    }
    function plotLine(ctx, xs, ys, sx, sy, color, width = 2.5, dash = []) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
      ctx.beginPath();
      xs.forEach((x, i) => { const px = sx(x), py = sy(ys[i]); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
      ctx.stroke(); ctx.restore();
    }

    // 1. PETROLEUM & REFINERY
    function drawPetroleum() {
      const a1 = +pApi1.value, v1 = +pV1.value, a2 = +pApi2.value, v2 = +pV2.value;
      const tanV = +pTanV.value, tanN = +pTanN.value, tanM = +pTanM.value;
      pApi1Val.textContent = `${a1.toFixed(1)}°`; pV1Val.textContent = `${v1}`;
      pApi2Val.textContent = `${a2.toFixed(1)}°`; pV2Val.textContent = `${v2}`;
      pTanVVal.textContent = `${tanV.toFixed(1)} mL`; pTanNVal.textContent = tanN.toFixed(2); pTanMVal.textContent = `${tanM.toFixed(1)} g`;

      const sg1 = 141.5 / (a1 + 131.5), sg2 = 141.5 / (a2 + 131.5);
      const bSg = (sg1 * v1 + sg2 * v2) / (v1 + v2);
      const bApi = 141.5 / bSg - 131.5;
      const tan = (tanV * tanN * 56.1) / tanM;

      pBlendApi.textContent = `${bApi.toFixed(2)} °API`;
      pGrade.textContent = bApi >= 31.1 ? "Light Crude" : (bApi >= 22.3 ? "Medium Crude" : "Heavy Crude");
      pBlendSg.textContent = bSg.toFixed(4);
      pDensity.textContent = `${(bSg * 999.0).toFixed(1)} kg/m³`;
      pTan.textContent = `${tan.toFixed(2)} mg KOH/g`;
      pTanGrade.textContent = tan < 0.5 ? "Low-acid (sweet)" : (tan < 1.0 ? "Moderate TAN" : "High-acid (corrosive)");
      pTotV.textContent = `${v1 + v2}`;

      const sgs = [], apis = [];
      for (let sg = 0.72; sg <= 1.02; sg += 0.01) { sgs.push(sg); apis.push(141.5 / sg - 131.5); }
      const { ctx, w, h } = setupCanvas(petroCanvas);
      const pad = { l: 50, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0.72, 1.02, 5, 68, "Specific Gravity SG₆₀°F", "API Gravity (°API)");
      plotLine(ctx, sgs, apis, sx, sy, "#7fa3cc", 2.8);
      [[sg1, a1, "#c49a5c"], [sg2, a2, "#c49a5c"], [bSg, bApi, "#6f9e8c"]].forEach(([x, y, c], i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(sx(x), sy(y), i === 2 ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      });
      lastCsv = { name: "petroleum_blend.csv", text: `Stream,API,SG_60F,Volume_bbl\nStream1,${a1},${sg1.toFixed(5)},${v1}\nStream2,${a2},${sg2.toFixed(5)},${v2}\nBlend,${bApi.toFixed(3)},${bSg.toFixed(5)},${v1+v2}\n` };
    }
    [pApi1, pV1, pApi2, pV2, pTanV, pTanN, pTanM].forEach(el => el.addEventListener("input", drawPetroleum));

    // 2. ANTOINE & VLE
    const ANTOINE = {
      water: [8.07131, 1730.63, 233.426], ethanol: [8.20417, 1642.89, 230.300],
      methanol: [8.08097, 1582.271, 239.726], acetone: [7.02447, 1161.0, 224.0],
      benzene: [6.90565, 1211.033, 220.790], toluene: [6.95464, 1344.8, 219.482],
      hexane: [6.87776, 1171.53, 224.366]
    };
    const psat = (s, T) => { const [A, B, C] = ANTOINE[s]; return Math.pow(10, A - B / (C + T)); };
    const boil = (s, P) => { const [A, B, C] = ANTOINE[s]; return B / (A - Math.log10(P)) - C; };
    function drawVle() {
      const sub = vSub.value, T = +vT.value, P = +vP.value;
      vTVal.textContent = `${T} °C`; vPVal.textContent = `${P} mmHg`;
      const pNow = psat(sub, T), bpNorm = boil(sub, 760), bpOp = boil(sub, P);
      vPsat.textContent = `${pNow.toFixed(1)} mmHg`; vPsatAtm.textContent = `${(pNow / 760).toFixed(3)} atm`;
      vBpNorm.textContent = `${bpNorm.toFixed(1)} °C`; vBpOp.textContent = `${bpOp.toFixed(1)} °C`;
      vState.textContent = pNow >= P ? "Vapor / Boiling" : "Liquid phase";

      const ts = [], ps = [];
      for (let t = 0; t <= 135; t += 2) { ts.push(t); ps.push(psat(sub, t)); }
      const yMax = Math.min(Math.max(...ps, P) * 1.05, 4000);
      const { ctx, w, h } = setupCanvas(vleCanvas);
      const pad = { l: 58, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, 135, 0, yMax, "Temperature (°C)", "Vapor Pressure (mmHg)");
      ctx.save(); ctx.strokeStyle = "rgba(52,211,153,0.5)"; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(pad.l, sy(760)); ctx.lineTo(w - pad.r, sy(760)); ctx.stroke(); ctx.restore();
      plotLine(ctx, ts, ps, sx, sy, "#7fa3cc", 2.8);
      ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(sx(T), sy(Math.min(pNow, yMax)), 6.5, 0, Math.PI * 2); ctx.fill();
      lastCsv = { name: `${sub}_antoine.csv`, text: "T_C,Psat_mmHg\n" + ts.map((t, i) => `${t},${ps[i].toFixed(2)}`).join("\n") };
    }
    [vSub, vT, vP].forEach(el => el.addEventListener("input", drawVle));

    // 3. KINETICS & ARRHENIUS
    function concT(n, a0, k, t) {
      if (Math.abs(n - 1) < 1e-6) return a0 * Math.exp(-k * t);
      return Math.pow(Math.max(Math.pow(a0, 1 - n) + (n - 1) * k * t, 0), 1 / (1 - n));
    }
    function drawKinetics() {
      const n = +kN.value, a0 = +kA0.value, k300 = +kK.value, Ea = +kEa.value, T = +kT.value;
      kNVal.textContent = n.toFixed(1); kA0Val.textContent = `${a0.toFixed(1)} M`; kKVal.textContent = k300.toFixed(2);
      kEaVal.textContent = `${Ea} kJ/mol`; kTVal.textContent = `${T} K`;
      const kEff = k300 * Math.exp(-(Ea * 1000 / 8.31446) * (1 / T - 1 / 300));
      const tHalf = Math.abs(n - 1) < 1e-6 ? Math.LN2 / kEff : (n === 0 ? a0 / (2 * kEff) : (Math.pow(2, n - 1) - 1) / ((n - 1) * kEff * Math.pow(a0, n - 1)));
      kEff.toFixed;
      document.getElementById("kEff").textContent = kEff.toFixed(4);
      kBoost.textContent = `${(kEff / k300).toFixed(2)}× vs 300 K`;
      kHalf.textContent = Number.isFinite(tHalf) ? `${tHalf.toFixed(2)} s` : "—";
      kA20.textContent = concT(n, a0, kEff, 20).toFixed(4);

      const ts = [], yBase = [], yHot = [];
      for (let t = 0; t <= 40; t += 0.5) { ts.push(t); yBase.push(concT(n, a0, k300, t)); yHot.push(concT(n, a0, kEff, t)); }
      const { ctx, w, h } = setupCanvas(kinCanvas);
      const pad = { l: 50, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, 40, 0, a0 * 1.05, "Time t (s)", "Concentration [A] (mol/L)");
      plotLine(ctx, ts, yBase, sx, sy, "#94a3b8", 2.0, [5, 4]);
      plotLine(ctx, ts, yHot, sx, sy, "#7fa3cc", 2.8);
      lastCsv = { name: "kinetics_arrhenius.csv", text: "t_s,A_300K,A_T\n" + ts.map((t, i) => `${t},${yBase[i].toFixed(4)},${yHot[i].toFixed(4)}`).join("\n") };
    }
    [kN, kA0, kK, kEa, kT].forEach(el => el.addEventListener("input", drawKinetics));

    // 4. CSTR vs PFR
    function pfrVol(v0, ca0, k, n, X) {
      const steps = 120, dx = X / steps;
      const f = x => (v0 * ca0) / (k * Math.pow(Math.max(ca0 * (1 - x), 1e-12), n));
      let sum = f(0) + f(X);
      for (let i = 1; i < steps; i++) sum += (i % 2 === 0 ? 2 : 4) * f(i * dx);
      return (dx / 3) * sum;
    }
    const cstrVol = (v0, ca0, k, n, X) => (v0 * ca0 * X) / (k * Math.pow(Math.max(ca0 * (1 - X), 1e-12), n));
    function drawReactor() {
      const X = +rX.value, n = +rN.value, v0 = +rV0.value, ca0 = +rCa0.value, k = +rK.value;
      rXVal.textContent = `${Math.round(X * 100)}%`; rNVal.textContent = n.toFixed(1);
      rV0Val.textContent = `${v0.toFixed(1)} L/s`; rCa0Val.textContent = `${ca0.toFixed(1)} M`; rKVal.textContent = k.toFixed(2);
      const vc = cstrVol(v0, ca0, k, n, X), vp = pfrVol(v0, ca0, k, n, X);
      rCstr.textContent = `${vc.toFixed(1)} L`; rTauC.textContent = `τ = ${(vc / v0).toFixed(1)} s`;
      rPfr.textContent = `${vp.toFixed(1)} L`; rTauP.textContent = `τ = ${(vp / v0).toFixed(1)} s`;
      rRatio.textContent = `${(vc / vp).toFixed(2)}×`;
      const xs = [], yc = [], yp = [];
      for (let i = 1; i <= 60; i++) { const xi = (X * i) / 60; xs.push(xi * 100); yc.push(cstrVol(v0, ca0, k, n, xi)); yp.push(pfrVol(v0, ca0, k, n, xi)); }
      const { ctx, w, h } = setupCanvas(reactorCanvas);
      const pad = { l: 58, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, X * 100, 0, Math.max(...yc, ...yp) * 1.08, "Conversion X (%)", "Reactor Volume (L)");
      plotLine(ctx, xs, yc, sx, sy, "#fb7185", 2.8);
      plotLine(ctx, xs, yp, sx, sy, "#6f9e8c", 2.8);
      lastCsv = { name: "reactor_comparison.csv", text: "Conversion_pct,CSTR_L,PFR_L\n" + xs.map((x, i) => `${x.toFixed(2)},${yc[i].toFixed(3)},${yp[i].toFixed(3)}`).join("\n") };
    }
    [rX, rN, rV0, rCa0, rK].forEach(el => el.addEventListener("input", drawReactor));

    // 5. THERMO & CARNOT
    function drawThermo() {
      const Th = +thTh.value, Tc = Math.min(+thTc.value, Th - 10), Q = +thQ.value, rel = +thRel.value / 100;
      const mH = +thMixM.value, tH = +thMixT.value;
      thThVal.textContent = `${Th} K`; thTcVal.textContent = `${Tc} K`; thQVal.textContent = `${Q} kJ`; thRelVal.textContent = `${Math.round(rel * 100)}%`;
      thMixHVal.textContent = `${tH} °C / ${mH} kg`; thMixMVal.textContent = `${mH.toFixed(1)} kg`;
      const etaMax = 1 - Tc / Th, wMax = Q * etaMax, wAct = wMax * rel, lost = wMax - wAct, qRej = Q - wMax;
      thEtaMax.textContent = `${(etaMax * 100).toFixed(1)}%`;
      thEtaAct.textContent = `${(etaMax * rel * 100).toFixed(1)}%`;
      thWork.textContent = `${wAct.toFixed(1)} kJ work`;
      thQrej.textContent = `${(Q - wAct).toFixed(1)} kJ`;
      thMixOut.textContent = `${((mH * tH + 2 * 20) / (mH + 2)).toFixed(1)} °C`;

      const { ctx, w, h } = setupCanvas(thermoCanvas);
      const bars = [["Useful Work", wAct, "#6f9e8c"], ["Lost Work", lost, "#c49a5c"], ["Carnot Reject", qRej, "#fb7185"]];
      const padL = 110, maxW = w - padL - 60, bh = 54, gap = 36, startY = 48;
      ctx.font = "13px Inter, Segoe UI, sans-serif";
      bars.forEach(([lbl, val, col], idx) => {
        const y = startY + idx * (bh + gap);
        ctx.fillStyle = "#9db0c7"; ctx.textAlign = "right"; ctx.fillText(lbl, padL - 14, y + bh / 2 + 5);
        ctx.fillStyle = "#142030"; ctx.fillRect(padL, y, maxW, bh);
        const bw = Math.max(2, (val / Q) * maxW);
        ctx.fillStyle = col; ctx.fillRect(padL, y, bw, bh);
        ctx.fillStyle = "#e6edf5"; ctx.textAlign = "left"; ctx.fillText(`${val.toFixed(1)} kJ (${((val / Q) * 100).toFixed(1)}%)`, padL + bw + 10, y + bh / 2 + 5);
      });
      lastCsv = { name: "carnot_energy_balance.csv", text: `Item,kJ,Percent\nUsefulWork,${wAct.toFixed(2)},${(wAct/Q*100).toFixed(2)}\nLostWork,${lost.toFixed(2)},${(lost/Q*100).toFixed(2)}\nCarnotReject,${qRej.toFixed(2)},${(qRej/Q*100).toFixed(2)}\n` };
    }
    [thTh, thTc, thQ, thRel, thMixT, thMixM].forEach(el => el.addEventListener("input", drawThermo));

    // 6. TITRATION
    const KW = 1e-14; let isWeakAcid = true;
    function calcTitrationPH(ca, va, cb, vb, pka) {
      const vt = (va + vb) / 1000, caEff = (ca * va / 1000) / vt, cbEff = (cb * vb / 1000) / vt;
      if (pka === null) {
        const net = caEff - cbEff;
        if (net > 0) return -Math.log10((net + Math.sqrt(net * net + 4 * KW)) / 2);
        if (net < 0) return 14 + Math.log10((-net + Math.sqrt(net * net + 4 * KW)) / 2);
        return 7;
      }
      const ka = Math.pow(10, -pka); let lo = 0, hi = 14;
      for (let i = 0; i < 65; i++) {
        const mid = 0.5 * (lo + hi), h = Math.pow(10, -mid);
        if (h + cbEff - KW / h - (caEff * ka) / (h + ka) > 0) lo = mid; else hi = mid;
      }
      return 0.5 * (lo + hi);
    }
    function drawTitration() {
      const ca = +tCa.value, va = +tVa.value, cb = +tCb.value, pka = isWeakAcid ? +tPka.value : null;
      tCaVal.textContent = `${ca.toFixed(2)} M`; tVaVal.textContent = `${va} mL`; tCbVal.textContent = `${cb.toFixed(2)} M`; tPkaVal.textContent = (+tPka.value).toFixed(2);
      pkaWrap.style.opacity = isWeakAcid ? "1" : "0.4";
      const eqVol = (ca * va) / cb, vMax = eqVol * 2, xs = [], ys = [];
      for (let i = 0; i <= 140; i++) { const vb = (vMax * i) / 140; xs.push(vb); ys.push(calcTitrationPH(ca, va, cb, vb, pka)); }
      const eqPh = calcTitrationPH(ca, va, cb, eqVol, pka);
      tEqVol.textContent = `${eqVol.toFixed(2)} mL`; tEqPh.textContent = eqPh.toFixed(2); tInitPh.textContent = ys[0].toFixed(2);
      tHalfVol.textContent = isWeakAcid ? `${(eqVol / 2).toFixed(2)} mL` : "N/A";
      tIndicator.textContent = eqPh > 8.1 ? "Phenolphthalein" : (eqPh < 5.5 ? "Methyl orange" : "Bromothymol blue");
      const { ctx, w, h } = setupCanvas(titrationCanvas);
      const pad = { l: 48, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, vMax, 0, 14, "Base Volume Added (mL)", "pH");
      plotLine(ctx, xs, ys, sx, sy, "#7fa3cc", 2.8);
      ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(sx(eqVol), sy(eqPh), 6, 0, Math.PI * 2); ctx.fill();
      if (isWeakAcid) { ctx.fillStyle = "#c49a5c"; ctx.beginPath(); ctx.arc(sx(eqVol / 2), sy(pka), 5.5, 0, Math.PI * 2); ctx.fill(); }
      lastCsv = { name: "titration.csv", text: "V_mL,pH\n" + xs.map((x, i) => `${x.toFixed(3)},${ys[i].toFixed(4)}`).join("\n") };
    }
    acidWeakBtn.onclick = () => { isWeakAcid = true; acidWeakBtn.classList.add("active"); acidStrongBtn.classList.remove("active"); drawTitration(); };
    acidStrongBtn.onclick = () => { isWeakAcid = false; acidStrongBtn.classList.add("active"); acidWeakBtn.classList.remove("active"); drawTitration(); };
    [tCa, tVa, tCb, tPka].forEach(el => el.addEventListener("input", drawTitration));

    // 7. REAL GAS P-V
    const R = 0.082057366;
    const GASES = {
      CO2: { a: 3.592, b: 0.04267, Tc: 304.13, Pc: 72.77, w: 0.2239 },
      CH4: { a: 2.253, b: 0.04278, Tc: 190.56, Pc: 45.39, w: 0.0114 },
      N2:  { a: 1.390, b: 0.03913, Tc: 126.19, Pc: 33.52, w: 0.0372 },
      O2:  { a: 1.360, b: 0.03183, Tc: 154.58, Pc: 49.77, w: 0.0222 },
      H2:  { a: 0.2444, b: 0.02661, Tc: 33.15, Pc: 12.79, w: -0.219 },
      NH3: { a: 4.170, b: 0.03707, Tc: 405.5, Pc: 111.8, w: 0.256 },
      H2O: { a: 5.464, b: 0.03049, Tc: 647.1, Pc: 217.75, w: 0.3443 },
    };
    const vdwP = (n, T, V, g) => (n * R * T) / (V - n * g.b) - g.a * Math.pow(n / V, 2);
    const prP = (n, T, V, g) => {
      const Vm = V / n, ac = 0.45724 * R * R * g.Tc * g.Tc / g.Pc, b = 0.07780 * R * g.Tc / g.Pc;
      const k = 0.37464 + 1.54226 * g.w - 0.26992 * g.w * g.w;
      const al = Math.pow(1 + k * (1 - Math.sqrt(T / g.Tc)), 2);
      return (R * T) / (Vm - b) - (ac * al) / (Vm * Vm + 2 * b * Vm - b * b);
    };
    function drawRealGas() {
      const key = gSpecies.value, g = GASES[key], T = +gT.value, n = +gN.value, vMax = +gVmax.value;
      gTVal.textContent = `${T} K`; gNVal.textContent = `${n.toFixed(1)} mol`; gVmaxVal.textContent = `${vMax.toFixed(1)} L`;
      const vMin = Math.max(0.25, n * g.b * 1.45, n * 0.07780 * R * g.Tc / g.Pc * 1.45);
      const vs = [], pI = [], pV = [], pP = [];
      for (let i = 0; i <= 100; i++) { const V = vMin + ((vMax - vMin) * i) / 100; vs.push(V); pI.push((n * R * T) / V); pV.push(vdwP(n, T, V, g)); pP.push(prP(n, T, V, g)); }
      const refV = Math.max(1.0, vMin * 1.1), id1 = (n * R * T) / refV, vdw1 = vdwP(n, T, refV, g), pr1 = prP(n, T, refV, g);
      gIdeal.textContent = `${id1.toFixed(2)} atm`; gVdw.textContent = `${vdw1.toFixed(2)} atm`; gVdwZ.textContent = `Z=${(vdw1/id1).toFixed(3)}`;
      gPr.textContent = `${pr1.toFixed(2)} atm`; gPrZ.textContent = `Z=${(pr1/id1).toFixed(3)}`; gDev.textContent = `${(((pr1-id1)/id1)*100).toFixed(1)}%`;
      const { ctx, w, h } = setupCanvas(pvCanvas);
      const pad = { l: 54, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, vMin, vMax, Math.min(0, ...pV, ...pP), Math.min(Math.max(...pI, ...pV, ...pP)*1.05, Math.max(...pI)*1.4), "Volume (L)", "Pressure (atm)");
      plotLine(ctx, vs, pI, sx, sy, "#94a3b8", 2, [6, 5]); plotLine(ctx, vs, pV, sx, sy, "#7fa3cc", 2.6); plotLine(ctx, vs, pP, sx, sy, "#c49a5c", 2.6);
      lastCsv = { name: `${key}_pv.csv`, text: "V_L,Ideal,vdW,PR\n" + vs.map((v, i) => `${v.toFixed(4)},${pI[i].toFixed(3)},${pV[i].toFixed(3)},${pP[i].toFixed(3)}`).join("\n") };
    }
    [gSpecies, gT, gN, gVmax].forEach(el => el.addEventListener("input", drawRealGas));

    // 8. POLYPROTIC SPECIATION
    const POLY = {
      H3PO4: { pkas: [2.15, 7.20, 12.35], labels: ["H₃PO₄", "H₂PO₄⁻", "HPO₄²⁻", "PO₄³⁻"] },
      H2CO3: { pkas: [6.35, 10.33], labels: ["H₂CO₃", "HCO₃⁻", "CO₃²⁻"] },
      H2SO3: { pkas: [1.85, 7.20], labels: ["H₂SO₃", "HSO₃⁻", "SO₃²⁻"] },
      Citric: { pkas: [3.13, 4.76, 6.40], labels: ["H₃Cit", "H₂Cit⁻", "HCit²⁻", "Cit³⁻"] },
    };
    const SPEC_COLORS = ["#7fa3cc", "#6f9e8c", "#c49a5c", "#fb7185"];
    function alphas(pkas, ph) {
      const h = Math.pow(10, -ph), n = pkas.length, kas = pkas.map(p => Math.pow(10, -p)), terms = [];
      for (let i = 0; i <= n; i++) { let p = 1; for (let j = 0; j < i; j++) p *= kas[j]; terms.push(Math.pow(h, n - i) * p); }
      const s = terms.reduce((a, b) => a + b, 0); return terms.map(t => t / s);
    }
    function drawSpeciation() {
      const sys = POLY[sAcid.value], ph = +sPh.value; sPhVal.textContent = ph.toFixed(2);
      const cur = alphas(sys.pkas, ph);
      specBars.innerHTML = sys.labels.map((l, i) => `<div class="bar-row"><span class="el" style="color:${SPEC_COLORS[i]}">${l}</span><div class="bar-track"><div class="bar-fill" style="width:${(cur[i]*100).toFixed(1)}%;background:${SPEC_COLORS[i]}"></div></div><span class="bar-pct">${(cur[i]*100).toFixed(1)}%</span></div>`).join("");
      specKpis.innerHTML = sys.labels.map((l, i) => `<div class="kpi"><div class="k-label">${l}</div><div class="k-val" style="color:${SPEC_COLORS[i]}">${(cur[i]*100).toFixed(1)}%</div><div class="k-sub">α${i}</div></div>`).join("");
      specLegend.innerHTML = sys.labels.map((l, i) => `<span><i class="dot" style="background:${SPEC_COLORS[i]}"></i>${l}</span>`).join("");
      const phs = [], series = sys.labels.map(() => []);
      for (let i = 0; i <= 140; i++) { const p = (14 * i) / 140; phs.push(p); alphas(sys.pkas, p).forEach((v, k) => series[k].push(v)); }
      const { ctx, w, h } = setupCanvas(specCanvas);
      const pad = { l: 48, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, 14, 0, 1, "Solution pH", "Mole Fraction α");
      ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(sx(ph), pad.t); ctx.lineTo(sx(ph), h - pad.b); ctx.stroke(); ctx.restore();
      series.forEach((ys, i) => plotLine(ctx, phs, ys, sx, sy, SPEC_COLORS[i], 2.6));
      lastCsv = { name: `${sAcid.value}_speciation.csv`, text: "pH," + sys.labels.join(",") + "\n" + phs.map((p, i) => `${p.toFixed(2)},` + series.map(s => s[i].toFixed(4)).join(",")).join("\n") };
    }
    [sAcid, sPh].forEach(el => el.addEventListener("input", drawSpeciation));

    // 9. UNCERTAINTY & WATER
    function drawIndustrial() {
      const um = +uM.value, ucp = +uCp.value, ut = +uT.value, ca = +wCa.value, mg = +wMg.value;
      uMVal.textContent = `${um.toFixed(2)} g`; uCpVal.textContent = ucp.toFixed(3); uTVal.textContent = `${ut.toFixed(2)} °C`;
      wCaVal.textContent = `${ca} mg/L`; wMgVal.textContent = `${mg} mg/L`;
      const m = 100, cp = 4.184, dT = 10, q = m * cp * dT;
      const vm = Math.pow(cp * dT * um, 2), vcp = Math.pow(m * dT * ucp, 2), vt = Math.pow(m * cp * ut, 2) * 2;
      const vTot = vm + vcp + vt, uq = Math.sqrt(vTot);
      uResult.textContent = `${q.toFixed(0)} ± ${uq.toFixed(1)} J`;
      uRelPct.textContent = `±${((uq / q) * 100).toFixed(2)}% relative`;
      uBars.innerHTML = [["Mass m", vm, "#7fa3cc"], ["Spec. heat cₚ", vcp, "#a78bfa"], ["ΔT (Ti & Tf)", vt, "#c49a5c"]].map(([lbl, v, col]) => {
        const pct = vTot > 0 ? (v / vTot) * 100 : 0;
        return `<div class="bar-row"><span class="el" style="width:105px;color:${col}">${lbl}</span><div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${col}"></div></div><span class="bar-pct">${pct.toFixed(1)}%</span></div>`;
      }).join("");
      const caH = 2.497 * ca, mgH = 4.118 * mg, totH = caH + mgH;
      wHard.textContent = `${totH.toFixed(1)} mg/L`;
      wClass.textContent = totH < 60 ? "Soft water" : (totH < 120 ? "Moderately hard" : (totH < 180 ? "Hard water" : "Very hard"));
      wCaBar.style.width = `${totH > 0 ? (caH / totH) * 100 : 0}%`; wMgBar.style.width = `${totH > 0 ? (mgH / totH) * 100 : 0}%`;
      wCaContribution.textContent = `${caH.toFixed(1)}`; wMgContribution.textContent = `${mgH.toFixed(1)}`;
    }
    [uM, uCp, uT, wCa, wMg].forEach(el => el.addEventListener("input", drawIndustrial));

    // 10. FORMULA & SMART UNITS
    const MASSES = { H:1.008, He:4.0026, Li:6.94, Be:9.0122, B:10.81, C:12.011, N:14.007, O:15.999, F:18.998, Ne:20.18, Na:22.99, Mg:24.305, Al:26.982, Si:28.085, P:30.974, S:32.06, Cl:35.45, Ar:39.948, K:39.098, Ca:40.078, Cr:51.996, Mn:54.938, Fe:55.845, Co:58.933, Ni:58.693, Cu:63.546, Zn:65.38, Br:79.904, Ag:107.87, I:126.90, Ba:137.33, Pt:195.08, Au:196.97, Hg:200.59, Pb:207.2, U:238.03 };
    function parseSeq(str) {
      let i = 0;
      function group(close) {
        const counts = {}; let saw = false;
        while (i < str.length) {
          const ch = str[i];
          if (ch === ")" || ch === "]") { if (ch !== close || !saw) throw new Error("Mismatched or empty brackets."); return counts; }
          if (ch === "(" || ch === "[") {
            i++; const sub = group(ch === "(" ? ")" : "]"); i++;
            const m = str.slice(i).match(/^\d+/); const mult = m ? parseInt(m[0], 10) : 1; if (m) i += m[0].length;
            for (const [k, v] of Object.entries(sub)) counts[k] = (counts[k] || 0) + v * mult; saw = true;
          } else {
            const em = str.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
            if (!em) throw new Error(`Invalid token near '${str.slice(i)}'`);
            const sym = em[1], cnt = em[2] ? parseInt(em[2], 10) : 1;
            if (!(sym in MASSES)) throw new Error(`Unknown element: ${sym}`);
            counts[sym] = (counts[sym] || 0) + cnt; i += em[0].length; saw = true;
          }
        }
        if (close) throw new Error("Unclosed bracket."); return counts;
      }
      return group(null);
    }
    function updateFormula() {
      const raw = fInput.value.trim(); fError.textContent = "";
      try {
        const total = {};
        raw.split(/[·∙.]/).forEach((part, idx) => {
          let mult = 1, body = part;
          if (idx > 0) { const cm = part.match(/^(\d+)(?=[A-Z(\[])/); if (cm) { mult = parseInt(cm[1], 10); body = part.slice(cm[0].length); } }
          for (const [k, v] of Object.entries(parseSeq(body))) total[k] = (total[k] || 0) + v * mult;
        });
        let mass = 0; for (const [k, v] of Object.entries(total)) mass += MASSES[k] * v;
        fMass.textContent = mass.toFixed(3);
        fBars.innerHTML = Object.entries(total).sort((a, b) => MASSES[b[0]]*b[1] - MASSES[a[0]]*a[1]).map(([el, c]) => {
          const pct = (MASSES[el]*c/mass)*100;
          return `<div class="bar-row"><span class="el">${el}${c>1?c:""}</span><div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div><span class="bar-pct">${pct.toFixed(1)}%</span></div>`;
        }).join("");
      } catch (e) { fMass.textContent = "—"; fBars.innerHTML = ""; fError.textContent = e.message; }
    }
    fInput.addEventListener("input", updateFormula);

    const UNITS = { atm:["pressure",101325], bar:["pressure",100000], kPa:["pressure",1000], Pa:["pressure",1], psi:["pressure",6894.757], mmHg:["pressure",133.322], K:["temperature",1], "°C":["temperature",1], "°F":["temperature",1], L:["volume",1], mL:["volume",0.001], m3:["volume",1000], kg:["mass",1], g:["mass",0.001], mg:["mass",1e-6], J:["energy",1], kJ:["energy",1000], cal:["energy",4.184], kcal:["energy",4184] };
    Object.keys(UNITS).forEach(u => { uFrom.insertAdjacentHTML("beforeend", `<option>${u}</option>`); uTo.insertAdjacentHTML("beforeend", `<option>${u}</option>`); });
    uFrom.value = "atm"; uTo.value = "kPa";
    function updateUnits() {
      uError.textContent = ""; const v = parseFloat(uVal.value), a = uFrom.value, b = uTo.value;
      if (!Number.isFinite(v)) { uOut.textContent = "—"; return; }
      const [da, fa] = UNITS[a], [db, fb] = UNITS[b];
      if (da !== db) { uOut.textContent = "—"; uDim.textContent = ""; uError.textContent = `Incompatible dimensions: ${da} → ${db}.`; return; }
      let out;
      if (da === "temperature") {
        const K = a === "K" ? v : a === "°C" ? v + 273.15 : (v - 32) * 5/9 + 273.15;
        if (K < 0) { uOut.textContent = "—"; uError.textContent = "Below absolute zero (0 K)."; return; }
        out = b === "K" ? K : b === "°C" ? K - 273.15 : (K - 273.15) * 9/5 + 32;
      } else out = (v * fa) / fb;
      uOut.textContent = `${+out.toPrecision(7)} ${b}`; uDim.textContent = `Dimension: ${da}`;
    }
    [uVal, uFrom, uTo].forEach(el => el.addEventListener("input", updateUnits));


    // 11. ELECTROCHEMISTRY & NERNST
    function drawElectro() {
      const eCat = +elCat.value, eAn = +elAn.value, n = +elN.value, logQ = +elQ.value, T = +elT.value;
      const I = +elI.value, tMin = +elTime.value, F = 96485.332;
      elCatVal.textContent = `${eCat>=0?"+":""}${eCat.toFixed(2)} V`;
      elAnVal.textContent = `${eAn>=0?"+":""}${eAn.toFixed(2)} V`;
      elNVal.textContent = n; elQVal.textContent = logQ.toFixed(1); elTVal.textContent = `${T} K`;
      elIVal.textContent = `${I.toFixed(1)} A`; elTimeVal.textContent = `${tMin} min`;
      const e0 = eCat - eAn;
      const nernst = lq => e0 - (8.31446 * T / (n * F)) * Math.LN10 * lq;
      const eNow = nernst(logQ);
      elE0.textContent = `${e0.toFixed(3)} V`; elSpont.textContent = e0 > 0 ? "Spontaneous" : "Non-spontaneous";
      elE.textContent = `${eNow.toFixed(3)} V`;
      elDG.textContent = `${(-n * F * e0 / 1000).toFixed(1)}`;
      elMass.textContent = `${((I * tMin * 60 * 63.546) / (2 * F)).toFixed(3)} g`;
      const xs = [], ys = [];
      for (let q = -6; q <= 6; q += 0.25) { xs.push(q); ys.push(nernst(q)); }
      const { ctx, w, h } = setupCanvas(electroCanvas);
      const pad = { l: 54, r: 22, t: 18, b: 40 };
      const yMin = Math.min(...ys) - 0.1, yMax = Math.max(...ys) + 0.1;
      const { sx, sy } = drawAxes(ctx, w, h, pad, -6, 6, yMin, yMax, "log₁₀(Q)", "Cell Potential E (V)");
      plotLine(ctx, xs, ys, sx, sy, "#7fa3cc", 2.8);
      ctx.fillStyle = "#fb7185"; ctx.beginPath(); ctx.arc(sx(logQ), sy(eNow), 6.5, 0, Math.PI * 2); ctx.fill();
      lastCsv = { name: "nernst_curve.csv", text: "log10Q,E_cell_V\n" + xs.map((x, i) => `${x},${ys[i].toFixed(4)}`).join("\n") };
    }
    [elCat, elAn, elN, elQ, elT, elI, elTime].forEach(el => el.addEventListener("input", drawElectro));

    // 12. SPECTROSCOPY & BEER-LAMBERT
    function wlToHex(nm) {
      if (nm < 440) return "#7c3aed"; if (nm < 490) return "#2563eb"; if (nm < 520) return "#6c8eb5";
      if (nm < 565) return "#6f9e8c"; if (nm < 595) return "#eab308"; if (nm < 625) return "#f97316"; return "#ef4444";
    }
    function drawSpectro() {
      const eps = +spEps.value, b = +spB.value, cMm = +spC.value, lam = +spLam.value;
      spEpsVal.textContent = eps; spBVal.textContent = `${b.toFixed(1)} cm`;
      spCVal.textContent = `${cMm.toFixed(2)} mM`; spLamVal.textContent = `${lam} nm`;
      const A = eps * b * (cMm / 1000), T = Math.pow(10, 2 - A);
      spAbs.textContent = A.toFixed(3);
      spRegime.textContent = A >= 0.1 && A <= 1.2 ? "Optimal linear range" : (A > 1.2 ? "High (dilute sample)" : "Low signal");
      spTrans.textContent = `${T.toFixed(2)}%`;
      spEv.textContent = `${(1239.84 / lam).toFixed(2)} eV`;
      spColorName.textContent = lam < 440 ? "Violet" : lam < 490 ? "Blue" : lam < 520 ? "Cyan" : lam < 565 ? "Green" : lam < 595 ? "Yellow" : lam < 625 ? "Orange" : "Red";
      spBand.style.background = `linear-gradient(90deg,#6d28d9,#2563eb,#6c8eb5,#6f9e8c,#eab308,#f97316,#ef4444)`;
      const xs = [], ys = [];
      for (let i = 0; i <= 40; i++) { const c = (2.0 * i) / 40; xs.push(c); ys.push(eps * b * c / 1000); }
      const { ctx, w, h } = setupCanvas(spectroCanvas);
      const pad = { l: 50, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, 2.0, 0, Math.max(...ys, A) * 1.1, "Concentration (mmol/L)", "Absorbance A");
      plotLine(ctx, xs, ys, sx, sy, "#6f9e8c", 2.8);
      ctx.fillStyle = wlToHex(lam); ctx.beginPath(); ctx.arc(sx(cMm), sy(A), 7, 0, Math.PI * 2); ctx.fill();
      lastCsv = { name: "beer_lambert.csv", text: "conc_mM,Absorbance\n" + xs.map((x, i) => `${x.toFixed(3)},${ys[i].toFixed(4)}`).join("\n") };
    }
    [spEps, spB, spC, spLam].forEach(el => el.addEventListener("input", drawSpectro));

    // 13. ORGANIC & GREEN
    function drawOrganic() {
      const c = +orC.value, h = +orH.value, n = +orN.value, x = +orX.value;
      const act = +orAct.value, theo = +orTheo.value, waste = +orWaste.value;
      orCVal.textContent = c; orHVal.textContent = h; orNVal.textContent = n; orXVal.textContent = x;
      orActVal.textContent = `${act.toFixed(1)} g`; orTheoVal.textContent = `${theo.toFixed(1)} g`; orWasteVal.textContent = `${waste.toFixed(1)} g`;
      const dbe = (2 * c + 2 + n - h - x) / 2;
      orDbe.textContent = dbe.toFixed(1);
      orDbeNote.textContent = dbe >= 4 ? "Possible aromatic ring" : (dbe < 0 ? "Check counts" : "Rings + π bonds");
      orYield.textContent = `${((act / theo) * 100).toFixed(1)}%`;
      const ef = act > 0 ? waste / act : Infinity;
      orEf.textContent = Number.isFinite(ef) ? ef.toFixed(2) : "∞";
      orGreen.textContent = ef < 1 ? "Very green" : ef < 5 ? "Good (bulk chem)" : "High waste";
    }
    [orC, orH, orN, orX, orAct, orTheo, orWaste].forEach(el => el.addEventListener("input", drawOrganic));

    // 14. BUFFERS & Ksp
    const SALTS = { AgCl: 1.8e-10, BaSO4: 1.1e-10, PbSO4: 1.6e-8, CaCO3: 3.4e-9 };
    function drawBuffer() {
      const pka = +bfPka.value, ct = +bfC.value, ratio = +bfRatio.value;
      const ksp = SALTS[spSalt.value], ion = +spIon.value / 1000;
      bfPkaVal.textContent = pka.toFixed(2); bfCVal.textContent = `${ct.toFixed(2)} M`; bfRatioVal.textContent = ratio.toFixed(1); spIonVal.textContent = `${(+spIon.value).toFixed(1)} mM`;
      const phNow = pka + Math.log10(ratio);
      bfPh.textContent = phNow.toFixed(2);
      const s0 = Math.sqrt(ksp);
      const sc = ion > 0 ? (-ion + Math.sqrt(ion * ion + 4 * ksp)) / 2 : s0;
      spS0.textContent = s0.toExponential(2); spSc.textContent = sc.toExponential(2);
      spDrop.textContent = ion > 0 ? `${((1 - sc / s0) * 100).toFixed(1)}% suppressed` : "No common ion";
      const ka = Math.pow(10, -pka);
      const beta = p => { const h = Math.pow(10, -p); return Math.LN10 * (ct * ka * h / Math.pow(ka + h, 2) + h + KW / h); };
      const xs = [], ys = [];
      for (let p = 0; p <= 14; p += 0.15) { xs.push(p); ys.push(beta(p)); }
      const { ctx, w, h } = setupCanvas(bufferCanvas);
      const pad = { l: 54, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, 14, 0, Math.min(Math.max(...ys) * 1.08, ct * 0.8), "pH", "Buffer Capacity β");
      plotLine(ctx, xs, ys, sx, sy, "#7fa3cc", 2.8);
      ctx.fillStyle = "#c49a5c"; ctx.beginPath(); ctx.arc(sx(phNow), sy(Math.min(beta(phNow), ct * 0.8)), 6.5, 0, Math.PI * 2); ctx.fill();
    }
    [bfPka, bfC, bfRatio, spSalt, spIon].forEach(el => el.addEventListener("input", drawBuffer));

    // 15. QUANTUM & BOHR SPECTRA
    function drawQuantum() {
      let ni = +qNi.value, nf = +qNf.value;
      if (nf >= ni) { nf = Math.max(1, ni - 1); qNf.value = nf; }
      qNiVal.textContent = ni; qNfVal.textContent = nf;
      const RH = 1.097373e7;
      const invL = RH * (1 / (nf * nf) - 1 / (ni * ni));
      const nm = 1e9 / invL, ev = 1239.84 / nm, kj = ev * 96.485;
      qSeries.textContent = nf === 1 ? "Lyman" : nf === 2 ? "Balmer" : nf === 3 ? "Paschen" : `n_f=${nf}`;
      qRegion.textContent = nm < 380 ? "Ultraviolet" : nm <= 750 ? "Visible light" : "Infrared";
      qLam.textContent = `${nm.toFixed(1)} nm`; qEv.textContent = `${ev.toFixed(2)} eV`; qKj.textContent = `${kj.toFixed(0)} kJ/mol`;
      const { ctx, w, h } = setupCanvas(quantumCanvas);
      ctx.fillStyle = "#050910"; ctx.fillRect(10, 10, w - 20, h - 20);
      const sx = l => 30 + ((l - 380) / (750 - 380)) * (w - 60);
      [[3,2],[4,2],[5,2],[6,2]].forEach(([a, b]) => {
        const lnm = 1e9 / (RH * (1 / (b * b) - 1 / (a * a)));
        ctx.strokeStyle = wlToHex(lnm); ctx.lineWidth = (a === ni && b === nf) ? 5 : 2.5;
        ctx.beginPath(); ctx.moveTo(sx(lnm), 36); ctx.lineTo(sx(lnm), h - 60); ctx.stroke();
        ctx.fillStyle = "#e6edf5"; ctx.font = "11px Inter, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`${lnm.toFixed(0)} nm`, sx(lnm), h - 40);
      });
      if (nm >= 380 && nm <= 750) {
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx(nm), 26, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#8ea3bb"; ctx.textAlign = "center"; ctx.fillText("Visible Spectrum (380 – 750 nm) — Balmer Series", w / 2, h - 18);
    }
    [qNi, qNf].forEach(el => el.addEventListener("input", drawQuantum));

    // 16. MAXWELL-BOLTZMANN & SAFETY
    function drawMaxwell() {
      const T = +mbT.value, Mg = +mbM.value, M = Mg / 1000, R = 8.31446;
      const S = +sfS.value, L = +sfL.value, E = +sfE.value;
      mbTVal.textContent = `${T} K`; mbMVal.textContent = `${Mg} g/mol`;
      sfSVal.textContent = S; sfLVal.textContent = L; sfEVal.textContent = E;
      const vmp = Math.sqrt(2 * R * T / M), vavg = Math.sqrt(8 * R * T / (Math.PI * M)), vrms = Math.sqrt(3 * R * T / M);
      mbVmp.textContent = `${vmp.toFixed(0)}`; mbVavg.textContent = `${vavg.toFixed(0)}`; mbVrms.textContent = `${vrms.toFixed(0)}`;
      const score = S * L * E;
      sfScore.textContent = `${score} / 125`;
      sfLevel.textContent = score <= 25 ? "Low priority" : score <= 60 ? "Moderate priority" : "High priority";
      const vMax = Math.max(vrms * 2.2, 800), xs = [], ys = [];
      const a = M / (2 * R * T);
      for (let i = 0; i <= 100; i++) {
        const v = (vMax * i) / 100;
        const fv = 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v);
        xs.push(v); ys.push(fv * 1000);
      }
      const { ctx, w, h } = setupCanvas(maxwellCanvas);
      const pad = { l: 52, r: 22, t: 18, b: 40 };
      const { sx, sy } = drawAxes(ctx, w, h, pad, 0, vMax, 0, Math.max(...ys) * 1.1, "Speed v (m/s)", "f(v) × 10³");
      plotLine(ctx, xs, ys, sx, sy, "#7fa3cc", 2.8);
      ctx.save(); ctx.strokeStyle = "#c49a5c"; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(sx(vrms), pad.t); ctx.lineTo(sx(vrms), h - pad.b); ctx.stroke(); ctx.restore();
    }
    [mbT, mbM, sfS, sfL, sfE].forEach(el => el.addEventListener("input", drawMaxwell));


    // ---------- SEARCH & CATEGORY FILTER (Ctrl+K) ----------
    let activeCat = "all";
    function filterTabs() {
      const q = (labSearch.value || "").trim().toLowerCase();
      document.querySelectorAll("nav.tabs .tab").forEach(btn => {
        const matchCat = activeCat === "all" || btn.dataset.cat === activeCat;
        const matchText = !q || btn.textContent.toLowerCase().includes(q) || btn.dataset.tab.toLowerCase().includes(q);
        btn.style.display = (matchCat && matchText) ? "" : "none";
      });
    }
    labSearch.addEventListener("input", filterTabs);
    document.querySelectorAll(".cat-pill").forEach(pill => {
      pill.onclick = () => {
        activeCat = pill.dataset.cat;
        document.querySelectorAll(".cat-pill").forEach(p => p.classList.toggle("active", p === pill));
        filterTabs();
      };
    });
    window.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); labSearch.focus();
      }
    });

    // ---------- 17. INTERACTIVE PERIODIC TABLE (118 ELEMENTS) ----------
    const PT_DATA = [{"z":1,"s":"H","n":"Hydrogen","m":1.008,"p":1,"g":1,"c":"Nonmetal","mp":null,"bp":null,"en":2.2,"ec":""},{"z":2,"s":"He","n":"Helium","m":4.0026,"p":1,"g":18,"c":"Noble gas","mp":null,"bp":null,"en":null,"ec":""},{"z":3,"s":"Li","n":"Lithium","m":6.94,"p":2,"g":1,"c":"Alkali metal","mp":null,"bp":null,"en":0.98,"ec":""},{"z":4,"s":"Be","n":"Beryllium","m":9.0122,"p":2,"g":2,"c":"Alkaline earth","mp":null,"bp":null,"en":1.57,"ec":""},{"z":5,"s":"B","n":"Boron","m":10.81,"p":2,"g":13,"c":"Metalloid","mp":null,"bp":null,"en":2.04,"ec":""},{"z":6,"s":"C","n":"Carbon","m":12.011,"p":2,"g":14,"c":"Nonmetal","mp":null,"bp":null,"en":2.55,"ec":""},{"z":7,"s":"N","n":"Nitrogen","m":14.007,"p":2,"g":15,"c":"Nonmetal","mp":null,"bp":null,"en":3.04,"ec":""},{"z":8,"s":"O","n":"Oxygen","m":15.999,"p":2,"g":16,"c":"Nonmetal","mp":null,"bp":null,"en":3.44,"ec":""},{"z":9,"s":"F","n":"Fluorine","m":18.998,"p":2,"g":17,"c":"Halogen","mp":null,"bp":null,"en":3.98,"ec":""},{"z":10,"s":"Ne","n":"Neon","m":20.18,"p":2,"g":18,"c":"Noble gas","mp":null,"bp":null,"en":null,"ec":""},{"z":11,"s":"Na","n":"Sodium","m":22.99,"p":3,"g":1,"c":"Alkali metal","mp":null,"bp":null,"en":0.93,"ec":""},{"z":12,"s":"Mg","n":"Magnesium","m":24.305,"p":3,"g":2,"c":"Alkaline earth","mp":null,"bp":null,"en":1.31,"ec":""},{"z":13,"s":"Al","n":"Aluminum","m":26.982,"p":3,"g":13,"c":"Post-transition metal","mp":null,"bp":null,"en":1.61,"ec":""},{"z":14,"s":"Si","n":"Silicon","m":28.085,"p":3,"g":14,"c":"Metalloid","mp":null,"bp":null,"en":1.9,"ec":""},{"z":15,"s":"P","n":"Phosphorus","m":30.974,"p":3,"g":15,"c":"Nonmetal","mp":null,"bp":null,"en":2.19,"ec":""},{"z":16,"s":"S","n":"Sulfur","m":32.06,"p":3,"g":16,"c":"Nonmetal","mp":null,"bp":null,"en":2.58,"ec":""},{"z":17,"s":"Cl","n":"Chlorine","m":35.45,"p":3,"g":17,"c":"Halogen","mp":null,"bp":null,"en":3.16,"ec":""},{"z":18,"s":"Ar","n":"Argon","m":39.95,"p":3,"g":18,"c":"Noble gas","mp":null,"bp":null,"en":null,"ec":""},{"z":19,"s":"K","n":"Potassium","m":39.098,"p":4,"g":1,"c":"Alkali metal","mp":null,"bp":null,"en":0.82,"ec":""},{"z":20,"s":"Ca","n":"Calcium","m":40.078,"p":4,"g":2,"c":"Alkaline earth","mp":null,"bp":null,"en":1.0,"ec":""},{"z":21,"s":"Sc","n":"Scandium","m":44.956,"p":4,"g":3,"c":"Transition metal","mp":null,"bp":null,"en":1.36,"ec":""},{"z":22,"s":"Ti","n":"Titanium","m":47.867,"p":4,"g":4,"c":"Transition metal","mp":null,"bp":null,"en":1.54,"ec":""},{"z":23,"s":"V","n":"Vanadium","m":50.942,"p":4,"g":5,"c":"Transition metal","mp":null,"bp":null,"en":1.63,"ec":""},{"z":24,"s":"Cr","n":"Chromium","m":51.996,"p":4,"g":6,"c":"Transition metal","mp":null,"bp":null,"en":1.66,"ec":""},{"z":25,"s":"Mn","n":"Manganese","m":54.938,"p":4,"g":7,"c":"Transition metal","mp":null,"bp":null,"en":1.55,"ec":""},{"z":26,"s":"Fe","n":"Iron","m":55.845,"p":4,"g":8,"c":"Transition metal","mp":null,"bp":null,"en":1.83,"ec":""},{"z":27,"s":"Co","n":"Cobalt","m":58.933,"p":4,"g":9,"c":"Transition metal","mp":null,"bp":null,"en":1.88,"ec":""},{"z":28,"s":"Ni","n":"Nickel","m":58.693,"p":4,"g":10,"c":"Transition metal","mp":null,"bp":null,"en":1.91,"ec":""},{"z":29,"s":"Cu","n":"Copper","m":63.546,"p":4,"g":11,"c":"Transition metal","mp":null,"bp":null,"en":1.9,"ec":""},{"z":30,"s":"Zn","n":"Zinc","m":65.38,"p":4,"g":12,"c":"Transition metal","mp":null,"bp":null,"en":1.65,"ec":""},{"z":31,"s":"Ga","n":"Gallium","m":69.723,"p":4,"g":13,"c":"Post-transition metal","mp":null,"bp":null,"en":1.81,"ec":""},{"z":32,"s":"Ge","n":"Germanium","m":72.63,"p":4,"g":14,"c":"Metalloid","mp":null,"bp":null,"en":2.01,"ec":""},{"z":33,"s":"As","n":"Arsenic","m":74.922,"p":4,"g":15,"c":"Metalloid","mp":null,"bp":null,"en":2.18,"ec":""},{"z":34,"s":"Se","n":"Selenium","m":78.971,"p":4,"g":16,"c":"Nonmetal","mp":null,"bp":null,"en":2.55,"ec":""},{"z":35,"s":"Br","n":"Bromine","m":79.904,"p":4,"g":17,"c":"Halogen","mp":null,"bp":null,"en":2.96,"ec":""},{"z":36,"s":"Kr","n":"Krypton","m":83.798,"p":4,"g":18,"c":"Noble gas","mp":null,"bp":null,"en":3.0,"ec":""},{"z":37,"s":"Rb","n":"Rubidium","m":85.468,"p":5,"g":1,"c":"Alkali metal","mp":null,"bp":null,"en":0.82,"ec":""},{"z":38,"s":"Sr","n":"Strontium","m":87.62,"p":5,"g":2,"c":"Alkaline earth","mp":null,"bp":null,"en":0.95,"ec":""},{"z":39,"s":"Y","n":"Yttrium","m":88.906,"p":5,"g":3,"c":"Transition metal","mp":null,"bp":null,"en":1.22,"ec":""},{"z":40,"s":"Zr","n":"Zirconium","m":91.222,"p":5,"g":4,"c":"Transition metal","mp":null,"bp":null,"en":1.33,"ec":""},{"z":41,"s":"Nb","n":"Niobium","m":92.906,"p":5,"g":5,"c":"Transition metal","mp":null,"bp":null,"en":1.6,"ec":""},{"z":42,"s":"Mo","n":"Molybdenum","m":95.95,"p":5,"g":6,"c":"Transition metal","mp":null,"bp":null,"en":2.16,"ec":""},{"z":43,"s":"Tc","n":"Technetium","m":97.0,"p":5,"g":7,"c":"Transition metal","mp":null,"bp":null,"en":1.9,"ec":""},{"z":44,"s":"Ru","n":"Ruthenium","m":101.07,"p":5,"g":8,"c":"Transition metal","mp":null,"bp":null,"en":2.2,"ec":""},{"z":45,"s":"Rh","n":"Rhodium","m":102.91,"p":5,"g":9,"c":"Transition metal","mp":null,"bp":null,"en":2.28,"ec":""},{"z":46,"s":"Pd","n":"Palladium","m":106.42,"p":5,"g":10,"c":"Transition metal","mp":null,"bp":null,"en":2.2,"ec":""},{"z":47,"s":"Ag","n":"Silver","m":107.87,"p":5,"g":11,"c":"Transition metal","mp":null,"bp":null,"en":1.93,"ec":""},{"z":48,"s":"Cd","n":"Cadmium","m":112.41,"p":5,"g":12,"c":"Transition metal","mp":null,"bp":null,"en":1.69,"ec":""},{"z":49,"s":"In","n":"Indium","m":114.82,"p":5,"g":13,"c":"Post-transition metal","mp":null,"bp":null,"en":1.78,"ec":""},{"z":50,"s":"Sn","n":"Tin","m":118.71,"p":5,"g":14,"c":"Post-transition metal","mp":null,"bp":null,"en":1.96,"ec":""},{"z":51,"s":"Sb","n":"Antimony","m":121.76,"p":5,"g":15,"c":"Metalloid","mp":null,"bp":null,"en":2.05,"ec":""},{"z":52,"s":"Te","n":"Tellurium","m":127.6,"p":5,"g":16,"c":"Metalloid","mp":null,"bp":null,"en":2.1,"ec":""},{"z":53,"s":"I","n":"Iodine","m":126.9,"p":5,"g":17,"c":"Halogen","mp":null,"bp":null,"en":2.66,"ec":""},{"z":54,"s":"Xe","n":"Xenon","m":131.29,"p":5,"g":18,"c":"Noble gas","mp":null,"bp":null,"en":2.6,"ec":""},{"z":55,"s":"Cs","n":"Cesium","m":132.91,"p":6,"g":1,"c":"Alkali metal","mp":null,"bp":null,"en":0.79,"ec":""},{"z":56,"s":"Ba","n":"Barium","m":137.33,"p":6,"g":2,"c":"Alkaline earth","mp":null,"bp":null,"en":0.89,"ec":""},{"z":57,"s":"La","n":"Lanthanum","m":138.91,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.1,"ec":""},{"z":58,"s":"Ce","n":"Cerium","m":140.12,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.12,"ec":""},{"z":59,"s":"Pr","n":"Praseodymium","m":140.91,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.13,"ec":""},{"z":60,"s":"Nd","n":"Neodymium","m":144.24,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.14,"ec":""},{"z":61,"s":"Pm","n":"Promethium","m":145.0,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":null,"ec":""},{"z":62,"s":"Sm","n":"Samarium","m":150.36,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.17,"ec":""},{"z":63,"s":"Eu","n":"Europium","m":151.96,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":null,"ec":""},{"z":64,"s":"Gd","n":"Gadolinium","m":157.25,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.2,"ec":""},{"z":65,"s":"Tb","n":"Terbium","m":158.93,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":null,"ec":""},{"z":66,"s":"Dy","n":"Dysprosium","m":162.5,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.22,"ec":""},{"z":67,"s":"Ho","n":"Holmium","m":164.93,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.23,"ec":""},{"z":68,"s":"Er","n":"Erbium","m":167.26,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.24,"ec":""},{"z":69,"s":"Tm","n":"Thulium","m":168.93,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.25,"ec":""},{"z":70,"s":"Yb","n":"Ytterbium","m":173.05,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":null,"ec":""},{"z":71,"s":"Lu","n":"Lutetium","m":174.97,"p":6,"g":3,"c":"Lanthanide","mp":null,"bp":null,"en":1.27,"ec":""},{"z":72,"s":"Hf","n":"Hafnium","m":178.49,"p":6,"g":4,"c":"Transition metal","mp":null,"bp":null,"en":1.3,"ec":""},{"z":73,"s":"Ta","n":"Tantalum","m":180.95,"p":6,"g":5,"c":"Transition metal","mp":null,"bp":null,"en":1.5,"ec":""},{"z":74,"s":"W","n":"Tungsten","m":183.84,"p":6,"g":6,"c":"Transition metal","mp":null,"bp":null,"en":2.36,"ec":""},{"z":75,"s":"Re","n":"Rhenium","m":186.21,"p":6,"g":7,"c":"Transition metal","mp":null,"bp":null,"en":1.9,"ec":""},{"z":76,"s":"Os","n":"Osmium","m":190.23,"p":6,"g":8,"c":"Transition metal","mp":null,"bp":null,"en":2.2,"ec":""},{"z":77,"s":"Ir","n":"Iridium","m":192.22,"p":6,"g":9,"c":"Transition metal","mp":null,"bp":null,"en":2.2,"ec":""},{"z":78,"s":"Pt","n":"Platinum","m":195.08,"p":6,"g":10,"c":"Transition metal","mp":null,"bp":null,"en":2.28,"ec":""},{"z":79,"s":"Au","n":"Gold","m":196.97,"p":6,"g":11,"c":"Transition metal","mp":null,"bp":null,"en":2.54,"ec":""},{"z":80,"s":"Hg","n":"Mercury","m":200.59,"p":6,"g":12,"c":"Transition metal","mp":null,"bp":null,"en":2.0,"ec":""},{"z":81,"s":"Tl","n":"Thallium","m":204.38,"p":6,"g":13,"c":"Post-transition metal","mp":null,"bp":null,"en":1.62,"ec":""},{"z":82,"s":"Pb","n":"Lead","m":207.2,"p":6,"g":14,"c":"Post-transition metal","mp":null,"bp":null,"en":2.33,"ec":""},{"z":83,"s":"Bi","n":"Bismuth","m":208.98,"p":6,"g":15,"c":"Post-transition metal","mp":null,"bp":null,"en":2.02,"ec":""},{"z":84,"s":"Po","n":"Polonium","m":209.0,"p":6,"g":16,"c":"Metalloid","mp":null,"bp":null,"en":2.0,"ec":""},{"z":85,"s":"At","n":"Astatine","m":210.0,"p":6,"g":17,"c":"Halogen","mp":null,"bp":null,"en":2.2,"ec":""},{"z":86,"s":"Rn","n":"Radon","m":222.0,"p":6,"g":18,"c":"Noble gas","mp":null,"bp":null,"en":null,"ec":""},{"z":87,"s":"Fr","n":"Francium","m":223.0,"p":7,"g":1,"c":"Alkali metal","mp":null,"bp":null,"en":0.7,"ec":""},{"z":88,"s":"Ra","n":"Radium","m":226.0,"p":7,"g":2,"c":"Alkaline earth","mp":null,"bp":null,"en":0.9,"ec":""},{"z":89,"s":"Ac","n":"Actinium","m":227.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.1,"ec":""},{"z":90,"s":"Th","n":"Thorium","m":232.04,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":91,"s":"Pa","n":"Protactinium","m":231.04,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.5,"ec":""},{"z":92,"s":"U","n":"Uranium","m":238.03,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.38,"ec":""},{"z":93,"s":"Np","n":"Neptunium","m":237.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.36,"ec":""},{"z":94,"s":"Pu","n":"Plutonium","m":244.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.28,"ec":""},{"z":95,"s":"Am","n":"Americium","m":243.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":96,"s":"Cm","n":"Curium","m":247.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":97,"s":"Bk","n":"Berkelium","m":247.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":98,"s":"Cf","n":"Californium","m":251.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":99,"s":"Es","n":"Einsteinium","m":252.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":100,"s":"Fm","n":"Fermium","m":257.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":101,"s":"Md","n":"Mendelevium","m":258.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":102,"s":"No","n":"Nobelium","m":259.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":103,"s":"Lr","n":"Lawrencium","m":262.0,"p":7,"g":3,"c":"Actinide","mp":null,"bp":null,"en":1.3,"ec":""},{"z":104,"s":"Rf","n":"Rutherfordium","m":267.0,"p":7,"g":4,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":105,"s":"Db","n":"Dubnium","m":268.0,"p":7,"g":5,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":106,"s":"Sg","n":"Seaborgium","m":269.0,"p":7,"g":6,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":107,"s":"Bh","n":"Bohrium","m":270.0,"p":7,"g":7,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":108,"s":"Hs","n":"Hassium","m":269.0,"p":7,"g":8,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":109,"s":"Mt","n":"Meitnerium","m":277.0,"p":7,"g":9,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":110,"s":"Ds","n":"Darmstadtium","m":281.0,"p":7,"g":10,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":111,"s":"Rg","n":"Roentgenium","m":282.0,"p":7,"g":11,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":112,"s":"Cn","n":"Copernicium","m":285.0,"p":7,"g":12,"c":"Transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":113,"s":"Nh","n":"Nihonium","m":286.0,"p":7,"g":13,"c":"Post-transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":114,"s":"Fl","n":"Flerovium","m":290.0,"p":7,"g":14,"c":"Post-transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":115,"s":"Mc","n":"Moscovium","m":290.0,"p":7,"g":15,"c":"Post-transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":116,"s":"Lv","n":"Livermorium","m":293.0,"p":7,"g":16,"c":"Post-transition metal","mp":null,"bp":null,"en":null,"ec":""},{"z":117,"s":"Ts","n":"Tennessine","m":294.0,"p":7,"g":17,"c":"Halogen","mp":null,"bp":null,"en":null,"ec":""},{"z":118,"s":"Og","n":"Oganesson","m":294.0,"p":7,"g":18,"c":"Noble gas","mp":null,"bp":null,"en":null,"ec":""}];
    const CAT_COLORS = {
      "alkali metal": "#7f1d1d", "alkaline earth metal": "#7c2d12", "transition metal": "#1e3a5f",
      "post-transition metal": "#1f4e5f", "metalloid": "#14532d", "nonmetal": "#0f766e",
      "diatomic nonmetal": "#0f766e", "polyatomic nonmetal": "#0d9488", "halogen": "#047857",
      "noble gas": "#4c1d95", "lanthanide": "#581c87", "actinide": "#701a75"
    };
    function ptColor(el, mode, tempK) {
      if (mode === "mass") {
        const t = Math.min(1, el.m / 294);
        const r = Math.round(14 + t * 220), g = Math.round(116 - t * 65), b = Math.round(144 + t * 40);
        return `rgb(${r},${g},${b})`;
      }
      if (mode === "phase") {
        if (el.mp == null || el.bp == null) return "#334155";
        const mp = el.mp, bp = el.bp;
        if (tempK < mp) return "#1e40af"; // solid
        if (tempK < bp) return "#0891b2"; // liquid
        return "#be123c"; // gas
      }
      const key = (el.c || "").toLowerCase();
      for (const [k, col] of Object.entries(CAT_COLORS)) if (key.includes(k)) return col;
      return "#243447";
    }
    function ptPos(el) {
      if (el.z >= 57 && el.z <= 71) return [9, el.z - 57 + 4];
      if (el.z >= 89 && el.z <= 103) return [10, el.z - 89 + 4];
      return [el.p, el.g];
    }
    function renderPeriodicTable() {
      const mode = ptMode.value, tempK = +ptTemp.value;
      ptTempVal.textContent = `${tempK} K`;
      const cells = new Map();
      PT_DATA.forEach(el => {
        const [row, col] = ptPos(el);
        cells.set(`${row}-${col}`, el);
      });
      let html = "";
      for (let r = 1; r <= 10; r++) {
        if (r === 8) { for (let c = 1; c <= 18; c++) html += '<div style="height:10px"></div>'; continue; }
        for (let c = 1; c <= 18; c++) {
          const el = cells.get(`${r}-${c}`);
          if (!el) { html += '<div class="pt-empty"></div>'; continue; }
          const bg = ptColor(el, mode, tempK);
          html += `<div class="pt-cell" style="background:${bg}" data-z="${el.z}"><span class="z">${el.z}</span><span class="sym">${el.s}</span><span class="mass">${el.m.toFixed(1)}</span></div>`;
        }
      }
      ptGrid.innerHTML = html;
      ptGrid.querySelectorAll(".pt-cell").forEach(div => {
        div.onclick = () => {
          const el = PT_DATA.find(x => x.z === +div.dataset.z);
          if (!el) return;
          const phase = (el.mp != null && el.bp != null) ? (tempK < el.mp ? "Solid" : tempK < el.bp ? "Liquid" : "Gas") : "Unknown";
          ptDetail.innerHTML = `<strong style="font-size:1.15rem;color:var(--cyan)">${el.z} · ${el.s} — ${el.n}</strong><br>
            Atomic weight: <strong>${el.m} g/mol</strong> · Category: <strong>${el.c}</strong> · Electronegativity: <strong>${el.en ?? "—"}</strong> · Phase at ${tempK} K: <strong>${phase}</strong><br>
            Melting: <strong>${el.mp != null ? el.mp + " K" : "—"}</strong> · Boiling: <strong>${el.bp != null ? el.bp + " K" : "—"}</strong> ${el.ec ? `· Config: <code>${el.ec}</code>` : ""}`;
        };
      });
    }
    [ptMode, ptTemp].forEach(el => el.addEventListener("input", renderPeriodicTable));

    // ---------- 18. EXACT RATIONAL EQUATION BALANCER ----------
    function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
    function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
    function rNorm([n, d]) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; }
    function rAdd(a, b) { return rNorm([a[0]*b[1] + b[0]*a[1], a[1]*b[1]]); }
    function rSub(a, b) { return rNorm([a[0]*b[1] - b[0]*a[1], a[1]*b[1]]); }
    function rMul(a, b) { return rNorm([a[0]*b[0], a[1]*b[1]]); }
    function rDiv(a, b) { return rNorm([a[0]*b[1], a[1]*b[0]]); }
    window.setBal = eq => { balInput.value = eq; runBalancer(); };
    function runBalancer() {
      balError.textContent = "";
      try {
        const norm = balInput.value.replace(/->|→|⇌/g, "=");
        const sides = norm.split("=");
        if (sides.length !== 2) throw new Error("Use exactly one '->' or '=' arrow.");
        const left = sides[0].split(/\s*\+\s*/).map(s => s.trim()).filter(Boolean);
        const right = sides[1].split(/\s*\+\s*/).map(s => s.trim()).filter(Boolean);
        if (!left.length || !right.length) throw new Error("Need both reactants and products.");
        const all = [...left, ...right];
        const parsed = all.map(s => parseSeq(s));
        const elems = [...new Set(parsed.flatMap(Object.keys))].sort();
        const cols = all.length;
        // Build rational matrix M * x = 0
        const M = elems.map(el => all.map((_, j) => [(j < left.length ? 1 : -1) * (parsed[j][el] || 0), 1]));
        let r = 0; const pivCols = [];
        for (let c = 0; c < cols && r < M.length; c++) {
          let piv = -1;
          for (let i = r; i < M.length; i++) if (M[i][c][0] !== 0) { piv = i; break; }
          if (piv === -1) continue;
          [M[r], M[piv]] = [M[piv], M[r]];
          const pv = M[r][c];
          for (let j = c; j < cols; j++) M[r][j] = rDiv(M[r][j], pv);
          for (let i = 0; i < M.length; i++) {
            if (i === r || M[i][c][0] === 0) continue;
            const f = M[i][c];
            for (let j = c; j < cols; j++) M[i][j] = rSub(M[i][j], rMul(f, M[r][j]));
          }
          pivCols.push(c); r++;
        }
        const freeCol = cols - 1;
        const x = Array.from({ length: cols }, () => [0, 1]);
        x[freeCol] = [1, 1];
        for (let i = pivCols.length - 1; i >= 0; i--) {
          const pc = pivCols[i];
          x[pc] = [-M[i][freeCol][0], M[i][freeCol][1]];
        }
        let denLcm = 1;
        x.forEach(f => { denLcm = lcm(denLcm, f[1]); });
        let ints = x.map(f => Math.round((f[0] * denLcm) / f[1]));
        if (ints.every(v => v <= 0)) ints = ints.map(v => -v);
        if (ints.some(v => v <= 0)) throw new Error("Equation has no positive stoichiometric balance.");
        const gAll = ints.reduce((a, b) => gcd(a, b));
        ints = ints.map(v => v / gAll);
        const fmtSide = (arr, off) => arr.map((s, i) => (ints[off + i] === 1 ? "" : ints[off + i]) + s).join(" + ");
        balOut.textContent = `${fmtSide(left, 0)} = ${fmtSide(right, left.length)}`;
        balCheck.textContent = `Verified across ${elems.length} element(s) ✓`;
        balTable.innerHTML = elems.map(el => {
          const lCount = left.reduce((sum, _, i) => sum + ints[i] * (parsed[i][el] || 0), 0);
          const rCount = right.reduce((sum, _, i) => sum + ints[left.length + i] * (parsed[left.length + i][el] || 0), 0);
          return `<div class="bar-row"><span class="el">${el}</span><div class="bar-track"><div class="bar-fill" style="width:100%"></div></div><span class="bar-pct" style="width:90px">L:${lCount} = R:${rCount}</span></div>`;
        }).join("");
      } catch (e) {
        balOut.textContent = "—"; balCheck.textContent = ""; balTable.innerHTML = "";
        balError.textContent = e.message;
      }
    }
    balRunBtn.onclick = runBalancer;
    balInput.addEventListener("keydown", e => { if (e.key === "Enter") runBalancer(); });

    // ---------- 19. BROWSER LAB NOTEBOOK (localStorage) ----------
    const NB_KEY = "sherif_chemlab_notebook_v1";
    const loadNb = () => { try { return JSON.parse(localStorage.getItem(NB_KEY) || "[]"); } catch { return []; } };
    const saveNb = items => localStorage.setItem(NB_KEY, JSON.stringify(items));
    function renderNotebook() {
      const items = loadNb();
      if (!items.length) {
        nbList.innerHTML = '<p class="hint">No saved snapshots yet. Click <strong>📌 Save Snapshot</strong> in the top bar while exploring any lab!</p>';
        return;
      }
      nbList.innerHTML = items.map((it, idx) => `
        <div class="nb-entry">
          <div>
            <h4>${it.lab} · <span style="color:var(--muted);font-weight:400">${it.time}</span></h4>
            <p>${it.summary}</p>
          </div>
          <button class="btn" onclick="deleteNbEntry(${idx})">Delete</button>
        </div>`).join("");
    }
    window.deleteNbEntry = idx => { const items = loadNb(); items.splice(idx, 1); saveNb(items); renderNotebook(); };
    nbClearBtn.onclick = () => { saveNb([]); renderNotebook(); };
    saveSnapBtn.onclick = () => {
      const activeBtn = document.querySelector(".tab.active");
      const labName = activeBtn ? activeBtn.textContent.trim() : activeTab;
      const preview = (lastCsv.text || "Snapshot saved").split("\n").slice(0, 4).join("\n");
      const items = loadNb();
      items.unshift({ lab: labName, time: new Date().toLocaleString(), summary: preview });
      saveNb(items.slice(0, 50));
      saveSnapBtn.textContent = "✅ Saved!";
      setTimeout(() => { saveSnapBtn.textContent = I18N[lang].saveSnap || "📌 Save Snapshot"; }, 1200);
      if (activeTab === "notebook") renderNotebook();
    };

    function redrawActive() {
      if (activeTab === "petroleum") drawPetroleum();
      else if (activeTab === "vle") drawVle();
      else if (activeTab === "kinetics") drawKinetics();
      else if (activeTab === "reactor") drawReactor();
      else if (activeTab === "thermo") drawThermo();
      else if (activeTab === "titration") drawTitration();
      else if (activeTab === "realgas") drawRealGas();
      else if (activeTab === "speciation") drawSpeciation();
      else if (activeTab === "industrial") drawIndustrial();
      else if (activeTab === "electro") drawElectro();
      else if (activeTab === "spectro") drawSpectro();
      else if (activeTab === "organic") drawOrganic();
      else if (activeTab === "solubility") drawBuffer();
      else if (activeTab === "quantum") drawQuantum();
      else if (activeTab === "maxwell") drawMaxwell();
      else if (activeTab === "ptable") renderPeriodicTable();
      else if (activeTab === "balancer") runBalancer();
      else if (activeTab === "vsepr") drawVsepr();
      else if (activeTab === "distill") drawDistill();
      else if (activeTab === "pathway") drawPathway();
      else if (activeTab === "hxflow") drawHxFlow();
      else if (activeTab === "irnmr") drawIrNmr();
      else if (activeTab === "quiz") initQuizIfNeeded();
      else if (activeTab === "biochem") drawBiochem();
      else if (activeTab === "phasediag") drawPhaseDiag();
      else if (activeTab === "materials") drawMaterials();
      else if (activeTab === "curvefit") drawCurveFit();
      else if (activeTab === "chemdraw") drawChemDraw();
      else if (activeTab === "optimizer") drawOptimizer();
      else if (activeTab === "bench") drawBench();
      else if (activeTab === "notebook") renderNotebook();
      else { updateFormula(); updateUnits(); }
    }

    // ---------- OMNISOLVER PRO: COMPLEX SCIENTIFIC & CHEMICAL SOLVER ----------
    const PHYS = { R: 8.314462618, R_L: 0.082057366, F: 96485.33212, Na: 6.02214076e23, kB: 1.380649e-23, h: 6.62607015e-34, c: 2.99792458e8, Kw: 1e-14 };
    const VDW_DB = {
      co2: { name: "CO₂", a: 3.592, b: 0.04267, Tc: 304.13, Pc: 72.81, w: 0.224 },
      ch4: { name: "CH₄", a: 2.253, b: 0.04278, Tc: 190.56, Pc: 45.39, w: 0.011 },
      n2:  { name: "N₂",  a: 1.390, b: 0.03913, Tc: 126.20, Pc: 33.56, w: 0.038 },
      o2:  { name: "O₂",  a: 1.360, b: 0.03183, Tc: 154.58, Pc: 49.77, w: 0.022 },
      nh3: { name: "NH₃", a: 4.170, b: 0.03707, Tc: 405.40, Pc: 111.8, w: 0.256 },
      h2o: { name: "H₂O", a: 5.464, b: 0.03049, Tc: 647.10, Pc: 217.8, w: 0.344 },
      h2:  { name: "H₂",  a: 0.244, b: 0.02661, Tc: 33.19,  Pc: 12.96, w: -0.219 },
      he:  { name: "He",  a: 0.034, b: 0.02370, Tc: 5.19,   Pc: 2.24,  w: -0.390 }
    };

    function showOmni(title, main, sub = "") {
      omniTitle.textContent = title;
      omniMain.textContent = main;
      omniSub.textContent = sub;
      omniOut.classList.add("show");
    }
    function getNamedParams(text) {
      const out = {};
      const re = /([A-Za-z][A-Za-z0-9_]*)\s*=\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)/g;
      let m;
      while ((m = re.exec(text)) !== null) out[m[1].toLowerCase()] = parseFloat(m[2]);
      return out;
    }
    function parseSpeciesWithCharge(rawSp) {
      let s = rawSp.trim();
      if (s === "e-" || s === "e^-" || s === "e") return { raw: rawSp.trim(), counts: {}, charge: -1, isElectron: true };
      let charge = 0;
      let m = s.match(/\^(\d*)([+-])$/);
      if (m) { charge = (m[2] === "+" ? 1 : -1) * (m[1] ? parseInt(m[1], 10) : 1); s = s.slice(0, m.index); }
      else {
        m = s.match(/^([A-Z][a-z]?)(\d+)([+-])$/);
        if (m) { charge = (m[3] === "+" ? 1 : -1) * parseInt(m[2], 10); s = m[1]; }
        else {
          m = s.match(/([+-])$/);
          if (m) {
            charge = m[1] === "+" ? 1 : -1;
            s = s.slice(0, -1);
            const m2 = s.match(/(?:\)|\]|[A-Za-z]+)(\d+)$/);
            if (m2 && !/^(SO|CO|NO|PO|MnO|CrO|Cr2O|ClO|BrO|IO|BO|SiO|S2O|C2O|HCO|HSO|HPO|OH|NH|CN|SCN|CH3COO)/.test(s)) {
              // monoatomic-like check already handled above
            }
          }
        }
      }
      // Handle polyatomic with explicit integer charge like SO4^2- (done) or CO3^2-
      const counts = parseSeq(s);
      return { raw: rawSp.trim(), counts, charge, isElectron: false };
    }
    function molarMassFromCounts(counts) {
      let mass = 0;
      for (const [el, cnt] of Object.entries(counts)) {
        const row = PT_DATA.find(x => x.s === el);
        if (!row) throw new Error(`Unknown element: ${el}`);
        mass += row.m * cnt;
      }
      return mass;
    }
    function balanceQuick(eq) {
      const norm = eq.replace(/^(balance|bal)\s+/i, "").replace(/->|→|⇌/g, "=");
      const sides = norm.split("=");
      if (sides.length !== 2) throw new Error("Use one '->' or '=' arrow.");
      const leftRaw = sides[0].split(/\s+\+\s+/).map(s => s.trim()).filter(Boolean);
      const rightRaw = sides[1].split(/\s+\+\s+/).map(s => s.trim()).filter(Boolean);
      const allRaw = [...leftRaw, ...rightRaw];
      const parsed = allRaw.map(parseSpeciesWithCharge);
      const hasCharge = parsed.some(p => p.charge !== 0);
      const elems = [...new Set(parsed.flatMap(p => Object.keys(p.counts)))].sort();
      const rowsKeys = hasCharge ? [...elems, "_CHARGE_"] : elems;
      const cols = allRaw.length;
      const M = rowsKeys.map(key => allRaw.map((_, j) => {
        const sign = j < leftRaw.length ? 1 : -1;
        const val = key === "_CHARGE_" ? parsed[j].charge : (parsed[j].counts[key] || 0);
        return [sign * val, 1];
      }));
      let r = 0; const pivCols = [];
      for (let c = 0; c < cols && r < M.length; c++) {
        let piv = -1;
        for (let i = r; i < M.length; i++) if (M[i][c][0] !== 0) { piv = i; break; }
        if (piv === -1) continue;
        [M[r], M[piv]] = [M[piv], M[r]];
        const pv = M[r][c];
        for (let j = c; j < cols; j++) M[r][j] = rDiv(M[r][j], pv);
        for (let i = 0; i < M.length; i++) {
          if (i === r || M[i][c][0] === 0) continue;
          const f = M[i][c];
          for (let j = c; j < cols; j++) M[i][j] = rSub(M[i][j], rMul(f, M[r][j]));
        }
        pivCols.push(c); r++;
      }
      const x = Array.from({ length: cols }, () => [0, 1]);
      const freeCols = [];
      for (let c = 0; c < cols; c++) if (!pivCols.includes(c)) freeCols.push(c);
      if (!freeCols.length) throw new Error("System is over-determined; check equation or charges.");
      x[freeCols[freeCols.length - 1]] = [1, 1];
      for (let i = pivCols.length - 1; i >= 0; i--) {
        let sum = [0, 1];
        for (const fc of freeCols) sum = rAdd(sum, rMul(M[i][fc], x[fc]));
        x[pivCols[i]] = [-sum[0], sum[1]];
      }
      let denLcm = 1; x.forEach(f => { denLcm = lcm(denLcm, f[1]); });
      let ints = x.map(f => Math.round((f[0] * denLcm) / f[1]));
      if (ints.every(v => v <= 0)) ints = ints.map(v => -v);
      if (ints.some(v => v <= 0)) throw new Error("No positive integer balance found (check ionic charges, e.g. SO4^2-).");
      const gAll = ints.reduce((a, b) => gcd(a, b));
      ints = ints.map(v => v / gAll);
      const fmt = (arr, off) => arr.map((s, i) => (ints[off + i] === 1 ? "" : ints[off + i]) + s).join(" + ");
      const masses = allRaw.map((s, i) => parsed[i].isElectron ? "e⁻: 0 g/mol" : `${s}: ${molarMassFromCounts(parsed[i].counts).toFixed(2)} g/mol`).join("  ·  ");
      const chL = leftRaw.reduce((a, _, i) => a + ints[i] * parsed[i].charge, 0);
      const chR = rightRaw.reduce((a, _, i) => a + ints[leftRaw.length + i] * parsed[leftRaw.length + i].charge, 0);
      const chInfo = hasCharge ? `  ·  Charge balance: ${chL >= 0 ? "+" : ""}${chL} = ${chR >= 0 ? "+" : ""}${chR} ✓` : "";
      return {
        eq: `${fmt(leftRaw, 0)} = ${fmt(rightRaw, leftRaw.length)}`,
        detail: `Verified across ${elems.length} elements${chInfo}\n${masses}`,
        left: leftRaw, right: rightRaw, ints, parsed
      };
    }
    function solveWeakPH(C, K, isBase = false) {
      const f = x => x * x * x + K * x * x - (K * C + PHYS.Kw) * x - K * PHYS.Kw;
      let lo = 1e-14, hi = Math.max(C + K + 1, 1);
      for (let i = 0; i < 120; i++) {
        const mid = (lo + hi) / 2;
        if (f(mid) > 0) hi = mid; else lo = mid;
      }
      const x = (lo + hi) / 2;
      const pH = isBase ? 14 + Math.log10(x) : -Math.log10(x);
      return { x, pH, alpha: (x / C) * 100 };
    }
    function safeSciEval(expr) {
      const clean = expr.replace(/^calc\s+/i, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/\^/g, "**").trim();
      const allowed = /^[0-9+\-*/().,\sA-Za-z_]+$/;
      if (!allowed.test(clean)) throw new Error("Unsupported characters in expression.");
      const scope = {
        sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
        sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
        ln: Math.log, log: Math.log10, log10: Math.log10, log2: Math.log2,
        exp: Math.exp, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, pow: Math.pow,
        pi: Math.PI, e: Math.E,
        R: PHYS.R, R_L: PHYS.R_L, F: PHYS.F, Na: PHYS.Na, kB: PHYS.kB, h: PHYS.h, c: PHYS.c, Kw: PHYS.Kw
      };
      const ids = clean.match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
      for (const id of ids) {
        if (!(id in scope)) throw new Error(`Unknown function/constant: ${id}`);
      }
      const fn = new Function(...Object.keys(scope), `"use strict"; return (${clean});`);
      const val = fn(...Object.values(scope));
      if (typeof val !== "number" || !Number.isFinite(val)) throw new Error("Result is not a finite number.");
      return { expr: clean, val };
    }
    function runOmniSolver() {
      const raw = (omniInput.value || "").trim();
      if (!raw) return;
      const lower = raw.toLowerCase();
      try {
        // 1. Stoichiometry / Limiting Reagent: "stoich 10g Fe + 5g O2 -> Fe2O3"
        if (/^stoich\s+/i.test(raw) && (raw.includes("->") || raw.includes("→") || raw.includes("="))) {
          const body = raw.replace(/^stoich\s+/i, "").replace(/->|→/g, "=");
          const [lSide, rSide] = body.split("=");
          const amounts = [];
          const cleanLeft = lSide.split(/\s+\+\s+/).map(term => {
            const tm = term.trim().match(/^([0-9.eE+-]+)\s*(kg|mg|g|mmol|mol)?\s+(.+)$/i);
            if (!tm) { amounts.push(null); return term.trim(); }
            const val = parseFloat(tm[1]), unit = (tm[2] || "g").toLowerCase(), sp = tm[3].trim();
            amounts.push({ val, unit, sp });
            return sp;
          });
          const bal = balanceQuick(`${cleanLeft.join(" + ")} = ${rSide.trim()}`);
          const given = amounts.map((a, i) => {
            if (!a) return null;
            const mw = molarMassFromCounts(bal.parsed[i].counts);
            let mol = a.unit === "mol" ? a.val : a.unit === "mmol" ? a.val / 1e3 : a.unit === "kg" ? (a.val * 1000) / mw : a.unit === "mg" ? (a.val / 1000) / mw : a.val / mw;
            return { sp: a.sp, mol, mw, coeff: bal.ints[i], extent: mol / bal.ints[i] };
          }).filter(Boolean);
          if (!given.length) throw new Error("Provide reactant amounts, e.g. 'stoich 10g Fe + 5g O2 -> Fe2O3'.");
          const limiter = given.reduce((m, g) => g.extent < m.extent ? g : m);
          const ξ = limiter.extent;
          const products = bal.right.map((sp, i) => {
            const idx = bal.left.length + i;
            const mol = ξ * bal.ints[idx];
            const mw = molarMassFromCounts(bal.parsed[idx].counts);
            return `${sp}: ${mol.toFixed(4)} mol (${(mol * mw).toFixed(3)} g)`;
          }).join("  ·  ");
          const excess = given.filter(g => g !== limiter).map(g => {
            const leftMol = g.mol - ξ * g.coeff;
            return `${g.sp}: ${leftMol.toFixed(4)} mol (${(leftMol * g.mw).toFixed(3)} g) left`;
          }).join("  ·  ");
          showOmni(
            `Stoichiometry & Limiting Reagent (${limiter.sp} limits)`,
            bal.eq,
            `Extent ξ = ${ξ.toFixed(4)} mol\nProducts: ${products}${excess ? `\nExcess: ${excess}` : ""}`
          );
          return;
        }
        // 2. Reaction balancing (neutral, redox, ionic with charge balance)
        if (raw.includes("->") || raw.includes("→") || raw.includes("⇌") || (/^balance\s+/i.test(raw) && raw.includes("="))) {
          const res = balanceQuick(raw);
          showOmni("Balanced Chemical / Redox Equation", res.eq, res.detail);
          return;
        }
        // 3. Scientific Math Calculator: "calc ..."
        if (/^calc\s+/i.test(raw)) {
          const r = safeSciEval(raw);
          const fmt = Math.abs(r.val) >= 1e5 || (Math.abs(r.val) > 0 && Math.abs(r.val) < 1e-4) ? r.val.toExponential(6) : +r.val.toPrecision(10);
          showOmni("Scientific Calculator", `${fmt}`, `Expression: ${r.expr}\nConstants: R=${PHYS.R}, F=${PHYS.F}, Na=${PHYS.Na.toExponential(3)}, Kw=1e-14`);
          return;
        }
        const kv = getNamedParams(raw);
        // 4. van der Waals & Peng-Robinson Real Gas
        if (/^(vdw|real\s*gas|pr)\s+/i.test(raw)) {
          const gasKey = Object.keys(VDW_DB).find(k => new RegExp(`\\b${k}\\b`, "i").test(raw));
          const g = gasKey ? VDW_DB[gasKey] : null;
          const n = kv.n ?? 1, T = kv.t ?? 298.15, V = kv.v ?? 1;
          const a = kv.a ?? (g ? g.a : undefined), b = kv.b ?? (g ? g.b : undefined);
          if (a === undefined || b === undefined) throw new Error("Specify gas (CO2, CH4, N2, NH3, H2O, O2, H2) or a=..., b=...");
          const Vm = V / n;
          if (Vm <= b) throw new Error(`Molar volume (${Vm.toFixed(4)} L/mol) must exceed b (${b}).`);
          const P_ideal = (n * PHYS.R_L * T) / V;
          const P_vdw = (PHYS.R_L * T) / (Vm - b) - a / (Vm * Vm);
          let extra = "";
          if (g || (kv.tc && kv.pc)) {
            const Tc = kv.tc ?? g.Tc, Pc = kv.pc ?? g.Pc, w = kv.w ?? (g ? g.w : 0);
            const Tr = T / Tc;
            const kappa = 0.37464 + 1.54226 * w - 0.26992 * w * w;
            const alpha = Math.pow(1 + kappa * (1 - Math.sqrt(Tr)), 2);
            const aPR = 0.45724 * (PHYS.R_L * PHYS.R_L * Tc * Tc) / Pc * alpha;
            const bPR = 0.07780 * (PHYS.R_L * Tc) / Pc;
            const P_pr = (PHYS.R_L * T) / (Vm - bPR) - aPR / (Vm * Vm + 2 * bPR * Vm - bPR * bPR);
            const Z_pr = (P_pr * Vm) / (PHYS.R_L * T);
            extra = `\nPeng–Robinson: ${P_pr.toFixed(4)} atm (Z = ${Z_pr.toFixed(4)})`;
          }
          const Z_vdw = (P_vdw * Vm) / (PHYS.R_L * T);
          showOmni(`Real Gas EOS — ${g ? g.name : "Custom"} (T=${T} K, V=${V} L, n=${n} mol)`,
            `van der Waals: ${P_vdw.toFixed(4)} atm  (Ideal: ${P_ideal.toFixed(4)} atm)`,
            `Z_vdW = ${Z_vdw.toFixed(4)}  ·  Deviation = ${(((P_vdw - P_ideal) / P_ideal) * 100).toFixed(2)}%${extra}`);
          return;
        }
        // 5. Gibbs Free Energy & Keq & Crossover T
        if (lower.startsWith("gibbs") || (kv.dh !== undefined && kv.ds !== undefined && kv.t !== undefined)) {
          const dH = kv.dh, dS = kv.ds, T = kv.t; // dH in kJ/mol, dS in kJ/(mol·K)
          if (dH === undefined || dS === undefined || T === undefined) throw new Error("Use: gibbs dH=-92.4 dS=-0.198 T=500 (kJ/mol, kJ/mol·K, K)");
          const dG = dH - T * dS;
          const Keq = Math.exp((-dG * 1000) / (PHYS.R * T));
          const Tcross = dS !== 0 ? dH / dS : null;
          showOmni("Gibbs Free Energy & Equilibrium",
            `ΔG = ${dG.toFixed(3)} kJ/mol  (${dG < 0 ? "Spontaneous" : dG > 0 ? "Non-spontaneous" : "At Equilibrium"})`,
            `K_eq = ${Keq.toExponential(4)}${Tcross && Tcross > 0 ? `  ·  Crossover T = ${Tcross.toFixed(1)} K` : ""}\nInput units: ΔH (kJ/mol), ΔS (kJ/mol·K), T (K)`);
          return;
        }
        // 6. van 't Hoff Equation
        if (lower.includes("vant") && kv.k1 && kv.t1 && kv.dh !== undefined && kv.t2) {
          const K2 = kv.k1 * Math.exp((-kv.dh / PHYS.R) * (1 / kv.t2 - 1 / kv.t1));
          showOmni("van 't Hoff Equilibrium Shift", `K₂ = ${K2.toExponential(4)}`, `At T₂ = ${kv.t2} K (from K₁ = ${kv.k1} at ${kv.t1} K, ΔH = ${kv.dh} J/mol)`);
          return;
        }
        // 7. Nernst Electrochemistry
        if (lower.startsWith("nernst") || (kv.e0 !== undefined && kv.n && kv.q !== undefined)) {
          const T = kv.t ?? 298.15;
          const E = kv.e0 - (PHYS.R * T) / (kv.n * PHYS.F) * Math.log(kv.q);
          const dG = (-kv.n * PHYS.F * E) / 1000;
          const Keq = Math.exp((kv.n * PHYS.F * kv.e0) / (PHYS.R * T));
          showOmni("Nernst Equation (Electrochemistry)", `E_cell = ${E.toFixed(5)} V`, `ΔG = ${dG.toFixed(2)} kJ/mol  ·  K_eq(at E°) = ${Keq.toExponential(3)}  ·  T = ${T} K`);
          return;
        }
        // 8. Faraday Electrolysis
        if (lower.startsWith("faraday") && kv.i && kv.t && kv.n && kv.m) {
          const Q = kv.i * kv.t;
          const molE = Q / PHYS.F;
          const molProd = molE / kv.n;
          const mass = molProd * kv.m;
          showOmni("Faraday's Law of Electrolysis", `Deposited Mass = ${mass.toFixed(4)} g`, `Charge Q = ${Q.toFixed(1)} C  ·  ${molE.toFixed(4)} mol e⁻  ·  ${molProd.toFixed(4)} mol product`);
          return;
        }
        // 9. Arrhenius & Integrated Rate Laws
        if (lower.startsWith("arrhenius") && kv.a && kv.ea !== undefined && kv.t) {
          const k = kv.a * Math.exp(-kv.ea / (PHYS.R * kv.t));
          showOmni("Arrhenius Rate Constant", `k = ${k.toExponential(5)}`, `A = ${kv.a.toExponential(2)}, Ea = ${kv.ea} J/mol, T = ${kv.t} K`);
          return;
        }
        if (lower.startsWith("kinetics") && kv.k && kv.c0 && kv.t !== undefined) {
          const ord = kv.order ?? 1;
          let Ct, tHalf;
          if (ord === 0) { Ct = Math.max(0, kv.c0 - kv.k * kv.t); tHalf = kv.c0 / (2 * kv.k); }
          else if (ord === 1) { Ct = kv.c0 * Math.exp(-kv.k * kv.t); tHalf = Math.LN2 / kv.k; }
          else if (ord === 2) { Ct = 1 / (1 / kv.c0 + kv.k * kv.t); tHalf = 1 / (kv.k * kv.c0); }
          else throw new Error("Supported kinetics orders: 0, 1, or 2.");
          const X = ((kv.c0 - Ct) / kv.c0) * 100;
          showOmni(`Integrated Kinetics (Order ${ord})`, `C(${kv.t}) = ${Ct.toFixed(5)} M  (${X.toFixed(2)}% converted)`, `Half-life t₁/₂ = ${tHalf.toFixed(3)}`);
          return;
        }
        // 10. CSTR vs PFR Reactor Sizing
        if (lower.startsWith("reactor") && kv.k && kv.f0 && kv.c0 && kv.x) {
          const ord = kv.order ?? 1, X = kv.x;
          if (X <= 0 || X >= 1) throw new Error("Conversion X must be between 0 and 1.");
          let V_cstr, V_pfr;
          if (ord === 1) {
            V_cstr = (kv.f0 * X) / (kv.k * kv.c0 * (1 - X));
            V_pfr = (kv.f0 / (kv.k * kv.c0)) * (-Math.log(1 - X));
          } else if (ord === 2) {
            V_cstr = (kv.f0 * X) / (kv.k * kv.c0 * kv.c0 * (1 - X) * (1 - X));
            V_pfr = (kv.f0 / (kv.k * kv.c0 * kv.c0)) * (X / (1 - X));
          } else throw new Error("Supported reactor orders: 1 or 2.");
          showOmni(`Reactor Sizing (Order ${ord}, X=${(X * 100).toFixed(0)}%)`,
            `V_CSTR = ${V_cstr.toFixed(3)} L  vs  V_PFR = ${V_pfr.toFixed(3)} L`,
            `Ratio V_CSTR / V_PFR = ${(V_cstr / V_pfr).toFixed(3)}×  ·  PFR saves ${(((V_cstr - V_pfr) / V_cstr) * 100).toFixed(1)}% volume`);
          return;
        }
        // 11. Carnot Efficiency
        if (lower.startsWith("carnot") && kv.tc && kv.th) {
          if (kv.tc >= kv.th || kv.tc <= 0) throw new Error("Need 0 < Tc < Th (in Kelvin).");
          const eta = (1 - kv.tc / kv.th) * 100;
          showOmni("Carnot Thermal Efficiency", `η_max = ${eta.toFixed(2)}%`, `COP_heat = ${(kv.th / (kv.th - kv.tc)).toFixed(2)}  ·  T_c=${kv.tc} K, T_h=${kv.th} K`);
          return;
        }
        // 12. Exact Weak Acid / Weak Base pH (charge balance) & Buffer
        if (/^weak\s+(acid|base)/i.test(raw) && kv.c) {
          const isBase = /weak\s+base/i.test(raw);
          const K = isBase ? (kv.kb ?? (kv.pkb !== undefined ? Math.pow(10, -kv.pkb) : null)) : (kv.ka ?? (kv.pka !== undefined ? Math.pow(10, -kv.pka) : null));
          if (!K) throw new Error("Provide Ka=/pKa= for weak acid or Kb=/pKb= for weak base.");
          const res = solveWeakPH(kv.c, K, isBase);
          showOmni(isBase ? "Exact Weak Base pH (Charge Balance)" : "Exact Weak Acid pH (Charge Balance)",
            `pH = ${res.pH.toFixed(4)}`,
            `[${isBase ? "OH⁻" : "H⁺"}] = ${res.x.toExponential(4)} M  ·  % Dissociation = ${res.alpha.toFixed(2)}%  ·  Includes Kw = 1e-14`);
          return;
        }
        if (lower.startsWith("buffer") && kv.pka !== undefined && kv.acid && kv.base) {
          const pH = kv.pka + Math.log10(kv.base / kv.acid);
          const C = kv.acid + kv.base;
          const Ka = Math.pow(10, -kv.pka), H = Math.pow(10, -pH);
          const beta = 2.302585 * ((PHYS.Kw / H) + H + (C * Ka * H) / Math.pow(Ka + H, 2));
          showOmni("Buffer (Henderson–Hasselbalch)", `pH = ${pH.toFixed(4)}`, `Ratio [A⁻]/[HA] = ${(kv.base / kv.acid).toFixed(3)}  ·  Buffer capacity β = ${beta.toFixed(4)} M/pH`);
          return;
        }
        // 12b. ICE Table Equilibrium Solver: "ice K=1.8e-5 A0=0.1" (supports A0, optional B0, C0, D0)
        if (lower.startsWith("ice") && kv.k && kv.a0 !== undefined) {
          const K = kv.k, A0 = kv.a0, B0 = kv.b0, C0 = kv.c0 ?? 0, D0 = kv.d0 ?? 0;
          let x;
          if (B0 === undefined) {
            // A <-> C + D: (C0+x)(D0+x)/(A0-x) = K  => x^2 + (C0+D0+K)x + (C0*D0 - K*A0) = 0
            const b = C0 + D0 + K, c = C0 * D0 - K * A0;
            const disc = b * b - 4 * c;
            if (disc < 0) throw new Error("No real equilibrium root.");
            x = (-b + Math.sqrt(disc)) / 2;
            showOmni("ICE Table Equilibrium (A ⇌ C + D)",
              `x = ${x.toExponential(4)} M  (${((x / A0) * 100).toFixed(2)}% reacted)`,
              `[A]_eq = ${(A0 - x).toExponential(4)} M  ·  [C]_eq = ${(C0 + x).toExponential(4)} M  ·  [D]_eq = ${(D0 + x).toExponential(4)} M`);
          } else {
            // A + B <-> C + D: (C0+x)(D0+x)/((A0-x)(B0-x)) = K
            const a = 1 - K, b = C0 + D0 + K * (A0 + B0), c = C0 * D0 - K * A0 * B0;
            if (Math.abs(a) < 1e-12) x = -c / b;
            else {
              const disc = b * b - 4 * a * c;
              if (disc < 0) throw new Error("No real equilibrium root.");
              const r1 = (-b + Math.sqrt(disc)) / (2 * a), r2 = (-b - Math.sqrt(disc)) / (2 * a);
              const valid = [r1, r2].filter(v => v <= Math.min(A0, B0) && v >= -Math.min(C0, D0));
              x = valid[0] ?? r1;
            }
            showOmni("ICE Table Equilibrium (A + B ⇌ C + D)",
              `x = ${x.toExponential(4)} M`,
              `[A]=${(A0-x).toExponential(3)}, [B]=${(B0-x).toExponential(3)}, [C]=${(C0+x).toExponential(3)}, [D]=${(D0+x).toExponential(3)} M`);
          }
          return;
        }
        // 12c. Ksp Molar Solubility: "ksp Ksp=1.1e-12 x=1 y=2"
        if (lower.startsWith("ksp") && kv.ksp) {
          const x = kv.x ?? 1, y = kv.y ?? 1;
          const denom = Math.pow(x, x) * Math.pow(y, y);
          const s = Math.pow(kv.ksp / denom, 1 / (x + y));
          showOmni(`Solubility Product (A${x}B${y} ⇌ ${x}A + ${y}B)`,
            `Molar solubility s = ${s.toExponential(4)} mol/L`,
            `[A] = ${(x * s).toExponential(3)} M  ·  [B] = ${(y * s).toExponential(3)} M  ·  Ksp = ${kv.ksp.toExponential(2)}`);
          return;
        }
        // 12d. Clausius-Clapeyron Equation: "clausius P1=1 T1=373.15 dH=40700 T2=353.15" (or P2=...)
        if (lower.startsWith("clausius") && kv.p1 && kv.t1 && kv.dh !== undefined) {
          if (kv.t2) {
            const P2 = kv.p1 * Math.exp((-kv.dh / PHYS.R) * (1 / kv.t2 - 1 / kv.t1));
            showOmni("Clausius–Clapeyron Equation", `P₂ = ${P2.toFixed(5)} (same unit as P₁)`, `At T₂ = ${kv.t2} K (ΔH_vap = ${kv.dh} J/mol)`);
          } else if (kv.p2) {
            const invT2 = 1 / kv.t1 - (PHYS.R / kv.dh) * Math.log(kv.p2 / kv.p1);
            const T2 = 1 / invT2;
            showOmni("Clausius–Clapeyron Boiling Point", `T₂ = ${T2.toFixed(2)} K  (${(T2 - 273.15).toFixed(2)} °C)`, `At P₂ = ${kv.p2} (from P₁=${kv.p1}, T₁=${kv.t1} K)`);
          } else throw new Error("Provide T2= or P2= in Clausius–Clapeyron.");
          return;
        }
        // 12e. Raoult's Law (Binary Ideal VLE)
        if (lower.startsWith("raoult") && kv.xa !== undefined && kv.pa !== undefined && kv.pb !== undefined) {
          const xB = 1 - kv.xa;
          const pA = kv.xa * kv.pa, pB = xB * kv.pb, Ptot = pA + pB;
          showOmni("Raoult's Law (Binary Ideal VLE)",
            `P_total = ${Ptot.toFixed(3)}  (y_A = ${(pA / Ptot).toFixed(4)}, y_B = ${(pB / Ptot).toFixed(4)})`,
            `Partial pressures: P_A = ${pA.toFixed(3)} · P_B = ${pB.toFixed(3)} · x_B = ${xB.toFixed(4)}`);
          return;
        }
        // 12f. Colligative Properties (ΔTb & ΔTf)
        if (lower.startsWith("colligative") && kv.m !== undefined) {
          const i = kv.i ?? 1, Kb = kv.kb ?? 0.512, Kf = kv.kf ?? 1.86;
          const dTb = i * Kb * kv.m, dTf = i * Kf * kv.m;
          showOmni("Colligative Properties (ΔTb & ΔTf)",
            `ΔT_b = +${dTb.toFixed(4)} °C  ·  ΔT_f = -${dTf.toFixed(4)} °C`,
            `Water BP = ${(100 + dTb).toFixed(3)} °C  ·  FP = ${(-dTf).toFixed(3)} °C  ·  i=${i}, m=${kv.m} mol/kg`);
          return;
        }
        // 12g. Osmotic Pressure (Π = iMRT)
        if (lower.startsWith("osmotic") && kv.m !== undefined) {
          const i = kv.i ?? 1, T = kv.t ?? 298.15;
          const piAtm = i * kv.m * PHYS.R_L * T;
          showOmni("Osmotic Pressure (Π = iMRT)", `Π = ${piAtm.toFixed(4)} atm  (${(piAtm * 101.325).toFixed(2)} kPa)`, `i = ${i}, M = ${kv.m} mol/L, T = ${T} K`);
          return;
        }
        // 12h. Beer-Lambert Law: "beer e=15000 b=1 C=2e-5" or solve C from A=
        if (lower.startsWith("beer") && kv.e && kv.b) {
          if (kv.c !== undefined) {
            const A = kv.e * kv.b * kv.c;
            const Tpct = Math.pow(10, -A) * 100;
            showOmni("Beer–Lambert Law (A = εbC)", `A = ${A.toFixed(4)}  ·  %T = ${Tpct.toFixed(2)}%`, `ε = ${kv.e} M⁻¹cm⁻¹, b = ${kv.b} cm, C = ${kv.c.toExponential(3)} M`);
          } else if (kv.a !== undefined) {
            const C = kv.a / (kv.e * kv.b);
            showOmni("Beer–Lambert Concentration", `C = ${C.toExponential(4)} M`, `From A = ${kv.a}, ε = ${kv.e}, b = ${kv.b} cm`);
          } else throw new Error("Provide C= (to get A) or A= (to get C).");
          return;
        }
        // 12i. Rydberg Spectral Line
        if (lower.startsWith("rydberg") && kv.n1 && kv.n2) {
          const Z = kv.z ?? 1, R_H = 1.09677583e7;
          const nLo = Math.min(kv.n1, kv.n2), nHi = Math.max(kv.n1, kv.n2);
          if (nLo === nHi) throw new Error("n1 and n2 must be different integers.");
          const invLam = R_H * Z * Z * (1 / (nLo * nLo) - 1 / (nHi * nHi));
          const lamNm = (1 / invLam) * 1e9;
          const E_eV = (PHYS.h * PHYS.c) / (lamNm * 1e-9 * 1.602176634e-19);
          const series = nLo === 1 ? "Lyman (UV)" : nLo === 2 ? "Balmer (Visible)" : nLo === 3 ? "Paschen (IR)" : nLo === 4 ? "Brackett (IR)" : `n=${nLo}`;
          showOmni(`Rydberg Transition (Z=${Z}: n=${nHi} → ${nLo})`,
            `λ = ${lamNm.toFixed(2)} nm  ·  ΔE = ${E_eV.toFixed(3)} eV`,
            `Series: ${series}  ·  ν = ${(PHYS.c / (lamNm * 1e-9)).toExponential(3)} Hz  ·  ${(E_eV * 96.485).toFixed(2)} kJ/mol`);
          return;
        }
        // 12j. Photon Energy: "photon nm=500"
        if (lower.startsWith("photon") && kv.nm) {
          const lamM = kv.nm * 1e-9;
          const nu = PHYS.c / lamM;
          const E_J = PHYS.h * nu;
          const E_eV = E_J / 1.602176634e-19;
          showOmni(`Photon Energy (λ = ${kv.nm} nm)`,
            `E = ${E_eV.toFixed(4)} eV  (${(E_eV * 96.485).toFixed(2)} kJ/mol)`,
            `E = ${E_J.toExponential(3)} J  ·  ν = ${nu.toExponential(3)} Hz  ·  ν̃ = ${(1 / (kv.nm * 1e-7)).toFixed(1)} cm⁻¹`);
          return;
        }
        // 12k. de Broglie Wavelength
        if (lower.startsWith("debroglie") && kv.m && kv.v) {
          const lam = PHYS.h / (kv.m * kv.v);
          showOmni("de Broglie Wavelength (λ = h / mv)", `λ = ${lam.toExponential(4)} m  (${(lam * 1e9).toExponential(4)} nm)`, `m = ${kv.m.toExponential(3)} kg, v = ${kv.v.toExponential(3)} m/s`);
          return;
        }
        // 12l. Nuclear First-Order Decay
        if (lower.startsWith("decay") && kv.n0 && kv.thalf && kv.t !== undefined) {
          const lam = Math.LN2 / kv.thalf;
          const N = kv.n0 * Math.exp(-lam * kv.t);
          showOmni("Nuclear Radioactive Decay",
            `N(${kv.t}) = ${N.toFixed(4)}  (${((N / kv.n0) * 100).toFixed(2)}% remaining)`,
            `λ = ${lam.toExponential(4)} /unit time  ·  Half-lives elapsed = ${(kv.t / kv.thalf).toFixed(3)}`);
          return;
        }
        // 12m. Graham's Law of Effusion
        if (lower.startsWith("graham") && kv.m1 && kv.m2) {
          const ratio = Math.sqrt(kv.m2 / kv.m1);
          showOmni("Graham's Law of Effusion", `Rate₁ / Rate₂ = ${ratio.toFixed(4)}`, `Gas 1 (${kv.m1} g/mol) effuses ${ratio.toFixed(2)}× vs Gas 2 (${kv.m2} g/mol)`);
          return;
        }
        // 12n. Hess's Law Reaction Enthalpy: "hess prod=-393.5*2+-285.8*3 react=-84.7*1"
        if (lower.startsWith("hess")) {
          const pm = raw.match(/prod=([^\s]+)/i), rm = raw.match(/react=([^\s]+)/i);
          if (!pm || !rm) throw new Error("Use: hess prod=-393.5*2+-285.8*3 react=-84.7*1");
          const sumP = safeSciEval(pm[1]).val, sumR = safeSciEval(rm[1]).val;
          const dHrxn = sumP - sumR;
          showOmni("Hess's Law (ΔH°rxn = ΣProducts − ΣReactants)",
            `ΔH°rxn = ${dHrxn.toFixed(2)} kJ/mol  (${dHrxn < 0 ? "Exothermic" : "Endothermic"})`,
            `ΣΔH°f(products) = ${sumP.toFixed(2)}  ·  ΣΔH°f(reactants) = ${sumR.toFixed(2)}`);
          return;
        }
        // 12o. Ionic Strength & Debye-Hückel Activity Coefficient
        if (lower.startsWith("ionic") && kv.c && kv.z1 && kv.z2) {
          const z1 = Math.abs(kv.z1), z2 = Math.abs(kv.z2);
          const g = (a, b) => (b === 0 ? a : g(b, a % b));
          const dd = g(z1, z2), nu1 = z2 / dd, nu2 = z1 / dd;
          const I = 0.5 * kv.c * (nu1 * z1 * z1 + nu2 * z2 * z2);
          const logGamma = -0.509 * z1 * z2 * Math.sqrt(I);
          const gamma = Math.pow(10, logGamma);
          showOmni("Ionic Strength & Debye–Hückel (25 °C)",
            `I = ${I.toFixed(4)} M  ·  γ± = ${gamma.toFixed(4)}`,
            `log₁₀(γ±) = ${logGamma.toFixed(4)}  ·  Stoichiometry ν₊=${nu1}, ν₋=${nu2}`);
          return;
        }
        // 12p. Percent Yield & Atom Economy
        if (lower.startsWith("yield") && kv.actual !== undefined && kv.theo) {
          const py = (kv.actual / kv.theo) * 100;
          const ae = (kv.mwprod && kv.mwall) ? `\nAtom Economy = ${((kv.mwprod / kv.mwall) * 100).toFixed(2)}%` : "";
          showOmni("Reaction Yield & Green Chemistry", `Percent Yield = ${py.toFixed(2)}%`, `Actual = ${kv.actual} / Theoretical = ${kv.theo}${ae}`);
          return;
        }
        // 12q. Gas Density: "gas density M=28.97 P=1 T=298.15"
        if (lower.startsWith("gas density") && kv.m && kv.p && kv.t) {
          const rho = (kv.p * kv.m) / (PHYS.R_L * kv.t);
          showOmni("Ideal Gas Density (ρ = PM / RT)", `ρ = ${rho.toFixed(4)} g/L  (${rho.toFixed(4)} kg/m³)`, `M = ${kv.m} g/mol, P = ${kv.p} atm, T = ${kv.t} K`);
          return;
        }
        // 13. Unit conversion: "2.5 atm to kPa"
        const uMatch = raw.match(/^(?:convert\s+)?([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([A-Za-z°]+\d?)\s+(?:to|in|->)\s*([A-Za-z°]+\d?)$/i);
        if (uMatch) {
          const val = parseFloat(uMatch[1]);
          const alias = u => Object.keys(UNITS).find(x => x.toLowerCase() === u.toLowerCase() || x.replace("°", "").toLowerCase() === u.toLowerCase());
          const ua = alias(uMatch[2]), ub = alias(uMatch[3]);
          if (ua && ub) {
            const [da, fa] = UNITS[ua], [db, fb] = UNITS[ub];
            if (da !== db) throw new Error(`Incompatible dimensions: ${da} (${ua}) → ${db} (${ub}).`);
            let out;
            if (da === "temperature") {
              const K = ua === "K" ? val : ua === "°C" ? val + 273.15 : (val - 32) * 5 / 9 + 273.15;
              if (K < 0) throw new Error("Temperature cannot be below 0 K.");
              out = ub === "K" ? K : ub === "°C" ? K - 273.15 : (K - 273.15) * 9 / 5 + 32;
            } else out = (val * fa) / fb;
            showOmni(`Unit Conversion (${da})`, `${val} ${ua} = ${+out.toPrecision(7)} ${ub}`, "Dimensional check passed ✓");
            return;
          }
        }
        // 14. Strong Acid / Base pH
        const phMatch = lower.match(/^ph\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*m?\s*(hcl|hno3|acid|naoh|koh|base)?/);
        if (phMatch) {
          const c = parseFloat(phMatch[1]);
          if (c <= 0) throw new Error("Concentration must be positive.");
          const isBase = /naoh|koh|base/.test(phMatch[2] || "");
          const ion = (c + Math.sqrt(c * c + 4e-14)) / 2;
          const ph = isBase ? 14 + Math.log10(ion) : -Math.log10(ion);
          showOmni(isBase ? "Strong Base pH (25 °C)" : "Strong Acid pH (25 °C)", `pH = ${ph.toFixed(4)}`, "Includes water autoionization (Kw = 1×10⁻¹⁴)");
          return;
        }
        // 15. API <-> SG
        const apiM = lower.match(/api\s+(?:from\s+sg\s+|sg\s*=\s*)?([0-9.]+)/);
        if (apiM && lower.includes("sg")) {
          const sg = parseFloat(apiM[1]);
          if (sg <= 0) throw new Error("SG must be positive.");
          showOmni("Petroleum API Gravity", `${(141.5 / sg - 131.5).toFixed(4)} °API`, `From SG₆₀°F = ${sg}`);
          return;
        }
        const sgM = lower.match(/sg\s+(?:from\s+api\s+|api\s*=\s*)?([0-9.-]+)/);
        if (sgM && lower.includes("api")) {
          const api = parseFloat(sgM[1]);
          if (api <= -131.5) throw new Error("API must exceed -131.5.");
          showOmni("Specific Gravity at 60 °F", `SG = ${(141.5 / (api + 131.5)).toFixed(6)}`, `From ${api} °API`);
          return;
        }
        // 16. Ideal gas, dilution, heat
        if (lower.includes("ideal") || (kv.n && kv.t && kv.v)) {
          const P = (kv.n * PHYS.R_L * kv.t) / kv.v;
          showOmni("Ideal Gas Law (PV = nRT)", `P = ${P.toFixed(4)} atm  (${(P * 101.325).toFixed(2)} kPa)`, `n=${kv.n} mol, T=${kv.t} K, V=${kv.v} L`);
          return;
        }
        if (lower.includes("dilut") || (kv.c1 && kv.v1 && kv.c2)) {
          if (kv.c2 > kv.c1) throw new Error("Target concentration cannot exceed initial concentration.");
          const v2 = (kv.c1 * kv.v1) / kv.c2;
          showOmni("Dilution (C₁V₁ = C₂V₂)", `V₂ = ${v2.toFixed(4)} mL`, `Add ${(v2 - kv.v1).toFixed(3)} mL solvent`);
          return;
        }
        if (lower.includes("heat") || (kv.m && kv.cp && kv.ti !== undefined && kv.tf !== undefined)) {
          const q = kv.m * kv.cp * (kv.tf - kv.ti);
          showOmni("Sensible Heat (q = mcₚΔT)", `q = ${q.toFixed(2)} J  (${(q / 1000).toFixed(4)} kJ)`, `ΔT = ${(kv.tf - kv.ti).toFixed(2)} °C`);
          return;
        }
        // 17. Element lookup
        const elQuery = raw.replace(/^(element|el|atomic\s+mass)\s+/i, "").trim();
        const foundEl = PT_DATA.find(x => x.s.toLowerCase() === elQuery.toLowerCase() || x.n.toLowerCase() === elQuery.toLowerCase() || String(x.z) === elQuery);
        if (foundEl && (lower.startsWith("element") || lower.startsWith("el ") || raw.length <= 2 || foundEl.n.toLowerCase() === elQuery.toLowerCase())) {
          showOmni(`Element #${foundEl.z} — ${foundEl.n} (${foundEl.s})`, `${foundEl.m} g/mol`, `Category: ${foundEl.c} · EN: ${foundEl.en ?? "—"} · MP: ${foundEl.mp ?? "—"} K · BP: ${foundEl.bp ?? "—"} K`);
          return;
        }
        // 18. Formula molar mass
        const fQuery = raw.replace(/^(molar\s*mass|mass|mw|mm)\s+/i, "").trim();
        if (/^[A-Za-z0-9()\[\]·∙.]+$/.test(fQuery) && /[A-Z]/.test(fQuery)) {
          const total = {};
          fQuery.split(/[·∙.]/).forEach((part, idx) => {
            let mult = 1, body = part;
            if (idx > 0) { const cm = part.match(/^(\d+)(?=[A-Z(\[])/); if (cm) { mult = parseInt(cm[1], 10); body = part.slice(cm[0].length); } }
            for (const [k, v] of Object.entries(parseSeq(body))) total[k] = (total[k] || 0) + v * mult;
          });
          const mass = molarMassFromCounts(total);
          const breakdown = Object.entries(total).map(([k, v]) => `${k}: ${((PT_DATA.find(e => e.s === k).m * v / mass) * 100).toFixed(1)}%`).join(" · ");
          showOmni(`Molar Mass — ${fQuery}`, `${mass.toFixed(4)} g/mol`, breakdown);
          return;
        }
        // 19. Jump to matching lab tab
        const tabMatch = [...document.querySelectorAll("nav.tabs .tab")].find(b => b.textContent.toLowerCase().includes(lower) || b.dataset.tab.includes(lower));
        if (tabMatch) {
          tabMatch.click();
          showOmni("Opened Interactive Lab", tabMatch.textContent.trim(), "Adjust the sliders below to explore live.");
          return;
        }
        showOmni("Try an Advanced Command", "Couldn't match that syntax yet", "Try: 'MnO4- + Fe2+ + H+ -> Mn2+ + Fe3+ + H2O' · 'stoich 10g Fe + 5g O2 -> Fe2O3' · 'vdw CO2 T=300 V=0.5' · 'gibbs dH=-92.4 dS=-0.198 T=500' · 'nernst E0=1.1 n=2 Q=10' · 'calc -log10(1.8e-5)'");
      } catch (err) {
        showOmni("Check Input", err.message, "Click any chip above to see the exact command format.");
      }
    }
    omniRunBtn.onclick = runOmniSolver;
    omniInput.addEventListener("keydown", e => { if (e.key === "Enter") runOmniSolver(); });
    document.querySelectorAll(".omni-chip").forEach(chip => {
      chip.onclick = () => { omniInput.value = chip.dataset.q; runOmniSolver(); };
    });
    const omniCopyBtn = document.getElementById("omniCopyBtn");
    if (omniCopyBtn) {
      omniCopyBtn.onclick = () => {
        const txt = `${omniTitle.textContent}\n${omniMain.textContent}\n${omniSub.textContent}`.trim();
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => {
          omniCopyBtn.textContent = "Copied ✓";
          setTimeout(() => { omniCopyBtn.textContent = "Copy"; }, 1200);
        });
      };
    }

    // ---------- OMNISOLVER HISTORY & SAVE TO NOTEBOOK ----------
    const OMNI_HIST_KEY = "sherif_omni_history_v1";
    const loadOmniHist = () => { try { return JSON.parse(localStorage.getItem(OMNI_HIST_KEY) || "[]"); } catch { return []; } };
    const saveOmniHist = list => localStorage.setItem(OMNI_HIST_KEY, JSON.stringify(list));
    function renderOmniHistory() {
      const wrap = document.getElementById("omniHistWrap");
      const listEl = document.getElementById("omniHistList");
      if (!wrap || !listEl) return;
      const items = loadOmniHist();
      if (!items.length) { wrap.style.display = "none"; return; }
      wrap.style.display = "block";
      listEl.innerHTML = items.map(q => `<span class="omni-chip" data-hq="${q.replace(/"/g, "&quot;")}" style="font-size:10px;padding:2px 8px;">${q.length > 26 ? q.slice(0, 26) + "…" : q}</span>`).join("");
      listEl.querySelectorAll("[data-hq]").forEach(el => {
        el.onclick = () => { omniInput.value = el.dataset.hq; runOmniSolver(); };
      });
    }
    const _origRunOmni = runOmniSolver;
    runOmniSolver = function() {
      const q = (omniInput.value || "").trim();
      _origRunOmni();
      if (q && omniTitle.textContent && !/^(Try|Check Input)/.test(omniTitle.textContent)) {
        const list = loadOmniHist().filter(x => x !== q);
        list.unshift(q);
        saveOmniHist(list.slice(0, 20));
        renderOmniHistory();
      }
    };
    omniRunBtn.onclick = runOmniSolver;
    const omniSaveNbBtn = document.getElementById("omniSaveNbBtn");
    if (omniSaveNbBtn) {
      omniSaveNbBtn.onclick = () => {
        if (!omniMain.textContent) return;
        const items = loadNb();
        items.unshift({
          lab: `⚡ OmniSolver — ${omniTitle.textContent}`,
          time: new Date().toLocaleString(),
          summary: `Input: ${omniInput.value}\nResult: ${omniMain.textContent}\n${omniSub.textContent}`
        });
        saveNb(items.slice(0, 50));
        omniSaveNbBtn.textContent = "✅ Saved";
        setTimeout(() => { omniSaveNbBtn.textContent = "📌 Save"; }, 1200);
        if (activeTab === "notebook") renderNotebook();
      };
    }
    const omniHistClearBtn = document.getElementById("omniHistClearBtn");
    if (omniHistClearBtn) {
      omniHistClearBtn.onclick = () => { saveOmniHist([]); renderOmniHistory(); };
    }
    renderOmniHistory();

    // ---------- 20. INTERACTIVE VSEPR 3D MOLECULE STUDIO (42 COMPOUNDS) ----------
    const MOL_COLORS = {
      H: "#e2e8f0", C: "#64748b", N: "#3b82f6", O: "#ef4444", F: "#22c55e",
      B: "#f97316", S: "#eab308", P: "#a855f7", Cl: "#6f9e8c", Br: "#b45309",
      I: "#7c3aed", Xe: "#6c8eb5", Be: "#84cc16", Si: "#94a3b8", Na: "#60a5fa"
    };
    const MOL_RAD = { H: 11, C: 17, N: 16, O: 16, F: 14, B: 16, S: 20, P: 20, Cl: 17, Br: 19, I: 21, Xe: 22, Be: 17, Si: 20, Na: 20 };
    const CPK_RAD = { H: 22, C: 32, N: 30, O: 29, F: 26, B: 30, S: 35, P: 35, Cl: 32, Br: 35, I: 38, Xe: 40, Be: 30, Si: 35, Na: 36 };
    const A = (el, x, y, z) => ({ el, x, y, z });
    const LP = (x, y, z) => [x, y, z];

    const MOLS = {
      // --- VSEPR Classic Geometries (15) ---
      BeCl2: { name: "Beryllium Chloride", cat: "vsepr", formula: "BeCl₂", geom: "Linear", axe: "AX₂", sn: 2, angle: "180°", hyb: "sp", polar: "Nonpolar", note: "Electron-deficient Be forms two colinear bonds with 0 lone pairs.",
        atoms: [A("Be",0,0,0), A("Cl",-1.2,0,0), A("Cl",1.2,0,0)], bonds: [[0,1,1],[0,2,1]], lps: [] },
      CO2: { name: "Carbon Dioxide", cat: "vsepr", formula: "CO₂", geom: "Linear", axe: "AX₂", sn: 2, angle: "180°", hyb: "sp", polar: "Nonpolar", note: "Symmetric C=O double bonds cancel dipole moments.",
        atoms: [A("C",0,0,0), A("O",-1.16,0,0), A("O",1.16,0,0)], bonds: [[0,1,2],[0,2,2]], lps: [] },
      BF3: { name: "Boron Trifluoride", cat: "vsepr", formula: "BF₃", geom: "Trigonal Planar", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Nonpolar", note: "Classic Lewis acid with empty p-orbital perpendicular to the plane.",
        atoms: [A("B",0,0,0), A("F",1.15,0,0), A("F",-0.575,0.996,0), A("F",-0.575,-0.996,0)], bonds: [[0,1,1],[0,2,1],[0,3,1]], lps: [] },
      SO2: { name: "Sulfur Dioxide", cat: "vsepr", formula: "SO₂", geom: "Bent", axe: "AX₂E", sn: 3, angle: "119°", hyb: "sp²", polar: "Polar", note: "1 lone pair on S compresses the angle slightly below 120°.",
        atoms: [A("S",0,-0.2,0), A("O",-1.02,0.42,0), A("O",1.02,0.42,0)], bonds: [[0,1,2],[0,2,2]], lps: [LP(0,-1.05,0)] },
      O3: { name: "Ozone", cat: "vsepr", formula: "O₃", geom: "Bent", axe: "AX₂E", sn: 3, angle: "116.8°", hyb: "sp²", polar: "Polar", note: "Resonance hybrid with bond order 1.5; absorbs UV-B radiation.",
        atoms: [A("O",0,-0.22,0), A("O",-1.0,0.44,0), A("O",1.0,0.44,0)], bonds: [[0,1,2],[0,2,1]], lps: [LP(0,-1.05,0)] },
      CH4: { name: "Methane", cat: "vsepr", formula: "CH₄", geom: "Tetrahedral", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Nonpolar", note: "Ideal tetrahedral symmetry; primary component of natural gas.",
        atoms: [A("C",0,0,0), A("H",0.64,0.64,0.64), A("H",-0.64,-0.64,0.64), A("H",-0.64,0.64,-0.64), A("H",0.64,-0.64,-0.64)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]], lps: [] },
      NH3: { name: "Ammonia", cat: "vsepr", formula: "NH₃", geom: "Trigonal Pyramidal", axe: "AX₃E", sn: 4, angle: "107°", hyb: "sp³", polar: "Polar", note: "1 lone pair pushes N–H bonds down; strong hydrogen bonding.",
        atoms: [A("N",0,-0.25,0), A("H",0.94,0.35,0), A("H",-0.47,0.35,0.81), A("H",-0.47,0.35,-0.81)], bonds: [[0,1,1],[0,2,1],[0,3,1]], lps: [LP(0,-1.05,0)] },
      H2O: { name: "Water", cat: "vsepr", formula: "H₂O", geom: "Bent", axe: "AX₂E₂", sn: 4, angle: "104.5°", hyb: "sp³", polar: "Polar", note: "2 lone pairs strongly repel bonding pairs; high dielectric constant.",
        atoms: [A("O",0,-0.15,0), A("H",-0.78,0.46,0), A("H",0.78,0.46,0)], bonds: [[0,1,1],[0,2,1]], lps: [LP(0,-0.78,0.62), LP(0,-0.78,-0.62)] },
      PCl5: { name: "Phosphorus Pentachloride", cat: "vsepr", formula: "PCl₅", geom: "Trigonal Bipyramidal", axe: "AX₅", sn: 5, angle: "90° / 120°", hyb: "sp³d", polar: "Nonpolar", note: "2 longer axial bonds and 3 shorter equatorial bonds.",
        atoms: [A("P",0,0,0), A("Cl",0,1.28,0), A("Cl",0,-1.28,0), A("Cl",1.15,0,0), A("Cl",-0.575,0,0.996), A("Cl",-0.575,0,-0.996)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1]], lps: [] },
      SF4: { name: "Sulfur Tetrafluoride", cat: "vsepr", formula: "SF₄", geom: "Seesaw", axe: "AX₄E", sn: 5, angle: "102° / 173°", hyb: "sp³d", polar: "Polar", note: "1 equatorial lone pair minimizes 90° lone pair–bond pair repulsions.",
        atoms: [A("S",0,0,0), A("F",0,1.2,0), A("F",0,-1.2,0), A("F",-0.62,0,0.95), A("F",-0.62,0,-0.95)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]], lps: [LP(1.05,0,0)] },
      ClF3: { name: "Chlorine Trifluoride", cat: "vsepr", formula: "ClF₃", geom: "T-Shaped", axe: "AX₃E₂", sn: 5, angle: "87.5° / 175°", hyb: "sp³d", polar: "Polar", note: "2 equatorial lone pairs force a T-shaped molecular geometry.",
        atoms: [A("Cl",0,0,0), A("F",0,1.2,0), A("F",0,-1.2,0), A("F",1.12,0,0)], bonds: [[0,1,1],[0,2,1],[0,3,1]], lps: [LP(-0.6,0,0.85), LP(-0.6,0,-0.85)] },
      XeF2: { name: "Xenon Difluoride", cat: "vsepr", formula: "XeF₂", geom: "Linear", axe: "AX₂E₃", sn: 5, angle: "180°", hyb: "sp³d", polar: "Nonpolar", note: "3 lone pairs occupy the equatorial belt; fluorines stay strictly axial.",
        atoms: [A("Xe",0,0,0), A("F",0,1.28,0), A("F",0,-1.28,0)], bonds: [[0,1,1],[0,2,1]], lps: [LP(1.0,0,0), LP(-0.5,0,0.86), LP(-0.5,0,-0.86)] },
      SF6: { name: "Sulfur Hexafluoride", cat: "vsepr", formula: "SF₆", geom: "Octahedral", axe: "AX₆", sn: 6, angle: "90°", hyb: "sp³d²", polar: "Nonpolar", note: "Hypervalent octahedral geometry; exceptionally inert electrical insulator.",
        atoms: [A("S",0,0,0), A("F",1.18,0,0), A("F",-1.18,0,0), A("F",0,1.18,0), A("F",0,-1.18,0), A("F",0,0,1.18), A("F",0,0,-1.18)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1],[0,6,1]], lps: [] },
      BrF5: { name: "Bromine Pentafluoride", cat: "vsepr", formula: "BrF₅", geom: "Square Pyramidal", axe: "AX₅E", sn: 6, angle: "84.8°", hyb: "sp³d²", polar: "Polar", note: "1 axial lone pair pushes the 4 equatorial fluorines slightly upward.",
        atoms: [A("Br",0,0.08,0), A("F",0,-1.15,0), A("F",1.12,0.18,0), A("F",-1.12,0.18,0), A("F",0,0.18,1.12), A("F",0,0.18,-1.12)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1]], lps: [LP(0,1.08,0)] },
      XeF4: { name: "Xenon Tetrafluoride", cat: "vsepr", formula: "XeF₄", geom: "Square Planar", axe: "AX₄E₂", sn: 6, angle: "90°", hyb: "sp³d²", polar: "Nonpolar", note: "2 opposite axial lone pairs cancel out symmetrically.",
        atoms: [A("Xe",0,0,0), A("F",1.18,0,0), A("F",-1.18,0,0), A("F",0,0,1.18), A("F",0,0,-1.18)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]], lps: [LP(0,1.08,0), LP(0,-1.08,0)] },
      IF7: { name: "Iodine Heptafluoride", cat: "vsepr", formula: "IF₇", geom: "Pentagonal Bipyramidal", axe: "AX₇", sn: 7, angle: "72° / 90°", hyb: "sp³d³", polar: "Nonpolar", note: "Rare 7-coordinate geometry with 5 equatorial + 2 axial fluorines.",
        atoms: [A("I",0,0,0), A("F",0,1.3,0), A("F",0,-1.3,0), ...Array.from({length:5},(_,i)=>{const a=i*2*Math.PI/5;return A("F",Math.cos(a)*1.2,0,Math.sin(a)*1.2);})],
        bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1],[0,6,1],[0,7,1]], lps: [] },

      // --- Acids, Bases & Oxyanions (8) ---
      H2SO4: { name: "Sulfuric Acid", cat: "ions", formula: "H₂SO₄", geom: "Tetrahedral (S)", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Polar", note: "Strong diprotic industrial acid; central sulfur is tetrahedral.",
        atoms: [A("S",0,0,0), A("O",0.9,0.85,0), A("O",-0.9,0.85,0), A("O",0,-0.8,0.85), A("O",0,-0.8,-0.85), A("H",0.7,-1.35,1.05), A("H",-0.7,-1.35,-1.05)],
        bonds: [[0,1,2],[0,2,2],[0,3,1],[0,4,1],[3,5,1],[4,6,1]], lps: [] },
      HNO3: { name: "Nitric Acid", cat: "ions", formula: "HNO₃", geom: "Trigonal Planar (N)", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Polar", note: "Resonance-stabilized nitrate core attached to one –OH group.",
        atoms: [A("N",0,0,0), A("O",1.15,0,0), A("O",-0.58,0.98,0), A("O",-0.58,-0.98,0), A("H",-1.25,-1.35,0)],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[3,4,1]], lps: [] },
      H3PO4: { name: "Phosphoric Acid", cat: "ions", formula: "H₃PO₄", geom: "Tetrahedral (P)", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Polar", note: "Triprotic acid important in fertilizers and biological buffers.",
        atoms: [A("P",0,0,0), A("O",0,1.15,0), A("O",1.05,-0.45,0), A("O",-0.55,-0.45,0.9), A("O",-0.55,-0.45,-0.9), A("H",1.55,-0.95,0), A("H",-0.95,-0.95,1.3), A("H",-0.95,-0.95,-1.3)],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[0,4,1],[2,5,1],[3,6,1],[4,7,1]], lps: [] },
      SO4: { name: "Sulfate Ion", cat: "ions", formula: "SO₄²⁻", geom: "Tetrahedral", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Ion (Nonpolar sym.)", note: "All 4 S–O bonds are equivalent by resonance.",
        atoms: [A("S",0,0,0), A("O",0.72,0.72,0.72), A("O",-0.72,-0.72,0.72), A("O",-0.72,0.72,-0.72), A("O",0.72,-0.72,-0.72)], bonds: [[0,1,2],[0,2,2],[0,3,1],[0,4,1]], lps: [] },
      PO4: { name: "Phosphate Ion", cat: "ions", formula: "PO₄³⁻", geom: "Tetrahedral", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Ion (Nonpolar sym.)", note: "Backbone unit of DNA, RNA, and ATP energy storage.",
        atoms: [A("P",0,0,0), A("O",0.72,0.72,0.72), A("O",-0.72,-0.72,0.72), A("O",-0.72,0.72,-0.72), A("O",0.72,-0.72,-0.72)], bonds: [[0,1,2],[0,2,1],[0,3,1],[0,4,1]], lps: [] },
      NO3: { name: "Nitrate Ion", cat: "ions", formula: "NO₃⁻", geom: "Trigonal Planar", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Ion (Nonpolar sym.)", note: "Bond order 1.33 across all three N–O bonds.",
        atoms: [A("N",0,0,0), A("O",1.15,0,0), A("O",-0.575,0.996,0), A("O",-0.575,-0.996,0)], bonds: [[0,1,2],[0,2,1],[0,3,1]], lps: [] },
      CO3: { name: "Carbonate Ion", cat: "ions", formula: "CO₃²⁻", geom: "Trigonal Planar", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Ion (Nonpolar sym.)", note: "Key ocean buffering ion; 3 equal resonance contributors.",
        atoms: [A("C",0,0,0), A("O",1.15,0,0), A("O",-0.575,0.996,0), A("O",-0.575,-0.996,0)], bonds: [[0,1,2],[0,2,1],[0,3,1]], lps: [] },
      NH4: { name: "Ammonium Ion", cat: "ions", formula: "NH₄⁺", geom: "Tetrahedral", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Ion (Nonpolar sym.)", note: "Conjugate acid of ammonia; perfect tetrahedral cation.",
        atoms: [A("N",0,0,0), A("H",0.64,0.64,0.64), A("H",-0.64,-0.64,0.64), A("H",-0.64,0.64,-0.64), A("H",0.64,-0.64,-0.64)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]], lps: [] },

      // --- Hydrocarbons & Aromatics (7) ---
      C2H6: { name: "Ethane", cat: "hydro", formula: "C₂H₆", geom: "Tetrahedral (sp³)", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Nonpolar", note: "Staggered conformation minimizes torsional strain.",
        atoms: [A("C",-0.65,0,0), A("C",0.65,0,0), A("H",-1.05,0.75,0.3), A("H",-1.05,-0.65,0.5), A("H",-1.05,-0.1,-0.82), A("H",1.05,-0.75,-0.3), A("H",1.05,0.65,-0.5), A("H",1.05,0.1,0.82)],
        bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1],[1,7,1]], lps: [] },
      C2H4: { name: "Ethene (Ethylene)", cat: "hydro", formula: "C₂H₄", geom: "Trigonal Planar", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Nonpolar", note: "Rigid C=C double bond keeps all 6 atoms coplanar.",
        atoms: [A("C",-0.55,0,0), A("C",0.55,0,0), A("H",-1.15,0.78,0), A("H",-1.15,-0.78,0), A("H",1.15,0.78,0), A("H",1.15,-0.78,0)],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]], lps: [] },
      C2H2: { name: "Ethyne (Acetylene)", cat: "hydro", formula: "C₂H₂", geom: "Linear", axe: "AX₂", sn: 2, angle: "180°", hyb: "sp", polar: "Nonpolar", note: "Shortest C–C bond (triple bond: 1σ + 2π).",
        atoms: [A("C",-0.52,0,0), A("C",0.52,0,0), A("H",-1.38,0,0), A("H",1.38,0,0)], bonds: [[0,1,3],[0,2,1],[1,3,1]], lps: [] },
      C3H8: { name: "Propane", cat: "hydro", formula: "C₃H₈", geom: "Tetrahedral Chain", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Nonpolar", note: "Bent zig-zag carbon backbone typical of alkanes.",
        atoms: [A("C",-1.05,-0.25,0), A("C",0,0.35,0), A("C",1.05,-0.25,0), A("H",0,0.95,0.72), A("H",0,0.95,-0.72), A("H",-1.05,-0.9,0.68), A("H",-1.05,-0.9,-0.68), A("H",-1.78,0.18,0), A("H",1.05,-0.9,0.68), A("H",1.05,-0.9,-0.68), A("H",1.78,0.18,0)],
        bonds: [[0,1,1],[1,2,1],[1,3,1],[1,4,1],[0,5,1],[0,6,1],[0,7,1],[2,8,1],[2,9,1],[2,10,1]], lps: [] },
      C6H12: { name: "Cyclohexane (Chair)", cat: "hydro", formula: "C₆H₁₂", geom: "Chair Conformation", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Nonpolar", note: "Strain-free puckered 6-membered ring in chair conformation.",
        atoms: [A("C",1.0,0.22,0), A("C",0.5,-0.22,0.86), A("C",-0.5,0.22,0.86), A("C",-1.0,-0.22,0), A("C",-0.5,0.22,-0.86), A("C",0.5,-0.22,-0.86)],
        bonds: [[0,1,1],[1,2,1],[2,3,1],[3,4,1],[4,5,1],[5,0,1]], lps: [] },
      C6H6: { name: "Benzene", cat: "hydro", formula: "C₆H₆", geom: "Aromatic Planar", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Nonpolar", note: "6 delocalized π electrons (Hückel 4n+2 rule, n=1).",
        atoms: [...Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return A("C",Math.cos(a)*1.0,Math.sin(a)*1.0,0);}),
                ...Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return A("H",Math.cos(a)*1.62,Math.sin(a)*1.62,0);})],
        bonds: [...Array.from({length:6},(_,i)=>[i,(i+1)%6,i%2===0?2:1]), ...Array.from({length:6},(_,i)=>[i,i+6,1])], lps: [] },
      Toluene: { name: "Toluene", cat: "hydro", formula: "C₇H₈", geom: "Aromatic + Methyl", axe: "sp²/sp³", sn: 3, angle: "120° / 109.5°", hyb: "sp² / sp³", polar: "Weakly Polar", note: "Common industrial aromatic solvent and chemical feedstock.",
        atoms: [...Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return A("C",Math.cos(a)*1.0,Math.sin(a)*1.0,0);}),
                A("C",1.88,0,0), ...Array.from({length:5},(_,i)=>{const a=(i+1)*Math.PI/3;return A("H",Math.cos(a)*1.62,Math.sin(a)*1.62,0);})],
        bonds: [...Array.from({length:6},(_,i)=>[i,(i+1)%6,i%2===0?2:1]), [0,6,1], [1,7,1],[2,8,1],[3,9,1],[4,10,1],[5,11,1]], lps: [] },

      // --- Functional Groups & Biomolecules (8) ---
      CH3OH: { name: "Methanol", cat: "func", formula: "CH₃OH", geom: "Tetrahedral / Bent", axe: "AX₄ / AX₂E₂", sn: 4, angle: "109.5° / 108.5°", hyb: "sp³", polar: "Polar", note: "Simplest alcohol; forms extensive hydrogen-bonded liquid network.",
        atoms: [A("C",-0.55,0,0), A("O",0.58,0.18,0), A("H",1.08,-0.52,0), A("H",-0.95,0.72,0.45), A("H",-0.95,-0.65,0.5), A("H",-0.95,-0.1,-0.82)],
        bonds: [[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1]], lps: [] },
      C2H5OH: { name: "Ethanol", cat: "func", formula: "C₂H₅OH", geom: "Tetrahedral / Bent", axe: "sp³", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Polar", note: "Universal polar protic solvent and biofuel.",
        atoms: [A("C",-1.05,-0.15,0), A("C",0,0.4,0), A("O",1.05,-0.2,0), A("H",1.7,0.35,0), A("H",-1.05,-0.85,0.6), A("H",-1.05,-0.85,-0.6), A("H",-1.75,0.28,0), A("H",0,1.0,0.7), A("H",0,1.0,-0.7)],
        bonds: [[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1],[0,6,1],[1,7,1],[1,8,1]], lps: [] },
      HCHO: { name: "Formaldehyde", cat: "func", formula: "CH₂O", geom: "Trigonal Planar", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Polar", note: "Strong dipole along the C=O bond; simplest aldehyde.",
        atoms: [A("C",0,0,0), A("O",1.12,0,0), A("H",-0.62,0.82,0), A("H",-0.62,-0.82,0)], bonds: [[0,1,2],[0,2,1],[0,3,1]], lps: [] },
      CH3COCH3: { name: "Acetone", cat: "func", formula: "C₃H₆O", geom: "Trigonal Planar (C=O)", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp² / sp³", polar: "Polar", note: "Polar aprotic ketone solvent; planar carbonyl center.",
        atoms: [A("C",0,0,0), A("O",0,1.15,0), A("C",-1.12,-0.55,0), A("C",1.12,-0.55,0)], bonds: [[0,1,2],[0,2,1],[0,3,1]], lps: [] },
      CH3COOH: { name: "Acetic Acid", cat: "func", formula: "CH₃COOH", geom: "Trigonal Planar (COOH)", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp² / sp³", polar: "Polar", note: "Weak carboxylic acid (pKa = 4.76); forms H-bonded dimers.",
        atoms: [A("C",-0.95,0,0), A("C",0.28,0,0), A("O",0.85,1.02,0), A("O",0.92,-0.98,0), A("H",1.72,-0.88,0)], bonds: [[0,1,1],[1,2,2],[1,3,1],[3,4,1]], lps: [] },
      CCl4: { name: "Carbon Tetrachloride", cat: "func", formula: "CCl₄", geom: "Tetrahedral", axe: "AX₄", sn: 4, angle: "109.5°", hyb: "sp³", polar: "Nonpolar", note: "Individual polar C–Cl bonds cancel by tetrahedral symmetry.",
        atoms: [A("C",0,0,0), A("Cl",0.78,0.78,0.78), A("Cl",-0.78,-0.78,0.78), A("Cl",-0.78,0.78,-0.78), A("Cl",0.78,-0.78,-0.78)], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]], lps: [] },
      Urea: { name: "Urea", cat: "func", formula: "CO(NH₂)₂", geom: "Trigonal Planar", axe: "AX₃", sn: 3, angle: "120°", hyb: "sp²", polar: "Polar", note: "First organic compound synthesized from inorganic precursors (Wöhler).",
        atoms: [A("C",0,0,0), A("O",0,1.12,0), A("N",-1.05,-0.55,0), A("N",1.05,-0.55,0), A("H",-1.75,-0.1,0), A("H",-1.05,-1.38,0), A("H",1.75,-0.1,0), A("H",1.05,-1.38,0)],
        bonds: [[0,1,2],[0,2,1],[0,3,1],[2,4,1],[2,5,1],[3,6,1],[3,7,1]], lps: [] },
      CH3CN: { name: "Acetonitrile", cat: "func", formula: "CH₃CN", geom: "Linear (–C≡N)", axe: "AX₂", sn: 2, angle: "180°", hyb: "sp / sp³", polar: "Polar", note: "High-dielectric polar aprotic solvent widely used in HPLC.",
        atoms: [A("C",-1.05,0,0), A("C",0.15,0,0), A("N",1.22,0,0), A("H",-1.45,0.72,0.35), A("H",-1.45,-0.62,0.52), A("H",-1.45,-0.1,-0.82)],
        bonds: [[0,1,1],[1,2,3],[0,3,1],[0,4,1],[0,5,1]], lps: [] },

      // --- Diatomics & Simple Gases (5) ---
      N2: { name: "Nitrogen Gas", cat: "gas", formula: "N₂", geom: "Linear", axe: "AX", sn: 2, angle: "180°", hyb: "sp", polar: "Nonpolar", note: "Ultra-strong N≡N triple bond (945 kJ/mol); 78% of air.",
        atoms: [A("N",-0.55,0,0), A("N",0.55,0,0)], bonds: [[0,1,3]], lps: [] },
      O2: { name: "Oxygen Gas", cat: "gas", formula: "O₂", geom: "Linear", axe: "AX", sn: 2, angle: "180°", hyb: "sp²", polar: "Nonpolar", note: "Paramagnetic diradical in its ground triplet state.",
        atoms: [A("O",-0.6,0,0), A("O",0.6,0,0)], bonds: [[0,1,2]], lps: [] },
      CO: { name: "Carbon Monoxide", cat: "gas", formula: "CO", geom: "Linear", axe: "AX", sn: 2, angle: "180°", hyb: "sp", polar: "Polar", note: "Triple bond with small dipole toward carbon.",
        atoms: [A("C",-0.56,0,0), A("O",0.56,0,0)], bonds: [[0,1,3]], lps: [] },
      H2O2: { name: "Hydrogen Peroxide", cat: "gas", formula: "H₂O₂", geom: "Skewed (Non-planar)", axe: "AX₂E₂", sn: 4, angle: "94.8°", hyb: "sp³", polar: "Polar", note: "Dihedral angle ~111.5° reduces O lone-pair repulsion.",
        atoms: [A("O",-0.62,0,0), A("O",0.62,0,0), A("H",-0.95,0.75,0.35), A("H",0.95,-0.55,0.62)], bonds: [[0,1,1],[0,2,1],[1,3,1]], lps: [] },
      HCl: { name: "Hydrogen Chloride", cat: "gas", formula: "HCl", geom: "Linear", axe: "AX", sn: 1, angle: "180°", hyb: "sp³", polar: "Polar", note: "Strongly polar covalent bond; strong acid in aqueous solution.",
        atoms: [A("Cl",-0.35,0,0), A("H",0.82,0,0)], bonds: [[0,1,1]], lps: [] }
    };

    let vseprRotX = 0.35, vseprRotY = 0.55, vseprSpin = true, vseprShowLp = true, vseprShowLbl = true;
    let vseprDrag = false, vseprLastX = 0, vseprLastY = 0;

    function populateVseprList() {
      const sel = document.getElementById("vseprSelect");
      const catEl = document.getElementById("vseprCat");
      const srchEl = document.getElementById("vseprSearch");
      if (!sel) return;
      const cat = catEl ? catEl.value : "all";
      const q = srchEl ? srchEl.value.trim().toLowerCase() : "";
      const prev = sel.value;
      const entries = Object.entries(MOLS).filter(([k, m]) => {
        if (cat !== "all" && m.cat !== cat) return false;
        if (!q) return true;
        return [k, m.name, m.formula, m.geom, m.axe, m.hyb].some(s => String(s).toLowerCase().includes(q));
      });
      sel.innerHTML = entries.map(([k, m]) => `<option value="${k}">${m.formula} — ${m.name} (${m.geom})</option>`).join("");
      if (entries.some(([k]) => k === prev)) sel.value = prev;
      else if (entries.length) sel.value = entries[0][0];
      drawVsepr();
    }

    function drawVsepr() {
      const sel = document.getElementById("vseprSelect");
      const cv = document.getElementById("vseprCanvas");
      if (!sel || !cv) return;
      const mol = MOLS[sel.value] || MOLS.H2O;
      const style = document.getElementById("vseprStyle")?.value || "ballstick";
      const zoom = parseFloat(document.getElementById("vseprZoom")?.value || "1");
      const zVal = document.getElementById("vseprZoomVal"); if (zVal) zVal.textContent = zoom.toFixed(2);
      const mw = mol.atoms.reduce((s, a) => {
        const row = (typeof PT_DATA !== "undefined" ? PT_DATA.find(e => e.s === a.el) : null);
        return s + (row ? row.m : 0);
      }, 0);
      const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setT("vseprGeom", mol.geom);
      setT("vseprAngle", mol.angle);
      setT("vseprHyb", mol.hyb);
      setT("vseprPolar", mol.polar);
      setT("vseprAxe", mol.axe);
      setT("vseprSteric", mol.sn);
      setT("vseprMw", mw > 0 ? `${mw.toFixed(2)} g/mol` : "—");
      setT("vseprCounts", `${mol.atoms.length} / ${mol.bonds.length}`);
      setT("vseprNote", mol.note);
      setT("vseprCanvasTitle", `${mol.name} (${mol.geom})`);
      setT("vseprFormulaBadge", `${mol.formula} · ${mol.axe}`);

      const leg = document.getElementById("vseprLegend");
      if (leg) {
        const uniq = [...new Set(mol.atoms.map(a => a.el))];
        leg.innerHTML = uniq.map(el => `<span class="vsepr-pill"><i style="width:9px;height:9px;border-radius:50%;background:${MOL_COLORS[el]||"#60a5fa"};display:inline-block;"></i>${el}</span>`).join("") +
          (vseprShowLp && mol.lps.length ? `<span class="vsepr-lp-pill">● Lone Pair (${mol.lps.length})</span>` : "");
      }

      const { ctx, w, h } = setupCanvas(cv);
      const scale = Math.min(w, h) * 0.23 * zoom;
      const rot = (x, y, z) => {
        const y1 = y * Math.cos(vseprRotX) - z * Math.sin(vseprRotX);
        const z1 = y * Math.sin(vseprRotX) + z * Math.cos(vseprRotX);
        const x2 = x * Math.cos(vseprRotY) + z1 * Math.sin(vseprRotY);
        const z2 = -x * Math.sin(vseprRotY) + z1 * Math.cos(vseprRotY);
        const persp = 4.6 / (4.6 - z2);
        return { x: w / 2 + x2 * scale * persp, y: h / 2 + y1 * scale * persp, z: z2, persp };
      };
      const radMap = style === "cpk" ? CPK_RAD : style === "wire" ? {} : MOL_RAD;
      const proj = mol.atoms.map(a => {
        const p = rot(a.x, a.y, a.z);
        return { ...a, ...p, r: (style === "wire" ? 4 : (radMap[a.el] || 16)) * p.persp * zoom };
      });
      const drawItems = [];
      // Bonds (behind or depth-sorted)
      mol.bonds.forEach(([i, j, ord]) => {
        const a = proj[i], b = proj[j];
        drawItems.push({ z: (a.z + b.z) / 2 - 0.01, type: "bond", a, b, ord });
      });
      proj.forEach(p => drawItems.push({ z: p.z, type: "atom", p }));
      if (vseprShowLp && mol.lps.length && style !== "cpk") {
        const c = proj[0];
        mol.lps.forEach(lp => {
          const p = rot(lp[0], lp[1], lp[2]);
          drawItems.push({ z: p.z, type: "lp", p, c });
        });
      }
      drawItems.sort((a, b) => a.z - b.z);
      drawItems.forEach(it => {
        if (it.type === "bond") {
          const { a, b, ord } = it;
          const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 5, ny = (dx / len) * 5;
          ctx.strokeStyle = style === "wire" ? "#7fa3cc" : "#94a3b8";
          ctx.lineWidth = ord === 3 ? 2.1 : ord === 2 ? 2.6 : (style === "wire" ? 2 : 4.2);
          ctx.lineCap = "round";
          const offsets = ord === 3 ? [-1, 0, 1] : ord === 2 ? [-0.65, 0.65] : [0];
          offsets.forEach(o => {
            ctx.beginPath();
            ctx.moveTo(a.x + nx * o, a.y + ny * o);
            ctx.lineTo(b.x + nx * o, b.y + ny * o);
            ctx.stroke();
          });
        } else if (it.type === "lp") {
          const { p, c } = it;
          const r = 13 * p.persp * zoom;
          ctx.strokeStyle = "rgba(34,211,238,0.4)"; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]);
          const gr = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
          gr.addColorStop(0, "rgba(103,232,249,0.75)"); gr.addColorStop(1, "rgba(34,211,238,0.05)");
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#cffafe";
          ctx.beginPath(); ctx.arc(p.x - 3, p.y, 2, 0, Math.PI * 2); ctx.arc(p.x + 3, p.y, 2, 0, Math.PI * 2); ctx.fill();
        } else {
          const p = it.p;
          if (style === "wire") {
            ctx.fillStyle = MOL_COLORS[p.el] || "#60a5fa";
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          } else {
            const gr = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.1, p.x, p.y, p.r);
            gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.38, MOL_COLORS[p.el] || "#60a5fa"); gr.addColorStop(1, "#0f172a");
            ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          }
          if (vseprShowLbl) {
            ctx.fillStyle = (style === "wire" || p.el === "H" || p.el === "S") ? (style === "wire" ? "#e2e8f0" : "#0f172a") : "#ffffff";
            ctx.font = `bold ${Math.max(10, Math.round(style === "wire" ? 11 : p.r * 0.56))}px system-ui`;
            ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText(p.el, p.x, style === "wire" ? p.y - 10 : p.y);
          }
        }
      });
    }

    const vSel = document.getElementById("vseprSelect");
    const vCat = document.getElementById("vseprCat");
    const vSrch = document.getElementById("vseprSearch");
    const vStyle = document.getElementById("vseprStyle");
    const vZoom = document.getElementById("vseprZoom");
    const vCv = document.getElementById("vseprCanvas");
    if (vSel) vSel.onchange = drawVsepr;
    if (vCat) vCat.onchange = populateVseprList;
    if (vSrch) vSrch.oninput = populateVseprList;
    if (vStyle) vStyle.onchange = drawVsepr;
    if (vZoom) vZoom.oninput = drawVsepr;
    if (document.getElementById("vseprSpinBtn")) document.getElementById("vseprSpinBtn").onclick = () => { vseprSpin = !vseprSpin; };
    if (document.getElementById("vseprLpBtn")) document.getElementById("vseprLpBtn").onclick = e => {
      vseprShowLp = !vseprShowLp; e.target.textContent = `💧 Lone Pairs: ${vseprShowLp ? "ON" : "OFF"}`; drawVsepr();
    };
    if (document.getElementById("vseprLblBtn")) document.getElementById("vseprLblBtn").onclick = e => {
      vseprShowLbl = !vseprShowLbl; e.target.textContent = `🏷 Labels: ${vseprShowLbl ? "ON" : "OFF"}`; drawVsepr();
    };
    if (document.getElementById("vseprResetBtn")) document.getElementById("vseprResetBtn").onclick = () => {
      vseprRotX = 0.35; vseprRotY = 0.55; if (vZoom) { vZoom.value = "1.0"; vZoom.dispatchEvent(new Event("input")); } drawVsepr();
    };
    if (document.getElementById("vseprPngBtn")) document.getElementById("vseprPngBtn").onclick = () => {
      if (!vCv || !vCv.toDataURL) return;
      const a = document.createElement("a");
      a.download = `${(vSel?.value || "molecule")}_3D.png`;
      a.href = vCv.toDataURL("image/png");
      a.click();
    };
    if (vCv) {
      vCv.addEventListener("pointerdown", e => { vseprDrag = true; vseprLastX = e.clientX; vseprLastY = e.clientY; });
      vCv.addEventListener("wheel", e => {
        if (!vZoom) return;
        e.preventDefault();
        const nv = Math.min(2.2, Math.max(0.5, parseFloat(vZoom.value) - Math.sign(e.deltaY) * 0.1));
        vZoom.value = nv.toFixed(2); vZoom.dispatchEvent(new Event("input"));
      }, { passive: false });
      window.addEventListener("pointerup", () => { vseprDrag = false; });
      window.addEventListener("pointermove", e => {
        if (!vseprDrag || activeTab !== "vsepr") return;
        vseprRotY += (e.clientX - vseprLastX) * 0.012;
        vseprRotX += (e.clientY - vseprLastY) * 0.012;
        vseprLastX = e.clientX; vseprLastY = e.clientY;
        drawVsepr();
      });
    }
    // ---------- CUSTOM VSEPR MOLECULE BUILDER (AXnEm -> 3D + PROPERTIES) ----------
    const SUB_NUM = d => String(d).replace(/\d/g, c => "₀₁₂₃₄₅₆₇₈₉"[+c]);
    function v3CoordsForAXE(n, m) {
      const sn = n + m;
      const eq5 = Array.from({ length: 3 }, (_, i) => {
        const a = i * (2 * Math.PI / 3);
        return [Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15];
      });
      const ax5 = [[0, 1.24, 0], [0, -1.24, 0]];
      const eq6 = [[1.16, 0, 0], [-1.16, 0, 0], [0, 0, 1.16], [0, 0, -1.16]];
      const ax6 = [[0, 1.2, 0], [0, -1.2, 0]];
      let slots = [], geom = "Custom", angle = "—", hyb = "—", sym = false;
      if (sn <= 1) {
        slots = [[1.15, 0, 0]]; geom = "Diatomic Linear"; angle = "180°"; hyb = "—";
      } else if (sn === 2) {
        slots = [[-1.18, 0, 0], [1.18, 0, 0]];
        geom = m === 0 ? "Linear" : "Diatomic Linear"; angle = "180°"; hyb = "sp"; sym = (m === 0);
      } else if (sn === 3) {
        slots = [[1.15, 0, 0], [-0.575, 0.996, 0], [-0.575, -0.996, 0]];
        hyb = "sp²";
        if (m === 0) { geom = "Trigonal Planar"; angle = "120°"; sym = true; }
        else if (m === 1) { geom = "Bent"; angle = "~117°"; }
        else { geom = "Linear"; angle = "180°"; }
      } else if (sn === 4) {
        slots = [[0.66, 0.66, 0.66], [-0.66, -0.66, 0.66], [-0.66, 0.66, -0.66], [0.66, -0.66, -0.66]];
        hyb = "sp³";
        if (m === 0) { geom = "Tetrahedral"; angle = "109.5°"; sym = true; }
        else if (m === 1) { geom = "Trigonal Pyramidal"; angle = "~107°"; }
        else if (m === 2) { geom = "Bent"; angle = "~104.5°"; }
        else { geom = "Linear"; angle = "180°"; }
      } else if (sn === 5) {
        hyb = "sp³d";
        if (m === 0) { slots = [...ax5, ...eq5]; geom = "Trigonal Bipyramidal"; angle = "90° / 120°"; sym = true; }
        else if (m === 1) { slots = [...ax5, eq5[1], eq5[2], eq5[0]]; geom = "Seesaw"; angle = "~102° / 173°"; }
        else if (m === 2) { slots = [...ax5, eq5[0], eq5[1], eq5[2]]; geom = "T-Shaped"; angle = "~87.5° / 175°"; }
        else { slots = [...ax5, ...eq5]; geom = "Linear"; angle = "180°"; sym = true; }
      } else if (sn === 6) {
        hyb = "sp³d²";
        if (m === 0) { slots = [...ax6, ...eq6]; geom = "Octahedral"; angle = "90°"; sym = true; }
        else if (m === 1) { slots = [ax6[0], ...eq6, ax6[1]]; geom = "Square Pyramidal"; angle = "~84.8°"; }
        else if (m === 2) { slots = [...eq6, ...ax6]; geom = "Square Planar"; angle = "90°"; sym = true; }
        else { slots = [...eq6, ...ax6]; geom = "T-Shaped"; angle = "90°"; }
      } else {
        const eq7 = Array.from({ length: 5 }, (_, i) => {
          const a = i * (2 * Math.PI / 5);
          return [Math.cos(a) * 1.18, 0, Math.sin(a) * 1.18];
        });
        slots = [...ax6, ...eq7];
        hyb = "sp³d³";
        geom = m === 0 ? "Pentagonal Bipyramidal" : "Pentagonal Pyramidal";
        angle = "72° / 90°"; sym = (m === 0);
      }
      return {
        bondPos: slots.slice(0, n),
        lpPos: slots.slice(n, n + m).map(p => [p[0] * 0.85, p[1] * 0.85, p[2] * 0.85]),
        geom, angle, hyb, sym, sn
      };
    }

    function buildCustomVseprMol(saveToList = false) {
      const c = document.getElementById("cbCenter")?.value || "C";
      const x = document.getElementById("cbOuter")?.value || "F";
      const n = Math.min(7, Math.max(1, parseInt(document.getElementById("cbN")?.value || "4", 10)));
      const m = Math.min(3, Math.max(0, parseInt(document.getElementById("cbM")?.value || "0", 10)));
      const ord = Math.min(3, Math.max(1, parseInt(document.getElementById("cbOrd")?.value || "1", 10)));
      const statusEl = document.getElementById("cbStatus");
      if (n + m > 7) {
        if (statusEl) statusEl.textContent = "⚠️ Steric number (n + m) max is 7.";
        return;
      }
      const res = v3CoordsForAXE(n, m);
      const axe = `AX${n > 1 ? SUB_NUM(n) : ""}${m > 0 ? "E" + (m > 1 ? SUB_NUM(m) : "") : ""}`;
      const formula = `${c}${x}${n > 1 ? SUB_NUM(n) : ""}`;
      const elC = typeof PT_DATA !== "undefined" ? PT_DATA.find(e => e.s === c) : null;
      const elX = typeof PT_DATA !== "undefined" ? PT_DATA.find(e => e.s === x) : null;
      const dEN = (elC?.en != null && elX?.en != null) ? Math.abs(elC.en - elX.en) : 0;
      const bondType = dEN >= 1.7 ? "Ionic / Highly Polar" : dEN >= 0.4 ? "Polar Covalent" : "Nonpolar Covalent";
      const polar = (c === x || res.sym || dEN < 0.4) ? "Nonpolar" : "Polar";
      const key = `CUSTOM_${c}_${x}${n}_E${m}_B${ord}`;
      MOLS[key] = {
        name: `Custom ${formula}`,
        cat: "vsepr",
        formula,
        geom: res.geom,
        axe,
        sn: res.sn,
        angle: res.angle,
        hyb: res.hyb,
        polar,
        note: `Custom ${axe} molecule (${bondType}, ΔEN = ${dEN.toFixed(2)}, bond order ${ord}). Built live with ${n} bonding pair(s) & ${m} lone pair(s).`,
        atoms: [A(c, 0, 0, 0), ...res.bondPos.map(p => A(x, p[0], p[1], p[2]))],
        bonds: res.bondPos.map((_, i) => [0, i + 1, ord]),
        lps: res.lpPos
      };
      if (typeof MOL_COLORS !== "undefined") {
        if (!MOL_COLORS[c]) MOL_COLORS[c] = "#7fa3cc";
        if (!MOL_COLORS[x]) MOL_COLORS[x] = "#c49a5c";
      }
      populateVseprList();
      const sel = document.getElementById("vseprSelect");
      if (sel) sel.value = key;
      drawVsepr();
      if (statusEl) {
        statusEl.textContent = saveToList
          ? `✅ Saved ${formula} (${res.geom}, ${axe}) to list!`
          : `✅ Rendered ${formula} — ${res.geom} (${axe}, ΔEN=${dEN.toFixed(2)})`;
      }
    }
    const cbBuildBtn = document.getElementById("cbBuildBtn");
    const cbSaveBtn = document.getElementById("cbSaveBtn");
    if (cbBuildBtn) cbBuildBtn.onclick = () => buildCustomVseprMol(false);
    if (cbSaveBtn) cbSaveBtn.onclick = () => buildCustomVseprMol(true);

    populateVseprList();
    // On-demand VSEPR animation loop: 0% CPU when NOT on VSEPR tab, paused, dragging, or tab hidden!
    let vseprRaf = null;
    function stopVseprSpin() {
      if (vseprRaf !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(vseprRaf);
        vseprRaf = null;
      }
    }
    function startVseprSpin() {
      if (typeof requestAnimationFrame !== "function") return;
      if (vseprRaf !== null) return;
      if (activeTab !== "vsepr" || !vseprSpin || vseprDrag || (typeof document !== "undefined" && document.hidden)) return;
      const tick = () => {
        if (activeTab !== "vsepr" || !vseprSpin || vseprDrag || (typeof document !== "undefined" && document.hidden)) {
          vseprRaf = null;
          return;
        }
        vseprRotY += 0.008;
        drawVsepr();
        vseprRaf = requestAnimationFrame(tick);
      };
      vseprRaf = requestAnimationFrame(tick);
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopVseprSpin();
        else if (activeTab === "vsepr" && vseprSpin) startVseprSpin();
      });
      document.addEventListener("click", e => {
        const nav = e.target && e.target.closest && e.target.closest("[data-tab], .nav-btn, #vseprSpinBtn");
        if (nav) setTimeout(() => {
          if (activeTab === "vsepr" && vseprSpin && !vseprDrag) startVseprSpin();
          else stopVseprSpin();
        }, 20);
      }, { passive: true });
    }
    if (typeof window !== "undefined") {
      window.addEventListener("pointerup", () => {
        if (activeTab === "vsepr" && vseprSpin) setTimeout(startVseprSpin, 20);
      }, { passive: true });
    }

    // ---------- 21. McCABE-THIELE DISTILLATION SIMULATOR ----------
    function drawDistill() {
      const cv = document.getElementById("distCanvas");
      if (!cv) return;
      const alpha = parseFloat(document.getElementById("distAlpha").value);
      const xF = parseFloat(document.getElementById("distXf").value);
      const xD = Math.max(xF + 0.05, parseFloat(document.getElementById("distXd").value));
      const xB = Math.min(xF - 0.05, parseFloat(document.getElementById("distXb").value));
      const R = parseFloat(document.getElementById("distR").value);
      document.getElementById("distAlphaVal").textContent = alpha.toFixed(1);
      document.getElementById("distXfVal").textContent = xF.toFixed(2);
      document.getElementById("distXdVal").textContent = xD.toFixed(2);
      document.getElementById("distXbVal").textContent = xB.toFixed(2);
      document.getElementById("distRVal").textContent = R.toFixed(1);
      const yEq = x => (alpha * x) / (1 + (alpha - 1) * x);
      const xEq = y => y / (alpha - y * (alpha - 1));
      const yF = yEq(xF);
      const Rmin = Math.max(0.05, (xD - yF) / (yF - xF));
      document.getElementById("distRmin").textContent = Rmin.toFixed(2);
      const slopeR = R / (R + 1), intR = xD / (R + 1);
      const yInt = slopeR * xF + intR;
      const slopeS = (yInt - xB) / (xF - xB);
      const { ctx, w, h } = setupCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      const pad = 42, pw = w - pad * 2, ph = h - pad * 2;
      const px = x => pad + x * pw, py = y => h - pad - y * ph;
      // Grid & axes
      ctx.strokeStyle = "rgba(148,163,184,0.2)"; ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const v = i / 5;
        ctx.beginPath(); ctx.moveTo(px(v), py(0)); ctx.lineTo(px(v), py(1)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px(0), py(v)); ctx.lineTo(px(1), py(v)); ctx.stroke();
        ctx.fillStyle = "#94a3b8"; ctx.font = "11px system-ui";
        ctx.fillText(v.toFixed(1), px(v) - 8, h - pad + 16);
        ctx.fillText(v.toFixed(1), pad - 26, py(v) + 4);
      }
      // y = x
      ctx.setLineDash([5, 5]); ctx.strokeStyle = "#64748b";
      ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(1), py(1)); ctx.stroke();
      ctx.setLineDash([]);
      // VLE curve
      ctx.strokeStyle = "#7fa3cc"; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= 100; i++) { const x = i / 100; if (i === 0) ctx.moveTo(px(x), py(yEq(x))); else ctx.lineTo(px(x), py(yEq(x))); }
      ctx.stroke();
      // Operating lines
      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px(xD), py(xD)); ctx.lineTo(px(xF), py(yInt)); ctx.stroke();
      ctx.strokeStyle = "#f97316"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px(xB), py(xB)); ctx.lineTo(px(xF), py(yInt)); ctx.stroke();
      // q-line (q=1 vertical)
      ctx.setLineDash([3, 4]); ctx.strokeStyle = "#a855f7";
      ctx.beginPath(); ctx.moveTo(px(xF), py(xF)); ctx.lineTo(px(xF), py(yEq(xF))); ctx.stroke();
      ctx.setLineDash([]);
      // Stepping stages
      let stages = 0, feedStage = 0, cx = xD, cy = xD, ok = R > Rmin * 1.01;
      if (ok) {
        ctx.strokeStyle = "#f43f5e"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(px(cx), py(cy));
        while (cx > xB && stages < 60) {
          const nx = xEq(cy);
          ctx.lineTo(px(nx), py(cy));
          stages++;
          if (!feedStage && nx <= xF) feedStage = stages;
          const ny = nx >= xF ? (slopeR * nx + intR) : (slopeS * (nx - xB) + xB);
          ctx.lineTo(px(nx), py(Math.max(nx, ny)));
          cx = nx; cy = ny;
        }
        ctx.stroke();
      }
      document.getElementById("distStages").textContent = ok ? stages : "∞";
      document.getElementById("distFeedStage").textContent = ok ? (feedStage || stages) : "—";
      document.getElementById("distStatus").textContent = ok ? (R >= 1.2 * Rmin ? "Optimal" : "Tight R") : "R < Rmin!";
    }
    ["distAlpha","distXf","distXd","distXb","distR"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawDistill);
    });

    // ---------- 22. REACTION COORDINATE & CATALYST PROFILE ----------
    function drawPathway() {
      const cv = document.getElementById("pwCanvas");
      if (!cv) return;
      const dH = parseFloat(document.getElementById("pwDh").value);
      const Ea = parseFloat(document.getElementById("pwEa").value);
      const drop = Math.min(Ea - 5, parseFloat(document.getElementById("pwDrop").value));
      const T = parseFloat(document.getElementById("pwT").value);
      document.getElementById("pwDhVal").textContent = dH;
      document.getElementById("pwEaVal").textContent = Ea;
      document.getElementById("pwDropVal").textContent = drop;
      document.getElementById("pwTVal").textContent = T;
      const EaCat = Ea - drop;
      const EaRev = Ea - dH;
      const speedup = Math.exp((drop * 1000) / (8.314462618 * T));
      document.getElementById("pwType").textContent = dH < 0 ? "Exothermic" : dH > 0 ? "Endothermic" : "Thermoneutral";
      document.getElementById("pwEaCat").textContent = `${EaCat.toFixed(0)} kJ/mol`;
      document.getElementById("pwSpeedup").textContent = speedup > 1e5 ? speedup.toExponential(2) + "×" : speedup.toFixed(1) + "×";
      document.getElementById("pwEaRev").textContent = `${EaRev.toFixed(0)} kJ/mol`;
      const { ctx, w, h } = setupCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      const pad = 44, pw = w - pad * 2, ph = h - pad * 2;
      const E_react = 0, E_prod = dH, E_ts = Ea, E_ts_cat = EaCat;
      const yMin = Math.min(E_react, E_prod) - 30, yMax = Math.max(E_react, E_prod, E_ts) + 30;
      const py = e => h - pad - ((e - yMin) / (yMax - yMin)) * ph;
      const px = t => pad + t * pw;
      const drawCurve = (peak, color, dash) => {
        ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.setLineDash(dash ? [7, 5] : []);
        ctx.beginPath();
        ctx.moveTo(px(0), py(E_react));
        ctx.lineTo(px(0.18), py(E_react));
        ctx.bezierCurveTo(px(0.32), py(E_react), px(0.36), py(peak), px(0.5), py(peak));
        ctx.bezierCurveTo(px(0.64), py(peak), px(0.68), py(E_prod), px(0.82), py(E_prod));
        ctx.lineTo(px(1), py(E_prod));
        ctx.stroke(); ctx.setLineDash([]);
      };
      // Baseline
      ctx.strokeStyle = "rgba(148,163,184,0.35)"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(px(0), py(E_react)); ctx.lineTo(px(1), py(E_react)); ctx.stroke(); ctx.setLineDash([]);
      drawCurve(E_ts, "#ef4444", false);
      if (drop > 0) drawCurve(E_ts_cat, "#22c55e", true);
      ctx.fillStyle = "#e2e8f0"; ctx.font = "12px system-ui";
      ctx.fillText("Reactants", px(0.02), py(E_react) - 8);
      ctx.fillText(`Products (${dH >= 0 ? "+" : ""}${dH} kJ/mol)`, px(0.70), py(E_prod) - 8);
      ctx.fillStyle = "#ef4444"; ctx.fillText(`TS Uncat (Ea=${Ea})`, px(0.41), py(E_ts) - 10);
      if (drop > 0) { ctx.fillStyle = "#22c55e"; ctx.fillText(`TS Catalyzed (Ea=${EaCat})`, px(0.39), py(E_ts_cat) + 18); }
    }
    ["pwDh","pwEa","pwDrop","pwT"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawPathway);
    });

    // ---------- 23. HEAT EXCHANGER (LMTD) & PIPE FLOW ----------
    function drawHxFlow() {
      const cv = document.getElementById("hxCanvas");
      if (!cv) return;
      const g = id => parseFloat(document.getElementById(id).value);
      const Thin = g("hxThin"), Thout = g("hxThout"), Tcin = g("hxTcin"), Tcout = g("hxTcout"), Q = g("hxQ"), U = g("hxU");
      document.getElementById("hxThinVal").textContent = Thin;
      document.getElementById("hxThoutVal").textContent = Thout;
      document.getElementById("hxTcinVal").textContent = Tcin;
      document.getElementById("hxTcoutVal").textContent = Tcout;
      document.getElementById("hxQVal").textContent = Q;
      document.getElementById("hxUVal").textContent = U;
      const dT1 = Thin - Tcout, dT2 = Thout - Tcin;
      let lmtd = NaN, area = NaN, status = "Valid";
      if (dT1 <= 0 || dT2 <= 0) status = "Cross!";
      else {
        lmtd = Math.abs(dT1 - dT2) < 1e-4 ? dT1 : (dT1 - dT2) / Math.log(dT1 / dT2);
        area = (Q * 1000) / (U * lmtd);
      }
      document.getElementById("hxLmtd").textContent = Number.isFinite(lmtd) ? `${lmtd.toFixed(2)} °C` : "—";
      document.getElementById("hxArea").textContent = Number.isFinite(area) ? `${area.toFixed(2)} m²` : "—";
      document.getElementById("hxDts").textContent = `${dT1.toFixed(0)} / ${dT2.toFixed(0)} °C`;
      document.getElementById("hxMode").textContent = status;

      // Pipe flow (Darcy-Weisbach + Swamee-Jain)
      const D = g("pfD"), v = g("pfV"), rho = g("pfRho"), mu = g("pfMu") / 1000, L = g("pfL");
      document.getElementById("pfDVal").textContent = D.toFixed(3);
      document.getElementById("pfVVal").textContent = v.toFixed(1);
      document.getElementById("pfRhoVal").textContent = rho;
      document.getElementById("pfMuVal").textContent = (mu * 1000).toFixed(2);
      document.getElementById("pfLVal").textContent = L;
      const Re = (rho * v * D) / mu;
      const regime = Re < 2300 ? "Laminar" : Re < 4000 ? "Transitional" : "Turbulent";
      const eps = 0.000045;
      const f = Re < 2300 ? (64 / Math.max(Re, 1)) : (0.25 / Math.pow(Math.log10((eps / (3.7 * D)) + (5.74 / Math.pow(Re, 0.9))), 2));
      const dP = f * (L / D) * (rho * v * v / 2); // Pa
      document.getElementById("pfRe").textContent = Re >= 1e5 ? Re.toExponential(2) : Math.round(Re).toLocaleString();
      document.getElementById("pfRegime").textContent = regime;
      document.getElementById("pfF").textContent = f.toFixed(4);
      document.getElementById("pfDp").textContent = `${(dP / 1000).toFixed(2)} kPa`;

      // Temperature profile canvas
      const { ctx, w, h } = setupCanvas(cv);
      const pad = 42, pw = w - pad * 2, ph = h - pad * 2;
      const tMin = Math.min(Thin, Thout, Tcin, Tcout) - 10;
      const tMax = Math.max(Thin, Thout, Tcin, Tcout) + 10;
      const px = t => pad + t * pw;
      const py = T => h - pad - ((T - tMin) / (tMax - tMin)) * ph;
      ctx.strokeStyle = "rgba(148,163,184,0.2)"; ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = py(tMin + (tMax - tMin) * i / 4);
        ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke();
        ctx.fillStyle = "#94a3b8"; ctx.font = "11px system-ui";
        ctx.fillText(`${Math.round(tMin + (tMax - tMin) * i / 4)}°C`, 6, y + 4);
      }
      // Hot stream (left -> right)
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(px(0), py(Thin)); ctx.lineTo(px(1), py(Thout)); ctx.stroke();
      // Cold stream (counter-current: right -> left)
      ctx.strokeStyle = "#7fa3cc"; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(px(0), py(Tcout)); ctx.lineTo(px(1), py(Tcin)); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.font = "bold 11px system-ui"; ctx.fillText(`Hot In ${Thin}°C`, px(0) + 4, py(Thin) - 8);
      ctx.fillStyle = "#ef4444"; ctx.fillText(`Hot Out ${Thout}°C`, px(1) - 82, py(Thout) - 8);
      ctx.fillStyle = "#7fa3cc"; ctx.fillText(`Cold Out ${Tcout}°C`, px(0) + 4, py(Tcout) + 15);
      ctx.fillStyle = "#7fa3cc"; ctx.fillText(`Cold In ${Tcin}°C`, px(1) - 78, py(Tcin) + 15);
    }
    ["hxThin","hxThout","hxTcin","hxTcout","hxQ","hxU","pfD","pfV","pfRho","pfMu","pfL"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawHxFlow);
    });

    // ---------- 24. IR & 1H-NMR SPECTRAL ANALYZER ----------
    const IR_RULES = [
      { lo: 3200, hi: 3600, name: "O–H / N–H stretch (Alcohol, Phenol, Amine)", color: "#22c55e" },
      { lo: 2850, hi: 3000, name: "C–H alkane stretch (sp³)", color: "#7fa3cc" },
      { lo: 3000, hi: 3100, name: "C–H alkene / aromatic stretch (sp²)", color: "#818cf8" },
      { lo: 2500, hi: 3300, name: "O–H broad (Carboxylic acid, if very broad)", color: "#6f9e8c" },
      { lo: 2100, hi: 2260, name: "C≡C / C≡N triple bond stretch", color: "#f43f5e" },
      { lo: 1680, hi: 1760, name: "C=O carbonyl (Ketone, Aldehyde, Ester, Acid)", color: "#f59e0b" },
      { lo: 1600, hi: 1680, name: "C=C alkene / aromatic ring", color: "#a855f7" },
      { lo: 1450, hi: 1600, name: "Aromatic C=C ring bending", color: "#c084fc" },
      { lo: 1000, hi: 1300, name: "C–O stretch (Alcohol, Ether, Ester)", color: "#6c8eb5" },
      { lo: 600,  hi: 850,  name: "C–Cl / C–Br or aromatic out-of-plane bend", color: "#94a3b8" }
    ];
    const NMR_RULES = [
      { lo: 10.0, hi: 12.5, name: "Carboxylic Acid (–COOH)", color: "#ef4444" },
      { lo: 9.0,  hi: 10.2, name: "Aldehyde (–CHO)", color: "#f59e0b" },
      { lo: 6.5,  hi: 8.5,  name: "Aromatic ring (Ar–H)", color: "#a855f7" },
      { lo: 4.5,  hi: 6.5,  name: "Alkene (C=C–H)", color: "#7fa3cc" },
      { lo: 3.3,  hi: 4.5,  name: "Protons next to O / Halogen (–OCH₃, –CH₂Cl)", color: "#22c55e" },
      { lo: 2.0,  hi: 2.8,  name: "Alpha to C=O / Benzylic (–CH₂–C=O, Ar–CH₃)", color: "#6c8eb5" },
      { lo: 0.7,  hi: 1.8,  name: "Aliphatic alkane (–CH₃, –CH₂–)", color: "#94a3b8" }
    ];
    function drawIrNmr() {
      const cv = document.getElementById("irNmrCanvas");
      const modeEl = document.getElementById("specMode");
      const inpEl = document.getElementById("specPeaks");
      const outEl = document.getElementById("specMatches");
      if (!cv || !modeEl || !inpEl || !outEl) return;
      const mode = modeEl.value;
      const peaks = inpEl.value.split(/[,\s]+/).map(parseFloat).filter(Number.isFinite);
      const rules = mode === "ir" ? IR_RULES : NMR_RULES;
      const hits = [];
      peaks.forEach(p => {
        const match = rules.filter(r => p >= r.lo && p <= r.hi);
        hits.push({ peak: p, matches: match });
      });
      outEl.innerHTML = hits.length
        ? hits.map(h => `<div style="margin-bottom:6px;padding:6px 8px;border-radius:6px;background:rgba(108,142,181,0.14);border-left:3px solid ${h.matches[0]?.color || "#64748b"}"><strong>${h.peak} ${mode === "ir" ? "cm⁻¹" : "ppm"}</strong> → ${h.matches.length ? h.matches.map(m => m.name).join(" / ") : "No standard rule match"}</div>`).join("")
        : '<span class="hint">Enter peak numbers above.</span>';

      const { ctx, w, h } = setupCanvas(cv);
      const pad = 42, pw = w - pad * 2, ph = h - pad * 2;
      const xMin = mode === "ir" ? 4000 : 12, xMax = mode === "ir" ? 500 : 0; // classic reversed chemical axis
      const px = x => pad + ((xMin - x) / (xMin - xMax)) * pw;
      const width = mode === "ir" ? 45 : 0.18;
      ctx.strokeStyle = "rgba(148,163,184,0.2)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
      const steps = 400;
      ctx.strokeStyle = mode === "ir" ? "#7fa3cc" : "#22c55e"; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (xMax - xMin) * (i / steps);
        let intensity = 0;
        for (const p of peaks) intensity += 0.85 / (1 + Math.pow((x - p) / width, 2));
        intensity = Math.min(0.95, intensity);
        const y = mode === "ir" ? (pad + 18 + intensity * (ph - 30)) : (h - pad - intensity * (ph - 30));
        if (i === 0) ctx.moveTo(px(x), y); else ctx.lineTo(px(x), y);
      }
      ctx.stroke();
      // Axis ticks
      ctx.fillStyle = "#94a3b8"; ctx.font = "11px system-ui";
      const ticks = mode === "ir" ? [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500] : [12, 10, 8, 6, 4, 2, 0];
      ticks.forEach(t => ctx.fillText(String(t), px(t) - 10, h - pad + 16));
      ctx.fillText(mode === "ir" ? "Wavenumber (cm⁻¹) — Transmittance" : "Chemical Shift δ (ppm)", w / 2 - 90, h - 8);
    }
    const specRunBtn = document.getElementById("specRunBtn");
    if (specRunBtn) specRunBtn.onclick = drawIrNmr;
    if (document.getElementById("specMode")) document.getElementById("specMode").onchange = drawIrNmr;
    const setSpec = (mode, val) => { document.getElementById("specMode").value = mode; document.getElementById("specPeaks").value = val; drawIrNmr(); };
    if (document.getElementById("specPresetAlcohol")) document.getElementById("specPresetAlcohol").onclick = () => setSpec("ir", "3350, 2940, 1050");
    if (document.getElementById("specPresetKetone")) document.getElementById("specPresetKetone").onclick = () => setSpec("ir", "2960, 1715, 1360");
    if (document.getElementById("specPresetAcid")) document.getElementById("specPresetAcid").onclick = () => setSpec("ir", "3000, 1710, 1280");
    if (document.getElementById("specPresetNmr")) document.getElementById("specPresetNmr").onclick = () => setSpec("nmr", "9.9, 7.8, 7.4, 2.4");

    // ---------- 25. CHEMISTRY PRO CHALLENGE QUIZ ----------
    const QZ_BEST_KEY = "sherif_quiz_best_v1";
    let qzScore = 0, qzStreak = 0, qzCurrent = null;
    const qzGenerators = [
      () => {
        const c = [0.1, 0.01, 0.001, 0.05][Math.floor(Math.random() * 4)];
        const ans = -Math.log10(c);
        return { q: `What is the pH of a ${c} M strong monoprotic acid (HCl) at 25 °C?`, ans, tol: 0.05, sol: `pH = -log₁₀(${c}) = ${ans.toFixed(2)}` };
      },
      () => {
        const n = [1, 2, 0.5][Math.floor(Math.random() * 3)], T = [300, 350, 298][Math.floor(Math.random() * 3)], V = [10, 20, 22.4][Math.floor(Math.random() * 3)];
        const ans = (n * 0.082057 * T) / V;
        return { q: `Ideal gas pressure (atm) for n = ${n} mol, T = ${T} K, V = ${V} L?`, ans, tol: 0.15, sol: `P = nRT/V = (${n} × 0.0821 × ${T}) / ${V} = ${ans.toFixed(2)} atm` };
      },
      () => {
        const sg = [0.80, 0.85, 0.90, 0.95][Math.floor(Math.random() * 4)];
        const ans = 141.5 / sg - 131.5;
        return { q: `Calculate API gravity (°API) for crude oil with SG = ${sg}?`, ans, tol: 0.3, sol: `°API = (141.5 / ${sg}) - 131.5 = ${ans.toFixed(2)} °API` };
      },
      () => {
        const m = [100, 200, 50][Math.floor(Math.random() * 3)], dT = [10, 20, 25][Math.floor(Math.random() * 3)];
        const ans = (m * 4.184 * dT) / 1000;
        return { q: `Sensible heat q (kJ) to heat ${m} g water (cp = 4.184 J/g·°C) by ΔT = ${dT} °C?`, ans, tol: 0.2, sol: `q = m·cp·ΔT / 1000 = ${ans.toFixed(2)} kJ` };
      },
      () => {
        const c1 = [2, 4, 6][Math.floor(Math.random() * 3)], v1 = [25, 50][Math.floor(Math.random() * 2)], c2 = 0.5;
        const ans = (c1 * v1) / c2;
        return { q: `Dilution: V₂ (mL) needed to dilute ${v1} mL of ${c1} M stock to ${c2} M?`, ans, tol: 1, sol: `V₂ = C₁V₁ / C₂ = (${c1} × ${v1}) / ${c2} = ${ans.toFixed(1)} mL` };
      },
      () => {
        const Tc = [300, 350][Math.floor(Math.random() * 2)], Th = [600, 700, 800][Math.floor(Math.random() * 3)];
        const ans = (1 - Tc / Th) * 100;
        return { q: `Maximum Carnot efficiency (%) for Tc = ${Tc} K and Th = ${Th} K?`, ans, tol: 0.5, sol: `η = (1 - ${Tc}/${Th}) × 100 = ${ans.toFixed(2)}%` };
      }
    ];
    function updateQzStats() {
      const best = Math.max(parseInt(localStorage.getItem(QZ_BEST_KEY) || "0", 10), qzScore);
      localStorage.setItem(QZ_BEST_KEY, String(best));
      document.getElementById("qzScore").textContent = qzScore;
      document.getElementById("qzStreak").textContent = `${qzStreak}🔥`;
      document.getElementById("qzBest").textContent = best;
    }
    function nextQuizQ() {
      qzCurrent = qzGenerators[Math.floor(Math.random() * qzGenerators.length)]();
      document.getElementById("qzQuestion").textContent = qzCurrent.q;
      document.getElementById("qzAnswer").value = "";
      document.getElementById("qzFeedback").textContent = "";
    }
    function initQuizIfNeeded() { updateQzStats(); if (!qzCurrent) nextQuizQ(); }
    if (document.getElementById("qzNextBtn")) document.getElementById("qzNextBtn").onclick = nextQuizQ;
    if (document.getElementById("qzCheckBtn")) document.getElementById("qzCheckBtn").onclick = () => {
      if (!qzCurrent) return nextQuizQ();
      const userVal = parseFloat(document.getElementById("qzAnswer").value);
      const fb = document.getElementById("qzFeedback");
      if (!Number.isFinite(userVal)) { fb.innerHTML = '<span style="color:#f59e0b">Enter a valid number first.</span>'; return; }
      if (Math.abs(userVal - qzCurrent.ans) <= qzCurrent.tol) {
        qzScore += 10 + qzStreak * 2; qzStreak++;
        fb.innerHTML = `<span style="color:#22c55e;font-weight:700">✅ Correct!</span> ${qzCurrent.sol}`;
      } else {
        qzStreak = 0;
        fb.innerHTML = `<span style="color:#ef4444;font-weight:700">❌ Not quite.</span> Correct answer: <strong>${qzCurrent.ans.toFixed(2)}</strong><br>${qzCurrent.sol}`;
      }
      updateQzStats();
    };

    // ---------- 26. BIOCHEMISTRY & ENZYME KINETICS ----------
    function drawBiochem() {
      const cv = document.getElementById("enCanvas");
      if (!cv) return;
      const Vmax = parseFloat(document.getElementById("enVmax").value);
      const Km = parseFloat(document.getElementById("enKm").value);
      const S = parseFloat(document.getElementById("enS").value);
      const mode = document.getElementById("enInhType").value;
      const ratio = parseFloat(document.getElementById("enRatio").value);
      document.getElementById("enVmaxVal").textContent = Vmax;
      document.getElementById("enKmVal").textContent = Km.toFixed(1);
      document.getElementById("enSVal").textContent = S.toFixed(1);
      document.getElementById("enRatioVal").textContent = ratio.toFixed(1);
      const a = 1 + (mode === "none" ? 0 : ratio);
      const Vapp = (mode === "noncomp" || mode === "uncomp") ? Vmax / a : Vmax;
      const Kapp = mode === "comp" ? Km * a : mode === "uncomp" ? Km / a : Km;
      const v0 = (Vmax * S) / (Km + S);
      const vInh = (Vapp * S) / (Kapp + S);
      const pctInh = v0 > 0 ? ((v0 - vInh) / v0) * 100 : 0;
      document.getElementById("enV").textContent = `${vInh.toFixed(2)} μM/s`;
      document.getElementById("enVapp").textContent = `${Vapp.toFixed(1)} μM/s`;
      document.getElementById("enKapp").textContent = `${Kapp.toFixed(2)} mM`;
      document.getElementById("enPctInh").textContent = `${pctInh.toFixed(1)}%`;

      const { ctx, w, h } = setupCanvas(cv);
      const pad = 42, pw = w - pad * 2, ph = h - pad * 2;
      const sMax = Math.max(40, S * 1.4, Km * 4);
      const px = s => pad + (s / sMax) * pw;
      const py = v => h - pad - (v / (Vmax * 1.08)) * ph;
      ctx.strokeStyle = "rgba(148,163,184,0.2)"; ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = py(Vmax * i / 4);
        ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke();
        ctx.fillStyle = "#94a3b8"; ctx.font = "11px system-ui";
        ctx.fillText(Math.round(Vmax * i / 4), 8, y + 4);
      }
      // Uninhibited
      ctx.strokeStyle = "#7fa3cc"; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const s = (sMax * i) / 100, v = (Vmax * s) / (Km + s);
        if (i === 0) ctx.moveTo(px(s), py(v)); else ctx.lineTo(px(s), py(v));
      }
      ctx.stroke();
      // Inhibited
      if (mode !== "none" && ratio > 0) {
        ctx.setLineDash([6, 4]); ctx.strokeStyle = "#f97316"; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const s = (sMax * i) / 100, v = (Vapp * s) / (Kapp + s);
          if (i === 0) ctx.moveTo(px(s), py(v)); else ctx.lineTo(px(s), py(v));
        }
        ctx.stroke(); ctx.setLineDash([]);
      }
      // Operating point dot
      ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.arc(px(S), py(vInh), 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "11px system-ui";
      ctx.fillText(`[S]=${S.toFixed(1)} mM, v=${vInh.toFixed(1)}`, Math.min(w - 130, px(S) + 10), Math.max(20, py(vInh) - 8));
    }
    ["enVmax","enKm","enS","enInhType","enRatio"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawBiochem);
    });

    // ---------- 27. INTERACTIVE P-T PHASE DIAGRAM ----------
    const PD_DATA = {
      H2O: { Tt: 273.16, Pt: 0.006, Tc: 647.1, Pc: 217.7, dHv: 40700, dHs: 51000, meltSlope: -120 },
      CO2: { Tt: 216.6,  Pt: 5.11,  Tc: 304.1, Pc: 72.8,  dHv: 16800, dHs: 25200, meltSlope: 18 },
      CH4: { Tt: 90.7,   Pt: 0.115, Tc: 190.6, Pc: 45.4,  dHv: 8170,  dHs: 9100,  meltSlope: 20 },
      NH3: { Tt: 195.4,  Pt: 0.06,  Tc: 405.4, Pc: 111.8, dHv: 23350, dHs: 29000, meltSlope: 25 },
      N2:  { Tt: 63.15,  Pt: 0.123, Tc: 126.2, Pc: 33.5,  dHv: 5570,  dHs: 6300,  meltSlope: 22 }
    };
    function drawPhaseDiag() {
      const cv = document.getElementById("pdCanvas");
      if (!cv) return;
      const subKey = document.getElementById("pdSub").value;
      const d = PD_DATA[subKey] || PD_DATA.H2O;
      const T = parseFloat(document.getElementById("pdT").value);
      const P = parseFloat(document.getElementById("pdP").value);
      document.getElementById("pdTVal").textContent = T;
      document.getElementById("pdPVal").textContent = P.toFixed(2);
      const pVap = TT => d.Pt * Math.exp((-d.dHv / 8.314462618) * (1 / TT - 1 / d.Tt));
      const pSub = TT => d.Pt * Math.exp((-d.dHs / 8.314462618) * (1 / TT - 1 / d.Tt));
      const tMelt = PP => d.Tt + (PP - d.Pt) / d.meltSlope;
      let phase = "Gas / Vapor";
      if (T >= d.Tc && P >= d.Pc) phase = "Supercritical Fluid";
      else if (T < d.Tt) phase = P >= pSub(T) ? "Solid" : "Gas / Vapor";
      else if (T < tMelt(P)) phase = "Solid";
      else phase = P >= pVap(T) ? "Liquid" : "Gas / Vapor";
      const tBoil = 1 / ((1 / d.Tt) - (8.314462618 / d.dHv) * Math.log(P / d.Pt));
      document.getElementById("pdPhase").textContent = phase;
      document.getElementById("pdTrip").textContent = `${d.Tt} K, ${d.Pt} atm`;
      document.getElementById("pdCrit").textContent = `${d.Tc} K, ${d.Pc} atm`;
      document.getElementById("pdBoil").textContent = (P >= d.Pt && P <= d.Pc) ? `${tBoil.toFixed(1)} K` : "—";

      const { ctx, w, h } = setupCanvas(cv);
      const pad = 44, pw = w - pad * 2, ph = h - pad * 2;
      const tMin = Math.max(40, d.Tt * 0.6), tMax = Math.max(d.Tc * 1.18, T + 20);
      const logMin = Math.log10(d.Pt * 0.25), logMax = Math.log10(Math.max(d.Pc * 2.2, P * 1.4));
      const px = tt => pad + ((tt - tMin) / (tMax - tMin)) * pw;
      const py = pp => h - pad - ((Math.log10(Math.max(pp, 1e-5)) - logMin) / (logMax - logMin)) * ph;
      // Vaporization curve
      ctx.strokeStyle = "#7fa3cc"; ctx.lineWidth = 2.6; ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const tt = d.Tt + (d.Tc - d.Tt) * (i / 80);
        if (i === 0) ctx.moveTo(px(tt), py(pVap(tt))); else ctx.lineTo(px(tt), py(pVap(tt)));
      }
      ctx.stroke();
      // Sublimation curve
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2.4; ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const tt = tMin + (d.Tt - tMin) * (i / 40);
        if (i === 0) ctx.moveTo(px(tt), py(pSub(tt))); else ctx.lineTo(px(tt), py(pSub(tt)));
      }
      ctx.stroke();
      // Fusion curve
      ctx.strokeStyle = "#a855f7"; ctx.lineWidth = 2.4; ctx.beginPath();
      ctx.moveTo(px(d.Tt), py(d.Pt));
      const pTop = Math.pow(10, logMax);
      ctx.lineTo(px(Math.max(tMin, Math.min(tMax, tMelt(pTop)))), py(pTop));
      ctx.stroke();
      // Triple & Critical markers
      ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.arc(px(d.Tt), py(d.Pt), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText("TP", px(d.Tt) + 6, py(d.Pt) + 12);
      ctx.fillStyle = "#7fa3cc"; ctx.beginPath(); ctx.arc(px(d.Tc), py(d.Pc), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText("CP", px(d.Tc) + 6, py(d.Pc) - 6);
      // User live state
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(px(T), py(P), 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ["pdSub","pdT","pdP"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawPhaseDiag);
    });

    // ---------- 28. POLYMER SCIENCE & CRYSTAL LATTICE ----------
    function drawMaterials() {
      const M0 = parseFloat(document.getElementById("polyM0")?.value || "28.05");
      const dp = parseFloat(document.getElementById("polyDp")?.value || "1500");
      const pdi = parseFloat(document.getElementById("polyPdi")?.value || "2.1");
      document.getElementById("polyM0Val").textContent = M0.toFixed(2);
      document.getElementById("polyDpVal").textContent = Math.round(dp);
      document.getElementById("polyPdiVal").textContent = pdi.toFixed(1);
      const Mn = M0 * dp, Mw = Mn * pdi;
      document.getElementById("polyMn").textContent = `${(Mn / 1000).toFixed(1)} kDa`;
      document.getElementById("polyMw").textContent = `${(Mw / 1000).toFixed(1)} kDa`;
      document.getElementById("polyClass").textContent = Mn < 10000 ? "Oligomer" : Mn < 100000 ? "Commercial Polymer" : "Ultra-High MW";
      document.getElementById("polyDist").textContent = pdi <= 1.1 ? "Monodisperse" : pdi <= 2.2 ? "Narrow / Step" : "Broad / Chain";

      const crType = document.getElementById("crType")?.value || "FCC";
      const rPm = parseFloat(document.getElementById("crR")?.value || "128");
      const M = parseFloat(document.getElementById("crM")?.value || "63.55");
      const lamPm = parseFloat(document.getElementById("crLam")?.value || "154");
      document.getElementById("crRVal").textContent = rPm;
      document.getElementById("crMVal").textContent = M.toFixed(2);
      document.getElementById("crLamVal").textContent = lamPm;
      const Z = crType === "FCC" ? 4 : crType === "BCC" ? 2 : 1;
      const aPm = crType === "FCC" ? 2 * Math.SQRT2 * rPm : crType === "BCC" ? (4 * rPm) / Math.sqrt(3) : 2 * rPm;
      const apf = crType === "FCC" ? 0.7405 : crType === "BCC" ? 0.6802 : 0.5236;
      const aCm = aPm * 1e-10;
      const rho = (Z * M) / (6.02214076e23 * aCm * aCm * aCm);
      const d1 = crType === "FCC" ? aPm / Math.sqrt(3) : crType === "BCC" ? aPm / Math.sqrt(2) : aPm;
      const s = lamPm / (2 * d1);
      const twoTheta = s <= 1 ? (2 * Math.asin(s) * 180) / Math.PI : NaN;
      document.getElementById("crA").textContent = `${aPm.toFixed(1)} pm`;
      document.getElementById("crApf").textContent = `${(apf * 100).toFixed(1)}%`;
      document.getElementById("crRho").textContent = `${rho.toFixed(2)} g/cm³`;
      document.getElementById("crTwoTheta").textContent = Number.isFinite(twoTheta) ? `${twoTheta.toFixed(2)}°` : "Out of range";
    }
    ["polyM0","polyDp","polyPdi","crType","crR","crM","crLam"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawMaterials);
    });

    // ---------- 29. BENCH PREP RECIPE & INCOMPATIBILITY SHIELD ----------
    const BENCH_DB = {
      HCl:     { type: "liq",  name: "HCl 37%",       pct: 37,   rho: 1.18,  mw: 36.46,  acid: true,  note: "Fume hood required; corrosive HCl vapors." },
      H2SO4:   { type: "liq",  name: "H₂SO₄ 98%",     pct: 98,   rho: 1.84,  mw: 98.08,  acid: true,  note: "Highly exothermic! Add VERY slowly to cold water." },
      HNO3:    { type: "liq",  name: "HNO₃ 68%",      pct: 68,   rho: 1.41,  mw: 63.01,  acid: true,  note: "Strong oxidizer & acid; keep away from organics." },
      H3PO4:   { type: "liq",  name: "H₃PO₄ 85%",     pct: 85,   rho: 1.685, mw: 98.00,  acid: true,  note: "Viscous corrosive acid; mix slowly." },
      CH3COOH: { type: "liq",  name: "Acetic 99.7%",  pct: 99.7, rho: 1.05,  mw: 60.05,  acid: true,  note: "Flammable corrosive; use fume hood." },
      NH4OH:   { type: "liq",  name: "NH₃ aq 28%",    pct: 28,   rho: 0.90,  mw: 17.03,  acid: false, note: "Pungent vapors; keep tightly capped in hood." },
      EtOH:    { type: "liq",  name: "Ethanol 96%",   pct: 96,   rho: 0.789, mw: 46.07,  acid: false, note: "Flammable; keep away from ignition sources." },
      NaOH:    { type: "solid", name: "NaOH pellets", mw: 40.00,  note: "Exothermic dissolution; causes severe caustic burns." },
      KOH:     { type: "solid", name: "KOH pellets",  mw: 56.11,  note: "Exothermic dissolution; wear eye & skin protection." },
      NaCl:    { type: "solid", name: "NaCl solid",   mw: 58.44,  note: "Low hazard standard laboratory salt." },
      KMnO4:   { type: "solid", name: "KMnO₄ solid",  mw: 158.03, note: "Strong oxidizer; store away from organics/acids." },
      CuSO4:   { type: "solid", name: "CuSO₄·5H₂O",   mw: 249.68, note: "Aquatic hazard; dispose via heavy-metal waste." }
    };

    const INCOMP_RULES = [
      { pair: ["acid", "bleach"], level: "DANGER", color: "#ef4444", icon: "🛑", hazard: "Releases deadly Chlorine gas (Cl₂)!", action: "NEVER mix or store together. Separate secondary containment." },
      { pair: ["ammonia", "bleach"], level: "DANGER", color: "#ef4444", icon: "🛑", hazard: "Produces toxic Chloramine vapors (NH₂Cl / NCl₃)!", action: "Immediately ventilate and keep strictly segregated." },
      { pair: ["acid", "cyanide"], level: "EXPLOSIVE / LETHAL", color: "#dc2626", icon: "☠️", hazard: "Rapidly releases lethal Hydrogen Cyanide gas (HCN)!", action: "Strict segregation under dedicated locked cabinets." },
      { pair: ["oxidizer", "organic"], level: "FIRE / EXPLOSION", color: "#ef4444", icon: "🔥", hazard: "Spontaneous ignition, violent fire, or explosion risk!", action: "Store oxidizers away from all flammable solvents." },
      { pair: ["peroxide", "organic"], level: "EXPLOSION", color: "#ef4444", icon: "💥", hazard: "Can form shock-sensitive organic peroxides!", action: "Never combine concentrated H₂O₂ with ketones/alcohols." },
      { pair: ["alkalimetal", "water"], level: "EXPLOSION", color: "#ef4444", icon: "💥", hazard: "Violent reaction liberating flammable H₂ gas + heat!", action: "Store under dry mineral oil; keep away from all moisture." },
      { pair: ["alkalimetal", "acid"], level: "EXPLOSION", color: "#dc2626", icon: "💥", hazard: "Explosive reaction with rapid H₂ ignition!", action: "Absolute prohibition — zero contact allowed." },
      { pair: ["acid", "base"], level: "INCOMPATIBLE", color: "#f59e0b", icon: "⚠️", hazard: "Strong exothermic neutralization & corrosive spatter!", action: "Neutralize slowly with cooling & PPE; store separately." },
      { pair: ["oxidizer", "ammonia"], level: "CAUTION", color: "#f59e0b", icon: "⚠️", hazard: "May react vigorously or yield toxic nitrogen oxides.", action: "Separate storage shelves recommended." }
    ];

    function drawBench() {
      const rKey = document.getElementById("bpReagent")?.value || "HCl";
      const r = BENCH_DB[rKey] || BENCH_DB.HCl;
      const M = parseFloat(document.getElementById("bpM")?.value || "1.0");
      const Vml = parseFloat(document.getElementById("bpV")?.value || "500");
      document.getElementById("bpMVal").textContent = M.toFixed(2);
      document.getElementById("bpVVal").textContent = Math.round(Vml);
      const stepsEl = document.getElementById("bpSteps");

      if (r.type === "liq") {
        const stockM = (10 * r.pct * r.rho) / r.mw;
        if (M > stockM) {
          document.getElementById("bpStockM").textContent = `${stockM.toFixed(2)} M`;
          document.getElementById("bpTake").textContent = "Impossible!";
          document.getElementById("bpWater").textContent = "—";
          document.getElementById("bpRule").textContent = "M > Stock";
          stepsEl.innerHTML = `<span style="color:#ef4444">Target (${M} M) exceeds stock concentration (${stockM.toFixed(2)} M).</span>`;
        } else {
          const vStock = (M * Vml) / stockM;
          const vWater = Vml - vStock;
          document.getElementById("bpStockM").textContent = `${stockM.toFixed(2)} M`;
          document.getElementById("bpTake").textContent = `${vStock.toFixed(2)} mL`;
          document.getElementById("bpWater").textContent = `${vWater.toFixed(1)} mL`;
          document.getElementById("bpRule").textContent = r.acid ? "Acid → Water" : "Dilute Gently";
          stepsEl.innerHTML = `<strong>Bench Protocol (${M} M, ${Vml} mL ${r.name}):</strong><br>
            1. Add ~${(vWater * 0.8).toFixed(0)} mL distilled water to a ${Vml} mL volumetric flask.<br>
            2. ${r.acid ? "<strong>⚠️ SLOWLY add " : "Add "}<code>${vStock.toFixed(2)} mL</code> of ${r.name}</strong>${r.acid ? " into the water (NEVER water to acid!)." : " and swirl."}<br>
            3. Cool to room temp, dilute to the exact <strong>${Vml} mL</strong> mark, cap &amp; invert 10×.<br>
            <span style="color:var(--muted)">Note: ${r.note}</span>`;
        }
      } else {
        const grams = M * (Vml / 1000) * r.mw;
        document.getElementById("bpStockM").textContent = "Solid (100%)";
        document.getElementById("bpTake").textContent = `${grams.toFixed(3)} g`;
        document.getElementById("bpWater").textContent = `to ${Vml} mL`;
        document.getElementById("bpRule").textContent = "Weigh & Dissolve";
        stepsEl.innerHTML = `<strong>Bench Protocol (${M} M, ${Vml} mL ${r.name}):</strong><br>
          1. Weigh accurately <strong><code>${grams.toFixed(3)} g</code></strong> of ${r.name}.<br>
          2. Dissolve in ~${(Vml * 0.7).toFixed(0)} mL distilled water (stir until fully dissolved).<br>
          3. Transfer quantitatively to a ${Vml} mL volumetric flask and fill to mark.<br>
          <span style="color:var(--muted)">Note: ${r.note}</span>`;
      }

      // Incompatibility check
      const a = document.getElementById("incA")?.value || "acid";
      const b = document.getElementById("incB")?.value || "bleach";
      const vEl = document.getElementById("incVerdict");
      if (!vEl) return;
      if (a === b) {
        vEl.style.borderColor = "#4a9b6e";
        vEl.innerHTML = `<strong style="color:#56a87a">✅ Same Hazard Class</strong><br>Generally compatible for storage (verify specific SDS for reactivity or moisture sensitivity).`;
        return;
      }
      const hit = INCOMP_RULES.find(x => (x.pair[0] === a && x.pair[1] === b) || (x.pair[0] === b && x.pair[1] === a));
      if (hit) {
        vEl.style.borderColor = hit.color;
        vEl.innerHTML = `<div style="font-size:15px;font-weight:700;color:${hit.color};margin-bottom:6px;">${hit.icon} ${hit.level}</div>
          <div><strong>Hazard:</strong> ${hit.hazard}</div>
          <div style="margin-top:4px;"><strong>Action:</strong> ${hit.action}</div>`;
      } else {
        vEl.style.borderColor = "#6c8eb5";
        vEl.innerHTML = `<strong style="color:#a2bddb">ℹ️ No Major Class Conflict Flagged</strong><br>Always verify exact compound-specific compatibility in the SDS before mixing.`;
      }
    }
    ["bpReagent","bpM","bpV","incA","incB"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawBench);
    });
    const bpSaveBtn = document.getElementById("bpSaveBtn");
    if (bpSaveBtn) {
      bpSaveBtn.onclick = () => {
        const items = loadNb();
        items.unshift({
          lab: `🛡 Bench Prep — ${document.getElementById("bpReagent").value}`,
          time: new Date().toLocaleString(),
          summary: `Target: ${document.getElementById("bpM").value} M, ${document.getElementById("bpV").value} mL | Take: ${document.getElementById("bpTake").textContent} | Add Water: ${document.getElementById("bpWater").textContent} | Rule: ${document.getElementById("bpRule").textContent}`
        });
        saveNb(items.slice(0, 50));
        bpSaveBtn.textContent = "✅ Saved to Notebook!";
        setTimeout(() => { bpSaveBtn.textContent = "📌 Save Bench Sheet to Lab Notebook"; }, 1200);
      };
    }

    // ---------- UNIVERSAL MANUAL NUMBER INPUT FOR ALL SLIDERS ----------
    (function enhanceAllSlidersWithManualInputs() {
      document.querySelectorAll('input[type="range"]').forEach(slider => {
        if (slider.dataset.hasNumBox === "1") return;
        slider.dataset.hasNumBox = "1";
        const wrap = document.createElement("div");
        wrap.className = "range-combo";
        slider.parentNode.insertBefore(wrap, slider);
        wrap.appendChild(slider);

        const num = document.createElement("input");
        num.type = "number";
        num.className = "range-num";
        num.step = slider.step || "any";
        if (slider.min !== "") num.min = slider.min;
        if (slider.max !== "") num.max = slider.max;
        num.value = slider.value;
        num.title = "Type exact value manually or drag the slider";
        num.setAttribute("aria-label", (slider.id || "value") + " manual input");
        wrap.appendChild(num);

        // Slider -> Number box
        slider.addEventListener("input", () => {
          if (document.activeElement !== num) num.value = slider.value;
        });

        // Number box -> Slider + live redraw
        const syncFromNum = () => {
          const v = parseFloat(num.value);
          if (!Number.isFinite(v)) return;
          if (slider.min !== "" && v < parseFloat(slider.min)) slider.min = String(v);
          if (slider.max !== "" && v > parseFloat(slider.max)) slider.max = String(v);
          slider.value = String(v);
          slider.dispatchEvent(new Event("input", { bubbles: true }));
          slider.dispatchEvent(new Event("change", { bubbles: true }));
        };
        num.addEventListener("input", syncFromNum);
        num.addEventListener("keydown", e => { if (e.key === "Enter") syncFromNum(); });
        num.addEventListener("blur", () => {
          if (num.value.trim() === "" || !Number.isFinite(parseFloat(num.value))) num.value = slider.value;
        });
      });
    })();

    // ---------- WORLD-CLASS UPGRADES: SIDEBAR, LIGHT/DARK, PUBCHEM LIVE, WORKFLOW ----------
    const THEME_KEY = "sherif_theme_v1";
    const themeBtn = document.getElementById("themeBtn");
    const applyTheme = t => {
      document.body.classList.toggle("light-theme", t === "light");
      if (themeBtn) themeBtn.textContent = t === "light" ? "🌙 Dark" : "☀️ Light";
      localStorage.setItem(THEME_KEY, t);
    };
    if (themeBtn) {
      applyTheme(localStorage.getItem(THEME_KEY) || "dark");
      themeBtn.onclick = () => applyTheme(document.body.classList.contains("light-theme") ? "dark" : "light");
    }
    const sbBtn = document.getElementById("sidebarToggleBtn");
    if (sbBtn) {
      sbBtn.onclick = () => {
        document.body.classList.toggle("sidebar-collapsed");
        setTimeout(redrawActive, 50);
      };
    }

    // Live PubChem REST Lookup (works online; graceful offline fallback)
    async function fetchPubChemCompound(query) {
      const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(query)}/property/IUPACName,MolecularFormula,MolecularWeight,CanonicalSMILES,XLogP,HBondDonorCount,HBondAcceptorCount,TPSA/JSON`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Compound "${query}" not found on PubChem.`);
      const data = await res.json();
      const prop = data?.PropertyTable?.Properties?.[0];
      if (!prop) throw new Error("No property record returned.");
      return prop;
    }

    const pcBtn = document.getElementById("vseprPubChemBtn");
    const pcOut = document.getElementById("vseprPubChemOut");
    if (pcBtn && pcOut) {
      pcBtn.onclick = async () => {
        const q = (document.getElementById("vseprSearch")?.value || "").trim();
        if (!q) { pcOut.style.display = "block"; pcOut.textContent = "Type any compound name first (e.g. aspirin, caffeine, penicillin)."; return; }
        pcOut.style.display = "block";
        pcOut.innerHTML = `⏳ Querying PubChem for <strong>${q}</strong>…`;
        try {
          const p = await fetchPubChemCompound(q);
          pcOut.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <strong>🌐 ${q} — ${p.MolecularFormula}</strong>
              <a href="https://pubchem.ncbi.nlm.nih.gov/compound/${p.CID}" target="_blank" rel="noopener" style="color:var(--accent);font-size:11px;">Open CID ${p.CID} ↗</a>
            </div>
            <div><strong>MW:</strong> ${p.MolecularWeight} g/mol · <strong>XLogP:</strong> ${p.XLogP ?? "—"} · <strong>TPSA:</strong> ${p.TPSA ?? "—"} Å²</div>
            <div><strong>H-Donors:</strong> ${p.HBondDonorCount ?? "—"} · <strong>H-Acceptors:</strong> ${p.HBondAcceptorCount ?? "—"}</div>
            <div style="word-break:break-all;margin-top:3px;"><strong>SMILES:</strong> <code>${p.CanonicalSMILES || "—"}</code></div>
            <div style="color:var(--muted);margin-top:2px;"><strong>IUPAC:</strong> ${p.IUPACName || "—"}</div>`;
        } catch (err) {
          pcOut.innerHTML = `⚠️ ${err.message} (Offline? Browse the 44 built-in 3D models below.)`;
        }
      };
    }

    // Connected Workflow Buttons inside OmniSolver Pro
    function renderOmniWorkflow(raw, title) {
      const wf = document.getElementById("omniWorkflow");
      if (!wf) return;
      const btns = [];
      const low = (raw + " " + title).toLowerCase();
      const jump = (tab, label) => btns.push({ label, fn: () => {
        const b = document.querySelector(`nav.tabs .tab[data-tab="${tab}"]`);
        if (b) b.click();
      }});
      // Match compound to 3D VSEPR Studio
      const matchedMol = typeof MOLS !== "undefined" ? Object.keys(MOLS).find(k =>
        low.includes(k.toLowerCase()) || low.includes(MOLS[k].name.toLowerCase())
      ) : null;
      if (matchedMol) btns.push({ label: `🧬 Open ${matchedMol} in 3D`, fn: () => {
        const b = document.querySelector('nav.tabs .tab[data-tab="vsepr"]');
        if (b) b.click();
        const s = document.getElementById("vseprSelect");
        if (s) { s.value = matchedMol; drawVsepr(); }
      }});
      if (/balance|redox|stoich/.test(low)) jump("balancer", "⚖️ Open Balancer Lab");
      if (/gibbs|carnot|hess/.test(low)) jump("thermo", "🔥 Open Thermo Lab");
      if (/vdw|real gas/.test(low)) jump("realgas", "💨 Open Real Gas P–V");
      if (/nernst|faraday/.test(low)) jump("electro", "🔋 Open Electrochem Lab");
      if (/reactor|cstr|pfr/.test(low)) jump("reactor", "🏭 Open Reactor Lab");
      if (/arrhenius|kinetics/.test(low)) jump("kinetics", "⚡ Open Kinetics Lab");
      if (/ph|weak acid|buffer/.test(low)) jump("titration", "🧪 Open Titration Lab");
      if (/rydberg|photon|debroglie/.test(low)) jump("quantum", "⚛️ Open Quantum Lab");
      if (/api|sg/.test(low)) jump("petroleum", "🛢️ Open Petroleum Lab");
      if (/beer/.test(low)) jump("spectro", "🔬 Open Beer–Lambert Lab");
      btns.push({ label: "📒 Open Lab Notebook", fn: () => {
        const b = document.querySelector('nav.tabs .tab[data-tab="notebook"]');
        if (b) b.click();
      }});
      wf.innerHTML = "";
      btns.slice(0, 4).forEach(bt => {
        const el = document.createElement("button");
        el.className = "wf-btn";
        el.textContent = bt.label;
        el.onclick = bt.fn;
        wf.appendChild(el);
      });
    }

    // Wrap runOmniSolver to also handle "pubchem <name>" & render connected workflow buttons
    const _prevRunOmni2 = runOmniSolver;
    runOmniSolver = function() {
      const q = (omniInput.value || "").trim();
      if (/^pubchem\s+/i.test(q)) {
        const name = q.replace(/^pubchem\s+/i, "").trim();
        showOmni(`Live PubChem Lookup — ${name}`, "⏳ Fetching verified compound data…", "Connecting to PubChem PUG-REST API");
        fetchPubChemCompound(name).then(p => {
          showOmni(`PubChem Verified — ${name} (${p.MolecularFormula})`,
            `MW = ${p.MolecularWeight} g/mol  ·  CID ${p.CID}`,
            `SMILES: ${p.CanonicalSMILES || "—"}\nXLogP: ${p.XLogP ?? "—"} · TPSA: ${p.TPSA ?? "—"} Å² · H-Donors: ${p.HBondDonorCount ?? "—"} · H-Acceptors: ${p.HBondAcceptorCount ?? "—"}\nIUPAC: ${p.IUPACName || "—"}`);
          renderOmniWorkflow(q, name);
        }).catch(err => {
          showOmni("PubChem Unavailable", err.message, "Check internet connection or use any of the 44 offline 3D compounds.");
        });
        return;
      }
      _prevRunOmni2();
      renderOmniWorkflow(q, omniTitle.textContent || "");
    };
    omniRunBtn.onclick = runOmniSolver;

    // ---------- EQUATION VERIFICATION, DIAGNOSTICS & AUTO-CORRECTION ----------
    function diagnoseEqSyntax(raw) {
      const s = raw.replace(/^(check|verify|fix|correct|audit)\s+/i, "").trim();
      const errs = [];
      let p = 0, b = 0;
      for (const ch of s) {
        if (ch === "(") p++; else if (ch === ")") p--;
        if (ch === "[") b++; else if (ch === "]") b--;
      }
      if (p !== 0) errs.push("Mismatched parentheses '(' and ')'.");
      if (b !== 0) errs.push("Mismatched brackets '[' and ']'.");
      if (!/->|→|⇌|=/.test(s)) errs.push("Missing reaction arrow ('->' or '=').");
      else {
        const parts = s.replace(/->|→|⇌/g, "=").split("=");
        if (parts.length !== 2) errs.push("Use exactly one reaction arrow ('->' or '=').");
        else if (!parts[0].trim() || !parts[1].trim()) errs.push("Both reactants (left) and products (right) are required.");
      }
      if (/^[a-z0-9\s+\->=⇌()]+$/.test(s) && /[a-z]/.test(s)) {
        errs.push("Elements are case-sensitive (use e.g. 'Fe', 'H2O', 'NaCl', not 'fe', 'h2o').");
      }
      return errs;
    }

    function verifyUserEquation(rawEq) {
      const clean = rawEq.replace(/^(check|verify|fix|correct|audit)\s+/i, "").trim();
      const syntaxErrs = diagnoseEqSyntax(clean);
      if (syntaxErrs.length) return { ok: false, status: "syntax", message: "Syntax / Input Error", details: syntaxErrs, fixed: null, rows: [] };

      const norm = clean.replace(/->|→|⇌/g, "=");
      const [lRaw, rRaw] = norm.split("=");
      const parseSide = side => side.split(/\s+\+\s+/).map(t => t.trim()).filter(Boolean).map(tok => {
        const m = tok.match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
        const coeff = m ? parseFloat(m[1]) : 1;
        const species = m ? m[2].trim() : tok;
        if (!Number.isInteger(coeff) || coeff <= 0) throw new Error(`Coefficient '${coeff}' before '${species}' must be a positive integer.`);
        const parsed = parseSpeciesWithCharge(species);
        return { coeff, species, parsed };
      });
      const left = parseSide(lRaw), right = parseSide(rRaw);
      const sumCounts = side => {
        const c = {};
        let ch = 0;
        side.forEach(item => {
          ch += item.coeff * item.parsed.charge;
          for (const [el, cnt] of Object.entries(item.parsed.counts)) {
            if (!PT_DATA.find(e => e.s === el)) throw new Error(`Unknown element symbol '${el}' in '${item.species}'. Check capitalization!`);
            c[el] = (c[el] || 0) + cnt * item.coeff;
          }
        });
        return { counts: c, charge: ch };
      };
      const L = sumCounts(left), R = sumCounts(right);
      const hasCharge = left.concat(right).some(it => it.parsed.charge !== 0);
      const allElems = [...new Set([...Object.keys(L.counts), ...Object.keys(R.counts)])].sort();
      const rows = allElems.map(el => {
        const lv = L.counts[el] || 0, rv = R.counts[el] || 0;
        return { label: el, left: lv, right: rv, diff: lv - rv, ok: lv === rv };
      });
      if (hasCharge) rows.push({ label: "Charge", left: L.charge, right: R.charge, diff: L.charge - R.charge, ok: L.charge === R.charge });

      const allOk = rows.every(r => r.ok);
      const coeffs = left.concat(right).map(x => x.coeff);
      const gAll = coeffs.reduce((a, b) => gcd(a, b));
      const stripped = `${left.map(x => x.species).join(" + ")} -> ${right.map(x => x.species).join(" + ")}`;
      let fixed = null;
      try { fixed = balanceQuick(stripped).eq; } catch {}

      if (allOk && gAll > 1) {
        return { ok: true, status: "reducible", message: `Balanced (can be simplified ÷${gAll})`, rows, fixed };
      }
      if (allOk) {
        return { ok: true, status: "balanced", message: "✅ Correctly Balanced! Every atom & charge matches.", rows, fixed: clean.replace(/->|→|⇌/g, "=") };
      }
      return { ok: false, status: "unbalanced", message: "❌ Unbalanced — Mismatches Found", rows, fixed };
    }

    // Wire Equation Balancer Lab "✅ Check & Correct" button
    const balVerifyBtn = document.getElementById("balVerifyBtn");
    if (balVerifyBtn) {
      balVerifyBtn.onclick = () => {
        const errEl = document.getElementById("balError");
        const outEl = document.getElementById("balOut");
        const chkEl = document.getElementById("balCheck");
        const tblEl = document.getElementById("balTable");
        if (errEl) errEl.textContent = "";
        try {
          const res = verifyUserEquation(document.getElementById("balInput").value);
          if (res.status === "syntax") {
            if (errEl) errEl.textContent = res.details.join(" · ");
            if (outEl) { outEl.textContent = "Input Needs Fix"; outEl.style.color = "#ef4444"; }
            if (chkEl) chkEl.textContent = res.details.join(" | ");
            return;
          }
          if (outEl) {
            outEl.style.color = res.ok ? "#22c55e" : "#ef4444";
            outEl.textContent = res.fixed || document.getElementById("balInput").value;
          }
          if (chkEl) chkEl.textContent = res.status === "unbalanced"
            ? `${res.message} — Auto-corrected above ✓`
            : res.message;
          if (tblEl) {
            tblEl.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:12.5px;">
              <thead><tr style="border-bottom:1px solid var(--border);text-align:left;">
                <th style="padding:6px;">Atom / Charge</th><th style="padding:6px;">Left</th><th style="padding:6px;">Right</th><th style="padding:6px;">Diff</th><th style="padding:6px;">Status</th>
              </tr></thead><tbody>` +
              res.rows.map(r => `<tr style="border-bottom:1px solid rgba(148,163,184,0.12);">
                <td style="padding:6px;font-weight:600;">${r.label}</td>
                <td style="padding:6px;">${r.left}</td>
                <td style="padding:6px;">${r.right}</td>
                <td style="padding:6px;color:${r.ok ? "#22c55e" : "#ef4444"};">${r.diff > 0 ? "+" + r.diff : r.diff}</td>
                <td style="padding:6px;">${r.ok ? "✅" : "❌ Fix"}</td>
              </tr>`).join("") + `</tbody></table>`;
          }
        } catch (err) {
          if (errEl) errEl.textContent = err.message;
        }
      };
    }

    // Wrap runOmniSolver to support "check/verify/fix <equation>" + auto-check if user enters leading coefficients
    const _prevRunOmni3 = runOmniSolver;
    runOmniSolver = function() {
      const q = (omniInput.value || "").trim();
      const explicitCheck = /^(check|verify|fix|correct|audit)\s+/i.test(q);
      const hasArrow = /->|→|⇌|=/.test(q);
      const hasLeadingCoeff = /(?:^|[+>=⇌])\s*[2-9]\d*\s*[A-Z]/.test(q.replace(/^(stoich|balance|bal)\s+/i, ""));
      if ((explicitCheck && hasArrow) || (!/^(stoich|balance|bal)\s+/i.test(q) && hasArrow && hasLeadingCoeff)) {
        try {
          const res = verifyUserEquation(q);
          if (res.status === "syntax") {
            showOmni("Equation Check — Syntax Issue", "Fix Input Format", res.details.join("\n"));
            return;
          }
          const diffs = res.rows.filter(r => !r.ok).map(r => `${r.label}: Left ${r.left} ≠ Right ${r.right} (diff ${r.diff > 0 ? "+" : ""}${r.diff})`).join("  ·  ");
          const okSum = res.rows.map(r => `${r.label}: ${r.left}=${r.right}`).join(" · ");
          if (res.status === "unbalanced") {
            showOmni("❌ Unbalanced Equation — Auto-Corrected",
              res.fixed ? `Correct: ${res.fixed}` : "Could not auto-balance",
              `Errors found: ${diffs}`);
          } else if (res.status === "reducible") {
            showOmni("⚠️ Balanced (Not Lowest Terms)",
              res.fixed ? `Simplified: ${res.fixed}` : q,
              `Verified (${okSum}) — divide coefficients to lowest whole numbers.`);
          } else {
            showOmni("✅ Equation Correctly Balanced!", res.fixed, `All verified: ${okSum}`);
          }
          if (typeof renderOmniWorkflow === "function") renderOmniWorkflow(q, "balance check");
          return;
        } catch (err) {
          showOmni("Equation Check Error", err.message, "Example: 'check 2H2 + O2 -> H2O'");
          return;
        }
      }
      _prevRunOmni3();
    };
    omniRunBtn.onclick = runOmniSolver;

    // ---------- UNIVERSAL EQUATION & FORMULA VERIFIER (MATH + SCIENCE + CHEMISTRY) ----------
    const KNOWN_LAWS = [
      { key: "pv=nrt", name: "Ideal Gas Law", correct: "PV = nRT", tip: "P (atm), V (L), n (mol), R (0.08206), T (K)." },
      { key: "dg=dh-tds", name: "Gibbs Free Energy", correct: "ΔG = ΔH - TΔS", tip: "Negative sign before TΔS (T in Kelvin)." },
      { key: "dg=dh+tds", name: "Gibbs Free Energy (SIGN ERROR!)", correct: "ΔG = ΔH - TΔS", wrong: true, tip: "Should be MINUS TΔS, not plus!" },
      { key: "c1v1=c2v2", name: "Dilution Law", correct: "C₁V₁ = C₂V₂", tip: "Moles of solute remain constant during dilution." },
      { key: "c1/v1=c2/v2", name: "Dilution Law (WRONG!)", correct: "C₁V₁ = C₂V₂", wrong: true, tip: "Multiply C × V, do not divide!" },
      { key: "q=mcpdt", name: "Sensible Heat", correct: "q = m·cₚ·ΔT", tip: "ΔT = T_final - T_initial." },
      { key: "q=mcdt", name: "Sensible Heat", correct: "q = m·c·ΔT", tip: "ΔT = T_final - T_initial." },
      { key: "a=ebc", name: "Beer–Lambert Law", correct: "A = ε·b·C", tip: "A is absorbance, ε molar absorptivity, b path length (cm), C concentration (M)." },
      { key: "pi=imrt", name: "Osmotic Pressure", correct: "Π = iMRT", tip: "i = van 't Hoff factor, M = molarity, T in K." },
      { key: "ph=-log10(h)", name: "pH Definition", correct: "pH = -log₁₀[H⁺]", tip: "Note the negative sign before log₁₀!" },
      { key: "ph=log10(h)", name: "pH Definition (SIGN ERROR!)", correct: "pH = -log₁₀[H⁺]", wrong: true, tip: "Missing negative sign! pH = -log₁₀[H⁺]." },
      { key: "f=ma", name: "Newton's Second Law", correct: "F = ma", tip: "Force (N) = mass (kg) × acceleration (m/s²)." },
      { key: "v=ir", name: "Ohm's Law", correct: "V = IR", tip: "Voltage (V) = Current (A) × Resistance (Ω)." },
      { key: "e=mc^2", name: "Mass–Energy Equivalence", correct: "E = mc²", tip: "c = 2.998×10⁸ m/s." },
      { key: "e=mc2", name: "Mass–Energy Equivalence", correct: "E = mc²", tip: "c = 2.998×10⁸ m/s." }
    ];

    function normLaw(s) {
      return s.toLowerCase()
        .replace(/Δ|δ/g, "d").replace(/π|Π/g, "pi").replace(/ε/g, "e")
        .replace(/₁/g, "1").replace(/₂/g, "2").replace(/²/g, "2").replace(/ₚ/g, "p")
        .replace(/[·×*\s\[\]+-]/g, m => (m === "+" || m === "-" ? m : ""))
        .replace(/log10\(/g, "log10(");
    }

    function checkAnyEquation(raw) {
      const clean = raw.replace(/^(check|verify|fix|correct|audit)\s+/i, "").trim();
      const parts = clean.split("=");
      if (parts.length !== 2) return null;
      const lhsStr = parts[0].trim(), rhsStr = parts[1].trim();
      if (!lhsStr || !rhsStr) return null;

      // 1. Check numerical / scientific math equality (LHS = RHS)
      try {
        const lVal = safeSciEval(lhsStr).val;
        const rVal = safeSciEval(rhsStr).val;
        const diff = lVal - rVal;
        const tol = Math.max(1e-7, Math.abs(lVal) * 1e-7, Math.abs(rVal) * 1e-7);
        const fmt = x => (Math.abs(x) >= 1e5 || (Math.abs(x) > 0 && Math.abs(x) < 1e-4)) ? x.toExponential(5) : +x.toPrecision(8);
        if (Math.abs(diff) <= tol) {
          return { title: "✅ Equation is TRUE / Correct!", main: `${lhsStr} = ${rhsStr}  (${fmt(lVal)})`, sub: "Both sides evaluate to the exact same value." };
        }
        return {
          title: "❌ Equation is FALSE — Auto-Corrected",
          main: `${lhsStr} = ${fmt(lVal)}   (NOT ${fmt(rVal)})`,
          sub: `Left side = ${fmt(lVal)}  ·  Right side = ${fmt(rVal)}  ·  Difference = ${diff > 0 ? "+" : ""}${fmt(diff)}`
        };
      } catch {
        // Not pure numeric math -> check known scientific laws
      }

      // 2. Check known scientific/chemistry formula laws
      const nk = normLaw(clean).replace(/=+/g, "=");
      const rev = normLaw(`${rhsStr}=${lhsStr}`).replace(/=+/g, "=");
      const law = KNOWN_LAWS.find(x => x.key === nk || x.key === rev);
      if (law) {
        if (law.wrong) {
          return { title: `❌ Error in ${law.name}`, main: `Correct Formula: ${law.correct}`, sub: law.tip };
        }
        return { title: `✅ Verified Scientific Law — ${law.name}`, main: law.correct, sub: law.tip };
      }

      return null;
    }

    const _prevRunOmni4 = runOmniSolver;
    runOmniSolver = function() {
      const q = (omniInput.value || "").trim();
      const explicitCheck = /^(check|verify|fix|correct|audit)\s+/i.test(q);
      const hasSingleEq = q.replace(/^(check|verify|fix|correct|audit)\s+/i, "").split("=").length === 2;
      const isArrow = /->|→|⇌/.test(q);
      // Try universal math/law check BEFORE chemical equation check if there's an '=' and no arrow
      if (hasSingleEq && !isArrow && (explicitCheck || !/^(stoich|balance|bal|vdw|gibbs|nernst|faraday|reactor|arrhenius|kinetics|carnot|weak|buffer|ice|ksp|clausius|raoult|colligative|osmotic|beer|rydberg|photon|debroglie|decay|graham|hess|ionic|yield|gas|ideal|dilut|heat)/i.test(q))) {
        const res = checkAnyEquation(q);
        if (res) {
          showOmni(res.title, res.main, res.sub);
          return;
        }
      }
      _prevRunOmni4();
    };
    omniRunBtn.onclick = runOmniSolver;

    // ---------- TRUE IN-PLACE AUTO-CORRECT FOR OMNISOLVER & BALANCER ----------
    let omniLastOriginal = null;
    function applyOmniAutoFix(orig, fixedText, titlePrefix) {
      const toggle = document.getElementById("omniAutoFix");
      if (toggle && !toggle.checked) return;
      if (!fixedText || orig.trim() === fixedText.trim()) return;
      omniLastOriginal = orig;
      omniInput.value = fixedText;
      omniSub.textContent = `Was: ${orig}\nAuto-corrected in input box to: ${fixedText}\n${omniSub.textContent}`;
      omniTitle.textContent = titlePrefix || omniTitle.textContent;
      const wf = document.getElementById("omniWorkflow");
      if (wf) {
        const undo = document.createElement("button");
        undo.className = "wf-btn";
        undo.textContent = "↩ Undo Auto-Fix";
        undo.onclick = () => { if (omniLastOriginal !== null) { omniInput.value = omniLastOriginal; omniLastOriginal = null; } };
        wf.prepend(undo);
      }
    }

    const _prevRunOmni5 = runOmniSolver;
    runOmniSolver = function() {
      const origRaw = (omniInput.value || "").trim();
      _prevRunOmni5();
      const title = omniTitle.textContent || "";
      const main = omniMain.textContent || "";
      // Case A: Chemical equation auto-corrected ("Correct: 2H2 + O2 = 2H2O" or "Simplified: ...")
      let m = main.match(/^(?:Correct|Simplified):\s*(.+)$/);
      if (m && /Unbalanced|Not Lowest Terms/.test(title)) {
        applyOmniAutoFix(origRaw, m[1].trim(), title + " ✓");
        return;
      }
      // Case B: Math equality FALSE ("2 + 2 = 4   (NOT 5)")
      m = main.match(/^(.+?=\s*[^\s]+)\s+\(NOT\s+/);
      if (m && /FALSE/.test(title)) {
        applyOmniAutoFix(origRaw, m[1].trim(), title + " ✓");
        return;
      }
      // Case C: Scientific law error ("Correct Formula: ΔG = ΔH - TΔS")
      m = main.match(/^Correct Formula:\s*(.+)$/);
      if (m && /Error in/.test(title)) {
        applyOmniAutoFix(origRaw, m[1].trim(), title + " ✓");
        return;
      }
    };
    omniRunBtn.onclick = runOmniSolver;

    // Also auto-fix balInput directly in the Equation Balancer lab
    const _balVerifyEl = document.getElementById("balVerifyBtn");
    if (_balVerifyEl) {
      const _origBalClick = _balVerifyEl.onclick;
      _balVerifyEl.onclick = () => {
        const inp = document.getElementById("balInput");
        const before = inp ? inp.value.trim() : "";
        if (_origBalClick) _origBalClick();
        const outEl = document.getElementById("balOut");
        const chkEl = document.getElementById("balCheck");
        if (inp && outEl && chkEl && /Unbalanced|simplified/i.test(chkEl.textContent) && outEl.textContent && outEl.textContent !== "Input Needs Fix") {
          inp.value = outEl.textContent.trim();
          chkEl.textContent = `Auto-corrected from "${before}" → "${inp.value}" ✓`;
        }
      };
    }

    // ---------- CALM OMNISOLVER DRAWER TOGGLE ----------
    const omniMoreBtn = document.getElementById("omniMoreChipsBtn");
    const omniMoreDrawer = document.getElementById("omniMoreDrawer");
    if (omniMoreBtn && omniMoreDrawer) {
      omniMoreBtn.onclick = () => {
        const open = omniMoreDrawer.style.display === "flex";
        omniMoreDrawer.style.display = open ? "none" : "flex";
        omniMoreBtn.textContent = (open ? "▸ All Examples" : "▾ Hide Examples") + ` (${omniMoreDrawer.querySelectorAll(".omni-chip").length + 5})`;
      };
      omniMoreDrawer.querySelectorAll(".omni-chip").forEach(chip => {
        chip.addEventListener("click", () => {
          omniMoreDrawer.style.display = "none";
          omniMoreBtn.textContent = `▸ All Examples (${omniMoreDrawer.querySelectorAll(".omni-chip").length + 5})`;
        });
      });
    }

    // ---------- COMPLETE ARABIC / ENGLISH LABELS FOR ALL 29 TABS ----------
    const EXTRA_TAB_LABELS = {
      vsepr:     { en: "🧬 VSEPR 3D",              ar: "🧬 جزيئات VSEPR 3D" },
      distill:   { en: "🗼 McCabe–Thiele",         ar: "🗼 برج التقطير" },
      pathway:   { en: "📈 Reaction Pathway",      ar: "📈 منحنى طاقة التفاعل" },
      hxflow:    { en: "🔥 HX & Pipe Flow",        ar: "🔥 المبادل وتدفق المواسير" },
      irnmr:     { en: "🔬 IR / NMR Analyzer",     ar: "🔬 محلل أطياف IR / NMR" },
      quiz:      { en: "🏆 Pro Challenge",         ar: "🏆 تحدي الكيمياء" },
      biochem:   { en: "🧬 Enzyme Kinetics",       ar: "🧬 حركية الإنزيمات" },
      phasediag: { en: "🧊 Phase Diagram",         ar: "🧊 مخطط الطور P–T" },
      materials: { en: "📦 Polymer & Crystal",     ar: "📦 بوليمرات وبلورات" },
      bench:     { en: "🛡 Bench Prep & Safety",   ar: "🛡 تحضير وأمان المعمل" }
    };
    function syncExtraTabLabels() {
      const cur = (typeof lang !== "undefined" ? lang : "en");
      Object.entries(EXTRA_TAB_LABELS).forEach(([tab, lbl]) => {
        const el = document.querySelector(`nav.tabs .tab[data-tab="${tab}"]`);
        if (el) el.textContent = lbl[cur] || lbl.en;
      });
    }
    const _langBtnEl = document.getElementById("langBtn");
    if (_langBtnEl) {
      const _origLangClick = _langBtnEl.onclick;
      _langBtnEl.onclick = () => {
        if (_origLangClick) _origLangClick();
        syncExtraTabLabels();
      };
    }

    // ---------- DEEP ENGINEERING LAYER (ALL 29 LABS) ----------
    // A. Reference Equations, Assumptions & Validity Card per Lab
    const LAB_DOCS = {
      petroleum: { eq: "°API = 141.5 / SG₆₀°F − 131.5  |  Blend by volume/SG", note: "Standard petroleum API gravity at 60 °F (15.56 °C). Non-ideal volume shrinkage neglected." },
      vle:       { eq: "log₁₀(P) = A − B / (T + C)", note: "Antoine equation. Valid strictly inside each solvent's calibrated temperature range." },
      kinetics:  { eq: "k(T) = A · exp(−Ea / RT)  |  0/1/2-order integrated laws", note: "Isothermal constant-volume assumption. Activation energy Ea assumed constant with T." },
      reactor:   { eq: "V_CSTR = F₀X / (−r_A)  |  V_PFR = F₀ ∫ dX / (−r_A)", note: "Isothermal, steady-state, constant-density ideal reactors (no axial dispersion)." },
      thermo:    { eq: "ΔG = ΔH − TΔS  |  η_Carnot = 1 − T_c / T_h", note: "Ideal reversible Carnot upper bound; real engines operate below η_Carnot." },
      titration: { eq: "Exact Charge Balance: [H⁺] + [Na⁺] = [OH⁻] + [A⁻]", note: "Includes water autoionization Kw = 1×10⁻¹⁴ at 25 °C; activity coefficients ≈ 1 (dilute)." },
      realgas:   { eq: "vdW: P = RT/(Vₘ−b) − a/Vₘ²  |  Peng–Robinson EOS", note: "Accurate near moderate-high pressures; PR improves vapor-liquid accuracy for hydrocarbons." },
      speciation:{ eq: "αᵢ = f([H⁺], pKa₁, pKa₂, pKa₃)", note: "Polyprotic acid-base fractional speciation at 25 °C (dilute solution)." },
      electro:   { eq: "E = E° − (RT / nF) ln(Q)  |  m = (I·t·M) / (n·F)", note: "Faradaic efficiency = 100%; ignores overpotential and IR drop." },
      spectro:   { eq: "A = ε · b · C = −log₁₀(T)", note: "Beer–Lambert Law; linear typically for A < 1.0–1.5 in dilute homogeneous media." },
      organic:   { eq: "DBE = C − H/2 + N/2 + 1  |  E-Factor = Waste / Product", note: "Green chemistry metrics assume stoichiometric definitions of waste." },
      quantum:   { eq: "1/λ = R_H Z² (1/n₁² − 1/n₂²)  |  λ = h / mv", note: "Exact for hydrogen-like single-electron ions (H, He⁺, Li²⁺)." },
      maxwell:   { eq: "v_rms = √(3RT/M)  |  GHS Risk = S × L × E", note: "Ideal gas Maxwell–Boltzmann speed distribution." },
      solubility:{ eq: "pH = pKa + log([A⁻]/[HA])  |  Ksp = [A]^x[B]^y", note: "Activity ≈ concentration; ionic strength effects ignored in basic Ksp." },
      balancer:  { eq: "A·x = 0  (Exact rational Gaussian elimination)", note: "Conserves every element & total ionic charge; lowest positive integers." },
      vsepr:     { eq: "SN = n_bond + m_lone  |  ΔEN = |EN_A − EN_X|", note: "VSEPR steric model + live PubChem PUG-REST lookup for real compound records." },
      distill:   { eq: "y = αx / (1 + (α−1)x)  |  Operating Lines (q=1)", note: "Constant molar overflow (CMO) & constant relative volatility α assumed." },
      pathway:   { eq: "k_cat / k_uncat = exp(ΔEa / RT)", note: "Assumes identical pre-exponential factor A with/without catalyst." },
      hxflow:    { eq: "Q = U·A·LMTD  |  Re = ρvD/μ  |  ΔP = f(L/D)(ρv²/2)", note: "Counter-current steady state; commercial steel roughness ε = 0.045 mm (Swamee–Jain)." },
      irnmr:     { eq: "Lorentzian synthetic spectrum + functional group rules", note: "Screening aid only — always confirm structure with full 2D NMR / MS / reference spectra." },
      biochem:   { eq: "v = Vmax,app [S] / (Km,app + [S])", note: "Steady-state Briggs–Haldane assumption ([S] ≫ [E])." },
      phasediag: { eq: "ln(P₂/P₁) = −(ΔH/R)(1/T₂ − 1/T₁)", note: "Clausius–Clapeyron approximation assuming constant ΔH across interval." },
      materials: { eq: "Mn = M₀·DP  |  Mw = PDI·Mn  |  nλ = 2d·sin(θ)", note: "Ideal cubic lattices (SC/BCC/FCC) with hard-sphere touching atoms." },
      bench:     { eq: "M_stock = (10 · %w/w · ρ) / MW  |  C₁V₁ = C₂V₂", note: "Always verify official SDS & local safety officer guidance before mixing reagents." }
    };

    const refBar = document.createElement("div");
    refBar.id = "labRefStrip";
    refBar.style.cssText = "margin-top:14px;padding:10px 14px;border-radius:6px;background:var(--card);border:1px solid var(--border);border-left:3px solid var(--accent);font-size:12px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;";
    const mainStage = document.querySelector(".main-stage");
    if (mainStage) mainStage.appendChild(refBar);

    function updateLabRefStrip() {
      const doc = LAB_DOCS[activeTab];
      if (!doc) { refBar.style.display = "none"; return; }
      refBar.style.display = "flex";
      refBar.innerHTML = `<div><strong style="color:var(--accent);">📐 Model:</strong> <code style="font-family:ui-monospace,Consolas,monospace;">${doc.eq}</code></div><div style="color:var(--muted);">${doc.note}</div>`;
    }
    const _origRedrawDepth = redrawActive;
    redrawActive = function() { _origRedrawDepth(); updateLabRefStrip(); };
    updateLabRefStrip();

    // B. Custom Reagent support in Bench Prep
    const _origDrawBench = drawBench;
    drawBench = function() {
      const sel = document.getElementById("bpReagent");
      const box = document.getElementById("bpCustomBox");
      if (sel && box) {
        if (sel.value === "Custom") {
          box.style.display = "grid";
          BENCH_DB.Custom = {
            type: "liq",
            name: "Custom Reagent",
            pct: parseFloat(document.getElementById("bpCustPct")?.value || "50"),
            rho: parseFloat(document.getElementById("bpCustRho")?.value || "1.2"),
            mw:  parseFloat(document.getElementById("bpCustMw")?.value || "60"),
            acid: false,
            note: "Verify SDS for custom reagent hazards before dilution."
          };
        } else {
          box.style.display = "none";
        }
      }
      _origDrawBench();
    };
    ["bpCustPct","bpCustRho","bpCustMw"].forEach(id => {
      const el = document.getElementById(id); if (el) el.addEventListener("input", drawBench);
    });

    // C. Fluid Presets in HX & Pipe Flow + Pumping Power estimate
    const FLUID_PRESETS = {
      water25:  { rho: 997,  mu: 0.89 },
      water80:  { rho: 972,  mu: 0.35 },
      crude:    { rho: 850,  mu: 6.5  },
      diesel:   { rho: 832,  mu: 2.8  },
      gasoline: { rho: 740,  mu: 0.55 },
      glycol:   { rho: 1070, mu: 3.9  },
      air:      { rho: 1.18, mu: 0.018 }
    };
    const pfFluidEl = document.getElementById("pfFluid");
    if (pfFluidEl) {
      pfFluidEl.onchange = () => {
        const p = FLUID_PRESETS[pfFluidEl.value];
        if (!p) return;
        const rEl = document.getElementById("pfRho"), mEl = document.getElementById("pfMu");
        if (rEl) { rEl.value = String(p.rho); rEl.dispatchEvent(new Event("input")); }
        if (mEl) { mEl.value = String(p.mu); mEl.dispatchEvent(new Event("input")); }
      };
    }

    // D. Lab Notebook JSON Backup Export
    const nbExpJson = document.getElementById("nbExportJsonBtn");
    if (nbExpJson) {
      nbExpJson.onclick = () => {
        const blob = new Blob([JSON.stringify(loadNb(), null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "space_amr_lab_notebook.json";
        a.click();
      };
    }

    // E. Pin / Favorite Labs (★) in Sidebar (persisted in localStorage)
    const FAV_KEY = "space_amr_fav_labs_v1";
    const loadFavs = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch { return []; } };
    const saveFavs = arr => localStorage.setItem(FAV_KEY, JSON.stringify(arr));
    function renderFavStars() {
      const nav = document.querySelector(".sidebar-rail nav.tabs");
      if (!nav) return;
      const favs = loadFavs();
      nav.querySelectorAll(".tab").forEach(btn => {
        const id = btn.dataset.tab;
        btn.style.position = "relative";
        btn.style.paddingRight = "26px";
        let st = btn.querySelector(".fav-star");
        if (!st) {
          st = document.createElement("span");
          st.className = "fav-star";
          st.title = "Pin lab to top";
          st.style.cssText = "position:absolute;right:7px;top:50%;transform:translateY(-50%);cursor:pointer;font-size:12px;opacity:0.55;";
          st.onclick = e => {
            e.stopPropagation();
            const cur = loadFavs();
            const next = cur.includes(id) ? cur.filter(x => x !== id) : [id, ...cur];
            saveFavs(next);
            renderFavStars();
          };
          btn.appendChild(st);
        }
        const pinned = favs.includes(id);
        st.textContent = pinned ? "★" : "☆";
        st.style.color = pinned ? "#eab308" : "var(--muted)";
        st.style.opacity = pinned ? "1" : "0.4";
      });
      // Reorder pinned labs to top
      favs.slice().reverse().forEach(id => {
        const b = nav.querySelector(`.tab[data-tab="${id}"]`);
        if (b) nav.prepend(b);
      });
    }
    renderFavStars();

    // ---------- DEEP VSEPR ANALYTICS: POINT GROUP, σ/π, DIPOLE ARROWS, δ± ----------
    let vseprShowDipole = true;
    const DOMAIN_BY_SN = { 1: "Linear", 2: "Linear", 3: "Trigonal Planar", 4: "Tetrahedral", 5: "Trigonal Bipyramidal", 6: "Octahedral", 7: "Pentagonal Bipyramidal" };
    const PG_BY_KEY = {
      BeCl2:"D∞h", CO2:"D∞h", N2:"D∞h", O2:"D∞h", C2H2:"D∞h", XeF2:"D∞h",
      CO:"C∞v", HCl:"C∞v",
      BF3:"D₃h", NO3:"D₃h", CO3:"D₃h", PCl5:"D₃h",
      SO2:"C₂ᵥ", O3:"C₂ᵥ", H2O:"C₂ᵥ", SF4:"C₂ᵥ", ClF3:"C₂ᵥ", HCHO:"C₂ᵥ", CH3COCH3:"C₂ᵥ",
      CH4:"T_d", CCl4:"T_d", SO4:"T_d", PO4:"T_d", NH4:"T_d",
      NH3:"C₃ᵥ", CH3CN:"C₃ᵥ",
      SF6:"O_h",
      BrF5:"C₄ᵥ",
      XeF4:"D₄ₕ", C2H4:"D₂ₕ",
      IF7:"D₅ₕ",
      C6H6:"D₆ₕ", C6H12:"D₃d",
      H2O2:"C₂", Urea:"C₂ᵥ", H2SO4:"C₂", HNO3:"Cₛ", H3PO4:"C₃ᵥ"
    };
    function inferPointGroup(key, axe) {
      if (PG_BY_KEY[key]) return PG_BY_KEY[key];
      const map = { "AX₂":"D∞h", "AX₃":"D₃h", "AX₂E":"C₂ᵥ", "AX₄":"T_d", "AX₃E":"C₃ᵥ", "AX₂E₂":"C₂ᵥ", "AX₅":"D₃h", "AX₄E":"C₂ᵥ", "AX₃E₂":"C₂ᵥ", "AX₂E₃":"D∞h", "AX₆":"O_h", "AX₅E":"C₄ᵥ", "AX₄E₂":"D₄ₕ", "AX₇":"D₅ₕ" };
      return map[axe] || "C₁ / Low sym.";
    }
    function elEN(sym) {
      const r = typeof PT_DATA !== "undefined" ? PT_DATA.find(e => e.s === sym) : null;
      return r && r.en != null ? r.en : null;
    }

    const dipBtn = document.getElementById("vseprDipoleBtn");
    if (dipBtn) {
      dipBtn.onclick = e => {
        vseprShowDipole = !vseprShowDipole;
        e.target.textContent = `↗ Dipole: ${vseprShowDipole ? "ON" : "OFF"}`;
        drawVsepr();
      };
    }

    const _origDrawVseprDeep = drawVsepr;
    drawVsepr = function() {
      _origDrawVseprDeep();
      const sel = document.getElementById("vseprSelect");
      const cv = document.getElementById("vseprCanvas");
      if (!sel || !cv || typeof MOLS === "undefined") return;
      const key = sel.value;
      const mol = MOLS[key] || MOLS.H2O;
      // σ / π bond count
      let sigma = 0, pi = 0;
      mol.bonds.forEach(([, , ord]) => { sigma += 1; pi += Math.max(0, (ord || 1) - 1); });
      // Net dipole vector from Pauling EN differences along 3D bond vectors
      let mx = 0, my = 0, mz = 0, maxDen = 0;
      const polarBonds = [];
      mol.bonds.forEach(([i, j]) => {
        const a = mol.atoms[i], b = mol.atoms[j];
        const enA = elEN(a.el), enB = elEN(b.el);
        if (enA == null || enB == null) return;
        const d = enB - enA;
        const absD = Math.abs(d);
        if (absD > maxDen) maxDen = absD;
        const vx = b.x - a.x, vy = b.y - a.y, vz = b.z - a.z;
        const len = Math.hypot(vx, vy, vz) || 1;
        // Vector points from δ+ to δ-
        mx += (vx / len) * d;
        my += (vy / len) * d;
        mz += (vz / len) * d;
        if (absD >= 0.35) polarBonds.push({ a, b, d, sign: d > 0 ? 1 : -1 });
      });
      const netMag = Math.hypot(mx, my, mz);
      const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setT("vseprDomain", DOMAIN_BY_SN[mol.sn] || `SN=${mol.sn}`);
      setT("vseprPg", inferPointGroup(key, mol.axe));
      setT("vseprSigPi", `${sigma} σ  /  ${pi} π`);
      setT("vseprDen", maxDen.toFixed(2));
      setT("vseprMu", netMag < 0.08 ? "≈ 0 (Canceled)" : `${(netMag * 1.15).toFixed(2)} D (est.)`);
      const lpCount = (mol.lps || []).length;
      setT("vseprDeepWhy", lpCount > 0
        ? `Why ${mol.angle}? ${lpCount} lone pair(s) on the central atom occupy more space than bonding pairs inside a ${DOMAIN_BY_SN[mol.sn] || "steric"} electron domain, compressing bond angles.`
        : `All ${mol.sn} electron domains are bonding pairs in a ${DOMAIN_BY_SN[mol.sn] || "symmetric"} arrangement — ${netMag < 0.08 ? "bond dipoles cancel symmetrically." : "asymmetric bond/atom arrangement yields a net dipole."}`);

      // Draw subtle 3D dipole arrow overlay on top of canvas
      if (vseprShowDipole && netMag >= 0.15 && cv.getContext) {
        const ctx = cv.getContext("2d");
        const rect = cv.getBoundingClientRect();
        const w = Math.max(300, rect.width || 700), h = Math.max(250, rect.height || 440);
        const zoom = parseFloat(document.getElementById("vseprZoom")?.value || "1");
        const scale = Math.min(w, h) * 0.23 * zoom;
        const rot = (x, y, z) => {
          const y1 = y * Math.cos(vseprRotX) - z * Math.sin(vseprRotX);
          const z1 = y * Math.sin(vseprRotX) + z * Math.cos(vseprRotX);
          const x2 = x * Math.cos(vseprRotY) + z1 * Math.sin(vseprRotY);
          const z2 = -x * Math.sin(vseprRotY) + z1 * Math.cos(vseprRotY);
          const persp = 4.6 / (4.6 - z2);
          return { x: w / 2 + x2 * scale * persp, y: h / 2 + y1 * scale * persp };
        };
        const ux = mx / netMag, uy = my / netMag, uz = mz / netMag;
        const p0 = rot(-ux * 0.45, -uy * 0.45, -uz * 0.45);
        const p1 = rot(ux * 1.15, uy * 1.15, uz * 1.15);
        ctx.save();
        ctx.strokeStyle = "#e8b954";
        ctx.fillStyle = "#e8b954";
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        // Arrowhead
        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p1.x - 10 * Math.cos(ang - 0.45), p1.y - 10 * Math.sin(ang - 0.45));
        ctx.lineTo(p1.x - 10 * Math.cos(ang + 0.45), p1.y - 10 * Math.sin(ang + 0.45));
        ctx.closePath(); ctx.fill();
        // Crossbar at δ+ tail
        const nx = -Math.sin(ang) * 7, ny = Math.cos(ang) * 7;
        ctx.beginPath(); ctx.moveTo(p0.x - nx, p0.y - ny); ctx.lineTo(p0.x + nx, p0.y + ny); ctx.stroke();
        ctx.font = "bold 11px ui-monospace,monospace";
        ctx.fillText("μ →", p1.x + 8, p1.y - 6);
        ctx.restore();
      }
    };
    drawVsepr();

    // ---------- PAID-TIER 3D VSEPR TOOLS: .XYZ / .MOL EXPORT, ESP MAP, ANGLES TABLE ----------
    function computePartialCharges(mol) {
      const q = new Array(mol.atoms.length).fill(0);
      mol.bonds.forEach(([i, j]) => {
        const enA = elEN(mol.atoms[i].el), enB = elEN(mol.atoms[j].el);
        if (enA == null || enB == null) return;
        const d = (enB - enA) * 0.22; // Pauling-scaled partial charge estimate
        q[i] += d;
        q[j] -= d;
      });
      return q;
    }

    function exportVseprXYZ() {
      const sel = document.getElementById("vseprSelect");
      const key = sel?.value || "H2O";
      const mol = MOLS[key] || MOLS.H2O;
      const scale = 1.15; // approx Angstrom scaling
      const lines = [
        String(mol.atoms.length),
        `${mol.name} (${mol.formula}) — Exported from Space Amr VSEPR 3D`,
        ...mol.atoms.map(a => `${a.el.padEnd(3)} ${(a.x * scale).toFixed(6).padStart(10)} ${(a.y * scale).toFixed(6).padStart(10)} ${(a.z * scale).toFixed(6).padStart(10)}`)
      ];
      return lines.join("\n");
    }

    function exportVseprMOL() {
      const sel = document.getElementById("vseprSelect");
      const key = sel?.value || "H2O";
      const mol = MOLS[key] || MOLS.H2O;
      const scale = 1.15;
      const lines = [
        mol.name,
        "  SpaceAmr3D          ",
        `Generated ${new Date().toISOString().slice(0, 10)}`,
        `${String(mol.atoms.length).padStart(3)}${String(mol.bonds.length).padStart(3)}  0  0  0  0  0  0  0  0999 V2000`
      ];
      mol.atoms.forEach(a => {
        lines.push(`${(a.x * scale).toFixed(4).padStart(10)}${(a.y * scale).toFixed(4).padStart(10)}${(a.z * scale).toFixed(4).padStart(10)} ${a.el.padEnd(3)} 0  0  0  0  0  0  0  0  0  0  0  0`);
      });
      mol.bonds.forEach(([i, j, ord]) => {
        lines.push(`${String(i + 1).padStart(3)}${String(j + 1).padStart(3)}${String(ord || 1).padStart(3)}  0  0  0  0`);
      });
      lines.push("M  END");
      return lines.join("\n");
    }

    function triggerTextDownload(filename, content) {
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
    }

    function renderVseprGeoTable() {
      const wrap = document.getElementById("vseprGeoWrap");
      const sel = document.getElementById("vseprSelect");
      if (!wrap || !sel) return;
      const mol = MOLS[sel.value] || MOLS.H2O;
      const scale = 1.15;
      const bondRows = mol.bonds.map(([i, j, ord]) => {
        const a = mol.atoms[i], b = mol.atoms[j];
        const dist = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) * scale;
        const enA = elEN(a.el), enB = elEN(b.el);
        const den = (enA != null && enB != null) ? Math.abs(enB - enA) : 0;
        const kind = den >= 1.7 ? "Ionic" : den >= 0.4 ? "Polar Cov." : "Nonpolar";
        return `<tr><td>${a.el}${i+1}–${b.el}${j+1}</td><td>${ord||1}</td><td>${dist.toFixed(3)} Å</td><td>${den.toFixed(2)}</td><td>${kind}</td></tr>`;
      }).join("");
      // Compute angles around central atom (index 0)
      const cBonds = mol.bonds.filter(([i, j]) => i === 0 || j === 0).map(([i, j]) => (i === 0 ? j : i));
      const angles = [];
      const a0 = mol.atoms[0];
      for (let p = 0; p < cBonds.length && angles.length < 6; p++) {
        for (let q = p + 1; q < cBonds.length && angles.length < 6; q++) {
          const i1 = cBonds[p], i2 = cBonds[q];
          const v1 = [mol.atoms[i1].x - a0.x, mol.atoms[i1].y - a0.y, mol.atoms[i1].z - a0.z];
          const v2 = [mol.atoms[i2].x - a0.x, mol.atoms[i2].y - a0.y, mol.atoms[i2].z - a0.z];
          const dot = v1[0]*v2[0] + v1[1]*v2[1] + v1[2]*v2[2];
          const n1 = Math.hypot(...v1), n2 = Math.hypot(...v2);
          const deg = Math.acos(Math.max(-1, Math.min(1, dot / (n1 * n2)))) * 180 / Math.PI;
          angles.push(`${mol.atoms[i1].el}${i1+1}–${a0.el}1–${mol.atoms[i2].el}${i2+1}: <strong>${deg.toFixed(1)}°</strong>`);
        }
      }
      wrap.innerHTML = `<div style="margin-bottom:6px;color:var(--accent);font-weight:700;">Measured 3D Bond Lengths &amp; Angles (${mol.formula})</div>
        <table style="width:100%;border-collapse:collapse;text-align:left;font-family:ui-monospace,monospace;">
          <thead><tr style="border-bottom:1px solid var(--border);"><th>Bond</th><th>Ord</th><th>Length</th><th>ΔEN</th><th>Type</th></tr></thead>
          <tbody>${bondRows}</tbody>
        </table>
        ${angles.length ? `<div style="margin-top:8px;color:var(--muted);">Angles: ${angles.join(" · ")}</div>` : ""}`;
    }

    const xyzBtn = document.getElementById("vseprXyzBtn");
    const molBtn = document.getElementById("vseprMolBtn");
    const geoBtn = document.getElementById("vseprGeoTblBtn");
    if (xyzBtn) xyzBtn.onclick = () => triggerTextDownload(`${(document.getElementById("vseprSelect")?.value || "mol")}.xyz`, exportVseprXYZ());
    if (molBtn) molBtn.onclick = () => triggerTextDownload(`${(document.getElementById("vseprSelect")?.value || "mol")}.mol`, exportVseprMOL());
    if (geoBtn) geoBtn.onclick = () => {
      const wrap = document.getElementById("vseprGeoWrap");
      if (!wrap) return;
      const open = wrap.style.display === "block";
      wrap.style.display = open ? "none" : "block";
      if (!open) renderVseprGeoTable();
    };

    // Draw ESP translucent Red (δ-) / Blue (δ+) halos when Render Style === "esp"
    const _origDrawVseprPro = drawVsepr;
    drawVsepr = function() {
      _origDrawVseprPro();
      const wrap = document.getElementById("vseprGeoWrap");
      if (wrap && wrap.style.display === "block") renderVseprGeoTable();
      const style = document.getElementById("vseprStyle")?.value;
      if (style !== "esp") return;
      const cv = document.getElementById("vseprCanvas");
      const sel = document.getElementById("vseprSelect");
      if (!cv || !sel || !cv.getContext) return;
      const mol = MOLS[sel.value] || MOLS.H2O;
      const charges = computePartialCharges(mol);
      const ctx = cv.getContext("2d");
      const rect = cv.getBoundingClientRect();
      const w = Math.max(300, rect.width || 700), h = Math.max(250, rect.height || 440);
      const zoom = parseFloat(document.getElementById("vseprZoom")?.value || "1");
      const scale = Math.min(w, h) * 0.23 * zoom;
      const rot = (x, y, z) => {
        const y1 = y * Math.cos(vseprRotX) - z * Math.sin(vseprRotX);
        const z1 = y * Math.sin(vseprRotX) + z * Math.cos(vseprRotX);
        const x2 = x * Math.cos(vseprRotY) + z1 * Math.sin(vseprRotY);
        const z2 = -x * Math.sin(vseprRotY) + z1 * Math.cos(vseprRotY);
        const persp = 4.6 / (4.6 - z2);
        return { x: w / 2 + x2 * scale * persp, y: h / 2 + y1 * scale * persp, persp };
      };
      ctx.save();
      mol.atoms.forEach((a, idx) => {
        const p = rot(a.x, a.y, a.z);
        const q = charges[idx];
        const r = 46 * p.persp * zoom;
        const gr = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, r);
        if (q < -0.05) {
          gr.addColorStop(0, `rgba(239,68,68,${Math.min(0.65, Math.abs(q) * 1.4)})`);
          gr.addColorStop(1, "rgba(239,68,68,0)");
        } else if (q > 0.05) {
          gr.addColorStop(0, `rgba(59,130,246,${Math.min(0.65, Math.abs(q) * 1.4)})`);
          gr.addColorStop(1, "rgba(59,130,246,0)");
        } else {
          gr.addColorStop(0, "rgba(226,232,240,0.28)");
          gr.addColorStop(1, "rgba(226,232,240,0)");
        }
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
        if (Math.abs(q) >= 0.05) {
          ctx.fillStyle = q < 0 ? "#fca5a5" : "#93c5fd";
          ctx.font = "bold 10px ui-monospace,monospace";
          ctx.textAlign = "center";
          ctx.fillText(`${q < 0 ? "δ−" : "δ+"} (${q > 0 ? "+" : ""}${q.toFixed(2)})`, p.x, p.y + 22 * p.persp * zoom);
        }
      });
      ctx.restore();
    };

    // ---------- UNIVERSAL PRO LAB SUITE (ALL 29 LABS): PNG, PERMALINK, SWEEP, PRINT ----------
    (function initUniversalProSuite() {
      const stage = document.querySelector(".main-stage");
      if (!stage) return;

      const bar = document.createElement("div");
      bar.id = "proSuiteBar";
      bar.style.cssText = "margin-top:10px;padding:10px 14px;border-radius:6px;background:var(--card);border:1px solid var(--border);display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;font-size:12px;";
      bar.innerHTML = `
        <span style="font-weight:700;color:var(--accent);">⚡ Pro Tools (Active Lab)</span>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button class="btn" id="proPngBtn" style="font-size:11.5px;padding:4px 10px;">📸 Chart PNG</button>
          <button class="btn" id="proLinkBtn" style="font-size:11.5px;padding:4px 10px;">🔗 Share State Link</button>
          <button class="btn" id="proSweepBtn" style="font-size:11.5px;padding:4px 10px;">📊 Sensitivity Sweep</button>
          <button class="btn" id="proPrintBtn" style="font-size:11.5px;padding:4px 10px;">🖨 Print Lab Sheet</button>
        </div>`;
      stage.appendChild(bar);

      const sweepDrawer = document.createElement("div");
      sweepDrawer.id = "proSweepDrawer";
      sweepDrawer.style.cssText = "display:none;margin-top:10px;padding:12px;border-radius:6px;background:var(--card);border:1px solid var(--border);font-size:12px;";
      stage.appendChild(sweepDrawer);

      // 1. High-DPI Chart PNG Export for active lab
      const pngBtn = document.getElementById("proPngBtn");
      if (pngBtn) {
        pngBtn.onclick = () => {
          const panel = document.querySelector(".panel.active");
          const cv = panel ? panel.querySelector("canvas") : null;
          if (!cv || !cv.toDataURL) { pngBtn.textContent = "No chart here"; setTimeout(() => { pngBtn.textContent = "📸 Chart PNG"; }, 1200); return; }
          const a = document.createElement("a");
          a.download = `space_amr_${activeTab}.png`;
          a.href = cv.toDataURL("image/png");
          a.click();
          pngBtn.textContent = "✅ PNG Saved";
          setTimeout(() => { pngBtn.textContent = "📸 Chart PNG"; }, 1200);
        };
      }

      // 2. Shareable State Permalink (encodes active tab + ALL active inputs into URL hash)
      const linkBtn = document.getElementById("proLinkBtn");
      if (linkBtn) {
        linkBtn.onclick = () => {
          const panel = document.querySelector(".panel.active");
          const params = new URLSearchParams();
          params.set("lab", activeTab);
          if (panel) {
            panel.querySelectorAll("input[type='range'], select").forEach(el => {
              if (el.id) params.set(el.id, el.value);
            });
          }
          const url = `${location.origin}${location.pathname}#${params.toString()}`;
          location.hash = params.toString();
          if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
          linkBtn.textContent = "✅ Link Copied!";
          setTimeout(() => { linkBtn.textContent = "🔗 Share State Link"; }, 1500);
        };
      }

      // Restore state from URL hash on page load
      if (location.hash && location.hash.length > 2) {
        try {
          const params = new URLSearchParams(location.hash.slice(1));
          const lab = params.get("lab");
          if (lab) {
            const tabBtn = document.querySelector(`nav.tabs .tab[data-tab="${lab}"]`);
            if (tabBtn) tabBtn.click();
          }
          params.forEach((val, key) => {
            if (key === "lab") return;
            const el = document.getElementById(key);
            if (el) { el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); }
          });
        } catch {}
      }

      // 3. Printable Lab Sheet
      const printBtn = document.getElementById("proPrintBtn");
      if (printBtn) printBtn.onclick = () => window.print();

      // 4. Parametric Sensitivity Sweep (Aspen-style What-If Table + CSV Export)
      const sweepBtn = document.getElementById("proSweepBtn");
      if (sweepBtn) {
        sweepBtn.onclick = () => {
          const open = sweepDrawer.style.display === "block";
          if (open) { sweepDrawer.style.display = "none"; return; }
          const panel = document.querySelector(".panel.active");
          const sliders = panel ? [...panel.querySelectorAll("input[type='range']")] : [];
          if (!sliders.length) {
            sweepDrawer.style.display = "block";
            sweepDrawer.innerHTML = `<span style="color:var(--muted);">No parametric sliders in this tab. Try any engineering or analytical lab!</span>`;
            return;
          }
          const opts = sliders.map(s => `<option value="${s.id}">${s.id} (min ${s.min}, max ${s.max})</option>`).join("");
          sweepDrawer.style.display = "block";
          sweepDrawer.innerHTML = `
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-bottom:10px;">
              <div><label style="font-size:11px;display:block;">Parameter</label><select id="swParam">${opts}</select></div>
              <div><label style="font-size:11px;display:block;">From</label><input type="number" id="swFrom" step="any" style="width:88px;" value="${sliders[0].min}"/></div>
              <div><label style="font-size:11px;display:block;">To</label><input type="number" id="swTo" step="any" style="width:88px;" value="${sliders[0].max}"/></div>
              <div><label style="font-size:11px;display:block;">Steps</label><input type="number" id="swSteps" min="2" max="20" style="width:68px;" value="6"/></div>
              <button class="btn btn-primary" id="swRunBtn" style="padding:5px 12px;">Run Sweep</button>
              <button class="btn" id="swCsvBtn" style="padding:5px 12px;display:none;">⬇ Export CSV</button>
            </div>
            <div id="swTableWrap" style="overflow-x:auto;"></div>`;

          const pSel = document.getElementById("swParam");
          pSel.onchange = () => {
            const el = document.getElementById(pSel.value);
            if (el) { document.getElementById("swFrom").value = el.min; document.getElementById("swTo").value = el.max; }
          };

          let lastCsvData = "";
          document.getElementById("swRunBtn").onclick = () => {
            const target = document.getElementById(pSel.value);
            if (!target) return;
            const origVal = target.value;
            const lo = parseFloat(document.getElementById("swFrom").value);
            const hi = parseFloat(document.getElementById("swTo").value);
            const steps = Math.min(20, Math.max(2, parseInt(document.getElementById("swSteps").value || "6", 10)));
            const kpis = [...panel.querySelectorAll(".kpi")];
            const headers = [target.id, ...kpis.map((k, i) => (k.querySelector(".label,.k-label")?.textContent || `KPI_${i+1}`).trim())];
            const rows = [];
            for (let i = 0; i < steps; i++) {
              const v = lo + (hi - lo) * (i / (steps - 1));
              target.value = String(v);
              target.dispatchEvent(new Event("input", { bubbles: true }));
              const vals = [v.toPrecision(4), ...kpis.map(k => (k.querySelector(".val,.k-val")?.textContent || "—").trim())];
              rows.push(vals);
            }
            target.value = origVal;
            target.dispatchEvent(new Event("input", { bubbles: true }));
            lastCsvData = [headers.join(","), ...rows.map(r => r.map(x => `"${x.replace(/"/g,'""')}"`).join(","))].join("\n");
            document.getElementById("swCsvBtn").style.display = "inline-block";
            document.getElementById("swTableWrap").innerHTML = `<table style="width:100%;border-collapse:collapse;font-family:ui-monospace,monospace;font-size:11.5px;text-align:left;">
              <thead><tr style="border-bottom:1px solid var(--border);">${headers.map(h => `<th style="padding:5px 8px;">${h}</th>`).join("")}</tr></thead>
              <tbody>${rows.map(r => `<tr style="border-bottom:1px solid rgba(148,163,184,0.14);">${r.map(c => `<td style="padding:5px 8px;">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
          };
          document.getElementById("swCsvBtn").onclick = () => {
            if (!lastCsvData) return;
            const blob = new Blob([lastCsvData], { type: "text/csv;charset=utf-8" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `space_amr_sweep_${activeTab}.csv`;
            a.click();
          };
        };
      }
    })();

    
    // =========================================================
    // PRO WAVE: 1) MESTRENOVA-STYLE IR/NMR UPGRADE
    // =========================================================
    let specCsvTrace = null;
    (function initIrNmrPro() {
      const ovToggle = document.getElementById("specOverlayToggle");
      const ovBox = document.getElementById("specOverlayBox");
      const csvFile = document.getElementById("specCsvFile");
      const csvInfo = document.getElementById("specCsvInfo");
      const clearBtn = document.getElementById("specClearCsv");
      const intIn = document.getElementById("specIntInput");
      const autoBtn = document.getElementById("specAutoIntBtn");

      if (ovToggle && ovBox) {
        ovToggle.addEventListener("change", () => {
          ovBox.style.display = ovToggle.checked ? "block" : "none";
          drawIrNmr();
        });
      }
      document.getElementById("specPeaksB")?.addEventListener("input", () => {
        if (ovToggle?.checked) drawIrNmr();
      });
      csvFile?.addEventListener("change", e => {
        const file = e.target.files?.[0];
        if (!file) return;
        const r = new FileReader();
        r.onload = () => {
          const pts = [];
          String(r.result).split(/\r?\n/).forEach(line => {
            const parts = line.trim().split(/[\s,;]+/).map(Number);
            if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
              pts.push([parts[0], parts[1]]);
            }
          });
          if (pts.length >= 3) {
            specCsvTrace = pts.sort((a,b) => a[0] - b[0]);
            if (csvInfo) csvInfo.textContent = `Loaded ${pts.length} XY points from ${file.name}`;
            if (clearBtn) clearBtn.style.display = "inline-block";
            drawIrNmr();
          } else if (csvInfo) {
            csvInfo.textContent = "Could not parse XY pairs from file.";
          }
        };
        r.readAsText(file);
      });
      clearBtn?.addEventListener("click", () => {
        specCsvTrace = null;
        if (csvInfo) csvInfo.textContent = "";
        clearBtn.style.display = "none";
        drawIrNmr();
      });
      function renderNmrIntTable() {
        const el = document.getElementById("specIntTable");
        if (!el || !intIn) return;
        const entries = intIn.value.split(",").map(s => s.trim()).filter(Boolean).map(tok => {
          const [sh, mu, j, ar] = tok.split(":").map(x => (x || "").trim());
          return { shift: parseFloat(sh), mult: mu || "s", j: parseFloat(j) || 0, area: parseFloat(ar) || 1 };
        }).filter(x => Number.isFinite(x.shift));
        if (!entries.length) { el.innerHTML = ""; return; }
        const minA = Math.min(...entries.map(e => Math.max(0.05, e.area)));
        el.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:11.5px;font-family:ui-monospace,monospace;">
          <thead><tr style="border-bottom:1px solid var(--border);text-align:left;"><th style="padding:4px 6px;">δ (ppm)</th><th style="padding:4px 6px;">Mult.</th><th style="padding:4px 6px;">J (Hz)</th><th style="padding:4px 6px;">Raw Area</th><th style="padding:4px 6px;">Rel. H</th></tr></thead>
          <tbody>${entries.map(e => `<tr style="border-bottom:1px solid rgba(148,163,184,0.14);">
            <td style="padding:4px 6px;">${e.shift.toFixed(2)}</td>
            <td style="padding:4px 6px;">${e.mult}</td>
            <td style="padding:4px 6px;">${e.j ? e.j.toFixed(1) : "—"}</td>
            <td style="padding:4px 6px;">${e.area.toFixed(2)}</td>
            <td style="padding:4px 6px;font-weight:700;color:var(--accent);">${Math.round(e.area / minA)}H</td>
          </tr>`).join("")}</tbody></table>`;
      }
      intIn?.addEventListener("input", renderNmrIntTable);
      autoBtn?.addEventListener("click", () => {
        const peaks = (document.getElementById("specPeaks")?.value || "").split(/[,\s]+/).map(parseFloat).filter(Number.isFinite);
        if (!peaks.length || !intIn) return;
        intIn.value = peaks.map((p, i) => `${p.toFixed(2)}:${i===0?"s":(i%2?"d":"t")}:${i===0?0:7.2}:${(i%3)+1}.00`).join(", ");
        renderNmrIntTable();
      });
      renderNmrIntTable();

      const _origDrawIrNmr = drawIrNmr;
      drawIrNmr = function() {
        _origDrawIrNmr();
        const cv = document.getElementById("irNmrCanvas");
        if (!cv) return;
        const mode = document.getElementById("specMode")?.value || "ir";
        const xMin = mode === "ir" ? 500 : 0;
        const xMax = mode === "ir" ? 4000 : 12;
        const pad = 42;
        const w = cv.clientWidth || 600, h = cv.clientHeight || 340;
        const pw = w - pad * 2, ph = h - pad * 2;
        const ctx = cv.getContext("2d");
        const toX = x => pad + (xMax - x) / (xMax - xMin) * pw;

        if (ovToggle?.checked) {
          const pB = (document.getElementById("specPeaksB")?.value || "").split(/[,\s]+/).map(parseFloat).filter(Number.isFinite);
          if (pB.length) {
            ctx.save();
            ctx.strokeStyle = "#d97706";
            ctx.lineWidth = 1.7;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            const width = mode === "ir" ? 38 : 0.14;
            for (let i = 0; i <= 260; i++) {
              const x = xMax - (xMax - xMin) * (i / 260);
              let sig = 0;
              pB.forEach(p => { const d = (x - p) / width; sig += 0.72 / (1 + d * d); });
              sig = Math.min(0.95, sig);
              const y = mode === "ir" ? pad + (0.08 + sig * 0.85) * ph : pad + (0.92 - sig * 0.85) * ph;
              if (i === 0) ctx.moveTo(toX(x), y); else ctx.lineTo(toX(x), y);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        if (specCsvTrace && specCsvTrace.length >= 3) {
          const ys = specCsvTrace.map(p => p[1]);
          const yLo = Math.min(...ys), yHi = Math.max(...ys) || 1;
          ctx.save();
          ctx.strokeStyle = "#6f9e8c";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          specCsvTrace.forEach((pt, idx) => {
            const px = toX(pt[0]);
            const norm = (pt[1] - yLo) / Math.max(1e-9, yHi - yLo);
            const py = pad + (0.92 - norm * 0.82) * ph;
            if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.restore();
        }
        renderNmrIntTable();
      };
    })();

    // =========================================================
    // PRO WAVE: 2) CURVE FITTING & CSV LAB (ORIGINLAB-STYLE)
    // =========================================================
    let cfLastFit = null;
    function parseCfData() {
      const txt = document.getElementById("cfDataInput")?.value || "";
      const pts = [];
      txt.split(/\r?\n/).forEach(line => {
        const clean = line.trim();
        if (!clean || clean.startsWith("#")) return;
        const vals = clean.split(/[\s,;]+/).map(Number);
        if (vals.length >= 2 && Number.isFinite(vals[0]) && Number.isFinite(vals[1])) {
          pts.push({ x: vals[0], y: vals[1], e: Number.isFinite(vals[2]) ? Math.abs(vals[2]) : 0 });
        }
      });
      return pts;
    }
    function solveLinSys(A, b) {
      const n = b.length;
      const M = A.map((row, i) => [...row, b[i]]);
      for (let i = 0; i < n; i++) {
        let piv = i;
        for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
        [M[i], M[piv]] = [M[piv], M[i]];
        const div = M[i][i] || 1e-12;
        for (let c = i; c <= n; c++) M[i][c] /= div;
        for (let r = 0; r < n; r++) {
          if (r === i) continue;
          const f = M[r][i];
          for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
        }
      }
      return M.map(r => r[n]);
    }
    function fitPoly(pts, deg) {
      const m = deg + 1;
      const A = Array.from({ length: m }, () => Array(m).fill(0));
      const b = Array(m).fill(0);
      pts.forEach(p => {
        for (let r = 0; r < m; r++) {
          for (let c = 0; c < m; c++) A[r][c] += Math.pow(p.x, r + c);
          b[r] += p.y * Math.pow(p.x, r);
        }
      });
      const coeff = solveLinSys(A, b);
      const fn = x => coeff.reduce((s, c, i) => s + c * Math.pow(x, i), 0);
      return { coeff, fn, k: m };
    }
    function fitCurveModel(pts, model) {
      if (pts.length < 3) return null;
      if (model === "linear") {
        const f = fitPoly(pts, 1);
        return { fn: f.fn, k: 2, eq: `y = ${f.coeff[1].toPrecision(4)}x ${f.coeff[0] >= 0 ? "+" : "−"} ${Math.abs(f.coeff[0]).toPrecision(4)}`, extra: `Slope = ${f.coeff[1].toPrecision(4)} | Intercept = ${f.coeff[0].toPrecision(4)}` };
      }
      if (model === "poly2") {
        const f = fitPoly(pts, 2);
        return { fn: f.fn, k: 3, eq: `y = ${f.coeff[2].toPrecision(3)}x² + ${f.coeff[1].toPrecision(3)}x + ${f.coeff[0].toPrecision(3)}`, extra: "Quadratic least-squares fit" };
      }
      if (model === "poly3") {
        const f = fitPoly(pts, 3);
        return { fn: f.fn, k: 4, eq: `y = ${f.coeff[3].toPrecision(3)}x³ + ${f.coeff[2].toPrecision(3)}x² + ${f.coeff[1].toPrecision(3)}x + ${f.coeff[0].toPrecision(3)}`, extra: "Cubic least-squares fit" };
      }
      if (model === "exp") {
        const pos = pts.filter(p => p.y > 0);
        if (pos.length < 2) return null;
        const f = fitPoly(pos.map(p => ({ x: p.x, y: Math.log(p.y) })), 1);
        const a = Math.exp(f.coeff[0]), b = f.coeff[1];
        return { fn: x => a * Math.exp(b * x), k: 2, eq: `y = ${a.toPrecision(4)} · exp(${b.toPrecision(4)}x)`, extra: `a = ${a.toPrecision(4)} | b = ${b.toPrecision(4)}` };
      }
      if (model === "power") {
        const pos = pts.filter(p => p.x > 0 && p.y > 0);
        if (pos.length < 2) return null;
        const f = fitPoly(pos.map(p => ({ x: Math.log(p.x), y: Math.log(p.y) })), 1);
        const a = Math.exp(f.coeff[0]), b = f.coeff[1];
        return { fn: x => a * Math.pow(Math.max(1e-9, x), b), k: 2, eq: `y = ${a.toPrecision(4)} · x^${b.toPrecision(4)}`, extra: `a = ${a.toPrecision(4)} | exponent b = ${b.toPrecision(4)}` };
      }
      if (model === "arrhenius") {
        const pos = pts.filter(p => p.x > 0 && p.y > 0);
        if (pos.length < 2) return null;
        const f = fitPoly(pos.map(p => ({ x: 1 / p.x, y: Math.log(p.y) })), 1);
        const Ea = -f.coeff[1] * 8.31446 / 1000;
        const A = Math.exp(f.coeff[0]);
        return { fn: T => A * Math.exp(-Ea * 1000 / (8.31446 * Math.max(1e-6, T))), k: 2, eq: `k = ${A.toExponential(3)} · exp(−${Ea.toFixed(2)} kJ/mol / RT)`, extra: `Activation Energy Ea = ${Ea.toFixed(2)} kJ/mol | A = ${A.toExponential(3)}` };
      }
      if (model === "mm") {
        const pos = pts.filter(p => p.x > 0 && p.y > 0);
        if (pos.length < 2) return null;
        const f = fitPoly(pos.map(p => ({ x: 1 / p.x, y: 1 / p.y })), 1);
        let Vmax = Math.max(1e-4, 1 / Math.max(1e-9, f.coeff[0]));
        let Km = Math.max(1e-4, f.coeff[1] * Vmax);
        // Quick Gauss-Newton refinement
        for (let it = 0; it < 20; it++) {
          let j11 = 0, j12 = 0, j22 = 0, g1 = 0, g2 = 0;
          pos.forEach(p => {
            const d = Km + p.x;
            const pred = Vmax * p.x / d;
            const r = p.y - pred;
            const dfV = p.x / d;
            const dfK = -Vmax * p.x / (d * d);
            j11 += dfV * dfV; j12 += dfV * dfK; j22 += dfK * dfK;
            g1 += dfV * r; g2 += dfK * r;
          });
          const det = j11 * j22 - j12 * j12;
          if (Math.abs(det) < 1e-12) break;
          const dV = (j22 * g1 - j12 * g2) / det;
          const dK = (-j12 * g1 + j11 * g2) / det;
          Vmax = Math.max(1e-6, Vmax + 0.6 * dV);
          Km = Math.max(1e-6, Km + 0.6 * dK);
        }
        return { fn: S => Vmax * S / (Km + S), k: 2, eq: `v = ${Vmax.toPrecision(4)}·[S] / (${Km.toPrecision(4)} + [S])`, extra: `Vmax = ${Vmax.toPrecision(4)} | Km = ${Km.toPrecision(4)}` };
      }
      return null;
    }
    function drawCurveFit() {
      const cv = document.getElementById("curveFitCanvas");
      if (!cv) return;
      const pts = parseCfData();
      const model = document.getElementById("cfModel")?.value || "linear";
      const showRes = document.getElementById("cfShowRes")?.checked;
      const showErr = document.getElementById("cfShowErr")?.checked;
      const { ctx, w, h } = setupCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      const fit = fitCurveModel(pts, model);
      cfLastFit = { pts, fit, model };
      document.getElementById("cfN").textContent = String(pts.length);
      if (!fit || pts.length < 3) {
        document.getElementById("cfSummary").innerHTML = '<span class="hint">Provide at least 3 valid numeric (x, y) rows.</span>';
        return;
      }
      const meanY = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      let ssRes = 0, ssTot = 0;
      const res = pts.map(p => {
        const yhat = fit.fn(p.x);
        const r = p.y - yhat;
        ssRes += r * r;
        ssTot += (p.y - meanY) ** 2;
        return r;
      });
      const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 1;
      const adjR2 = pts.length > fit.k ? 1 - (1 - r2) * (pts.length - 1) / (pts.length - fit.k) : r2;
      const rmse = Math.sqrt(ssRes / pts.length);
      document.getElementById("cfR2").textContent = r2.toFixed(5);
      document.getElementById("cfAdjR2").textContent = adjR2.toFixed(5);
      document.getElementById("cfRmse").textContent = rmse.toPrecision(4);
      document.getElementById("cfSummary").innerHTML = `<div style="padding:8px 10px;border-radius:8px;border:1px solid var(--border);background:rgba(108,142,181,0.10);">
        <strong>Model:</strong> <code style="font-size:12px;">${fit.eq}</code><br/>
        <span style="color:var(--muted);">${fit.extra}</span></div>`;
      const px = parseFloat(document.getElementById("cfPredX")?.value);
      const predOut = document.getElementById("cfPredOut");
      if (predOut) predOut.textContent = Number.isFinite(px) ? `ŷ = ${fit.fn(px).toPrecision(5)}` : "—";

      const padL = 54, padR = 22, padT = 24, padB = 38;
      const pw = w - padL - padR, ph = h - padT - padB;
      const xs = pts.map(p => p.x);
      const ys = showRes ? res : pts.map(p => p.y);
      let xMin = Math.min(...xs), xMax = Math.max(...xs);
      const xSpan = Math.max(1e-9, xMax - xMin);
      xMin -= xSpan * 0.06; xMax += xSpan * 0.06;
      let yMin = Math.min(...ys, showRes ? 0 : Infinity), yMax = Math.max(...ys, showRes ? 0 : -Infinity);
      if (!showRes) pts.forEach(p => { if (showErr && p.e) { yMin = Math.min(yMin, p.y - p.e); yMax = Math.max(yMax, p.y + p.e); } });
      const ySpan = Math.max(1e-9, yMax - yMin);
      yMin -= ySpan * 0.1; yMax += ySpan * 0.1;
      const tx = x => padL + (x - xMin) / (xMax - xMin) * pw;
      const ty = y => padT + (1 - (y - yMin) / (yMax - yMin)) * ph;

      // Grid & axes
      ctx.strokeStyle = "rgba(148,163,184,0.18)";
      ctx.lineWidth = 1;
      ctx.font = "11px ui-monospace,monospace";
      ctx.fillStyle = "#94a3b8";
      for (let i = 0; i <= 5; i++) {
        const yv = yMin + (yMax - yMin) * (i / 5);
        const yy = ty(yv);
        ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(w - padR, yy); ctx.stroke();
        ctx.fillText(yv.toPrecision(3), 6, yy + 4);
        const xv = xMin + (xMax - xMin) * (i / 5);
        const xx = tx(xv);
        ctx.beginPath(); ctx.moveTo(xx, padT); ctx.lineTo(xx, h - padB); ctx.stroke();
        ctx.fillText(xv.toPrecision(3), xx - 14, h - padB + 16);
      }
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(showRes ? "Residuals (y − ŷ)" : "y (Measured & Fit)", padL + 4, 15);

      if (showRes) {
        const zY = ty(0);
        ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(padL, zY); ctx.lineTo(w - padR, zY); ctx.stroke();
        ctx.setLineDash([]);
        pts.forEach((p, i) => {
          const xx = tx(p.x), yy = ty(res[i]);
          ctx.strokeStyle = "#6c8eb5"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(xx, zY); ctx.lineTo(xx, yy); ctx.stroke();
          ctx.fillStyle = "#6c8eb5"; ctx.beginPath(); ctx.arc(xx, yy, 4.5, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        // Fit curve
        ctx.strokeStyle = "#6c8eb5"; ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const x = xMin + (xMax - xMin) * (i / 180);
          const y = fit.fn(x);
          if (!Number.isFinite(y)) continue;
          const xx = tx(x), yy = ty(y);
          if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
        // Data + error bars
        pts.forEach(p => {
          const xx = tx(p.x), yy = ty(p.y);
          if (showErr && p.e > 0) {
            ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(xx, ty(p.y - p.e)); ctx.lineTo(xx, ty(p.y + p.e)); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(xx - 4, ty(p.y - p.e)); ctx.lineTo(xx + 4, ty(p.y - p.e)); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(xx - 4, ty(p.y + p.e)); ctx.lineTo(xx + 4, ty(p.y + p.e)); ctx.stroke();
          }
          ctx.fillStyle = "#e2e8f0"; ctx.strokeStyle = "#3c5f87"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(xx, yy, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      }
    }
    (function initCurveFit() {
      const bind = (id, fn) => document.getElementById(id)?.addEventListener("click", fn);
      document.getElementById("cfRunBtn")?.addEventListener("click", drawCurveFit);
      ["cfModel", "cfShowRes", "cfShowErr", "cfPredX", "cfDataInput"].forEach(id => {
        document.getElementById(id)?.addEventListener("input", drawCurveFit);
        document.getElementById(id)?.addEventListener("change", drawCurveFit);
      });
      document.getElementById("cfCsvFile")?.addEventListener("change", e => {
        const f = e.target.files?.[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => { document.getElementById("cfDataInput").value = String(r.result).trim(); drawCurveFit(); };
        r.readAsText(f);
      });
      bind("cfPresetBeer", () => {
        document.getElementById("cfModel").value = "linear";
        document.getElementById("cfDataInput").value = "0.0, 0.002, 0.01\n0.1, 0.142, 0.012\n0.2, 0.279, 0.014\n0.4, 0.562, 0.018\n0.6, 0.831, 0.020\n0.8, 1.115, 0.022\n1.0, 1.390, 0.025";
        document.getElementById("cfPredX").value = "0.5";
        drawCurveFit();
      });
      bind("cfPresetArr", () => {
        document.getElementById("cfModel").value = "arrhenius";
        document.getElementById("cfDataInput").value = "290, 0.0018\n300, 0.0041\n310, 0.0089\n320, 0.0185\n330, 0.0365\n340, 0.0690";
        document.getElementById("cfPredX").value = "325";
        drawCurveFit();
      });
      bind("cfPresetMM", () => {
        document.getElementById("cfModel").value = "mm";
        document.getElementById("cfDataInput").value = "1, 4.2, 0.3\n2, 7.8, 0.4\n5, 16.5, 0.6\n10, 25.1, 0.8\n20, 34.4, 0.9\n40, 41.2, 1.1\n80, 45.6, 1.2";
        document.getElementById("cfPredX").value = "15";
        drawCurveFit();
      });
      bind("cfPresetPoly", () => {
        document.getElementById("cfModel").value = "poly2";
        document.getElementById("cfDataInput").value = "0, 12.1\n1, 18.4\n2, 22.8\n3, 24.9\n4, 24.5\n5, 22.1\n6, 17.5";
        document.getElementById("cfPredX").value = "3.5";
        drawCurveFit();
      });
      bind("cfExportCsv", () => {
        if (!cfLastFit?.fit) return;
        const rows = ["x,y_measured,y_fit,residual"];
        cfLastFit.pts.forEach(p => {
          const yh = cfLastFit.fit.fn(p.x);
          rows.push(`${p.x},${p.y},${yh.toPrecision(6)},${(p.y - yh).toPrecision(5)}`);
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
        a.download = `space_amr_curvefit_${cfLastFit.model}.csv`;
        a.click();
      });
    })();

    // =========================================================
    // PRO WAVE: 3) 2D STRUCTURE & SMILES PRO (CHEMDRAW-STYLE)
    // =========================================================
    const CD_MASS = { C: 12.011, H: 1.008, N: 14.007, O: 15.999, S: 32.06, F: 18.998, Cl: 35.45, Br: 79.904, P: 30.974 };
    const CD_EXACT = { C: 12.0, H: 1.0078, N: 14.0031, O: 15.9949, S: 31.9721, F: 18.9984, Cl: 34.9689, Br: 78.9183, P: 30.9738 };
    const CD_VAL = { C: 4, N: 3, O: 2, S: 2, F: 1, Cl: 1, Br: 1, P: 3 };
    const CD_LOGP = { C: 0.45, H: 0.0, N: -0.75, O: -0.95, S: 0.35, F: 0.14, Cl: 0.72, Br: 0.90, P: 0.25 };
    const CD_COL = { C: "#e2e8f0", N: "#60a5fa", O: "#f87171", S: "#facc15", F: "#76a68d", Cl: "#22c55e", Br: "#fb923c", P: "#c084fc" };

    let cdNodes = [], cdBonds = [], cdHistory = [];
    let cdTool = "bond1", cdAtom = "C", cdDragNode = null, cdStartNode = null, cdMouse = { x: 0, y: 0 };

    function cdSaveHist() {
      cdHistory.push(JSON.stringify({ n: cdNodes, b: cdBonds }));
      if (cdHistory.length > 25) cdHistory.shift();
    }
    function cdAddRing(cx, cy, sides, r, aromatic) {
      cdSaveHist();
      const base = cdNodes.length;
      for (let i = 0; i < sides; i++) {
        const ang = -Math.PI / 2 + i * (2 * Math.PI / sides);
        cdNodes.push({ el: "C", x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) });
      }
      for (let i = 0; i < sides; i++) {
        cdBonds.push({ a: base + i, b: base + ((i + 1) % sides), order: aromatic && i % 2 === 0 ? 2 : 1 });
      }
    }
    function cdLoadTemplate(name) {
      cdSaveHist();
      cdNodes = []; cdBonds = [];
      const cv = document.getElementById("chemDrawCanvas");
      const cx = (cv?.clientWidth || 560) / 2, cy = (cv?.clientHeight || 400) / 2;
      if (name === "benzene") cdAddRing(cx, cy, 6, 68, true);
      else if (name === "cyclohex") cdAddRing(cx, cy, 6, 68, false);
      else if (name === "cyclopent") cdAddRing(cx, cy, 5, 64, false);
      else if (name === "ethanol") {
        cdNodes = [{ el: "C", x: cx - 60, y: cy + 16 }, { el: "C", x: cx, y: cy - 18 }, { el: "O", x: cx + 60, y: cy + 16 }];
        cdBonds = [{ a: 0, b: 1, order: 1 }, { a: 1, b: 2, order: 1 }];
      } else if (name === "acetone") {
        cdNodes = [{ el: "C", x: cx - 60, y: cy + 28 }, { el: "C", x: cx, y: cy - 6 }, { el: "C", x: cx + 60, y: cy + 28 }, { el: "O", x: cx, y: cy - 72 }];
        cdBonds = [{ a: 0, b: 1, order: 1 }, { a: 1, b: 2, order: 1 }, { a: 1, b: 3, order: 2 }];
      } else if (name === "aspirin") {
        cdAddRing(cx - 35, cy + 10, 6, 56, true);
        cdNodes.push({ el: "C", x: cx - 35, y: cy - 102 }, { el: "O", x: cx - 84, y: cy - 130 }, { el: "O", x: cx + 15, y: cy - 130 });
        cdBonds.push({ a: 0, b: 6, order: 1 }, { a: 6, b: 7, order: 2 }, { a: 6, b: 8, order: 1 });
        cdNodes.push({ el: "O", x: cx + 62, y: cy - 18 }, { el: "C", x: cx + 112, y: cy + 12 }, { el: "O", x: cx + 112, y: cy + 68 }, { el: "C", x: cx + 160, y: cy - 16 });
        cdBonds.push({ a: 1, b: 9, order: 1 }, { a: 9, b: 10, order: 1 }, { a: 10, b: 11, order: 2 }, { a: 10, b: 12, order: 1 });
      }
      drawChemDraw();
    }
    function cdParseSimpleSmiles(smi) {
      const s = (smi || "").trim();
      if (!s) return;
      if (s.toLowerCase() === "c1ccccc1") { cdLoadTemplate("benzene"); return; }
      cdSaveHist();
      cdNodes = []; cdBonds = [];
      const cv = document.getElementById("chemDrawCanvas");
      const startX = 75, startY = (cv?.clientHeight || 400) / 2;
      const stack = [];
      let prev = -1, pendingOrder = 1, step = 0;
      const stepLen = 54;
      const rings = {};
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === "(") { stack.push(prev); continue; }
        if (ch === ")") { prev = stack.pop() ?? -1; continue; }
        if (ch === "=") { pendingOrder = 2; continue; }
        if (ch === "#") { pendingOrder = 3; continue; }
        if (ch === "-") { pendingOrder = 1; continue; }
        if (/\d/.test(ch)) {
          if (rings[ch] !== undefined && prev !== -1) {
            cdBonds.push({ a: rings[ch], b: prev, order: pendingOrder });
            delete rings[ch]; pendingOrder = 1;
          } else { rings[ch] = prev; }
          continue;
        }
        let el = ch.toUpperCase();
        if ((ch === "C" && s[i + 1] === "l") || (ch === "B" && s[i + 1] === "r")) {
          el = ch + s[i + 1]; i++;
        }
        if (!CD_MASS[el]) continue;
        const idx = cdNodes.length;
        let x, y;
        if (prev === -1) { x = startX; y = startY; }
        else {
          const p = cdNodes[prev];
          const branch = stack.length > 0;
          const ang = branch ? -Math.PI / 2 : ((step % 2 === 0) ? -Math.PI / 6 : Math.PI / 6);
          x = p.x + stepLen * Math.cos(ang);
          y = p.y + stepLen * Math.sin(ang);
        }
        cdNodes.push({ el, x, y });
        if (prev !== -1) { cdBonds.push({ a: prev, b: idx, order: pendingOrder }); pendingOrder = 1; }
        prev = idx; step++;
      }
      // Recenter
      if (cdNodes.length) {
        const xs = cdNodes.map(n => n.x), ys = cdNodes.map(n => n.y);
        const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
        const cx = (cv?.clientWidth || 560) / 2, cy = (cv?.clientHeight || 400) / 2;
        cdNodes.forEach(n => { n.x += cx - mx; n.y += cy - my; });
      }
      drawChemDraw();
    }
    function cdCalcProps() {
      const counts = { C: 0, H: 0, N: 0, O: 0, S: 0, F: 0, Cl: 0, Br: 0, P: 0 };
      const bondSum = Array(cdNodes.length).fill(0);
      const deg = Array(cdNodes.length).fill(0);
      cdBonds.forEach(b => {
        if (cdNodes[b.a] && cdNodes[b.b]) {
          bondSum[b.a] += b.order; bondSum[b.b] += b.order;
          deg[b.a]++; deg[b.b]++;
        }
      });
      let mw = 0, exact = 0, logp = 0, tpsa = 0, hbd = 0, hba = 0;
      cdNodes.forEach((n, i) => {
        counts[n.el] = (counts[n.el] || 0) + 1;
        const hCount = Math.max(0, (CD_VAL[n.el] || 4) - bondSum[i]);
        counts.H += hCount;
        mw += (CD_MASS[n.el] || 12) + hCount * CD_MASS.H;
        exact += (CD_EXACT[n.el] || 12) + hCount * CD_EXACT.H;
        logp += (CD_LOGP[n.el] || 0);
        if (n.el === "O") { tpsa += hCount > 0 ? 20.23 : 17.07; hba++; if (hCount > 0) hbd++; }
        if (n.el === "N") { tpsa += hCount > 0 ? 26.02 : 12.36; hba++; if (hCount > 0) hbd++; }
      });
      const order = ["C", "H", "Br", "Cl", "F", "N", "O", "P", "S"];
      const formula = order.filter(el => counts[el] > 0).map(el => el + (counts[el] > 1 ? counts[el] : "")).join("") || "—";
      const ro5Viol = (mw > 500 ? 1 : 0) + (logp > 5 ? 1 : 0) + (hbd > 5 ? 1 : 0) + (hba > 10 ? 1 : 0);
      const rot = cdBonds.filter(b => b.order === 1 && deg[b.a] > 1 && deg[b.b] > 1).length;
      document.getElementById("cdFormula").textContent = formula;
      document.getElementById("cdMw").textContent = cdNodes.length ? mw.toFixed(2) : "—";
      document.getElementById("cdLogP").textContent = cdNodes.length ? logp.toFixed(2) : "—";
      document.getElementById("cdTpsa").textContent = cdNodes.length ? tpsa.toFixed(1) : "—";
      document.getElementById("cdProps").innerHTML = cdNodes.length ? `
        <div style="padding:8px 10px;border-radius:8px;border:1px solid var(--border);background:rgba(108,142,181,0.10);">
          <strong>Exact Mass:</strong> ${exact.toFixed(4)} Da | <strong>Atoms:</strong> ${cdNodes.length} heavy + ${counts.H} H<br/>
          <strong>HBD / HBA:</strong> ${hbd} / ${hba} | <strong>Rotatable Bonds (est.):</strong> ${rot}<br/>
          <strong>Lipinski Rule of 5:</strong> <span style="font-weight:700;color:${ro5Viol === 0 ? "#76a68d" : "#c49a5c"};">${ro5Viol === 0 ? "PASS ✓" : ro5Viol + " Violation(s)"}</span>
        </div>` : '<span class="hint">Click canvas or choose a template to compute live molecular descriptors.</span>';
    }
    function drawChemDraw() {
      const cv = document.getElementById("chemDrawCanvas");
      if (!cv) return;
      const { ctx, w, h } = setupCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      // Subtle drafting grid
      ctx.strokeStyle = "rgba(148,163,184,0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      // Bonds
      cdBonds.forEach(b => {
        const A = cdNodes[b.a], B = cdNodes[b.b];
        if (!A || !B) return;
        const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
        const nx = -dy / L, ny = dx / L;
        ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
        const offsets = b.order === 1 ? [0] : (b.order === 2 ? [-4, 4] : [-5.5, 0, 5.5]);
        offsets.forEach(off => {
          ctx.beginPath();
          ctx.moveTo(A.x + nx * off, A.y + ny * off);
          ctx.lineTo(B.x + nx * off, B.y + ny * off);
          ctx.stroke();
        });
      });
      if (cdStartNode !== null && cdNodes[cdStartNode]) {
        const A = cdNodes[cdStartNode];
        ctx.strokeStyle = "#6c8eb5"; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(cdMouse.x, cdMouse.y); ctx.stroke();
        ctx.setLineDash([]);
      }
      // Atoms
      ctx.font = "bold 14px ui-sans-serif, system-ui";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      cdNodes.forEach(n => {
        if (n.el !== "C" || cdBonds.every(b => b.a !== cdNodes.indexOf(n) && b.b !== cdNodes.indexOf(n))) {
          ctx.fillStyle = "#161614";
          ctx.beginPath(); ctx.arc(n.x, n.y, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = CD_COL[n.el] || "#e2e8f0";
          ctx.fillText(n.el, n.x, n.y + 0.5);
        }
      });
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      cdCalcProps();
    }
    (function initChemDraw() {
      const cv = document.getElementById("chemDrawCanvas");
      if (!cv) return;
      const hitNode = (x, y) => {
        for (let i = cdNodes.length - 1; i >= 0; i--) {
          if (Math.hypot(cdNodes[i].x - x, cdNodes[i].y - y) < 16) return i;
        }
        return -1;
      };
      const hitBond = (x, y) => {
        for (let i = 0; i < cdBonds.length; i++) {
          const A = cdNodes[cdBonds[i].a], B = cdNodes[cdBonds[i].b];
          const dx = B.x - A.x, dy = B.y - A.y, l2 = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / l2));
          if (Math.hypot(x - (A.x + t * dx), y - (A.y + t * dy)) < 9) return i;
        }
        return -1;
      };
      const getPos = e => {
        const r = cv.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      cv.addEventListener("pointerdown", e => {
        const p = getPos(e); cdMouse = p;
        const ni = hitNode(p.x, p.y);
        if (cdTool === "erase") {
          cdSaveHist();
          if (ni !== -1) {
            cdNodes.splice(ni, 1);
            cdBonds = cdBonds.filter(b => b.a !== ni && b.b !== ni).map(b => ({ a: b.a > ni ? b.a - 1 : b.a, b: b.b > ni ? b.b - 1 : b.b, order: b.order }));
          } else {
            const bi = hitBond(p.x, p.y);
            if (bi !== -1) cdBonds.splice(bi, 1);
          }
          drawChemDraw(); return;
        }
        if (cdTool === "move") {
          if (ni !== -1) { cdSaveHist(); cdDragNode = ni; }
          return;
        }
        if (ni !== -1) {
          cdStartNode = ni;
        } else {
          const bi = hitBond(p.x, p.y);
          if (bi !== -1) {
            cdSaveHist();
            cdBonds[bi].order = (cdBonds[bi].order % 3) + 1;
          } else {
            cdSaveHist();
            cdNodes.push({ el: cdAtom, x: p.x, y: p.y });
            cdStartNode = cdNodes.length - 1;
          }
          drawChemDraw();
        }
      });
      cv.addEventListener("pointermove", e => {
        const p = getPos(e); cdMouse = p;
        if (cdDragNode !== null && cdNodes[cdDragNode]) {
          cdNodes[cdDragNode].x = p.x; cdNodes[cdDragNode].y = p.y;
          drawChemDraw();
        } else if (cdStartNode !== null) {
          drawChemDraw();
        }
      });
      cv.addEventListener("pointerup", e => {
        if (cdDragNode !== null) { cdDragNode = null; return; }
        if (cdStartNode !== null) {
          const p = getPos(e);
          const ni = hitNode(p.x, p.y);
          const ord = cdTool === "bond2" ? 2 : (cdTool === "bond3" ? 3 : 1);
          if (ni !== -1 && ni !== cdStartNode) {
            cdSaveHist();
            const ex = cdBonds.find(b => (b.a === cdStartNode && b.b === ni) || (b.a === ni && b.b === cdStartNode));
            if (ex) ex.order = ord;
            else cdBonds.push({ a: cdStartNode, b: ni, order: ord });
          } else if (Math.hypot(p.x - cdNodes[cdStartNode].x, p.y - cdNodes[cdStartNode].y) > 22) {
            cdSaveHist();
            cdNodes.push({ el: cdAtom, x: p.x, y: p.y });
            cdBonds.push({ a: cdStartNode, b: cdNodes.length - 1, order: ord });
          }
          cdStartNode = null;
          drawChemDraw();
        }
      });
      document.querySelectorAll("[data-cdtool]").forEach(btn => btn.addEventListener("click", () => {
        cdTool = btn.dataset.cdtool;
        document.querySelectorAll("[data-cdtool]").forEach(b => b.classList.toggle("btn-primary", b === btn));
      }));
      document.querySelectorAll("[data-cdatom]").forEach(btn => btn.addEventListener("click", () => {
        cdAtom = btn.dataset.cdatom;
        document.querySelectorAll("[data-cdatom]").forEach(b => b.classList.toggle("btn-primary", b === btn));
      }));
      document.getElementById("cdTplBenzene")?.addEventListener("click", () => cdLoadTemplate("benzene"));
      document.getElementById("cdTplCyclohex")?.addEventListener("click", () => cdLoadTemplate("cyclohex"));
      document.getElementById("cdTplCyclopent")?.addEventListener("click", () => cdLoadTemplate("cyclopent"));
      document.getElementById("cdTplAspirin")?.addEventListener("click", () => cdLoadTemplate("aspirin"));
      document.getElementById("cdTplEthanol")?.addEventListener("click", () => cdLoadTemplate("ethanol"));
      document.getElementById("cdTplAcetone")?.addEventListener("click", () => cdLoadTemplate("acetone"));
      document.getElementById("cdParseSmiles")?.addEventListener("click", () => cdParseSimpleSmiles(document.getElementById("cdSmilesIn").value));
      document.getElementById("cdUndoBtn")?.addEventListener("click", () => {
        const last = cdHistory.pop(); if (!last) return;
        const o = JSON.parse(last); cdNodes = o.n; cdBonds = o.b; drawChemDraw();
      });
      document.getElementById("cdClearBtn")?.addEventListener("click", () => { cdSaveHist(); cdNodes = []; cdBonds = []; drawChemDraw(); });
      document.getElementById("cdExportSvg")?.addEventListener("click", () => {
        const lines = cdBonds.map(b => {
          const A = cdNodes[b.a], B = cdNodes[b.b];
          return `<line x1="${A.x.toFixed(1)}" y1="${A.y.toFixed(1)}" x2="${B.x.toFixed(1)}" y2="${B.y.toFixed(1)}" stroke="#1e293b" stroke-width="${b.order * 1.4}" stroke-linecap="round"/>`;
        }).join("");
        const texts = cdNodes.filter(n => n.el !== "C").map(n => `<circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="10" fill="#ffffff"/><text x="${n.x.toFixed(1)}" y="${(n.y + 5).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0f172a">${n.el}</text>`).join("");
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cv.clientWidth || 560}" height="${cv.clientHeight || 400}" viewBox="0 0 ${cv.clientWidth || 560} ${cv.clientHeight || 400}"><rect width="100%" height="100%" fill="#ffffff"/>${lines}${texts}</svg>`;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        a.download = "space_amr_structure.svg"; a.click();
      });
      document.getElementById("cdExportMol")?.addEventListener("click", () => {
        const out = ["Space Amr 2D Structure", "  Generated by ChemDraw Pro Lite", "", `${String(cdNodes.length).padStart(3)}${String(cdBonds.length).padStart(3)}  0  0  0  0  0  0  0  0999 V2000`];
        cdNodes.forEach(n => out.push(`${(n.x / 35).toFixed(4).padStart(10)}${(-n.y / 35).toFixed(4).padStart(10)}${"0.0000".padStart(10)} ${n.el.padEnd(3)} 0  0  0  0  0  0  0  0  0  0  0  0`));
        cdBonds.forEach(b => out.push(`${String(b.a + 1).padStart(3)}${String(b.b + 1).padStart(3)}${String(b.order).padStart(3)}  0  0  0  0`));
        out.push("M  END");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([out.join("\n")], { type: "chemical/x-mdl-molfile" }));
        a.download = "space_amr_structure.mol"; a.click();
      });
      // Default starter molecule: Aspirin
      cdLoadTemplate("aspirin");
    })();

    // =========================================================
    // PRO WAVE: 4) ASPEN SCENARIO OPTIMIZER
    // =========================================================
    let optScenarios = [
      { type: "CSTR", X: 0.70, T: 90, cat: 1.0, price: 2.8, energy: 0.14 },
      { type: "PFR",  X: 0.80, T: 105, cat: 1.2, price: 2.8, energy: 0.14 },
      { type: "PFR",  X: 0.86, T: 120, cat: 1.5, price: 2.8, energy: 0.14 }
    ];
    function evalScenario(s) {
      const Tmax = parseFloat(document.getElementById("optTmax")?.value) || 140;
      const F0 = 120; // mol/h feed
      const MW = 0.088; // kg/mol product
      const Ea = 52000;
      const k = 0.045 * s.cat * Math.exp(-(Ea / 8.314) * (1 / (s.T + 273.15) - 1 / 363.15));
      const C0 = 2.0;
      const X = Math.max(0.05, Math.min(0.985, s.X));
      // Second-order reactor sizing
      const V = s.type === "CSTR"
        ? (F0 / C0) * X / (k * C0 * Math.pow(1 - X, 2))
        : (F0 / C0) * X / (k * C0 * (1 - X));
      const prodKgH = F0 * X * MW;
      const sty = prodKgH / Math.max(0.1, V);
      const rev = prodKgH * s.price;
      const heatKw = Math.max(1, (s.T - 25) * 0.48 + V * 0.06);
      const eCost = heatKw * s.energy;
      const capCost = Math.pow(Math.max(1, V), 0.65) * 0.32 + (s.cat - 1) * 4.5;
      const profit = rev - eCost - capCost;
      const ePerKg = eCost / Math.max(0.01, prodKgH);
      const safe = s.T <= Tmax;
      return { V, prodKgH, sty, rev, eCost, capCost, profit, ePerKg, safe };
    }
    function renderOptMatrix() {
      const tb = document.getElementById("optMatrixBody");
      if (!tb) return;
      const res = optScenarios.map(evalScenario);
      const inp = (i, k, type = "number", step = "any") => type === "select"
        ? `<select data-oi="${i}" data-ok="${k}" style="width:92px;padding:3px 5px;font-size:12px;"><option value="CSTR" ${optScenarios[i][k]==="CSTR"?"selected":""}>CSTR</option><option value="PFR" ${optScenarios[i][k]==="PFR"?"selected":""}>PFR</option></select>`
        : `<input type="number" data-oi="${i}" data-ok="${k}" value="${optScenarios[i][k]}" step="${step}" style="width:82px;padding:3px 6px;font-size:12px;" />`;
      const row = (lbl, cells) => `<tr style="border-bottom:1px solid rgba(148,163,184,0.14);"><td style="padding:6px 8px;color:var(--muted);">${lbl}</td>${cells.map(c => `<td style="padding:6px 8px;font-family:ui-monospace,monospace;">${c}</td>`).join("")}</tr>`;
      tb.innerHTML = [
        row("Reactor Type", [0,1,2].map(i => inp(i, "type", "select"))),
        row("Conversion X (0–0.98)", [0,1,2].map(i => inp(i, "X", "number", "0.02"))),
        row("Temperature (°C)", [0,1,2].map(i => inp(i, "T", "number", "5"))),
        row("Catalyst Factor", [0,1,2].map(i => inp(i, "cat", "number", "0.1"))),
        row("Product Price ($/kg)", [0,1,2].map(i => inp(i, "price", "number", "0.1"))),
        row("Energy Cost ($/kWh)", [0,1,2].map(i => inp(i, "energy", "number", "0.01"))),
        row("<strong>Reactor Volume (L)</strong>", res.map(r => `${r.V.toFixed(1)} L`)),
        row("<strong>Output (kg/h)</strong>", res.map(r => `${r.prodKgH.toFixed(2)}`)),
        row("<strong>Space-Time Yield</strong>", res.map(r => `${r.sty.toFixed(3)} kg/L·h`)),
        row("<strong>Energy Cost ($/kg)</strong>", res.map(r => `$${r.ePerKg.toFixed(3)}`)),
        row("<strong>Net Profit ($/h)</strong>", res.map(r => `<strong style="color:${r.profit>0?"#76a68d":"#f87171"}">$${r.profit.toFixed(2)}</strong>`)),
        row("<strong>Safety Limit</strong>", res.map(r => r.safe ? `<span style="color:#76a68d;">✓ Safe</span>` : `<span style="color:#f87171;">⚠ Exceeds Tmax</span>`))
      ].join("");
      tb.querySelectorAll("[data-oi]").forEach(el => {
        el.addEventListener("change", () => {
          const idx = +el.dataset.oi, key = el.dataset.ok;
          optScenarios[idx][key] = key === "type" ? el.value : parseFloat(el.value) || 0;
          drawOptimizer();
        });
      });
    }
    function drawOptimizer() {
      renderOptMatrix();
      const cv = document.getElementById("optimizerCanvas");
      if (!cv) return;
      const { ctx, w, h } = setupCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      const refT = optScenarios[2].T, refCat = optScenarios[2].cat, refP = optScenarios[2].price, refE = optScenarios[2].energy;
      const xs = [];
      const cstrY = [], pfrY = [];
      for (let i = 0; i <= 45; i++) {
        const X = 0.1 + 0.86 * (i / 45);
        xs.push(X);
        cstrY.push(evalScenario({ type: "CSTR", X, T: refT, cat: refCat, price: refP, energy: refE }).profit);
        pfrY.push(evalScenario({ type: "PFR", X, T: refT, cat: refCat, price: refP, energy: refE }).profit);
      }
      const allY = [...cstrY, ...pfrY, ...optScenarios.map(s => evalScenario(s).profit)];
      let yMin = Math.min(...allY), yMax = Math.max(...allY);
      const ySpan = Math.max(5, yMax - yMin); yMin -= ySpan * 0.12; yMax += ySpan * 0.14;
      const padL = 56, padR = 24, padT = 28, padB = 34;
      const pw = w - padL - padR, ph = h - padT - padB;
      const tx = X => padL + (X - 0.1) / 0.86 * pw;
      const ty = y => padT + (1 - (y - yMin) / (yMax - yMin)) * ph;

      ctx.strokeStyle = "rgba(148,163,184,0.18)"; ctx.font = "11px ui-monospace,monospace"; ctx.fillStyle = "#94a3b8";
      for (let i = 0; i <= 4; i++) {
        const yv = yMin + (yMax - yMin) * (i / 4);
        ctx.beginPath(); ctx.moveTo(padL, ty(yv)); ctx.lineTo(w - padR, ty(yv)); ctx.stroke();
        ctx.fillText("$" + yv.toFixed(0), 6, ty(yv) + 4);
      }
      const plotLine = (arr, col, dash) => {
        ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.3; if (dash) ctx.setLineDash([6, 4]);
        ctx.beginPath(); arr.forEach((y, i) => { if (i === 0) ctx.moveTo(tx(xs[i]), ty(y)); else ctx.lineTo(tx(xs[i]), ty(y)); });
        ctx.stroke(); ctx.restore();
      };
      plotLine(cstrY, "#d97706", true);
      plotLine(pfrY, "#6c8eb5", false);
      ctx.fillStyle = "#6c8eb5"; ctx.fillText("— PFR Profit ($/h)", padL + 8, 16);
      ctx.fillStyle = "#d97706"; ctx.fillText("-- CSTR Profit ($/h)", padL + 150, 16);

      const labels = ["A", "B", "C"], cols = ["#94a3b8", "#f59e0b", "#76a68d"];
      optScenarios.forEach((s, i) => {
        const r = evalScenario(s);
        const cx = tx(s.X), cy = ty(r.profit);
        ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#0f172a"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(labels[i], cx, cy + 3.5); ctx.textAlign = "left";
      });
    }
    (function initOptimizer() {
      document.getElementById("optRunBtn")?.addEventListener("click", () => {
        const obj = document.getElementById("optObjective")?.value || "profit";
        const Tmax = parseFloat(document.getElementById("optTmax")?.value) || 140;
        let best = null, bestScore = -Infinity;
        ["CSTR", "PFR"].forEach(type => {
          for (let T = 50; T <= Tmax; T += 5) {
            for (let X = 0.2; X <= 0.96; X += 0.02) {
              const cand = { type, X: +X.toFixed(2), T, cat: optScenarios[2].cat, price: optScenarios[2].price, energy: optScenarios[2].energy };
              const r = evalScenario(cand);
              const score = obj === "profit" ? r.profit : (obj === "sty" ? r.sty : -r.ePerKg);
              if (score > bestScore) { bestScore = score; best = cand; }
            }
          }
        });
        if (best) { optScenarios[2] = best; drawOptimizer(); }
      });
      document.getElementById("optTmax")?.addEventListener("change", drawOptimizer);
      document.getElementById("optExportHtml")?.addEventListener("click", () => {
        const res = optScenarios.map(evalScenario);
        const htmlRep = `<!doctype html><html><head><meta charset="utf-8"><title>Space Amr — Engineering Optimization Report</title>
          <style>body{font-family:system-ui,sans-serif;max-width:820px;margin:32px auto;padding:0 16px;color:#111}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:13px}th{background:#f1f5f9}</style></head>
          <body><h1>Space Amr — Scenario Comparison Report</h1><p>Generated: ${new Date().toLocaleString()}</p>
          <table><thead><tr><th>Metric</th><th>Scenario A</th><th>Scenario B</th><th>Scenario C (Opt)</th></tr></thead><tbody>
          <tr><td>Reactor Type</td>${optScenarios.map(s=>`<td>${s.type}</td>`).join("")}</tr>
          <tr><td>Conversion X</td>${optScenarios.map(s=>`<td>${(s.X*100).toFixed(1)}%</td>`).join("")}</tr>
          <tr><td>Temperature</td>${optScenarios.map(s=>`<td>${s.T} °C</td>`).join("")}</tr>
          <tr><td>Reactor Volume</td>${res.map(r=>`<td>${r.V.toFixed(1)} L</td>`).join("")}</tr>
          <tr><td>Net Profit</td>${res.map(r=>`<td><b>$${r.profit.toFixed(2)}/h</b></td>`).join("")}</tr>
          <tr><td>Safety Status</td>${res.map(r=>`<td>${r.safe?"Safe":"Exceeds Tmax"}</td>`).join("")}</tr>
          </tbody></table></body></html>`;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([htmlRep], { type: "text/html" }));
        a.download = "space_amr_optimization_report.html"; a.click();
      });
    })();

window.addEventListener("resize", redrawActive);
    drawPetroleum(); updateFormula(); updateUnits();
