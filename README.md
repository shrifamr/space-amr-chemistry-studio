# Space Amr v4.1.0 — Free Offline Chemistry & Chemical Engineering Studio

**Space Amr** is a fast, offline-first (**0% idle CPU**, pure CSS + SVG, zero background `<canvas>` loops) Chemistry & Chemical Engineering studio giving students, researchers, and engineers **commercial-grade features for free**.

- **31 Interactive Labs** + **16 Pro Tools** + **100** Offline Compounds + **118** Bilingual (EN/AR) Elements
- **Zero-lag Dark & Light Mode** · **Mobile Bottom Sheet (`<= 640px`)** · **Full EN / عربي Toggle**
- **Shortcuts:** `Ctrl + K` Quick Jump · `Esc` close · **`⬇ Download SVG`** inside every chart modal

## ⚡ Pro Tools Studio (16 Free Tools)

| Category | Tool | Alternative / Role |
| --- | --- | --- |
| 📊 Data & Spectra | **Curve Fitter** | OriginLab / Prism — Linear, Quad, Exp, Power regression, R², RMSE & SVG |
| 📊 Data & Spectra | **IR & ¹H NMR** | MestReNova — FT-IR transmittance & ¹H NMR `n+1` multiplets |
| 📊 Data & Spectra | **Analytical Suite** | Titration curves, HPLC/GC resolution ($R_s$) & Solubility/$K_{sp}$ |
| 📊 Data & Spectra | **MS & ELN Pro** | Isotope MS (`M, M+1, M+2`) + Printable ELN with Import/Export JSON |
| 🏭 Process & ChemE | **Distillation** | Aspen Plus — McCabe–Thiele, `Rmin / R`, Fenske `Nmin` & feed tray |
| 🏭 Process & ChemE | **Reactor & HX** | HYSYS / HTRI — CSTR/PFR Levenspiel & Shell-Tube LMTD |
| 🏭 Process & ChemE | **Thermo / VLE / Pipe** | `ΔG(T)` Van 't Hoff, Antoine-Raoult `Txy` & Colebrook `ΔP`/Pump kW |
| 🏭 Process & ChemE | **Flowsheet EOS** | 5-stream plant (`Feed → Pump → HX → CSTR → Flash`) Peng–Robinson |
| 🧮 Solvers & Lab | **Math & Balance** | Exact `BigInt` RREF equation balancer, custom masses, excess remaining, RK4 ODE |
| 🧮 Solvers & Lab | **Python Lab** | No-Code templates (8) + Offline Instant Run + lazy Pyodide WASM |
| 🧮 Solvers & Lab | **Step Solver** | Worked derivations for pH, Gibbs, Kinetics, HX & Reactors |
| 🧮 Solvers & Lab | **Formula Lab** | Recursive brackets & hydrates MW parser (`CuSO4·5H2O`), mass % |
| 🧮 Solvers & Lab | **Solution Prep** | Conc. acid/base dilution, purity weighing & recipes |
| 🧮 Solvers & Lab | **Buffer & Units** | Henderson–Hasselbalch buffers + ChemE unit converter |
| 🧮 Solvers & Lab | **SDS & Report** | 16 GHS reagent safety cards + printable full session report |
| 🧮 Solvers & Lab | **Constants** | 12 fundamental physical constants with one-click copy |

## Verification

```bash
python3 scripts/build_single_file.py
```

Runs all **28 automated Node.js test suites** and verifies all **118 elements** & **47 PWA assets**.
