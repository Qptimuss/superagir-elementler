import { nist } from './nist-data.js';

const symbols = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const names = 'Hidrojen Helyum Lityum Berilyum Bor Karbon Azot Oksijen Flor Neon Sodyum Magnezyum Alüminyum Silisyum Fosfor Kükürt Klor Argon Potasyum Kalsiyum Skandiyum Titanyum Vanadyum Krom Mangan Demir Kobalt Nikel Bakır Çinko Galyum Germanyum Arsenik Selenyum Brom Kripton Rubidyum Stronsiyum İtriyum Zirkonyum Niyobyum Molibden Teknesyum Rutenyum Rodyum Paladyum Gümüş Kadmiyum İndiyum Kalay Antimon Tellür İyot Ksenon Sezyum Baryum Lantan Seryum Praseodim Neodim Prometyum Samaryum Evropiyum Gadolinyum Terbiyum Disprozyum Holmiyum Erbiyum Tulyum İterbiyum Lutesyum Hafniyum Tantal Volfram Renyum Osmiyum İridyum Platin Altın Cıva Talyum Kurşun Bizmut Polonyum Astatin Radon Fransiyum Radyum Aktinyum Toryum Protaktinyum Uranyum Neptünyum Plütonyum Amerikyum Küriyum Berkelyum Kaliforniyum Aynştaynyum Fermiyum Mendelevyum Nobelyum Lavrensiyum Rutherfordiyum Dubniyum Seaborgiyum Bohriyum Hassiyum Meitneriyum Darmstadtiyum Röntgenyum Kopernikyum Nihonyum Flerovyum Moskovyum Livermoryum Tennessin Oganesson'.split(' ');
const ends = [2, 10, 18, 36, 54, 86, 118];
const superscript = (n) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

export const types = {
  experiment: 'Deneysel temelli',
  theory: 'Teorik',
  estimate: 'Yarı ampirik',
  missing: 'Kaynakta veri yok',
};

// Smits et al. (2023), Table 2, supplemented by the primary Fl result below.
const heavyAtoms = [
  ['6d⁷', '10.4'], ['6d⁸', '9.562'], ['6d₃/₂⁴ 6d₅/₂⁵', '11.03'], ['6d¹⁰', '12.02'],
  ['6d¹⁰ 7p₁/₂¹', '7.49'], ['6d¹⁰ 7p₁/₂²', '8.65'], ['6d¹⁰ 7p₁/₂² 7p₃/₂¹', '5.574'],
  ['6d¹⁰ 7p₁/₂² 7p₃/₂²', '6.855'], ['6d¹⁰ 7p₁/₂² 7p₃/₂³', '7.654'], ['6d¹⁰ 7p⁶', '8.888'],
];

const known = symbols.map((symbol, i) => {
  const z = i + 1;
  const pi = ends.findIndex((end) => z <= end);
  const slot = z - (ends[pi - 1] || 0);
  let group = pi < 3 && slot > 2 ? slot + 10 : slot;
  if (z === 2) group = 18;
  if (pi >= 5 && slot >= 3) group = slot < 18 ? null : slot - 14;
  const block = group === null ? 'f' : z === 2 || group <= 2 ? 's' : group <= 12 ? 'd' : 'p';
  if (z >= 109) {
    const [valence, energy] = heavyAtoms[z - 109];
    const key = z === 114 ? 'flEnergy' : 'smits';
    return { z, symbol, name: names[i], period: pi + 1, group, block, config: '[No] ' + valence,
      energy, kind: 'theory', uncertainty: z === 114 ? '0.05' : null,
      reference: z === 114 ? 'Tablo VI · relativistik FS-CCSDT' : 'Tablo 2 · literatür derlemesi',
      identitySource: 'iupac', configSource: key, energySource: key };
  }
  const [, config = null, energy = null, kind = 'missing', uncertainty = null, reference = ''] = nist[z] || [];
  return { z, symbol, name: names[i], period: pi + 1, group, block, config, energy, kind, uncertainty, reference,
    identitySource: 'iupac', configSource: config ? 'nist' : null, energySource: energy ? 'nist' : null };
});

// Fricke & Soff (1977), Table I. Occupancies beyond the closed [Og] core.
const early = [
  '10000', '20000', '21000', '21100', '21110', '21030', '21031', '21122',
  '22023', '22024', '22025', '22026', '22027', '22028', '22038', '22048',
];
const late = [
  '1400', '2400', '3310', '4310', '5220', '6310', '7220', '8220', '9220',
  'a130', 'a320', 'a420', 'a520', 'a620', 'a630', 'a640', 'a632', 'a633', 'a625',
  'a626', 'a627', 'a628', 'a638', 'a648', 'a648001', 'a648101', 'a648201',
  'a6484', 'a6485', 'a6486', 'a648601', 'a648602', 'a6486021', 'a6486022',
  'a6486122', 'a6486222', 'a6486322', 'a6486422',
];
const firstShells = ['8s', '8p₁/₂', '7d₃/₂', '6f₅/₂', '5g₇/₂'];
const laterShells = ['5g₉/₂', '6f₅/₂', '7d₃/₂', '6f₇/₂', '7d₅/₂', '8p₃/₂', '9s', '9p₁/₂'];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Pyykkö (2011), Fig. 3. The two 8p sub-shells are separated in the compact proposal.
export const blockRows = [
  [8, '8s', range(119, 120)], [8, '5g', range(121, 138)], [8, '6f', range(141, 155)],
  [8, '7d', range(156, 164)], [8, '8p₁/₂', range(139, 140)], [8, '8p₃/₂', range(169, 172)],
  [9, '9s', range(165, 166)], [9, '9p₁/₂', range(167, 168)],
];
const proposedGroups = [1, 2, ...Array(18).fill(null), 13, 14, ...Array(15).fill(null),
  ...range(4, 12), 1, 2, 13, 14, ...range(15, 18)];
const reviewEnergies = {119: '4.783', 120: '5.851', 122: '5.651'};

// Pyykkö (2011), Tables 1–3. Selected ground configurations, compact notation as in the source.
const ions = {
  121: [[1, '8s²'], [2, '8s¹'], [3, '8s⁰']],
  124: [[5, '6f¹']], 125: [[6, '5g¹'], [7, '5g⁰']], 126: [[6, '5g²'], [7, '5g¹']],
  133: [[6, '5g⁹']], 136: [[2, '8s² 6f² 5g¹¹'], [6, '5g¹²']], 138: [[5, '8s² 5g¹³'], [6, '8s¹ 5g¹³']],
  140: [[2, '8s² 5g¹⁶ 8p²'], [4, '8s² 6f² 5g¹⁴'], [7, '5g¹⁴']],
  143: [[6, '8s¹ 5g¹⁸']], 144: [[6, '8s² 5g¹⁸'], [7, '8s¹ 5g¹⁸'], [8, '5g¹⁸']],
  145: [[6, '5g¹⁸ 8s² 6f¹'], [7, '5g¹⁸ 8s²'], [8, '5g¹⁸ 6f¹'], [9, '5g¹⁸']],
  146: [[8, '5g¹⁸ 8s¹ 6f¹'], [9, '5g¹⁸ 6f¹'], [10, '5g¹⁸']],
  147: [[10, '5g¹⁸ 6f¹']], 148: [[11, '5g¹⁸ 6f¹']], 149: [[12, '5g¹⁸ 6f¹']],
  155: [[3, '8s² 6f¹⁴'], [4, '8s² 6f¹³'], [5, '8s² 6f¹²'], [6, '8s² 6f¹¹']],
  156: [[3, '8p¹'], [4, '8s²'], [5, '8s² 6f¹³'], [6, '8s² 6f¹²']],
  158: [[3, '7d¹ 8p²']], 166: [[2, '7d¹⁰ 8p²']], 168: [[2, '8p⁴']],
};

const predicted = [...early, ...late].map((digits, i) => {
  const z = i + 119;
  const counts = [...digits].map((digit) => parseInt(digit, 16));
  const beyondOg = i < early.length ? counts : [2, 2, 0, 0, 8, ...counts];
  if (beyondOg.reduce((sum, count) => sum + count, 118) !== z) throw new Error('DFS electron count: ' + z);
  const shells = i < early.length ? firstShells : [...firstShells, ...laterShells];
  const config = ['[Og]', ...beyondOg.flatMap((count, j) => count ? [shells[j] + superscript(count)] : [])].join(' ');
  const [period, orbital] = blockRows.find(([, , numbers]) => numbers.includes(z));
  const energy = z === 121 ? '3.07' : reviewEnergies[z] || null;
  return { z, symbol: 'E' + z, name: 'Element ' + z, period, orbital, block: orbital[1], group: proposedGroups[i],
    config, configSource: 'dfs', identitySource: null, ions: ions[z] || [],
    energy, kind: energy ? 'theory' : 'missing', energySource: z === 121 ? 'pyykko' : energy ? 'smits' : null,
    uncertainty: null, reference: z === 121 ? 'Tablo 2 · 0,113 Eₕ → 3,07 eV' : energy ? 'Tablo 2 · literatür derlemesi' : '',
    alternative: { 119: '[Og] 8s¹', 120: '[Og] 8s²', 121: '[Og] 8s² 8p₁/₂¹' }[z] };
});

export const elements = [...known, ...predicted];
