# Changelog — Space Amr

## v2.5.0 — PWA Offline Integrity Audit (`space-amr-v29`)
### Added & Verified
- `tests/pwa_audit_test.js` (16th CI test suite): verifies **every single asset listed in `sw.js`** and **every `<script src>` in `index.html`** exists on disk with zero duplicates.
- Updated `README.md` badge to **`CI 16/16 Passing`**.

## v2.4.0 — Smooth Collapsible Pro Tools Drawer (`space-amr-v28`)
### Added & Improved
- `js/labs/dock-smooth.js`: Collapsed 7 floating pills into one sleek **`⚡ Pro Tools`** toggle drawer for clean mobile & desktop UX.
- Global **`Esc`** key closes the drawer and any open Pro Suite modal.
- Added direct entries for all 5 Pro Tools inside **`Ctrl + K` Quick Jump**.

## v2.3.0 — Bench Solution Prep & Concentrated Reagents (`space-amr-v27`)
### Added
- `js/labs/lab-prep.js` + `tests/lab_prep_test.js`: Concentrated acid/base prep (`HCl`, `H₂SO₄`, `HNO₃`, `H₃PO₄`, `CH₃COOH`, `NH₃`, `NaOH`), purity-adjusted solid weighing, `C₁V₁ = C₂V₂` dilution, and copyable lab bench recipes.

## v2.2.0 — Formula Lab (`space-amr-v26`)
### Added
- `js/labs/stoich-engine.js` + `tests/stoich_engine_test.js`: Recursive formula parser with nested brackets & hydrates (`Ca(OH)2`, `CuSO4·5H2O`, `K4[Fe(CN)6]`), exact molar mass, mass % bar chart, moles, and molecules converter.

## v2.1.0 — Workspace Save/Load & Light Mode Pro Suite (`space-amr-v25`)
### Added
- `js/labs/v2-polish.js`: Portable **Save / Load Workspace JSON**, last-opened-lab memory, and full **Light Mode** styling for Flowsheet EOS, Python WASM, and Step Solver modals.
- `tests/workspace_v21_test.js` (13th CI test suite).

## v2.0.0 — Flagship Engineering Engines (`space-amr-v24`)
### Added
- `js/labs/flowsheet-v2.js`: Connected 5-stream plant balance (`Feed → Pump → HX → CSTR → Flash`) with real **Peng–Robinson cubic EOS** solver, SVG flowsheet, and CSV export.
- `js/labs/pyodide-lab.js`: Lazy-loaded **Pyodide WASM** in-browser Python lab with 5 chemistry starters.
- `js/labs/step-solver.js`: **Step-by-Step Worked Problem Solver** (pH ICE table, Gibbs/K, kinetics, LMTD, CSTR/PFR) with copy & print support.
- `js/labs/v2-dock.js`: Compact bottom-left Pro Suite launcher dock (`#saV2Dock`).
- Added 3 CI suites (`flowsheet_v2_test.js`, `step_solver_test.js`, `pyodide_lab_test.js`).

## v1.2.0 — Bilingual Periodic Table, Element Cards & Mobile Turbo (`space-amr-v23`)
### Added
- `data/elements_118.json`: Individual bilingual records (English + Arabic names, phase at 298.15 K, radioactivity, PubChem URL) for all 118 IUPAC elements.
- `js/labs/ptable-v12.js`: One-click **Element Card PNG (1200×640)** export, **EN / عربي** toggle for Periodic Table Pro tabs, and **Pin A vs B** visual SVG comparison bar chart.
- Arabic element name search in **`Ctrl + K` Quick Jump** (`js/labs/cmd-palette.js`).
- Bilingual **EN / عربي** toggle (`RTL/LTR`) in `docs/ptable_libraries.html`.
- `scripts/build_single_file.py`: Single-command repository verifier for all 118 elements and 9 JS test suites.
- `tests/elements_118_test.js` (9th CI test suite).

### Performance & Polish
- **Mobile Turbo Mode (`css/styles.css` & `chem-bg.js`):** Static single-pass molecule background (`0% CPU` during scroll) on mobile/touch devices (`≤ 860px` or `pointer: coarse`), removed remaining `backdrop-filter: blur()` and `filter: drop-shadow`, added `touch-action: manipulation` and `content-visibility: auto`.
- **Desktop Background Polish (`chem-bg.js`):** Removed `ctx.shadowBlur` and heavy card blurs for smooth 60fps; interactive real molecules (`Benzene`, `Water`, `Ethanol`, `Toluene`, `Acetone`, etc.) react strictly over empty background space (never over buttons/cards/inputs).
- **On-Demand VSEPR 3D Spin (`js/app.js`):** Refactored `spinLoop` to `startVseprSpin()` / `stopVseprSpin()` so it consumes `0% CPU` when outside the VSEPR lab, paused, dragging, or when the tab is hidden.
- Fixed Light Mode contrast on VSEPR 3D element legend pills (`Be`, `Cl`, etc.) and Lone Pair badges.
- Updated PWA Service Worker cache to **`space-amr-v23`**.

## v1.1.0 — Periodic Table Encyclopedia Pro v2 & Global Quick Jump
### Added
- `js/labs/ptable-pro.js`: 5 interactive element tabs, Bohr atom SVG, Aufbau subshells with real ground-state exceptions, isotopes, toxicity meter (1–5), GHS signal, reactivity/incompatibilities, Pauling EN trends SVG, 9 highlight filters, JSON/CSV exports, and element-specific code snippets in 6 languages.
- `docs/ptable_libraries.html`: Searchable hub of **21 open-source periodic table libraries across 9 languages**.
- `python/ptable_requirements.txt` & `python/ptable_ecosystem.py`.
- `js/labs/cmd-palette.js` (`Ctrl + K` Quick Jump across 32 labs, 118 elements, docs, and theme toggle).

## v1.0.0 — Initial Public Release
- 32 interactive Chemistry & Chemical Engineering labs, hybrid offline + live PubChem database, Phases 1–4 open-source enhancements (`.XYZ`/`.MOL`/`.PDB`, Math Pro, IAPWS-97 steam table, GHS safety), Python companion bridge (`22` libraries), Light/Dark themes, and CI test suites.
