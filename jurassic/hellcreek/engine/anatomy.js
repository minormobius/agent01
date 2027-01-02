// Where the joints are. One table per animal, in metres, in the bind pose: origin on
// the ground under the hips, x forward, y up, z to the animal's right. Only the right
// side is written down. The rig poses these joints and tools/sculpt.mjs hangs flesh on
// them. Lengths and weights follow ../js/sources.js; what lies between the measured
// points is our reconstruction.

const rise = (rows) => rows.map(([x, y]) => [x, y, 0]);
/** A crocodylian. L length, h hip height, sk skull length, w how wide it stands. */
const croc = ({ L, h, sk, w = 1, neck = 1, name, kg, gait, ...o }) => {
  const nx = (i) => (.245 + .022 * neck * i) * L, n4 = nx(4), ny = 1.17 * h;
  return { name, rig: 'quad', croc: 1, kg, L, hip: h, skull: sk, wide: w, reach: .62, dip: .8,
    pelvis: [0, 1.18 * h, 0], spine: rise([[.075 * L, 1.25 * h], [.165 * L, 1.24 * h]]), neck: rise([[nx(0), 1.15 * h], [nx(1), 1.14 * h], [nx(2), 1.15 * h], [nx(3), 1.165 * h], [n4, ny]]), headTip: [n4 + sk, ny - .10 * sk, 0], jaw: [n4 + .05 * sk, ny - .13 * sk, 0], jawTip: [n4 + .97 * sk, ny - .16 * sk, 0],
    tail: rise([[-.045, 1.14], [-.115, 1.05], [-.185, .94], [-.255, .83], [-.322, .74], [-.386, .67], [-.446, .62], [-.505, .58]].map(([x, y]) => [x * L, y * h])),
    leg: [[0, h, .050 * L * w], [.052 * L, .60 * h, .088 * L * w], [-.022 * L, .20 * h, .082 * L * w], [.010 * L, .055 * h, .080 * L * w], [.064 * L, .022 * h, .086 * L * w]], arm: [[.218 * L, .84 * h, .052 * L * w], [.180 * L, .47 * h, .086 * L * w], [.214 * L, .14 * h, .080 * L * w], [.228 * L, .050 * h, .080 * L * w], [.270 * L, .022 * h, .085 * L * w]],
    gait: { lift: .22 * h, width: .081 * L * w, ...gait }, ...o };
};
const scale = (A, k, o) => { const S = (v) => (typeof v === 'number' ? v * k : v.map(S)), out = { ...A, ...o }; for (const n of ['pelvis', 'spine', 'neck', 'headTip', 'jaw', 'jawTip', 'tail', 'leg', 'arm', 'hip', 'L']) out[n] = S(A[n]); out.gait = { ...A.gait, lift: A.gait.lift * k, width: A.gait.width * k, ...(o.gait || {}) }; return out; };

/** A furry thing on four short legs. */
const SMALL = {
  rig: 'quad', L: .50, hip: .100, dip: 1,
  pelvis: [0, .118, 0], spine: rise([[.045, .130], [.115, .128]]), neck: rise([[.180, .118], [.196, .122], [.210, .126], [.222, .130], [.234, .132]]), headTip: [.322, .112, 0], jaw: [.246, .111, 0], jawTip: [.314, .099, 0],
  tail: rise([[-.030, .112], [-.056, .100], [-.082, .088], [-.107, .078], [-.132, .070], [-.156, .064], [-.179, .060], [-.202, .058]]),
  leg: [[0, .100, .027], [.030, .062, .039], [-.010, .021, .034], [.004, .007, .034], [.035, .003, .035]], arm: [[.160, .092, .029], [.134, .056, .046], [.160, .018, .038], [.168, .006, .038], [.195, .003, .039]],
  gait: { walk: .5, run: 4.2, lift: .020, width: .033 },
};

export const ANIMALS = {
  // You, at forty: twelve metres and eight tonnes on two legs (Sue, FMNH PR 2081).
  tyrannosaurus: {
    name: 'Tyrannosaurus', rig: 'biped', heavy: 1, reach: .86, kg: 8200, L: 12.2, hip: 3.0,
    pelvis: [0, 3.14, 0], spine: rise([[.80, 3.20], [1.75, 3.12]]), neck: rise([[2.58, 3.02], [2.90, 3.22], [3.17, 3.52], [3.40, 3.84], [3.70, 4.06]]), headTip: [5.18, 3.84, 0], jaw: [3.82, 3.80, 0], jawTip: [5.11, 3.61, 0],
    tail: rise([[-.50, 3.12], [-1.50, 3.07], [-2.55, 3.05], [-3.60, 3.07], [-4.60, 3.11], [-5.52, 3.16], [-6.34, 3.20], [-7.05, 3.24]]),
    leg: [[0, 3.00, .38], [.62, 1.86, .47], [-.06, .88, .42], [.16, .17, .38], [.86, .05, .38]], arm: [[2.42, 2.40, .44], [2.22, 2.07, .54], [2.42, 1.92, .52], [2.51, 1.86, .50], [2.66, 1.79, .47]],
    gait: { walk: 1.3, run: 7.0, lift: .34, width: .36 },
  },
  // You, younger: the same animal drawn to the same length, all leg and no weight. How slim a young one was is argued about.
  rexling: {
    name: 'Tyrannosaurus', rig: 'biped', reach: .79, kg: 8200, L: 12.2, hip: 3.45,
    pelvis: [0, 3.60, 0], spine: rise([[.78, 3.66], [1.70, 3.58]]), neck: rise([[2.50, 3.48], [2.84, 3.72], [3.12, 4.06], [3.36, 4.42], [3.66, 4.64]]), headTip: [5.02, 4.44, 0], jaw: [3.77, 4.43, 0], jawTip: [4.95, 4.26, 0],
    tail: rise([[-.48, 3.58], [-1.46, 3.54], [-2.50, 3.53], [-3.56, 3.56], [-4.58, 3.61], [-5.52, 3.67], [-6.36, 3.73], [-7.10, 3.78]]),
    leg: [[0, 3.45, .32], [.66, 2.20, .40], [-.10, 1.08, .36], [.14, .17, .33], [.84, .05, .33]], arm: [[2.34, 2.86, .36], [2.10, 2.44, .46], [2.38, 2.20, .44], [2.52, 2.10, .42], [2.74, 1.96, .39]],
    gait: { walk: 1.9, run: 12.5, lift: .40, width: .29 },
  },
  // The rival while you are growing, and half your length once you have.
  nanotyrannus: {
    name: 'Nanotyrannus', rig: 'biped', reach: .79, kg: 700, L: 5.5, hip: 1.60,
    pelvis: [0, 1.67, 0], spine: rise([[.35, 1.70], [.78, 1.66]]), neck: rise([[1.14, 1.61], [1.29, 1.73], [1.42, 1.89], [1.53, 2.06], [1.66, 2.16]]), headTip: [2.25, 2.07, 0], jaw: [1.71, 2.07, 0], jawTip: [2.22, 1.995, 0],
    tail: rise([[-.22, 1.66], [-.66, 1.645], [-1.13, 1.64], [-1.61, 1.65], [-2.07, 1.67], [-2.50, 1.70], [-2.88, 1.725], [-3.22, 1.75]]),
    leg: [[0, 1.60, .145], [.30, 1.02, .18], [-.06, .50, .16], [.06, .08, .15], [.38, .025, .15]], arm: [[1.07, 1.32, .165], [.91, 1.06, .22], [1.08, .91, .21], [1.18, .85, .20], [1.37, .73, .18]],
    gait: { walk: 1.7, run: 10.5, lift: .18, width: .13 },
  },
  // You, the other you: eight metres, and a skull longer than a person.
  triceratops: {
    name: 'Triceratops', rig: 'quad', heavy: 1, reach: .50, dip: 1.15, kg: 7000, L: 8.0, hip: 1.86, horns: .55,
    pelvis: [0, 2.08, 0], spine: rise([[.62, 2.22], [1.42, 2.18]]), neck: rise([[2.26, 1.92], [2.44, 1.87], [2.60, 1.83], [2.76, 1.79], [2.92, 1.75]]), headTip: [4.50, 1.02, 0], jaw: [3.22, 1.27, 0], jawTip: [4.34, .82, 0],
    tail: rise([[-.36, 1.96], [-.76, 1.74], [-1.15, 1.52], [-1.53, 1.32], [-1.88, 1.16], [-2.21, 1.04], [-2.52, .95], [-2.82, .89]]),
    leg: [[0, 1.86, .44], [.32, 1.02, .54], [-.04, .30, .48], [.08, .09, .48], [.40, .03, .49]], arm: [[2.05, 1.46, .52], [1.77, .88, .70], [2.00, .22, .58], [2.07, .07, .58], [2.32, .03, .59]],
    gait: { walk: 1.1, run: 6.6, lift: .18, width: .50 },
  },
  // Ten metres of duck-billed dinosaur, with hooves and a crest of flesh.
  edmontosaurus: {
    name: 'Edmontosaurus', rig: 'quad', reach: .56, dip: 3.5, kg: 5000, L: 10.6, hip: 2.34,
    pelvis: [0, 2.50, 0], spine: rise([[.75, 2.60], [1.60, 2.44]]), neck: rise([[2.34, 2.16], [2.66, 2.22], [2.94, 2.40], [3.18, 2.62], [3.44, 2.77]]), headTip: [4.36, 2.46, 0], jaw: [3.53, 2.57, 0], jawTip: [4.22, 2.32, 0],
    tail: rise([[-.46, 2.47], [-1.28, 2.37], [-2.14, 2.29], [-3.00, 2.23], [-3.86, 2.20], [-4.68, 2.20], [-5.44, 2.22], [-6.16, 2.25]]),
    leg: [[0, 2.34, .34], [.42, 1.24, .42], [-.08, .42, .38], [.09, .12, .38], [.50, .04, .39]], arm: [[2.10, 1.78, .34], [1.90, 1.16, .45], [2.05, .42, .39], [2.11, .08, .39], [2.30, .03, .39]],
    gait: { walk: 1.3, run: 9.5, lift: .24, width: .38 },
  },
  // A table with a club on the end of it.
  ankylosaurus: {
    name: 'Ankylosaurus', rig: 'quad', heavy: 1, reach: .50, dip: 1.5, kg: 5500, L: 7.0, hip: 1.30,
    pelvis: [0, 1.42, 0], spine: rise([[.55, 1.50], [1.25, 1.46]]), neck: rise([[1.93, 1.30], [2.12, 1.28], [2.30, 1.26], [2.46, 1.24], [2.62, 1.22]]), headTip: [3.30, .98, 0], jaw: [2.74, 1.02, 0], jawTip: [3.22, .86, 0],
    tail: rise([[-.35, 1.34], [-.85, 1.17], [-1.35, 1.02], [-1.85, .90], [-2.33, .81], [-2.80, .76], [-3.24, .74], [-3.70, .74]]),
    leg: [[0, 1.30, .46], [.22, .76, .58], [-.03, .24, .52], [.06, .07, .52], [.30, .025, .53]], arm: [[1.74, .98, .52], [1.52, .60, .72], [1.70, .19, .62], [1.76, .06, .62], [1.97, .025, .63]],
    gait: { walk: .9, run: 3.4, lift: .12, width: .56 },
  },
  pachycephalosaurus: {
    name: 'Pachycephalosaurus', rig: 'biped', reach: .83, kg: 380, L: 4.5, hip: 1.13,
    pelvis: [0, 1.20, 0], spine: rise([[.30, 1.23], [.66, 1.19]]), neck: rise([[.98, 1.13], [1.09, 1.21], [1.18, 1.33], [1.26, 1.46], [1.36, 1.54]]), headTip: [1.84, 1.38, 0], jaw: [1.42, 1.41, 0], jawTip: [1.79, 1.30, 0],
    tail: rise([[-.20, 1.19], [-.55, 1.17], [-.93, 1.165], [-1.31, 1.17], [-1.67, 1.185], [-2.01, 1.20], [-2.32, 1.215], [-2.60, 1.23]]),
    leg: [[0, 1.13, .15], [.22, .68, .18], [-.03, .30, .16], [.06, .055, .145], [.28, .02, .145]], arm: [[.91, .94, .16], [.80, .76, .20], [.91, .63, .19], [.96, .59, .18], [1.04, .52, .17]],
    gait: { walk: 1.4, run: 8.4, lift: .14, width: .12 },
  },
  thescelosaurus: {
    name: 'Thescelosaurus', rig: 'biped', reach: .9, kg: 240, L: 3.6, hip: .94,
    pelvis: [0, 1.00, 0], spine: rise([[.27, 1.02], [.59, .98]]), neck: rise([[.88, .92], [.98, .98], [1.07, 1.08], [1.15, 1.18], [1.24, 1.25]]), headTip: [1.57, 1.16, 0], jaw: [1.28, 1.19, 0], jawTip: [1.53, 1.11, 0],
    tail: rise([[-.17, .99], [-.46, .97], [-.77, .96], [-1.08, .965], [-1.38, .975], [-1.66, .99], [-1.91, 1.0], [-2.14, 1.01]]),
    leg: [[0, .94, .13], [.22, .58, .165], [-.04, .25, .145], [.05, .05, .13], [.27, .018, .13]], arm: [[.81, .76, .14], [.70, .58, .18], [.80, .43, .165], [.85, .39, .155], [.94, .33, .15]],
    gait: { walk: 1.3, run: 8.8, lift: .12, width: .11 },
  },
  // The chicken from hell.
  anzu: {
    name: 'Anzu', rig: 'biped', reach: .72, kg: 225, L: 3.4, hip: 1.36,
    pelvis: [0, 1.44, 0], spine: rise([[.22, 1.47], [.48, 1.44]]), neck: rise([[.70, 1.42], [.84, 1.56], [.93, 1.76], [.98, 1.97], [1.06, 2.12]]), headTip: [1.42, 2.03, 0], jaw: [1.10, 2.045, 0], jawTip: [1.38, 1.97, 0],
    tail: rise([[-.14, 1.45], [-.34, 1.46], [-.55, 1.48], [-.76, 1.50], [-.96, 1.525], [-1.15, 1.55], [-1.32, 1.575], [-1.48, 1.60]]),
    leg: [[0, 1.36, .13], [.24, .88, .16], [-.06, .42, .14], [.04, .06, .13], [.28, .02, .13]], arm: [[.66, 1.24, .15], [.50, 1.02, .20], [.68, .86, .19], [.78, .78, .18], [.96, .64, .17]],
    gait: { walk: 1.6, run: 10.5, lift: .16, width: .11 },
  },
  // You, low down: about a kilo and a half, hands first. We know the burrow; the animal is a guess at what dug it.
  digger: { ...SMALL, name: 'The digger', kg: 1.5 },
  didelphodon: scale(SMALL, 1.62, { name: 'Didelphodon', kg: 5, gait: { walk: .7, run: 4.6 } }),
  // A giraffe's height and a fraction of the weight. Standing: wings folded, walking on its knuckles.
  azhdarchid: {
    name: 'Giant azhdarchid', rig: 'quad', reach: .60, dip: 6.2, kg: 220, L: 5.4, hip: 1.60, stiffTail: 1,
    pelvis: [0, 1.72, 0], spine: rise([[.22, 1.84], [.50, 2.00]]), neck: rise([[.78, 2.16], [1.14, 2.70], [1.46, 3.26], [1.78, 3.80], [2.06, 4.18]]), headTip: [4.20, 3.62, 0], jaw: [2.24, 4.02, 0], jawTip: [4.12, 3.48, 0],
    tail: rise([[-.10, 1.70], [-.16, 1.68], [-.22, 1.66], [-.28, 1.64], [-.33, 1.62], [-.38, 1.60], [-.43, 1.58], [-.48, 1.56]]),
    leg: [[0, 1.60, .15], [.24, .96, .20], [-.10, .34, .17], [.00, .05, .17], [.24, .015, .18]], arm: [[.70, 1.96, .22], [.44, 1.50, .40], [.82, .86, .36], [.94, .09, .34], [1.10, .02, .37]],
    gait: { walk: 1.5, run: 5.0, lift: .16, width: .24 },
  },
  // The same animal in the air, ten metres across.
  azhdarchidFly: { name: 'Giant azhdarchid', rig: 'fly', kg: 220, L: 5.4, hip: .4, span: 10.2, pelvis: [-.25, 0, 0], spine: rise([[0, .02], [.22, .04]]), neck: rise([[.45, .06], [.85, .10], [1.25, .14], [1.65, .18], [2.0, .20]]), headTip: [4.18, .10, 0], jaw: [2.18, .12, 0], jawTip: [4.1, .06, 0], tail: rise([[-.30, 0], [-.36, 0], [-.42, 0], [-.48, 0], [-.54, 0], [-.60, 0], [-.66, 0], [-.72, 0]]), leg: [[-.25, 0, .12], [-.62, -.03, .30], [-1.20, -.05, .36], [-1.36, -.05, .37], [-1.55, -.06, .38]], arm: [[.30, .10, .22], [.18, .12, .78], [.52, .12, 1.50], [.42, .12, 2.34], [-.55, .10, 5.1]], gait: { walk: 1, run: 1, lift: 0, width: .3 } },
  // The long jaw at the bend of the river.
  croc: croc({ name: 'Crocodylian', L: 3.6, h: .40, sk: .50, kg: 170, gait: { walk: .8, run: 3.0 } }),
  // Eleven metres. One tooth of one, in river mud.
  mosasaur: { name: 'Mosasaur', rig: 'fish', kg: 5000, L: 11, deep: .070, wide: .060, eel: .6 },
  sturgeon: { name: 'Sturgeon', rig: 'fish', kg: 14, L: 1.3, deep: .065, wide: .060, eel: .3 },
  paddlefish: { name: 'Paddlefish', rig: 'fish', kg: 9, L: 1.2, deep: .07, wide: .055, eel: .2 },
};

const mirror = (p) => [p[0], p[1], -p[2]]; export const FISHN = 7;
/** The bone list: [{ name, parent, a, b }] with a = joint, b = far end, in bind space. */
export function bonesOf(kind) {
  const j = ANIMALS[kind], out = [], index = {}; const push = (name, parent, a, b) => { index[name] = out.length; out.push({ name, parent: parent === null ? -1 : index[parent], a, b }); };
  if (j.rig === 'fish') { const L = j.L, x = (i) => (.5 - i / FISHN) * L; push('head', null, [x(1), 0, 0], [x(0), 0, 0]); push('jaw', 'head', [x(.75), -.02 * L, 0], [x(.05), -.01 * L, 0]); for (let i = 1; i < FISHN; i++) push('b' + i, i > 1 ? 'b' + (i - 1) : 'head', [x(i), 0, 0], [x(i + 1), 0, 0]); return { bones: out, index }; }
  push('pelvis', null, j.pelvis, j.spine[0]); push('spine', 'pelvis', j.spine[0], j.spine[1]); push('chest', 'spine', j.spine[1], j.neck[0]);
  for (let i = 0; i < 4; i++) push('neck' + (i + 1), i ? 'neck' + i : 'chest', j.neck[i], j.neck[i + 1]);
  push('head', 'neck4', j.neck[4], j.headTip); push('jaw', 'head', j.jaw, j.jawTip);
  for (let i = 0; i < 7; i++) push('tail' + (i + 1), i ? 'tail' + i : 'pelvis', j.tail[i], j.tail[i + 1]);
  for (const [S, m] of [['R', (p) => p], ['L', mirror]]) {
    ['thigh', 'shin', 'meta', 'toes'].forEach((n, i, a) => push(n + S, i ? a[i - 1] + S : 'pelvis', m(j.leg[i]), m(j.leg[i + 1])));
    ['arm', 'fore', 'hand', 'fing'].forEach((n, i, a) => push(n + S, i ? a[i - 1] + S : 'chest', m(j.arm[i]), m(j.arm[i + 1])));
  }
  return { bones: out, index };
}
export const BONE_COUNT = 32;
