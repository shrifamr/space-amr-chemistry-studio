# Space Amr

**Version:** v1.1.0

**Live website:** [Open Space Amr](https://shrifamr.github.io/space-amr-chemistry-studio/)

![Space Amr Banner](preview.svg)

An offline-first **Chemistry & Chemical Engineering Studio** featuring **32 live interactive labs**, OmniSolver Pro, 3D VSEPR Studio, 2D Structure & SMILES Editor, OriginLab-style Curve Fitting, MestReNova-style FT-IR/¹H-NMR Pro, and Aspen-style Scenario Optimization — engineered as a clean, modular multi-file web app ready for GitHub Pages.

## Project Structure

```text
space-amr/
├── index.html                 # Main studio shell (32 Live Labs)
├── css/
│   └── styles.css             # Steel Slate theme (Dark/Light + Responsive + Print)
├── js/
│   ├── db-loader.js           # Offline JSON database loader & cache
│   └── app.js                 # Simulation engines, OmniSolver & Pro Lab Suite
├── data/
│   ├── compounds.json         # 30 curated compounds (CAS, MW, BP/MP, pKa, SMILES)
│   ├── fluids.json            # 12 engineering fluids (ρ, μ, Cp, k, Pr)
│   ├── spectra_ref.json       # FT-IR & ¹H-NMR reference bands
│   └── compatibility.json     # Chemical mixing incompatibility rules
├── docs/
│   └── guide.html             # Documentation & key engineering equations
├── tests/
│   └── smoke_test.js          # Automated syntax, JSON & HTML integrity checks
├── .github/workflows/ci.yml   # GitHub Actions CI workflow
├── manifest.json              # PWA manifest
├── sw.js                      # Offline Service Worker (v2)
└── preview.svg                # Repository banner
```

## Highlights

- **32 Live Interactive Labs** spanning Physical, Analytical, Organic, Process/Chemical Engineering, Biochemistry, Materials, and Lab Safety.
- **Universal Pro Lab Suite** on every lab: `Chart PNG`, `Share State Link` (URL hash), `Sensitivity Sweep` (+ CSV export), and `Print Lab Sheet`.
- **OriginLab-style Curve Fitting** (`Linear`, `Poly 2/3`, `Exp`, `Power`, `Arrhenius`, nonlinear `Michaelis–Menten`) with R², Adj. R², RMSE, residuals, and error bars.
- **ChemDraw-style 2D Editor & SMILES** with ring templates, live MW/LogP/TPSA/Lipinski descriptors, and `.SVG` / `.MOL` export.
- **MestReNova-style Spectral Pro** with Overlay mode, XY/CSV instrument trace import, and ¹H-NMR integration/multiplicity table.
- **Aspen-style Scenario Optimizer** comparing A/B/C CSTR vs PFR designs with safety-constrained auto-optimization and HTML report export.

## Run Locally

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## Run Automated Tests

```bash
node tests/smoke_test.js
```

## Python Companion Ecosystem

See [`python/README.md`](python/README.md) and [`python/requirements.txt`](python/requirements.txt) for the full mapping of open-source Python chemistry libraries (`rdkit`, `CoolProp`, `iapws`, `cantera`, `chempy`, `thermo`, `ase`, `pymatgen`, `biopython`, `scipy`, `sympy`) to Space Amr's 32 labs.
