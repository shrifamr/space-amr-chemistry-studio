#!/usr/bin/env python3
"""Space Amr — Periodic Table Python Ecosystem Checker & Demo."""
import importlib
import json

LIBS = [
    ("mendeleev", "Isotopes, oxidation states, ionization energies, radii, SQLite DB"),
    ("periodictable", "Mass, density, neutron/X-ray scattering lengths, formula parser"),
    ("pymatgen", "Element/Species, crystal radii, phase diagrams"),
    ("ase", "Atomic masses, covalent/vdW radii, reference crystal structures"),
    ("chempy", "Formula parser, molar mass, stoichiometry balancing"),
    ("rdkit", "C++ PeriodicTable: exact mass, valence lists, Rvdw, Rcov"),
    ("elements", "Lightweight pure-Python element constants"),
    ("chemicals", "Chemical engineering properties, IUPAC weights & CAS lookup"),
]

def check_ecosystem():
    status = []
    for mod, desc in LIBS:
        try:
            importlib.import_module(mod)
            status.append((mod, True, desc))
        except Exception:
            status.append((mod, False, desc))
    installed = sum(1 for _, ok, _ in status if ok)
    print(f"Space Amr Periodic Table Python Ecosystem: {installed} / {len(LIBS)} installed")
    for mod, ok, desc in status:
        print(f"  [{'OK' if ok else '--'}] {mod:15s} — {desc}")
    return installed

if __name__ == "__main__":
    check_ecosystem()
