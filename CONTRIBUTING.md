# Contributing to Space Amr

Thank you for helping improve **Space Amr**!

## Quick Start
1. Fork and clone the repository.
2. Run a local server:
   ```bash
   python3 -m http.server 8000
   ```
3. Make your changes inside `css/`, `js/`, `data/`, or `docs/`.
4. Run the automated smoke tests before opening a Pull Request:
   ```bash
   node tests/smoke_test.js
   ```

## Adding Offline Data
- Compounds live in `data/compounds.json` (include `name`, `formula`, `cas`, `mw`, `smiles`, `category`, `hazards`).
- Engineering fluids live in `data/fluids.json`.
- Spectral reference bands live in `data/spectra_ref.json`.
- Chemical mixing rules live in `data/compatibility.json`.
