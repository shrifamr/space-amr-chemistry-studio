# Changelog — Space Amr

## v3.3.0 — Mobile Bottom Sheet, Organized Pro Tools & Clean Docs
- Upgraded `js/labs/dock-smooth.js` into a **3-category organized Pro Tools drawer** (`Data, Spectra & Lab`, `Process & ChemE`, `Solvers & Studio`) with **live search filter**.
- Added **mobile bottom-sheet layout** (`<= 640px`), safe-area bottom inset padding, touch-friendly `44px` buttons, backdrop click-to-close, and responsive modal sizing.
- Rewrote `README.md` with a clean Pro Tools comparison table, shortcuts, and verification instructions.
- Bumped Service Worker cache to `space-amr-v38`.

## v3.2.0 — Spectroscopy & Process Sizing Pro Pack
- Added **IR & ¹H NMR Studio** (`js/labs/spectra-lab.js`, free MestReNova/ACD Labs alternative) with FT-IR transmittance SVG and ¹H NMR `n+1` multiplet splitting.
- Added **Reactor & HX Pro** (`js/labs/reactor-hx-lab.js`, free HYSYS/HTRI alternative) with CSTR/PFR Levenspiel plot and LMTD heat exchanger designer.
- Wired all v3.1 + v3.2 Pro Tools into **Quick Jump (`Ctrl+K`)**.
- Added `tests/spectra_lab_test.js` (5/5) and `tests/reactor_hx_test.js` (5/5).

## v3.1.0 — Paid-Grade Pro Tools (Batch 1)
- Added **Curve Fitter Studio** (`js/labs/curve-fitter.js`, free OriginLab/Prism alternative).
- Added **McCabe–Thiele Distillation Designer** (`js/labs/distillation-lab.js`, free Aspen Plus alternative).
- Added **Mass Spec & ELN Pro** (`js/labs/ms-eln-lab.js`, free ChemDraw MS + Benchling alternative).
- Added `tests/curve_fitter_test.js` (6/6), `tests/distillation_lab_test.js` (6/6), and `tests/ms_eln_test.js` (6/6).

## v3.0.0 — Beginner-Friendly No-Code + Pro Python Studio
- Upgraded `js/labs/pyodide-lab.js` with **8 chemistry templates**, live parameter-to-code generator, **Instant Run (Offline)** JS engine, lazy Pyodide WASM loader, and EN+AR error translator.
- Upgraded `tests/pyodide_lab_test.js` to 7/7 tests.
