# Space Amr — Open-Source Chemistry & Process Engineering Workbench

[![CI](https://img.shields.io/badge/CI-16%2F16%20Suites%20Passing-22c55e)](.github/workflows/ci.yml)
[![Labs](https://img.shields.io/badge/Interactive%20Labs-32-3b82f6)](index.html)
[![Elements](https://img.shields.io/badge/Periodic%20Table-118%20EN%2FAR-8b5cf6)](data/elements_118.json)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **Open-Source Chemistry & Process Engineering Workbench · Run Anywhere**  
> بيئة مفتوحة المصدر للكيمياء وهندسة العمليات · تعمل من أي مكان

Offline-first, zero-backend Progressive Web App (`PWA`) featuring **32 live interactive labs**, a **Periodic Table Encyclopedia Pro v2 (118 elements, EN/AR)**, a **21-library multi-language hub**, hybrid offline + **live PubChem API** chemical database, and automated **9 / 9 CI test suites**.

---

## Key Features (`v2.5.0`)
- **32 Interactive Chemistry & Engineering Labs:** Petroleum, Antoine/VLE, Kinetics, CSTR/PFR, Thermodynamics, Titration, Real Gas, Speciation, Electrochemistry, Spectroscopy, Organic, Solubility, Quantum, Maxwell, Equation Balancer, **VSEPR 3D**, McCabe–Thiele, Reaction Pathway, HX & Pipe Flow (IAPWS-97 Steam Table + Haaland/Colebrook–White), FT-IR / ¹H-NMR, Enzyme Kinetics, Phase Diagram, Polymer/Crystal, GHS Bench Safety, Lab Notebook, Curve Fitting (`OriginLab`-style), 2D Structure & SMILES (`ChemDraw`-style), and Scenario Optimizer (`Aspen`-style).
- **Periodic Table Encyclopedia Pro v2 (`js/labs/ptable-pro.js` + `ptable-v12.js`):**
  - Individual bilingual records (`data/elements_118.json`) for all **118 elements** (English + Arabic names, shells, phase at 298.15 K, radioactivity, PubChem links).
  - 5 tabs per element: **Overview & Bohr**, **Safety & Reactivity**, **Isotopes & Uses**, **Trends Chart**, and **Code (6 Languages)**.
  - Aufbau subshell configs with real ground-state exceptions (`Cr`, `Cu`, `Ag`, `Pt`, `Au`, `La`, `Gd`, `U`, etc.).
  - 9 instant highlight filters, **Pin A vs B** comparison table + visual bar chart SVG, **Element Card PNG (1200×640)** export, and JSON / 118-element CSV exports.
- **Multi-Language Periodic Table Libraries Hub (`docs/ptable_libraries.html`):** Searchable, bilingual catalog of **21 open-source libraries across 9 languages** (`Python`, `JavaScript`, `R`, `Julia`, `Rust`, `Go`, `Java`, `C++`, `C#/.NET`).
- **Global Quick Jump (`Ctrl + K`):** Instant search across all 32 labs, 118 elements (English & Arabic names), documentation pages, and theme toggle (`js/labs/cmd-palette.js`).
- **Hybrid Chemical Database (`docs/database.html`):** 100 curated offline compounds + 12 engineering fluids + 16 IR/NMR bands + 7 safety rules + **live PubChem PUG-REST API** lookup (100M+ compounds) with auto-caching.
- **Performance & Mobile Turbo Mode:**
  - Interactive real chemical molecule background (`Benzene`, `Water`, `Ethanol`, `Toluene`, `Acetone`, etc.) that reacts only over empty background space on desktop — and draws **once statically (0% CPU)** on mobile/touch devices.
  - On-demand **VSEPR 3D** rotation loop (`startVseprSpin()` / `stopVseprSpin()`, 0% CPU when inactive or tab hidden).
  - Removed heavy `backdrop-filter: blur()` and `shadowBlur` bottlenecks for smooth scrolling.
- **Python Companion Ecosystem (`python/`):**
  - `python/requirements.txt` (22 scientific libraries), `python/space_amr_bridge.py`, `python/ptable_requirements.txt`, and `python/ptable_ecosystem.py`.

---

## v2.0 / v2.1 Pro Suite (`#saV2Dock`)
- **`🏭 Flowsheet EOS` (`js/labs/flowsheet-v2.js`):** Connected 5-stream plant balance (`Feed → Pump → HX → CSTR → Flash`) with real **Peng–Robinson cubic EOS** compressibility solver and CSV export.
- **`🐍 Python WASM` (`js/labs/pyodide-lab.js`):** Lazy-loaded Pyodide in-browser Python runtime (`0 KB` startup cost) with 5 chemistry starter scripts.
- **`🧮 Step Solver` (`js/labs/step-solver.js`):** Complete numbered worked derivations for weak acid pH, Gibbs/K, 1st-order kinetics, HX LMTD/Area, and CSTR vs PFR sizing.
- **`💾 Save / Load Workspace` (`js/labs/v2-polish.js`):** Portable JSON session backup/restore + crisp Light Mode styling for all v2.0 modals.

## Verification & Local Run
Run all **16 automated Node.js CI test suites** and verify the 118-element database in one command:
```bash
python3 scripts/build_single_file.py
```

Or run the Python ecosystem checker locally / on Google Colab:
```bash
pip install -r python/ptable_requirements.txt
python3 python/ptable_ecosystem.py
```

## Offline Cache
Service Worker cache version: **`space-amr-v29`** (`sw.js`).  
After updating locally, press **`Ctrl + Shift + R`** to refresh cached assets.

## License
Released under the [MIT License](LICENSE).
