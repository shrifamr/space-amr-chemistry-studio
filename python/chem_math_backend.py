#!/usr/bin/env python3
"""Space Amr v3.5 — Optional Python Chemistry & Math Backend Companion.

Uses SymPy/ChemPy/SciPy/NumPy when installed to solve chemical equation balancing,
ODE kinetics, root finding, and unit-safe calculations.
"""
from __future__ import annotations

def demo_summary() -> dict:
    available = {}
    for pkg in ("sympy", "numpy", "scipy", "chempy", "pint", "pandas", "matplotlib", "cantera", "CoolProp"):
        try:
            __import__(pkg)
            available[pkg] = True
        except Exception:
            available[pkg] = False
    return available

if __name__ == "__main__":
    print("Space Amr v3.5 Python Backend Environment:")
    for pkg, ok in demo_summary().items():
        print(f"  - {pkg:12s}: {'installed' if ok else 'not installed (pip install ' + pkg + ')'}")
