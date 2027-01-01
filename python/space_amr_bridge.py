#!/usr/bin/env python3
"""
Space Amr — Local Python Chemistry Bridge
Checks which optional open-source Python chemistry libraries are installed,
and validates/summarizes the shared data/*.json databases.
"""
import importlib.util
import json
from pathlib import Path

LIBS = {
    "numpy": "Numerical arrays & linear algebra",
    "scipy": "Curve fitting, ODEs & optimization",
    "sympy": "Symbolic equations & exact algebra",
    "pandas": "CSV / lab datasets & tables",
    "matplotlib": "Publication-grade scientific plots",
    "rdkit": "Cheminformatics, SMILES & 2D/3D descriptors",
    "pubchempy": "PubChem API client (100M+ compounds)",
    "py3Dmol": "Interactive 3D molecular visualization",
    "ase": "Atomic Simulation Environment (.xyz/.pdb)",
    "CoolProp": "High-accuracy thermophysical fluid properties",
    "iapws": "IAPWS-IF97 steam & water tables",
    "thermo": "Thermodynamics & VLE phase equilibria",
    "chemicals": "Chemical engineering correlations & data",
    "cantera": "Chemical kinetics, reactors & combustion",
    "chempy": "Chemical balancing, kinetics & equilibria",
    "Bio": "Biopython (sequences & biochemistry)",
    "pymatgen": "Crystal lattices, XRD & materials science",
    "pyscf": "Quantum chemistry, HF/DFT electronic structure",
    "openbabel": "Universal chemical file format conversion",
    "MDAnalysis": "Molecular dynamics trajectory analysis",
    "pyomo": "Industrial process optimization & scheduling",
    "pint": "Strict physical units & dimensional analysis",
}

def main():
    print("=== Space Amr Python Companion Check ===")
    installed = 0
    for mod, desc in LIBS.items():
        ok = importlib.util.find_spec(mod) is not None
        if ok:
            installed += 1
        mark = "OK " if ok else "---"
        print(f" [{mark}] {mod:12s} | {desc}")
    print(f"\nInstalled: {installed} / {len(LIBS)} libraries.")

    data_dir = Path(__file__).resolve().parent.parent / "data"
    if data_dir.exists():
        print("\n=== Shared Offline JSON Databases ===")
        for fn in ["compounds.json", "fluids.json", "spectra_ref.json", "compatibility.json"]:
            p = data_dir / fn
            if p.exists():
                obj = json.loads(p.read_text(encoding="utf-8"))
                count = len(obj) if isinstance(obj, list) else sum(len(v) for v in obj.values() if isinstance(v, list))
                print(f" - {fn:20s}: {count} records")

if __name__ == "__main__":
    main()
