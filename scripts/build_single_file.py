#!/usr/bin/env python3
"""Space Amr v4.1.0 — Automated Repository Verification & Single-File Check."""
import os, json, subprocess, sys

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    els = json.load(open(os.path.join(root, "data/elements_118.json"), encoding="utf-8"))
    assert len(els) == 118, f"Expected 118 elements, got {len(els)}"
    tests_dir = os.path.join(root, "tests")
    for t in sorted(os.listdir(tests_dir)):
        if t.endswith(".js"):
            r = subprocess.run(["node", os.path.join("tests", t)], cwd=root, capture_output=True, text=True)
            print(f"tests/{t:25s} rc:{r.returncode} | {r.stdout.strip()}")
            if r.returncode != 0:
                print(r.stderr, file=sys.stderr)
                sys.exit(r.returncode)
    print("OK: Space Amr v4.1.0 verification complete (118 elements + all JS test suites green).")

if __name__ == "__main__":
    main()
