const assert = require('assert');
const M = require('../js/labs/mol-io.js');

// Test 1: XYZ parse + automatic bond perception (Water)
const waterXYZ = `3
Water
O  0.000  0.000  0.000
H  0.757  0.586  0.000
H -0.757  0.586  0.000`;
const w = M.parseXYZ(waterXYZ);
assert.strictEqual(w.atoms.length, 3, 'Water atoms');
assert.strictEqual(w.bonds.length, 2, 'Water covalent bonds perceived');
const wd = M.computeDescriptors(w.atoms, w.bonds);
assert(Math.abs(wd.mw - 18.015) < 0.02, `Water MW got ${wd.mw}`);

// Test 2: MOL V2000 round-trip
const molStr = M.toMOL(w.atoms, w.bonds, 'Water');
const w2 = M.parseMOL(molStr);
assert.strictEqual(w2.atoms.length, 3, 'MOL round-trip atoms');
assert.strictEqual(w2.bonds.length, 2, 'MOL round-trip bonds');

// Test 3: PDB parser (simple HETATM Ethanol oxygen + carbons)
const pdb = `HEADER    ETHANOL
HETATM    1  C1  ETOH    1       0.000   0.000   0.000  1.00  0.00           C
HETATM    2  C2  ETOH    1       1.520   0.000   0.000  1.00  0.00           C
HETATM    3  O1  ETOH    1       2.050   1.310   0.000  1.00  0.00           O`;
const et = M.parsePDB(pdb);
assert.strictEqual(et.atoms.length, 3, 'PDB atoms');
assert.strictEqual(et.bonds.length, 2, 'PDB perceived bonds');
const ed = M.computeDescriptors(et.atoms, et.bonds, true);
assert.strictEqual(ed.formula, 'C2H6O', `Ethanol formula got ${ed.formula}`);
assert(Math.abs(ed.mw - 46.069) < 0.02, `Ethanol MW got ${ed.mw}`);
assert.strictEqual(ed.ihd, 0, 'Ethanol IHD');
assert.strictEqual(ed.lipinskiPass, true, 'Ethanol Lipinski');

console.log('PASS: 6 / 6 Phase 1 cheminformatics (XYZ/MOL/PDB + descriptors) unit tests verified.');
