// Where the joints are. One table per animal, in metres, in the bind pose: origin
// on the ground under the hips, x forward, y up, z to the animal's right. Heads are
// drawn level, and the rig tilts them. Only the right side is written down.
//
// The rig poses these joints and tools/sculpt.mjs hangs flesh on them. Overall
// lengths and weights follow the sources in ../js/sources.js; everything between
// the measured points is our reconstruction.

const rise = (rows) => rows.map(([x, y]) => [x, y, 0]);

export const ANIMALS = {
  // A big one, femur 47 cm: shin shorter than thigh, long hands, long low head.
  herrerasaurus: {
    name: 'Herrerasaurus', reach: 0.88, rig: 'biped', kg: 210, L: 4.3, hip: 1.00,
    pelvis: [0, 1.06, 0], spine: rise([[.26, 1.085], [.58, 1.06]]), neck: rise([[.86, 1.02], [.99, 1.10], [1.10, 1.22], [1.20, 1.35], [1.33, 1.43]]), headTip: [1.79, 1.40, 0], jaw: [1.37, 1.365, 0], jawTip: [1.77, 1.345, 0],
    tail: rise([[-.16, 1.06], [-.50, 1.045], [-.86, 1.04], [-1.22, 1.05], [-1.58, 1.065], [-1.94, 1.085], [-2.26, 1.10], [-2.54, 1.115]]),
    leg: [[0, 1.00, .115], [.25, .60, .145], [0, .27, .125], [.085, .055, .11], [.33, .02, .11]], arm: [[.86, .82, .125], [.74, .62, .165], [.90, .495, .155], [1.0, .44, .145], [1.15, .32, .13]],
    gait: { walk: 1.6, run: 9.2, lift: .14, width: .095 },
  },
  // Small, slight, and not fussy about its food.
  eoraptor: {
    name: 'Eoraptor', rig: 'biped', kg: 10, L: 1.35, hip: .36,
    pelvis: [0, .385, 0], spine: rise([[.085, .395], [.20, .385]]), neck: rise([[.30, .375], [.345, .41], [.385, .46], [.425, .515], [.47, .55]]), headTip: [.60, .54, 0], jaw: [.482, .532, 0], jawTip: [.595, .527, 0],
    tail: rise([[-.055, .385], [-.16, .38], [-.27, .38], [-.38, .385], [-.49, .392], [-.60, .40], [-.69, .405], [-.77, .41]]),
    leg: [[0, .36, .04], [.075, .225, .05], [-.045, .105, .045], [.01, .018, .04], [.085, .007, .04]], arm: [[.285, .31, .042], [.245, .25, .055], [.29, .215, .052], [.315, .20, .048], [.34, .17, .045]],
    gait: { walk: 1.2, run: 7.6, lift: .07, width: .034 },
  },
  // The biggest hunter in the valley, on four pillars.
  saurosuchus: {
    name: 'Saurosuchus', reach: 0.44, rig: 'quad', dip: 3.1, kg: 1050, L: 6.4, hip: 1.18, heavy: 1,
    pelvis: [0, 1.27, 0], spine: rise([[.45, 1.31], [1.05, 1.27]]), neck: rise([[1.62, 1.19], [1.80, 1.23], [1.97, 1.29], [2.13, 1.35], [2.30, 1.38]]), headTip: [3.04, 1.30, 0], jaw: [2.36, 1.27, 0], jawTip: [3.01, 1.20, 0],
    tail: rise([[-.28, 1.24], [-.76, 1.14], [-1.24, 1.03], [-1.72, .93], [-2.20, .85], [-2.64, .80], [-3.04, .77], [-3.40, .76]]),
    leg: [[0, 1.16, .20], [.23, .70, .235], [-.06, .24, .215], [.08, .06, .21], [.36, .02, .22]], arm: [[1.52, .97, .22], [1.34, .60, .265], [1.50, .18, .245], [1.56, .055, .245], [1.72, .02, .25]],
    gait: { walk: 1.3, run: 6.2, lift: .13, width: .20 },
  },
  // The commonest animal in the valley: a barrel with a beak.
  hyperodapedon: {
    name: 'Hyperodapedon', rig: 'quad', dip: 1.25, kg: 62, L: 1.55, hip: .36,
    pelvis: [0, .41, 0], spine: rise([[.13, .43], [.32, .42]]), neck: rise([[.53, .395], [.58, .40], [.625, .405], [.665, .405], [.705, .40]]), headTip: [.985, .315, 0], jaw: [.73, .325, 0], jawTip: [.955, .265, 0],
    tail: rise([[-.10, .39], [-.19, .35], [-.27, .31], [-.345, .275], [-.415, .245], [-.48, .22], [-.54, .20], [-.60, .185]]),
    leg: [[0, .34, .115], [.10, .21, .175], [-.03, .07, .16], [.015, .025, .16], [.145, .01, .17]], arm: [[.47, .31, .125], [.38, .18, .20], [.465, .055, .18], [.49, .02, .18], [.575, .01, .185]],
    gait: { walk: .7, run: 3.9, lift: .055, width: .15 },
  },
  // A plant-chewing relative of ours with a very big head.
  exaeretodon: {
    name: 'Exaeretodon', rig: 'quad', dip: 1.5, kg: 110, L: 1.9, hip: .47,
    pelvis: [0, .53, 0], spine: rise([[.19, .565], [.47, .56]]), neck: rise([[.76, .53], [.82, .535], [.875, .54], [.925, .54], [.975, .535]]), headTip: [1.375, .455, 0], jaw: [1.03, .44, 0], jawTip: [1.34, .385, 0],
    tail: rise([[-.14, .50], [-.22, .455], [-.295, .41], [-.365, .37], [-.43, .335], [-.49, .305], [-.545, .28], [-.60, .26]]),
    leg: [[0, .46, .13], [.13, .28, .185], [-.04, .085, .165], [.02, .03, .165], [.15, .012, .17]], arm: [[.69, .43, .15], [.57, .25, .225], [.68, .07, .195], [.715, .025, .195], [.81, .012, .20]],
    gait: { walk: .9, run: 5.0, lift: .07, width: .16 },
  },
  // You, low down: about twelve kilos, whiskers first.
  chiniquodon: {
    name: 'Chiniquodon', rig: 'quad', kg: 12, L: 1.05, hip: .215,
    pelvis: [0, .25, 0], spine: rise([[.095, .268], [.235, .265]]), neck: rise([[.37, .255], [.405, .265], [.435, .278], [.462, .29], [.49, .295]]), headTip: [.685, .262, 0], jaw: [.518, .252, 0], jawTip: [.668, .228, 0],
    tail: rise([[-.07, .24], [-.125, .218], [-.178, .198], [-.23, .182], [-.28, .17], [-.327, .162], [-.37, .158], [-.41, .157]]),
    leg: [[0, .215, .058], [.062, .13, .082], [-.022, .042, .072], [.008, .014, .072], [.072, .007, .074]], arm: [[.335, .20, .062], [.278, .118, .096], [.335, .036, .082], [.354, .013, .082], [.408, .007, .084]],
    gait: { walk: .8, run: 5.2, lift: .042, width: .07 },
  },
  // A rhino-sized cousin with a beak and no tusks.
  ischigualastia: {
    name: 'Ischigualastia', reach: 0.38, rig: 'quad', dip: 2.2, kg: 1500, L: 3.3, hip: 1.12, heavy: 1,
    pelvis: [0, 1.28, 0], spine: rise([[.36, 1.39], [.86, 1.42]]), neck: rise([[1.42, 1.34], [1.53, 1.33], [1.63, 1.31], [1.72, 1.285], [1.82, 1.26]]), headTip: [2.50, .96, 0], jaw: [1.95, .98, 0], jawTip: [2.44, .80, 0],
    tail: rise([[-.28, 1.20], [-.40, 1.09], [-.50, .98], [-.585, .875], [-.655, .78], [-.71, .695], [-.755, .62], [-.79, .555]]),
    leg: [[0, 1.10, .28], [.20, .66, .335], [-.05, .18, .30], [.04, .06, .30], [.26, .02, .31]], arm: [[1.27, 1.03, .32], [1.06, .62, .45], [1.22, .15, .38], [1.28, .05, .38], [1.44, .02, .39]],
    gait: { walk: 1.0, run: 4.4, lift: .11, width: .30 },
  },
  // A lawn ornament in plate armour.
  aetosauroides: {
    name: 'Aetosauroides', reach: 0.4, rig: 'quad', dip: 1.3, kg: 75, L: 2.3, hip: .36,
    pelvis: [0, .44, 0], spine: rise([[.18, .47], [.43, .455]]), neck: rise([[.70, .405], [.755, .405], [.805, .41], [.85, .41], [.895, .405]]), headTip: [1.095, .345, 0], jaw: [.915, .355, 0], jawTip: [1.065, .315, 0],
    tail: rise([[-.13, .41], [-.31, .345], [-.49, .285], [-.67, .24], [-.84, .205], [-.99, .18], [-1.12, .165], [-1.24, .155]]),
    leg: [[0, .36, .11], [.09, .215, .145], [-.03, .07, .135], [.015, .025, .135], [.13, .01, .14]], arm: [[.62, .31, .115], [.54, .18, .16], [.61, .055, .145], [.635, .02, .145], [.71, .01, .15]],
    gait: { walk: .8, run: 3.6, lift: .05, width: .135 },
  },
  // The flat head in the pool.
  proterochampsa: {
    name: 'Proterochampsa', rig: 'quad', kg: 70, L: 2.3, hip: .19, low: 1,
    pelvis: [0, .225, 0], spine: rise([[.20, .235], [.46, .235]]), neck: rise([[.72, .225], [.775, .225], [.825, .225], [.87, .225], [.915, .225]]), headTip: [1.36, .165, 0], jaw: [.945, .165, 0], jawTip: [1.345, .135, 0],
    tail: rise([[-.13, .22], [-.29, .20], [-.45, .18], [-.61, .16], [-.765, .145], [-.91, .13], [-1.04, .12], [-1.16, .11]]),
    leg: [[0, .20, .12], [.085, .165, .235], [-.02, .055, .26], [.025, .02, .265], [.13, .01, .28]], arm: [[.66, .185, .125], [.59, .145, .23], [.665, .05, .25], [.69, .02, .255], [.765, .01, .27]],
    gait: { walk: .5, run: 3.0, lift: .04, width: .25 },
  },
  // Long-legged, light, a distant relative of crocodiles that ran.
  trialestes: {
    name: 'Trialestes', reach: 0.44, rig: 'quad', dip: 3.3, kg: 18, L: 1.5, hip: .42,
    pelvis: [0, .45, 0], spine: rise([[.13, .465], [.31, .455]]), neck: rise([[.48, .44], [.535, .465], [.585, .50], [.63, .535], [.675, .555]]), headTip: [.90, .53, 0], jaw: [.70, .527, 0], jawTip: [.89, .51, 0],
    tail: rise([[-.08, .44], [-.20, .42], [-.32, .40], [-.43, .385], [-.54, .375], [-.64, .37], [-.73, .37], [-.81, .37]]),
    leg: [[0, .42, .05], [.095, .26, .06], [-.05, .105, .052], [.01, .018, .05], [.085, .007, .05]], arm: [[.44, .385, .055], [.37, .245, .066], [.43, .095, .058], [.445, .016, .056], [.50, .007, .056]],
    gait: { walk: 1.0, run: 7.4, lift: .08, width: .046 },
  },
};

const mirror = (p) => [p[0], p[1], -p[2]];
/** The bone list: [{ name, parent, a, b }] with a = joint, b = far end, in bind space. */
export function bonesOf(kind) {
  const j = ANIMALS[kind], out = [], index = {};
  const push = (name, parent, a, b) => { index[name] = out.length; out.push({ name, parent: parent === null ? -1 : index[parent], a, b }); };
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
