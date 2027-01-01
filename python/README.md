# Space Amr — Python Companion Ecosystem

**Space Amr** runs 100% in the browser on GitHub Pages (zero backend required).  
For heavy research, batch simulations, and Jupyter notebooks, this folder provides the **exact Python scientific stack** that maps to our 32 interactive web labs:

| Space Amr Web Lab(s) | Python Library | Purpose |
| :--- | :--- | :--- |
| **2D Draw & SMILES Pro** | `rdkit`, `pubchempy` | Canonical SMILES, fingerprints, conformers, PubChem queries |
| **VSEPR 3D Studio** | `py3Dmol`, `ase`, `rdkit` | 3D molecular geometry optimization (MMFF/UFF) & `.xyz/.mol/.pdb` I/O |
| **OmniSolver & Balancer** | `chempy`, `sympy` | Exact stoichiometric matrices, redox, equilibria & symbolic math |
| **Curve Fit & CSV Lab** | `scipy`, `numpy`, `pandas`, `matplotlib` | Nonlinear regression (`curve_fit`), residuals, statistical diagnostics |
| **HX & Pipe Flow / Real Gas** | `CoolProp`, `iapws`, `thermo`, `chemicals` | Full IAPWS-97 steam tables, Peng–Robinson/SRK EOS, fluid properties |
| **Kinetics / Reactor / Pathway** | `cantera`, `scipy`, `chempy` | Chemical reactor networks (CSTR/PFR), Arrhenius & mechanism ODEs |
| **Enzyme Kinetics (`biochem`)** | `biopython`, `scipy` | Sequence/bio tools & Michaelis–Menten parameter estimation |
| **Polymer & Crystal (`materials`)** | `pymatgen`, `ase` | Crystal lattices, Miller indices, XRD diffraction patterns |

## Quick Start

```bash
pip install -r python/requirements.txt
python3 python/space_amr_bridge.py
```

## Note on GitHub Pages
GitHub Pages hosts **static files only** (HTML, CSS, JS, JSON). Python scripts run **locally** (or in Google Colab / Jupyter / Binder) and can export `.json`, `.xyz`, `.mol`, or `.csv` files directly into Space Amr's web labs!
