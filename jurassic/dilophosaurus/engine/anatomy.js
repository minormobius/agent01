// Where the joints are. One table per animal, in metres, in the bind pose:
// origin on the ground under the hips, x forward, y up, z to the animal's right.
// Only the right side is written down; the left is its mirror image.
//
// The rig poses these joints, tools/sculpt.mjs hangs flesh on them, and the
// selftest checks the Dilophosaurus against the published bone lengths. Its
// limb proportions follow the femur, tibia and metatarsal that sum to the
// 1412 mm hindlimb in Dececchi et al. (2020). The rest is our reconstruction.

export const ANIMALS = {
  dilophosaurus: {
    name: 'Dilophosaurus wetherilli', rig: 'biped', massRef: 372, hip: 1.20,
    pelvis: [0, 1.24, 0], spine: [[0.30, 1.27, 0], [0.68, 1.24, 0]],
    neck: [[1.02, 1.20, 0], [1.22, 1.32, 0], [1.38, 1.52, 0], [1.52, 1.74, 0], [1.72, 1.89, 0]],
    headTip: [2.27, 1.86, 0], jaw: [1.77, 1.80, 0], jawTip: [2.24, 1.80, 0],
    tail: [[-0.18, 1.24, 0], [-0.62, 1.22, 0], [-1.10, 1.23, 0], [-1.60, 1.26, 0], [-2.12, 1.29, 0], [-2.66, 1.32, 0], [-3.20, 1.35, 0], [-3.74, 1.38, 0]],
    leg: [[0, 1.18, 0.13], [0.24, 0.69, 0.16], [-0.16, 0.295, 0.13], [0.03, 0.055, 0.11], [0.33, 0.02, 0.11]],
    arm: [[0.96, 1.00, 0.15], [0.83, 0.77, 0.19], [0.985, 0.66, 0.18], [1.075, 0.61, 0.17], [1.17, 0.50, 0.16]],
    gait: { walk: 1.9, run: 9.4, lift: 0.16, width: 0.10 },
  },
  syntarsus: {
    name: '“Syntarsus” kayentakatae', rig: 'biped', massRef: 28, hip: 0.62,
    pelvis: [0, 0.65, 0], spine: [[0.13, 0.665, 0], [0.32, 0.655, 0]],
    neck: [[0.48, 0.65, 0], [0.58, 0.72, 0], [0.66, 0.83, 0], [0.74, 0.94, 0], [0.84, 1.01, 0]],
    headTip: [1.07, 0.985, 0], jaw: [0.855, 0.965, 0], jawTip: [1.06, 0.965, 0],
    tail: [[-0.09, 0.65, 0], [-0.28, 0.645, 0], [-0.48, 0.65, 0], [-0.70, 0.665, 0], [-0.92, 0.68, 0], [-1.14, 0.70, 0], [-1.36, 0.715, 0], [-1.58, 0.73, 0]],
    leg: [[0, 0.61, 0.06], [0.105, 0.37, 0.07], [-0.09, 0.165, 0.06], [0.01, 0.025, 0.05], [0.13, 0.008, 0.05]],
    arm: [[0.45, 0.555, 0.06], [0.39, 0.46, 0.08], [0.465, 0.41, 0.075], [0.50, 0.385, 0.07], [0.54, 0.34, 0.065]],
    gait: { walk: 1.4, run: 8.6, lift: 0.10, width: 0.045 },
  },
  scutellosaurus: {
    name: 'Scutellosaurus lawleri', rig: 'biped', massRef: 5, hip: 0.27,
    pelvis: [0, 0.285, 0], spine: [[0.07, 0.29, 0], [0.17, 0.275, 0]],
    neck: [[0.26, 0.265, 0], [0.295, 0.285, 0], [0.32, 0.31, 0], [0.345, 0.335, 0], [0.37, 0.35, 0]],
    headTip: [0.455, 0.335, 0], jaw: [0.38, 0.33, 0], jawTip: [0.45, 0.328, 0],
    tail: [[-0.05, 0.285, 0], [-0.14, 0.28, 0], [-0.24, 0.275, 0], [-0.35, 0.272, 0], [-0.46, 0.27, 0], [-0.57, 0.272, 0], [-0.68, 0.276, 0], [-0.80, 0.28, 0]],
    leg: [[0, 0.265, 0.045], [0.055, 0.165, 0.055], [-0.03, 0.075, 0.05], [0.015, 0.014, 0.045], [0.065, 0.006, 0.045]],
    arm: [[0.235, 0.225, 0.04], [0.205, 0.165, 0.055], [0.24, 0.12, 0.05], [0.255, 0.10, 0.045], [0.27, 0.08, 0.045]],
    gait: { walk: 0.9, run: 7.2, lift: 0.06, width: 0.035 },
  },
  sarahsaurus: {
    name: 'Sarahsaurus aurifontanalis', rig: 'biped', massRef: 180, hip: 0.92,
    pelvis: [0, 0.97, 0], spine: [[0.24, 1.01, 0], [0.60, 1.05, 0]],
    neck: [[0.92, 1.08, 0], [1.10, 1.22, 0], [1.25, 1.40, 0], [1.38, 1.60, 0], [1.50, 1.74, 0]],
    headTip: [1.71, 1.70, 0], jaw: [1.52, 1.695, 0], jawTip: [1.70, 1.685, 0],
    tail: [[-0.14, 0.96, 0], [-0.44, 0.92, 0], [-0.76, 0.88, 0], [-1.10, 0.86, 0], [-1.45, 0.86, 0], [-1.80, 0.88, 0], [-2.15, 0.91, 0], [-2.50, 0.94, 0]],
    leg: [[0, 0.91, 0.14], [0.17, 0.50, 0.17], [-0.05, 0.17, 0.15], [0.06, 0.05, 0.14], [0.25, 0.02, 0.14]],
    arm: [[0.80, 0.86, 0.15], [0.70, 0.62, 0.20], [0.84, 0.45, 0.19], [0.90, 0.38, 0.18], [0.99, 0.30, 0.17]],
    gait: { walk: 1.2, run: 5.4, lift: 0.12, width: 0.13 },
  },
  kayentatherium: {
    name: 'Kayentatherium wellesi', rig: 'quad', massRef: 12, hip: 0.24,
    pelvis: [0, 0.27, 0], spine: [[0.10, 0.29, 0], [0.25, 0.285, 0]],
    neck: [[0.40, 0.27, 0], [0.43, 0.275, 0], [0.46, 0.28, 0], [0.485, 0.285, 0], [0.51, 0.29, 0]],
    headTip: [0.73, 0.235, 0], jaw: [0.53, 0.235, 0], jawTip: [0.71, 0.20, 0],
    tail: [[-0.09, 0.26, 0], [-0.15, 0.24, 0], [-0.20, 0.22, 0], [-0.25, 0.20, 0], [-0.30, 0.185, 0], [-0.34, 0.175, 0], [-0.38, 0.165, 0], [-0.42, 0.16, 0]],
    leg: [[0, 0.24, 0.09], [0.06, 0.15, 0.125], [-0.02, 0.055, 0.115], [0.01, 0.02, 0.115], [0.08, 0.01, 0.115]],
    arm: [[0.36, 0.22, 0.10], [0.30, 0.135, 0.145], [0.36, 0.05, 0.13], [0.38, 0.02, 0.13], [0.44, 0.01, 0.13]],
    gait: { walk: 0.8, run: 4.6, lift: 0.05, width: 0.10 },
  },
  calsoyasuchus: {
    name: 'Calsoyasuchus valliceps', rig: 'quad', massRef: 60, hip: 0.16,
    pelvis: [0, 0.18, 0], spine: [[0.22, 0.185, 0], [0.52, 0.185, 0]],
    neck: [[0.80, 0.18, 0], [0.86, 0.185, 0], [0.92, 0.19, 0], [0.97, 0.19, 0], [1.02, 0.19, 0]],
    headTip: [1.42, 0.13, 0], jaw: [1.02, 0.14, 0], jawTip: [1.41, 0.11, 0],
    tail: [[-0.14, 0.18, 0], [-0.33, 0.165, 0], [-0.52, 0.15, 0], [-0.72, 0.135, 0], [-0.92, 0.12, 0], [-1.12, 0.105, 0], [-1.32, 0.095, 0], [-1.52, 0.09, 0]],
    leg: [[0, 0.17, 0.12], [0.08, 0.14, 0.24], [-0.02, 0.05, 0.28], [0.03, 0.02, 0.29], [0.14, 0.01, 0.31]],
    arm: [[0.74, 0.16, 0.12], [0.67, 0.12, 0.22], [0.75, 0.045, 0.25], [0.78, 0.02, 0.26], [0.86, 0.01, 0.28]],
    gait: { walk: 0.5, run: 3.0, lift: 0.04, width: 0.27 },
  },
  kayentachelys: {
    name: 'Kayentachelys aprix', rig: 'quad', massRef: 6, hip: 0.07,
    pelvis: [0, 0.10, 0], spine: [[0.08, 0.11, 0], [0.17, 0.11, 0]],
    neck: [[0.25, 0.10, 0], [0.27, 0.105, 0], [0.29, 0.11, 0], [0.31, 0.115, 0], [0.33, 0.12, 0]],
    headTip: [0.40, 0.115, 0], jaw: [0.335, 0.105, 0], jawTip: [0.395, 0.10, 0],
    tail: [[-0.08, 0.08, 0], [-0.10, 0.075, 0], [-0.12, 0.07, 0], [-0.135, 0.065, 0], [-0.15, 0.06, 0], [-0.165, 0.055, 0], [-0.18, 0.05, 0], [-0.19, 0.045, 0]],
    leg: [[-0.02, 0.08, 0.09], [0.0, 0.065, 0.14], [-0.03, 0.03, 0.155], [-0.02, 0.012, 0.16], [0.02, 0.008, 0.17]],
    arm: [[0.22, 0.08, 0.09], [0.22, 0.065, 0.15], [0.26, 0.03, 0.17], [0.27, 0.012, 0.175], [0.31, 0.008, 0.185]],
    gait: { walk: 0.25, run: 0.5, lift: 0.02, width: 0.15 },
  },
};

const mirror = (p) => [p[0], p[1], -p[2]];

/** The bone list: [{ name, parent, a, b }] with a = joint, b = far end, in bind space. */
export function bonesOf(kind) {
  const j = ANIMALS[kind], out = [], index = {};
  const push = (name, parent, a, b) => { index[name] = out.length; out.push({ name, parent: parent === null ? -1 : index[parent], a, b }); };
  push('pelvis', null, j.pelvis, j.spine[0]);
  push('spine', 'pelvis', j.spine[0], j.spine[1]);
  push('chest', 'spine', j.spine[1], j.neck[0]);
  for (let i = 0; i < 4; i++) push('neck' + (i + 1), i ? 'neck' + i : 'chest', j.neck[i], j.neck[i + 1]);
  push('head', 'neck4', j.neck[4], j.headTip);
  push('jaw', 'head', j.jaw, j.jawTip);
  for (let i = 0; i < 7; i++) push('tail' + (i + 1), i ? 'tail' + i : 'pelvis', j.tail[i], j.tail[i + 1]);
  for (const [S, m] of [['R', (p) => p], ['L', mirror]]) {
    ['thigh', 'shin', 'meta', 'toes'].forEach((n, i, a) => push(n + S, i ? a[i - 1] + S : 'pelvis', m(j.leg[i]), m(j.leg[i + 1])));
    ['arm', 'fore', 'hand', 'fing'].forEach((n, i, a) => push(n + S, i ? a[i - 1] + S : 'chest', m(j.arm[i]), m(j.arm[i + 1])));
  }
  return { bones: out, index };
}
export const BONE_COUNT = 32;
