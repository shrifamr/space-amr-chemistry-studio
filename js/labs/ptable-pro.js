// Space Amr — Periodic Table Encyclopedia Pro v2 (js/labs/ptable-pro.js)
// Complete 118-element scientific encyclopedia: Bohr SVG, Aufbau subshells (with exceptions),
// isotopes, reactivity, incompatibilities, toxicity/GHS, trends SVG, heatmap filters,
// A-vs-B comparison, JSON/CSV export, and multi-language code snippets across 9 languages.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPACE_AMR_PTPRO = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  const CAT_PROFILES = {
    'Alkali metal': {
      tox: 'Moderate–High (corrosive)', toxLevel: 3, signal: 'DANGER',
      ox: '+1', block: 's', crystal: 'BCC (Body-Centered Cubic)',
      reacts: 'Water (violently → H₂ + heat), Halogens (→ ionic salts), Oxygen (→ oxides/peroxides), Dilute acids',
      avoid: 'Water, Acids, Halogens, Chlorinated solvents, Moisture/Air (store under mineral oil or argon)',
      safety: 'Handle under inert oil/argon with dry forceps and face shield. Never use water extinguishers (use Class D).',
      uses: 'Heat-transfer fluids, synthesis reducing agents, vapor lamps, batteries (Li), atomic clocks (Cs).',
      bio: 'Na⁺ & K⁺ essential electrolytes; others non-essential or toxic in high doses.'
    },
    'Alkaline earth': {
      tox: 'Low–Moderate (Be is Extreme)', toxLevel: 2, signal: 'WARNING',
      ox: '+2', block: 's', crystal: 'HCP / FCC / BCC',
      reacts: 'Acids (→ H₂), Oxygen (burning), Halogens, Steam/hot water (Ca, Sr, Ba with cold water)',
      avoid: 'Strong acids (rapid H₂ gas), Halogens, Oxidizers (finely divided Mg dust is flammable)',
      safety: 'Avoid dust inhalation; dry storage. Use Class D extinguisher for burning Mg/Ca.',
      uses: 'Lightweight alloys (Mg), construction/lime (Ca), pyrotechnics (Sr, Ba), X-ray windows (Be).',
      bio: 'Mg²⁺ & Ca²⁺ essential for ATP, enzymes, bones, and muscle signaling; Be & Ba are toxic.'
    },
    'Transition metal': {
      tox: 'Low–Moderate (Cr(VI), Cd, Hg High)', toxLevel: 2, signal: 'WARNING',
      ox: '+2, +3 (variable)', block: 'd', crystal: 'FCC / BCC / HCP',
      reacts: 'Strong acids (most), Halogens (heated), Oxygen (forms oxide films/corrosion)',
      avoid: 'Strong oxidizers with metal powders, Concentrated HNO₃/aqua regia (dissolves noble/late metals)',
      safety: 'Most bulk metals are safe; wear respirator for metal fumes/powders and check specific salt toxicity.',
      uses: 'Structural alloys, industrial catalysis, electronics, magnets, pigments, aerospace coatings.',
      bio: 'Fe, Cu, Zn, Mn, Co, Mo are essential trace cofactors; Hg, Cd, Cr(VI) are toxic.'
    },
    'Post-transition metal': {
      tox: 'Moderate–High (Pb, Tl, Hg Extreme)', toxLevel: 3, signal: 'DANGER',
      ox: '+2, +3, +4', block: 'p', crystal: 'FCC / Tetragonal / Rhombohedral',
      reacts: 'Acids & strong bases (Al, Zn, Sn, Pb amphoteric), Halogens, Sulfur',
      avoid: 'Strong acids/bases (rapid exothermic H₂), Strong oxidizers with fine powders',
      safety: 'Check heavy-metal regulations and avoid skin contact/ingestion for soluble salts.',
      uses: 'Packaging & aerospace (Al), semiconductors (Ga, In), solder (Sn, Bi), radiation shielding (Pb).',
      bio: 'Generally non-essential; Pb, Tl, and some Bi/In compounds pose heavy-metal toxicity.'
    },
    'Metalloid': {
      tox: 'Moderate (As/Sb/Te High)', toxLevel: 3, signal: 'WARNING',
      ox: '-3, +3, +4, +5', block: 'p', crystal: 'Diamond Cubic / Rhombohedral',
      reacts: 'Halogens, Strong bases (Si, B, Ge), Oxidizing acids (As, Sb)',
      avoid: 'Strong oxidizers, Halogens, Acids with arsenides/antimonides (toxic hydrides)',
      safety: 'Handle fine dusts inside a fume hood with gloves.',
      uses: 'Semiconductors & solar PV (Si, Ge, Te), borosilicate glass (B), flame retardants (Sb).',
      bio: 'B and Si have trace roles in plants/connective tissue; As, Sb, Te are toxic.'
    },
    'Nonmetal': {
      tox: 'Low–Moderate (varies widely)', toxLevel: 1, signal: 'WARNING',
      ox: '-4 to +6', block: 'p', crystal: 'Molecular / Covalent Network',
      reacts: 'Metals, Oxygen, Hydrogen, Halogens (forms covalent compounds)',
      avoid: 'Strong oxidizers (with C, S, P), Strong reducing agents (with O₂)',
      safety: 'Use ventilation for gases/vapors and keep combustible nonmetals away from ignition.',
      uses: 'Basis of organic chemistry (C, H, N, O), fertilizers & acids (P, S, N), polymers, fuels.',
      bio: 'C, H, N, O, P, S make up >96% of living biomass; Se is an essential trace element.'
    },
    'Halogen': {
      tox: 'High–Extreme (corrosive oxidizers)', toxLevel: 4, signal: 'DANGER',
      ox: '-1 (plus +1 to +7)', block: 'p', crystal: 'Orthorhombic Molecular',
      reacts: 'Metals (→ halides), Hydrogen (explosive for F₂/Cl₂), Water, Organic compounds, Bases',
      avoid: 'Ammonia (explosive/toxic chloramines), Reducing agents, Alkali metals, Organics/Flammables',
      safety: 'Mandatory fume hood, acid-gas respirator/gloves, secondary containment. Extreme inhalation hazard.',
      uses: 'Disinfection & PVC (Cl), fluoropolymers & toothpaste (F), flame retardants (Br), antiseptics (I).',
      bio: 'Cl⁻ essential electrolyte; I essential for thyroid hormones; F₂/Cl₂/Br₂ elemental gases are acutely toxic.'
    },
    'Noble gas': {
      tox: 'Low (Simple asphyxiant; Rn radioactive)', toxLevel: 1, signal: 'CAUTION',
      ox: '0 (rare Xe/Kr fluorides)', block: 'p', crystal: 'FCC (when solid)',
      reacts: 'Virtually inert (Xe & Kr react only with strong fluorinating agents like F₂)',
      avoid: 'Confined spaces without O₂ monitoring (asphyxiation risk); pressurized cylinder shock',
      safety: 'Secure compressed cylinders and monitor room O₂ levels when venting large volumes.',
      uses: 'Cryogenics & MRI cooling (He), welding shielding (Ar), lighting/lasers (Ne, Kr, Xe).',
      bio: 'Biologically inert except radon (Rn), which is radioactive and causes lung cancer risk.'
    },
    'Lanthanide': {
      tox: 'Low–Moderate', toxLevel: 2, signal: 'WARNING',
      ox: '+3 (also +2, +4)', block: 'f', crystal: 'HCP / DHCP',
      reacts: 'Oxygen (tarnishes), Water (slowly, faster warm → H₂), Acids, Halogens',
      avoid: 'Strong oxidizers, Halogens, Moisture for reactive metal shavings',
      safety: 'Store under oil or inert gas for reactive metals; avoid inhaling oxide dusts.',
      uses: 'NdFeB magnets (Nd, Dy), LEDs/phosphors (Eu, Tb), catalytic cracking (La, Ce), lasers (Er, Yb).',
      bio: 'Low natural biological role; Gd complexes widely used as MRI contrast agents.'
    },
    'Actinide': {
      tox: 'Extreme (Radioactive + heavy metal)', toxLevel: 5, signal: 'DANGER',
      ox: '+3, +4, +5, +6', block: 'f', crystal: 'Complex / Orthorhombic / FCC',
      reacts: 'Oxygen (pyrophoric powders), Acids, Halogens, Water (steam)',
      avoid: 'Unshielded handling, Air/moisture with fine powders, Criticality geometry (U-235, Pu-239)',
      safety: 'Licensed radiological facility ONLY. Strict shielding, alpha/gamma monitoring, and contamination control.',
      uses: 'Nuclear power/fuels (U, Th, Pu), smoke detectors (Am-241), RTG space power (Pu-238).',
      bio: 'No biological role; radiotoxic and chemically nephrotoxic heavy metals.'
    }
  };

  const OVERRIDES = {
    1: { ox: '-1, +1', tox: 'Low (Flammable gas — asphyxiant)', toxLevel: 2, signal: 'DANGER', reacts: 'O₂ (explosive ignition), Halogens (F₂/Cl₂ explosive), Oxidizers', avoid: 'Air/O₂ + ignition, F₂, Cl₂, Strong oxidizers, Heat/static sparks', safety: 'Keep away from flames/sparks; leak-check connections; ground cylinders.', uses: 'Ammonia synthesis (Haber–Bosch), petroleum refining, fuel cells, hydrogenation.', bio: 'Essential constituent of water and all organic molecules.' },
    2: { tox: 'Low (Simple asphyxiant)', toxLevel: 1, signal: 'CAUTION', reacts: 'Completely inert under all normal conditions', avoid: 'Confined spaces (displaces O₂); high-pressure cylinder misuse', safety: 'Never inhale directly from pressurized tanks.', uses: 'MRI magnet cooling, leak detection, deep-sea diving mixes, balloons.', bio: 'Biologically inert.' },
    3: { reacts: 'Water (fizzes → LiOH + H₂), N₂ (forms Li₃N), O₂, Halogens', avoid: 'Water, Moisture, Acids, Halogens, Air', uses: 'Li-ion batteries, lightweight aerospace alloys, ceramics, mood stabilizers.', bio: 'Trace pharmacological use (Li₂CO₃); toxic in excess.' },
    6: { ox: '-4, +2, +4', tox: 'Low (graphite/diamond); dust irritant', toxLevel: 1, signal: 'CAUTION', reacts: 'O₂ (combustion → CO₂), Strong oxidizers (hot HNO₃, F₂)', avoid: 'Strong oxidizers (perchlorates, F₂, molten KNO₃), Fine dust ignition', uses: 'Steel, polymers, carbon fiber, activated carbon, electronics.', bio: 'Backbone of all life on Earth.' },
    7: { ox: '-3 to +5', tox: 'Low (Cryogenic LN₂ hazard / asphyxiant)', toxLevel: 1, signal: 'CAUTION', reacts: 'H₂ (Haber process), Li/Mg (heated → nitrides), O₂ (lightning/high T)', avoid: 'Confined spaces with LN₂; sealed cryogenic vessels (explosion risk)', uses: 'Fertilizers (NH₃), inert blanketing, cryogenic preservation.', bio: 'Essential in amino acids, proteins, and DNA/RNA.' },
    8: { ox: '-2, -1', tox: 'Low (High-O₂ fire accelerator)', toxLevel: 2, signal: 'DANGER', reacts: 'Metals, Nonmetals, Organics (supports rapid combustion)', avoid: 'Oils, Grease, Organics, Flammables, Reducing agents under pressure', uses: 'Steelmaking, medical respiration, rocket oxidizer (LOX), water treatment.', bio: 'Essential for aerobic cellular respiration.' },
    9: { tox: 'Extreme (Violently corrosive & acutely toxic)', toxLevel: 5, signal: 'DANGER', reacts: 'Almost EVERYTHING including water, glass, metals, organics', avoid: 'Water, Organics, Metals, Ammonia, Glass, Any combustible material', uses: 'Teflon (PTFE), UF₆ enrichment, pharmaceuticals, etching.', bio: 'Elemental F₂ is lethal; trace F⁻ strengthens tooth enamel.' },
    11: { tox: 'High (Reacts violently with water → NaOH)', toxLevel: 4, signal: 'DANGER', reacts: 'Water (exothermic explosion → H₂), Halogens, Acids, Alcohols', avoid: 'Water, Moisture, Halogens, Chlorinated hydrocarbons, CO₂ extinguishers', uses: 'Organic reductions, street lamps, NaK coolant, chemical synthesis.', bio: 'Na⁺ essential for nerve impulses and fluid balance.' },
    15: { ox: '-3, +3, +5', tox: 'Extreme (White P) / Low (Red P)', toxLevel: 4, signal: 'DANGER', reacts: 'O₂ (white P pyrophoric in air!), Halogens, Strong bases, Oxidizers', avoid: 'Air (store white P under water), Oxidizers, Halogens, Heat', uses: 'Fertilizers, DNA/ATP research, semiconductors (InP), matches (red P).', bio: 'Essential in ATP, phospholipids, DNA, and bones.' },
    17: { tox: 'Extreme (Lethal pulmonary irritant)', toxLevel: 5, signal: 'DANGER', reacts: 'Metals, H₂ (explosive under UV), NH₃ (explosive NCl₃), Organics', avoid: 'Ammonia, Reducing agents, Turpentine/organics, Metals when wet', uses: 'Water chlorination, PVC plastics, bleach, pharma synthesis.', bio: 'Cl⁻ essential electrolyte; Cl₂ gas is severely toxic.' },
    19: { tox: 'High (Violently pyrophoric with water)', toxLevel: 4, signal: 'DANGER', reacts: 'Water (instant flame/explosion), O₂ (superoxide), Acids, Halogens', avoid: 'Water, Air/moisture, Halogens, Strong acids, Chlorinated solvents', uses: 'Fertilizers (KCl), soaps, drying agents, K⁺ chemistry.', bio: 'Essential intracellular electrolyte.' },
    26: { ox: '+2, +3', tox: 'Low', toxLevel: 1, signal: 'CAUTION', reacts: 'O₂/moisture (rusts), Acids (→ H₂), Halogens', avoid: 'Strong oxidizers with fine iron powder; concentrated HCl/H₂SO₄', uses: 'Steel, infrastructure, catalysts (Haber–Bosch), magnets.', bio: 'Essential in hemoglobin and cytochromes.' },
    29: { ox: '+1, +2', tox: 'Low–Moderate', toxLevel: 2, signal: 'WARNING', reacts: 'HNO₃ (evolves toxic NO₂), Halogens, Oxygen (patina)', avoid: 'Strong oxidizing acids, Acetylene (forms explosive copper acetylide)', uses: 'Electrical wiring, plumbing, electronics, catalysis.', bio: 'Essential trace cofactor for enzymes.' },
    35: { tox: 'Extreme (Corrosive liquid & toxic vapor)', toxLevel: 5, signal: 'DANGER', reacts: 'Metals, Alkali metals (explosive), NH₃, Organics, Phosphorous', avoid: 'Aluminum/K/Na, Ammonia, Reducing agents, Organics, Skin contact', uses: 'Flame retardants, drilling fluids, pharmaceuticals.', bio: 'Trace biological presence; elemental Br₂ is severely toxic.' },
    79: { ox: '+1, +3', tox: 'Low (Bulk inert)', toxLevel: 1, signal: 'CAUTION', reacts: 'Aqua regia (HNO₃ + HCl), Cyanide solutions, Mercury (amalgam)', avoid: 'Aqua regia, Hot cyanides, Halogens (Cl₂/Br₂ wet)', uses: 'Electronics plating, catalysts, jewelry, IR mirrors, nanomedicine.', bio: 'Biologically inert; select salts used in rheumatoid arthritis.' },
    80: { ox: '+1, +2', tox: 'Extreme (Neurotoxin — cumulative vapor)', toxLevel: 5, signal: 'DANGER', reacts: 'Al/Zn/Au (amalgams), Strong HNO₃, Halogens, Sulfur', avoid: 'Aluminum (rapid corrosion), Ammonia (explosive compounds), Heating', uses: 'Legacy instruments, fluorescent lamps, chlorine-alkali cells (phased out).', bio: 'Severe neurotoxin; strictly avoid ingestion and vapor inhalation.' },
    82: { ox: '+2, +4', tox: 'Extreme (Cumulative neurotoxin)', toxLevel: 5, signal: 'DANGER', reacts: 'Concentrated HNO₃, Hot H₂SO₄, Oxidizers (dust)', avoid: 'Strong oxidizers, Acids, Dust inhalation or ingestion', uses: 'Lead-acid batteries, radiation shielding, acoustics.', bio: 'No safe biological level; causes neurological and renal toxicity.' },
    86: { tox: 'Extreme (Radioactive gas — lung cancer risk)', toxLevel: 5, signal: 'DANGER', radioactive: true, reacts: 'F₂ (forms RnF₂ only)', avoid: 'Poorly ventilated basements/spaces (inhalation of decay daughters)', uses: 'Historical radiotherapy; geological/earthquake tracing.', bio: 'Leading environmental cause of lung cancer after smoking.' },
    92: { ox: '+3, +4, +5, +6', tox: 'Extreme (Radioactive + kidney toxic)', toxLevel: 5, signal: 'DANGER', radioactive: true, reacts: 'O₂ (pyrophoric metal powder), Water (steam), Acids, Halogens', avoid: 'Fine powder in air, Moisture, Unlicensed handling, Acid mists', uses: 'Nuclear fission reactors, depleted uranium shielding.', bio: 'No biological role; nephrotoxic and radiotoxic.' },
    94: { ox: '+3, +4, +5, +6', tox: 'Extreme (Fissile, pyrophoric, radiotoxic)', toxLevel: 5, signal: 'DANGER', radioactive: true, reacts: 'O₂, Water, Acids, Halogens (warm)', avoid: 'Critical mass geometry, Air with fine particles, Unshielded contact', uses: 'RTG spacecraft power (Pu-238), nuclear energy/research.', bio: 'Extremely toxic if inhaled or ingested.' }
  };

  // Notable isotopes for common & key elements
  const ISOTOPES = {
    1: '¹H (99.985%, stable) · ²H Deuterium (0.015%) · ³H Tritium (t½ = 12.32 y)',
    2: '³He (0.0001%, stable) · ⁴He (99.9999%, stable)',
    3: '⁶Li (7.59%, stable) · ⁷Li (92.41%, stable)',
    6: '¹²C (98.93%, stable) · ¹³C (1.07%, NMR active!) · ¹⁴C (t½ = 5730 y)',
    7: '¹⁴N (99.64%, stable) · ¹⁵N (0.36%, NMR active)',
    8: '¹⁶O (99.76%, stable) · ¹⁷O (0.04%) · ¹⁸O (0.20%)',
    9: '¹⁹F (100%, stable, spin-½ NMR active)',
    11: '²³Na (100%, stable)',
    12: '²⁴Mg (78.99%) · ²⁵Mg (10.00%) · ²⁶Mg (11.01%)',
    13: '²⁷Al (100%, stable)',
    14: '²⁸Si (92.22%) · ²⁹Si (4.69%, NMR) · ³⁰Si (3.09%)',
    15: '³¹P (100%, stable, spin-½ NMR active)',
    16: '³²S (94.99%) · ³³S (0.75%) · ³⁴S (4.25%)',
    17: '³⁵Cl (75.76%, stable) · ³⁷Cl (24.24%, stable)',
    19: '³⁹K (93.26%) · ⁴⁰K (0.012%, t½ = 1.25×10⁹ y) · ⁴¹K (6.73%)',
    20: '⁴⁰Ca (96.94%) · ⁴²Ca (0.65%) · ⁴⁴Ca (2.09%)',
    26: '⁵⁴Fe (5.85%) · ⁵⁶Fe (91.75%, stable) · ⁵⁷Fe (2.12%, Mössbauer)',
    27: '⁵⁹Co (100%, stable) · ⁶⁰Co (synthetic, t½ = 5.27 y, γ source)',
    29: '⁶³Cu (69.15%, stable) · ⁶⁵Cu (30.85%, stable)',
    30: '⁶⁴Zn (49.17%) · ⁶⁶Zn (27.73%) · ⁶⁸Zn (18.45%)',
    35: '⁷⁹Br (50.69%, stable) · ⁸¹Br (49.31%, stable)',
    53: '¹²⁷I (100%, stable) · ¹³¹I (synthetic, t½ = 8.02 d)',
    55: '¹³³Cs (100%, atomic clock std) · ¹³⁷Cs (t½ = 30.1 y)',
    78: '¹⁹⁴Pt (32.86%) · ¹⁹⁵Pt (33.78%, NMR) · ¹⁹⁶Pt (25.21%)',
    79: '¹⁹⁷Au (100%, stable)',
    80: '¹⁹⁹Hg (16.87%) · ²⁰⁰Hg (23.10%) · ²⁰²Hg (29.86%)',
    82: '²⁰⁴Pb (1.4%) · ²⁰⁶Pb (24.1%) · ²⁰⁷Pb (22.1%) · ²⁰⁸Pb (52.4%)',
    86: '²²²Rn (t½ = 3.82 d, α emitter)',
    88: '²²⁶Ra (t½ = 1600 y, α emitter)',
    92: '²³⁴U (0.005%) · ²³⁵U (0.72%, fissile) · ²³⁸U (99.27%, t½ = 4.47×10⁹ y)',
    94: '²³⁸Pu (t½ = 87.7 y, RTG) · ²³⁹Pu (t½ = 24,110 y, fissile)'
  };

  const DISCOVERY = {
    1: '1766 · Henry Cavendish', 2: '1868 · Pierre Janssen / Norman Lockyer', 3: '1817 · J. A. Arfwedson',
    6: 'Ancient (Known since antiquity)', 7: '1772 · Daniel Rutherford', 8: '1774 · Carl Scheele / Joseph Priestley',
    9: '1886 · Henri Moissan', 10: '1898 · William Ramsay', 11: '1807 · Humphry Davy',
    12: '1755 · Joseph Black', 13: '1825 · Hans Christian Ørsted', 14: '1824 · Jöns Jacob Berzelius',
    15: '1669 · Hennig Brand', 16: 'Ancient', 17: '1774 · Carl Wilhelm Scheele',
    18: '1894 · Lord Rayleigh & W. Ramsay', 19: '1807 · Humphry Davy', 20: '1808 · Humphry Davy',
    26: 'Ancient (~5000 BCE)', 29: 'Ancient (~9000 BCE)', 35: '1826 · Antoine Jérôme Balard',
    47: 'Ancient', 53: '1811 · Bernard Courtois', 78: '1735 · Antonio de Ulloa',
    79: 'Ancient', 80: 'Ancient', 82: 'Ancient', 86: '1900 · Friedrich Ernst Dorn',
    88: '1898 · Marie & Pierre Curie', 92: '1789 · Martin Heinrich Klaproth', 94: '1940 · Glenn Seaborg et al.'
  };

  const SUBSHELL_ORDER = [
    ['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2],
    ['3d', 10], ['4p', 6], ['5s', 2], ['4d', 10], ['5p', 6], ['6s', 2],
    ['4f', 14], ['5d', 10], ['6p', 6], ['7s', 2], ['5f', 14], ['6d', 10], ['7p', 6]
  ];
  const SHELL_CAP = [2, 8, 18, 32, 32, 18, 8];
  const SUP = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹' };
  const toSup = n => String(n).split('').map(d => SUP[d] || d).join('');

  // Ground-state Aufbau exceptions
  const CONFIG_EXCEPTIONS = {
    24: '[Ar] 3d⁵ 4s¹', 29: '[Ar] 3d¹⁰ 4s¹', 41: '[Kr] 4d⁴ 5s¹', 42: '[Kr] 4d⁵ 5s¹',
    44: '[Kr] 4d⁷ 5s¹', 45: '[Kr] 4d⁸ 5s¹', 46: '[Kr] 4d¹⁰', 47: '[Kr] 4d¹⁰ 5s¹',
    57: '[Xe] 5d¹ 6s²', 58: '[Xe] 4f¹ 5d¹ 6s²', 64: '[Xe] 4f⁷ 5d¹ 6s²',
    78: '[Xe] 4f¹⁴ 5d⁹ 6s¹', 79: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹',
    89: '[Rn] 6d¹ 7s²', 90: '[Rn] 6d² 7s²', 91: '[Rn] 5f² 6d¹ 7s²',
    92: '[Rn] 5f³ 6d¹ 7s²', 93: '[Rn] 5f⁴ 6d¹ 7s²', 96: '[Rn] 5f⁷ 6d¹ 7s²'
  };

  function getShells(z) {
    let rem = z;
    const shells = [0, 0, 0, 0, 0, 0, 0];
    for (const [sub, cap] of SUBSHELL_ORDER) {
      if (rem <= 0) break;
      const n = parseInt(sub[0], 10) - 1;
      const take = Math.min(cap, rem);
      shells[n] += take;
      rem -= take;
    }
    return shells.filter(x => x > 0);
  }

  function getSubshellConfig(z) {
    if (CONFIG_EXCEPTIONS[z]) return CONFIG_EXCEPTIONS[z];
    let rem = z;
    const parts = [];
    for (const [sub, cap] of SUBSHELL_ORDER) {
      if (rem <= 0) break;
      const take = Math.min(cap, rem);
      parts.push(sub + toSup(take));
      rem -= take;
    }
    return parts.join(' ');
  }

  function getIsotopes(z) {
    if (ISOTOPES[z]) return ISOTOPES[z];
    if (z >= 95) return `All isotopes synthetic & radioactive (superheavy/transuranium element Z=${z})`;
    if (z >= 84 || z === 43 || z === 61) return 'No stable isotopes — all naturally occurring/synthetic isotopes are radioactive.';
    return 'Multiple stable naturally occurring isotopes (see PubChem / NIST for exact abundances).';
  }

  function getDiscoveryInfo(z) {
    if (DISCOVERY[z]) return DISCOVERY[z];
    if (z >= 104) return 'Synthetic superheavy element (20th–21st century accelerator synthesis)';
    return 'Cataloged in standard IUPAC Periodic Table — see PubChem for full discovery history.';
  }

  const LIBRARIES_CATALOG = [
    { lang: 'Python', name: 'mendeleev', install: 'pip install mendeleev', url: 'https://github.com/lmmentel/mendeleev', desc: 'Richest Python periodic table API: ionization energies, isotopes, oxidation states, radii, electronic configs, SQLite-backed.' },
    { lang: 'Python', name: 'periodictable', install: 'pip install periodictable', url: 'https://github.com/pkienzle/periodictable', desc: 'Extensible mass, density, isotopes, neutron & X-ray scattering lengths, formula mass parser.' },
    { lang: 'Python', name: 'pymatgen', install: 'pip install pymatgen', url: 'https://pymatgen.org', desc: 'Materials science powerhouse: Element/Species, crystal radii, electronegativity, composition & phase diagrams.' },
    { lang: 'Python', name: 'ase', install: 'pip install ase', url: 'https://wiki.fysik.dtu.dk/ase/', desc: 'Atomistic Simulation Environment: covalent/vdW radii, atomic numbers, chemical symbols, reference crystal states.' },
    { lang: 'Python', name: 'chempy', install: 'pip install chempy', url: 'https://github.com/bjodah/chempy', desc: 'Formula parsing, molar mass, stoichiometry balancing, and chemical symbol/mass tables.' },
    { lang: 'Python', name: 'rdkit', install: 'pip install rdkit', url: 'https://www.rdkit.org', desc: 'GetPeriodicTable() in C++/Python: exact mass, valence lists, Rvdw, Rcov, default valences.' },
    { lang: 'Python', name: 'elements', install: 'pip install elements', url: 'https://pypi.org/project/elements/', desc: 'Lightweight pure-Python element constants: symbols, numbers, masses, and basic properties.' },
    { lang: 'Python', name: 'chemicals', install: 'pip install chemicals', url: 'https://github.com/CalebBell/chemicals', desc: 'Chemical engineering properties, IUPAC atomic weights, molecular weight & CAS lookup.' },
    { lang: 'JavaScript', name: 'periodic-table', install: 'npm install periodic-table', url: 'https://www.npmjs.com/package/periodic-table', desc: 'Classic zero-dependency Node/Browser lookup by name, symbol, or atomic number.' },
    { lang: 'JavaScript', name: 'ptable-data', install: 'npm install ptable-data', url: 'https://www.npmjs.com/package/ptable-data', desc: 'Full 118-element JSON dataset with CPK colors, melting/boiling points, density, shells.' },
    { lang: 'JavaScript', name: 'mendeleev (npm)', install: 'npm install mendeleev', url: 'https://www.npmjs.com/package/mendeleev', desc: 'Formula string parser & exact molar mass calculator for Node and browsers.' },
    { lang: 'JavaScript', name: 'periodictable (npm)', install: 'npm install periodictable', url: 'https://www.npmjs.com/package/periodictable', desc: 'Simple atomic mass, symbol, and element lookup helpers in JS/TS.' },
    { lang: 'R', name: 'PeriodicTable', install: 'install.packages("PeriodicTable")', url: 'https://cran.r-project.org/package=PeriodicTable', desc: 'CRAN package with element mass, symbol, name, and formula mass calculation in R.' },
    { lang: 'R', name: 'CHNOSZ', install: 'install.packages("CHNOSZ")', url: 'https://chnosz.net', desc: 'Thermodynamic calculations with complete elemental mass, stoichiometry & geochemical tables.' },
    { lang: 'Julia', name: 'PeriodicTable.jl', install: 'Pkg.add("PeriodicTable")', url: 'https://github.com/JuliaPhysics/PeriodicTable.jl', desc: 'Fast native Julia database of all 118 elements with Unitful units (mass, T, density, shells).' },
    { lang: 'Rust', name: 'mendeleev (crate)', install: 'cargo add mendeleev', url: 'https://crates.io/crates/mendeleev', desc: 'Zero-overhead enum-based periodic table with isotopes, oxidation states, colors, and radii.' },
    { lang: 'Rust', name: 'elemental', install: 'cargo add elemental', url: 'https://crates.io/crates/elemental', desc: 'Compact Rust crate for element lookups by atomic number, symbol, or name.' },
    { lang: 'Go', name: 'go-periodic', install: 'go get github.com/tvanriper/go-periodic', url: 'https://pkg.go.dev/', desc: 'Go package providing atomic weights, symbols, and periodic metadata structs.' },
    { lang: 'Java', name: 'CDK (Element)', install: 'org.openscience.cdk:cdk-core', url: 'https://cdk.github.io', desc: 'Chemistry Development Kit: Isotopes, PeriodicTable, exact masses, and natural abundances.' },
    { lang: 'C++', name: 'Open Babel', install: 'libopenbabel-dev / conda', url: 'https://openbabel.org', desc: 'OBElementTable: covalent/vdW radii, Pauling EN, masses, isotopes, and RGB element colors.' },
    { lang: 'C#/.NET', name: 'PeriodicTable.NET', install: 'dotnet add package PeriodicTable', url: 'https://www.nuget.org/', desc: 'Strongly typed .NET access to 118 elements, atomic mass, groups, and periods.' }
  ];

  function getCodeSnippets(el) {
    const s = el.s, n = el.n, z = el.z;
    return {
      Python: `# 1) mendeleev (richest data)
from mendeleev import element
el = element("${s}")
print(el.name, el.atomic_number, el.atomic_weight, el.en_pauling, el.oxistates)

# 2) periodictable (isotopes & mass)
import periodictable as pt
print(pt.${s}.mass, pt.${s}.density, pt.${s}.isotopes)

# 3) pymatgen (materials science)
from pymatgen.core import Element
e = Element("${s}")
print(e.full_electronic_structure, e.atomic_radius, e.melting_point)

# 4) ase & rdkit
from ase.data import atomic_masses, covalent_radii
from rdkit import Chem
pt_rd = Chem.GetPeriodicTable()
print(atomic_masses[${z}], covalent_radii[${z}], pt_rd.GetRvdw(${z}))`,

      JavaScript: `// Node.js / Browser (periodic-table & Space Amr API)
const pt = require('periodic-table');
const el = pt.elements.${n};
console.log(el.symbol, el.atomicNumber, el.atomicMass, el.meltingPoint);

// Inside Space Amr browser console:
console.log(SPACE_AMR_PTPRO.getProfile({ z: ${z}, s: "${s}", n: "${n}", c: "${el.c}" }));
console.log(SPACE_AMR_PTPRO.getSubshellConfig(${z}));`,

      R: `# CRAN: PeriodicTable
library(PeriodicTable)
data(periodicTable)
subset(periodicTable, symb == "${s}")
mass("${s}")`,

      Julia: `# Julia: PeriodicTable.jl
using PeriodicTable
el = elements[:${s}]
println(el.name, " | Z=", el.number, " | mass=", el.atomic_mass, " | shells=", el.shells)`,

      Rust: `// Rust: mendeleev crate
use mendeleev::Element;
let el = Element::${n};
println!("{} (Z={}) mass={} EN={:?}", el.symbol(), el.atomic_number(), el.atomic_weight(), el.electronegativity());`,

      Go: `// Go: lookup pattern (e.g. go-periodic / JSON data)
type Element struct {
    Z int; Symbol string; Name string; Mass float64
}
el := Element{Z: ${z}, Symbol: "${s}", Name: "${n}", Mass: ${el.m}}
fmt.Printf("%d %s (%s): %.4f g/mol\\n", el.Z, el.Symbol, el.Name, el.Mass)`
    };
  }

  function getProfile(el) {
    const base = CAT_PROFILES[el.c] || CAT_PROFILES['Transition metal'];
    const ov = OVERRIDES[el.z] || {};
    const shells = getShells(el.z);
    const radioactive = ov.radioactive !== undefined
      ? ov.radioactive
      : (el.c === 'Actinide' || el.z >= 84 || el.z === 43 || el.z === 61);
    return {
      ...base,
      ...ov,
      shells,
      subshellConfig: getSubshellConfig(el.z),
      valence: shells[shells.length - 1] || 0,
      period: shells.length,
      radioactive,
      isotopes: getIsotopes(el.z),
      discovery: getDiscoveryInfo(el.z),
      pubchemUrl: `https://pubchem.ncbi.nlm.nih.gov/element/${el.z}`
    };
  }

  function renderBohrSVG(shells, sym) {
    const cx = 62, cy = 62;
    const maxR = 54, minR = 16;
    const step = shells.length > 1 ? (maxR - minR) / (shells.length - 1) : 0;
    let rings = '', dots = '';
    shells.forEach((count, i) => {
      const r = shells.length === 1 ? 30 : minR + i * step;
      rings += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="var(--cyan,#3b82f6)" stroke-opacity="0.45" stroke-width="1.2"/>`;
      for (let e = 0; e < count; e++) {
        const ang = (2 * Math.PI * e) / count - Math.PI / 2;
        const ex = cx + r * Math.cos(ang), ey = cy + r * Math.sin(ang);
        dots += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="2.7" fill="var(--cyan,#60a5fa)"/>`;
      }
    });
    return `<svg viewBox="0 0 124 124" width="120" height="120" aria-label="Bohr model of ${sym}" style="display:block;margin:0 auto;">
      ${rings}${dots}
      <circle cx="${cx}" cy="${cy}" r="12" fill="var(--blue,#2563eb)"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">${sym}</text>
    </svg>`;
  }

  function renderTrendSVG(allData, selectedZ) {
    const W = 420, H = 128, pad = 22;
    const enPts = allData.filter(e => e.en != null);
    if (!enPts.length) return '';
    const maxEN = 4.1;
    const xOf = z => pad + ((z - 1) / 117) * (W - 2 * pad);
    const yOf = en => H - pad - (en / maxEN) * (H - 2 * pad);
    const pathD = enPts.map((e, i) => `${i === 0 ? 'M' : 'L'}${xOf(e.z).toFixed(1)},${yOf(e.en).toFixed(1)}`).join(' ');
    const sel = enPts.find(e => e.z === selectedZ);
    const marker = sel
      ? `<circle cx="${xOf(sel.z).toFixed(1)}" cy="${yOf(sel.en).toFixed(1)}" r="5" fill="#ef4444" stroke="#fff" stroke-width="1.5"/>
         <text x="${Math.min(W - 60, Math.max(pad, xOf(sel.z) + 7)).toFixed(1)}" y="${Math.max(14, yOf(sel.en) - 6).toFixed(1)}" fill="var(--cyan,#3b82f6)" font-size="10" font-weight="700">${sel.s}: ${sel.en}</text>`
      : '';
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:480px;display:block;border:1px solid var(--border);border-radius:8px;padding:4px;">
      <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="currentColor" stroke-opacity="0.25"/>
      <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${H - pad}" stroke="currentColor" stroke-opacity="0.25"/>
      <path d="${pathD}" fill="none" stroke="var(--cyan,#3b82f6)" stroke-width="1.6"/>
      ${marker}
      <text x="${W / 2}" y="${H - 5}" text-anchor="middle" fill="currentColor" opacity="0.65" font-size="9.5">Pauling Electronegativity vs Atomic Number (Z = 1 → 118)</text>
    </svg>`;
  }

  function downloadFile(name, content, mime) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function initUI() {
    const ptGrid = document.getElementById('ptGrid');
    const ptDetail = document.getElementById('ptDetail');
    const ptTemp = document.getElementById('ptTemp');
    if (!ptGrid || !ptDetail || typeof PT_DATA === 'undefined') return;

    let pinA = null, pinB = null, activeTab = 'overview', activeLang = 'Python', activeFilter = 'all';

    // Build toolbar above grid (once)
    if (!document.getElementById('ptProToolbar')) {
      const bar = document.createElement('div');
      bar.id = 'ptProToolbar';
      bar.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin:10px 0;';
      bar.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <input id="ptSearch" type="search" placeholder="🔍 Search name, symbol, Z, category, reacts with, toxicity..." style="flex:1;min-width:220px;padding:7px 11px;border-radius:8px;border:1px solid var(--border);background:var(--surface2);color:var(--text);" />
          <button id="ptPinA" type="button" class="btn-mini">Pin A</button>
          <button id="ptPinB" type="button" class="btn-mini">Pin B</button>
          <button id="ptExportJson" type="button" class="btn-mini">Export JSON</button>
          <button id="ptExportCsv" type="button" class="btn-mini">Export CSV (118)</button>
          <a href="docs/ptable_libraries.html" target="_blank" class="btn-mini" style="text-decoration:none;">📚 Libraries Hub (9 Langs)</a>
        </div>
        <div id="ptFilterChips" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:11.5px;">
          <span style="opacity:0.7;margin-right:4px;">Highlight:</span>
          <button type="button" data-f="all" class="btn-mini pt-fchip active">All (118)</button>
          <button type="button" data-f="tox" class="btn-mini pt-fchip">☠️ High Toxicity (4–5)</button>
          <button type="button" data-f="rad" class="btn-mini pt-fchip">☢️ Radioactive</button>
          <button type="button" data-f="s" class="btn-mini pt-fchip">s-block</button>
          <button type="button" data-f="p" class="btn-mini pt-fchip">p-block</button>
          <button type="button" data-f="d" class="btn-mini pt-fchip">d-block</button>
          <button type="button" data-f="f" class="btn-mini pt-fchip">f-block</button>
          <button type="button" data-f="en" class="btn-mini pt-fchip">EN ≥ 2.5</button>
          <button type="button" data-f="danger" class="btn-mini pt-fchip">🛑 DANGER Signal</button>
        </div>
        <div id="ptCompare" style="display:none;overflow-x:auto;"></div>`;
      ptGrid.parentNode.insertBefore(bar, ptGrid);

      function applyFilters() {
        const q = (document.getElementById('ptSearch').value || '').trim().toLowerCase();
        ptGrid.querySelectorAll('.pt-cell').forEach(cell => {
          const el = PT_DATA.find(x => x.z === +cell.dataset.z);
          if (!el) return;
          const p = getProfile(el);
          let okFilter = true;
          if (activeFilter === 'tox') okFilter = p.toxLevel >= 4;
          else if (activeFilter === 'rad') okFilter = p.radioactive;
          else if (['s','p','d','f'].includes(activeFilter)) okFilter = p.block === activeFilter;
          else if (activeFilter === 'en') okFilter = el.en != null && el.en >= 2.5;
          else if (activeFilter === 'danger') okFilter = p.signal === 'DANGER';

          let okSearch = true;
          if (q) {
            const hay = `${el.z} ${el.s} ${el.n} ${el.c} ${p.ox} ${p.tox} ${p.reacts} ${p.avoid} ${p.block}-block`.toLowerCase();
            okSearch = hay.includes(q);
          }
          const match = okFilter && okSearch;
          cell.style.opacity = match ? '1' : '0.16';
          cell.style.outline = (match && (q || activeFilter !== 'all')) ? '2px solid var(--cyan,#38bdf8)' : 'none';
        });
      }

      document.getElementById('ptSearch').addEventListener('input', applyFilters);
      bar.querySelectorAll('.pt-fchip').forEach(btn => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.f;
          bar.querySelectorAll('.pt-fchip').forEach(b => b.style.outline = 'none');
          btn.style.outline = '2px solid var(--cyan,#38bdf8)';
          applyFilters();
        });
      });

      const renderCompare = () => {
        const box = document.getElementById('ptCompare');
        if (!pinA && !pinB) { box.style.display = 'none'; return; }
        box.style.display = 'block';
        const rows = [
          ['Atomic #', e => e.z], ['Mass (g/mol)', e => e.m], ['Category', e => e.c],
          ['Block / Period', (e,p) => `${p.block}-block / P${p.period}`],
          ['Subshell Config', (e,p) => `<code>${p.subshellConfig}</code>`],
          ['Valence e⁻', (e,p) => p.valence], ['Electronegativity', e => e.en ?? '—'],
          ['MP / BP (K)', e => `${e.mp ?? '—'} / ${e.bp ?? '—'}`],
          ['Oxidation States', (e,p) => p.ox], ['Toxicity', (e,p) => `${p.tox} (${p.toxLevel}/5)`],
          ['GHS Signal', (e,p) => p.signal], ['Radioactive', (e,p) => p.radioactive ? 'Yes ☢️' : 'No'],
          ['Reacts With', (e,p) => p.reacts], ['Avoid / Incompatible', (e,p) => p.avoid]
        ];
        const pa = pinA ? getProfile(pinA) : null;
        const pb = pinB ? getProfile(pinB) : null;
        box.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:12px;margin:4px 0;">
          <thead><tr style="border-bottom:1px solid var(--border);text-align:left;">
            <th style="padding:5px;">Property</th>
            <th style="padding:5px;">A: ${pinA ? `${pinA.s} (${pinA.n})` : '—'}</th>
            <th style="padding:5px;">B: ${pinB ? `${pinB.s} (${pinB.n})` : '—'}</th>
          </tr></thead><tbody>
          ${rows.map(([lbl, fn]) => `<tr style="border-bottom:1px solid rgba(148,163,184,0.18);">
            <td style="padding:4px 6px;font-weight:600;">${lbl}</td>
            <td style="padding:4px 6px;">${pinA ? fn(pinA, pa) : '—'}</td>
            <td style="padding:4px 6px;">${pinB ? fn(pinB, pb) : '—'}</td>
          </tr>`).join('')}</tbody></table>`;
      };

      document.getElementById('ptPinA').addEventListener('click', () => {
        if (window.__lastPtEl) { pinA = window.__lastPtEl; renderCompare(); }
      });
      document.getElementById('ptPinB').addEventListener('click', () => {
        if (window.__lastPtEl) { pinB = window.__lastPtEl; renderCompare(); }
      });
      document.getElementById('ptExportJson').addEventListener('click', () => {
        const el = window.__lastPtEl || PT_DATA[0];
        const data = { ...el, ...getProfile(el), codeSnippets: getCodeSnippets(el) };
        downloadFile(`${el.z}_${el.s}_${el.n}.json`, JSON.stringify(data, null, 2), 'application/json');
      });
      document.getElementById('ptExportCsv').addEventListener('click', () => {
        const hdr = ['Z','Symbol','Name','Mass','Category','Block','Period','Valence','EN','MP_K','BP_K','Oxidation','SubshellConfig','Toxicity','ToxLevel','GHS_Signal','Radioactive','ReactsWith','Avoid'];
        const esc = v => `"${String(v ?? '').replace(/"/g,'""')}"`;
        const lines = [hdr.join(',')];
        PT_DATA.forEach(el => {
          const p = getProfile(el);
          lines.push([el.z,el.s,el.n,el.m,el.c,p.block,p.period,p.valence,el.en,el.mp,el.bp,p.ox,p.subshellConfig,p.tox,p.toxLevel,p.signal,p.radioactive,p.reacts,p.avoid].map(esc).join(','));
        });
        downloadFile('space_amr_periodic_table_118.csv', lines.join('\n'), 'text/csv');
      });
    }

    function renderDetail(el) {
      if (!el) return;
      window.__lastPtEl = el;
      const tempK = ptTemp ? +ptTemp.value : 298;
      const phase = (el.mp != null && el.bp != null) ? (tempK < el.mp ? 'Solid' : tempK < el.bp ? 'Liquid' : 'Gas') : 'Unknown';
      const p = getProfile(el);
      const sigCol = p.signal === 'DANGER' ? '#dc2626' : (p.signal === 'WARNING' ? '#d97706' : '#059669');
      const toC = k => (k != null ? `${k} K (${(k - 273.15).toFixed(1)} °C)` : '—');
      const snippets = getCodeSnippets(el);
      const toxBar = Array.from({length: 5}, (_, i) => `<span style="display:inline-block;width:14px;height:8px;border-radius:3px;margin-right:2px;background:${i < p.toxLevel ? (p.toxLevel >= 4 ? '#ef4444' : p.toxLevel >= 2 ? '#f59e0b' : '#22c55e') : 'rgba(148,163,184,0.25)'};"></span>`).join('');

      let body = '';
      if (activeTab === 'overview') {
        body = `
          <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;">
            <div style="flex:0 0 132px;text-align:center;">
              ${renderBohrSVG(p.shells, el.s)}
              <div style="font-size:11px;opacity:0.8;">Shells: <code>[${p.shells.join(', ')}]</code></div>
            </div>
            <div style="flex:1;min-width:250px;font-size:12.6px;line-height:1.62;">
              <div><strong>Mass:</strong> ${el.m} g/mol · <strong>Category:</strong> ${el.c} · <strong>Block:</strong> ${p.block}-block · <strong>Period:</strong> ${p.period} · <strong>Valence e⁻:</strong> ${p.valence}</div>
              <div><strong>Electron Config:</strong> <code>${p.subshellConfig}</code></div>
              <div><strong>Electronegativity:</strong> ${el.en ?? '—'} · <strong>Oxidation States:</strong> ${p.ox} · <strong>Phase @ ${tempK} K:</strong> <strong>${phase}</strong></div>
              <div><strong>MP:</strong> ${toC(el.mp)} · <strong>BP:</strong> ${toC(el.bp)} · <strong>Crystal:</strong> ${p.crystal}</div>
              <div><strong>Discovery:</strong> ${p.discovery}</div>
              <div style="margin-top:6px;"><a href="${p.pubchemUrl}" target="_blank" rel="noopener" style="color:var(--cyan);font-weight:600;">Open Official PubChem Element Sheet ↗</a></div>
            </div>
          </div>`;
      } else if (activeTab === 'safety') {
        body = `
          <div style="font-size:12.8px;line-height:1.65;">
            <div style="margin-bottom:6px;"><strong>Toxicity Level:</strong> ${toxBar} <strong>(${p.toxLevel}/5)</strong> — ${p.tox}</div>
            <div><strong>✅ Reacts With:</strong> ${p.reacts}</div>
            <div><strong>🛑 Avoid / Incompatible With:</strong> ${p.avoid}</div>
            <div><strong>🧤 Handling &amp; Safety:</strong> ${p.safety}</div>
            <div><strong>☢️ Radioactivity:</strong> ${p.radioactive ? 'Radioactive — strict shielding/licensing required' : 'Non-radioactive (naturally occurring stable isotopes exist)'}</div>
          </div>`;
      } else if (activeTab === 'isotopes') {
        body = `
          <div style="font-size:12.8px;line-height:1.65;">
            <div><strong>🧬 Key Isotopes &amp; Abundance:</strong> ${p.isotopes}</div>
            <div style="margin-top:6px;"><strong>🏭 Industrial Uses:</strong> ${p.uses}</div>
            <div style="margin-top:6px;"><strong>🫀 Biological Role:</strong> ${p.bio}</div>
          </div>`;
      } else if (activeTab === 'trends') {
        body = `
          <div>
            ${renderTrendSVG(PT_DATA, el.z)}
            <div style="font-size:12px;margin-top:6px;opacity:0.85;">Selected: <strong>${el.s} (Z=${el.z})</strong> · Pauling EN: <strong>${el.en ?? 'N/A'}</strong> · Atomic Weight: <strong>${el.m} g/mol</strong></div>
          </div>`;
      } else if (activeTab === 'code') {
        const langBtns = Object.keys(snippets).map(l =>
          `<button type="button" class="btn-mini pt-lbtn" data-lang="${l}" style="${l === activeLang ? 'outline:2px solid var(--cyan,#38bdf8);' : ''}">${l}</button>`
        ).join(' ');
        body = `
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;">
            ${langBtns}
            <button type="button" id="ptCopyCode" class="btn-mini" style="margin-left:auto;">📋 Copy Snippet</button>
          </div>
          <pre id="ptCodePre" style="margin:0;padding:10px 12px;border-radius:8px;background:rgba(15,23,42,0.88);color:#e2e8f0;font-size:11.6px;overflow-x:auto;line-height:1.5;"><code>${snippets[activeLang].replace(/</g,'&lt;')}</code></pre>
          <div style="font-size:11.5px;margin-top:6px;opacity:0.82;">Want all 21 libraries across Python, JS, R, Julia, Rust, Go, Java, C++, and C#? <a href="docs/ptable_libraries.html" target="_blank" style="color:var(--cyan);font-weight:600;">Open Full Libraries Hub ↗</a></div>`;
      }

      const tabs = [
        ['overview','Overview & Bohr'],
        ['safety','Safety & Reactivity'],
        ['isotopes','Isotopes & Uses'],
        ['trends','Trends Chart'],
        ['code','Code (6 Langs)']
      ].map(([id, lbl]) => `<button type="button" class="btn-mini pt-tab" data-tab="${id}" style="${id === activeTab ? 'outline:2px solid var(--cyan,#38bdf8);font-weight:700;' : ''}">${lbl}</button>`).join(' ');

      ptDetail.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <strong style="font-size:1.18rem;">${el.z} · ${el.s} — ${el.n} ${p.radioactive ? '☢️' : ''}</strong>
          <span style="padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;background:${sigCol};color:#fff !important;">${p.signal}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border);">${tabs}</div>
        ${body}`;

      ptDetail.querySelectorAll('.pt-tab').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.tab; renderDetail(el); }));
      ptDetail.querySelectorAll('.pt-lbtn').forEach(b => b.addEventListener('click', () => { activeLang = b.dataset.lang; renderDetail(el); }));
      const cp = document.getElementById('ptCopyCode');
      if (cp) cp.addEventListener('click', () => {
        navigator.clipboard?.writeText(snippets[activeLang]);
        cp.textContent = '✅ Copied!';
        setTimeout(() => cp.textContent = '📋 Copy Snippet', 1400);
      });
    }

    if (!ptGrid.dataset.ptProHooked) {
      ptGrid.dataset.ptProHooked = '1';
      ptGrid.addEventListener('click', e => {
        const cell = e.target.closest('.pt-cell');
        if (!cell) return;
        const el = PT_DATA.find(x => x.z === +cell.dataset.z);
        if (!el) return;
        e.stopPropagation();
        renderDetail(el);
      }, true);
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
    else setTimeout(initUI, 80);
  }

  return {
    CAT_PROFILES, OVERRIDES, LIBRARIES_CATALOG,
    getShells, getSubshellConfig, getIsotopes, getDiscoveryInfo, getCodeSnippets,
    getProfile, renderBohrSVG, renderTrendSVG
  };
});
