# Changelog — Space Amr

## v1.1 — Bilingual Periodic Table, Element Cards & Mobile Turbo (`space-amr-v23`)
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

## v1.0.0 — Initial Public Release
- 32 interactive Chemistry & Chemical Engineering labs, hybrid offline + live PubChem database, Phases 1–4 open-source enhancements (`.XYZ`/`.MOL`/`.PDB`, Math Pro, IAPWS-97 steam table, GHS safety), Python companion bridge (`22` libraries), Light/Dark themes, and CI test suites.
