// Where the joints are. One table per animal, in metres, in the bind pose: origin on
// the ground under the hips, x forward, y up, z to the animal's right. Only the right
// side is written down. The rig poses these joints and tools/sculpt.mjs hangs flesh on
// them. Lengths and weights follow ../js/sources.js; what lies between the measured
// points is our reconstruction. Snakes have no table: see snake.js.

const rise = (rows) => rows.map(([x, y]) => [x, y, 0]);
/** A dyrosaurid. L length, h hip height, sk skull length, w how wide it stands. */
const croc = ({ L, h, sk, w = 1, neck = 1, name, kg, gait, ...o }) => {
  const nx = (i) => (.245 + .022 * neck * i) * L, n4 = nx(4), ny = 1.17 * h;
  return { name, rig: 'quad', croc: 1, kg, L, hip: h, skull: sk, wide: w, reach: .62, dip: .8,
    pelvis: [0, 1.18 * h, 0], spine: rise([[.075 * L, 1.25 * h], [.165 * L, 1.24 * h]]), neck: rise([[nx(0), 1.15 * h], [nx(1), 1.14 * h], [nx(2), 1.15 * h], [nx(3), 1.165 * h], [n4, ny]]), headTip: [n4 + sk, ny - .10 * sk, 0], jaw: [n4 + .05 * sk, ny - .13 * sk, 0], jawTip: [n4 + .97 * sk, ny - .16 * sk, 0],
    tail: rise([[-.045, 1.14], [-.115, 1.05], [-.185, .94], [-.255, .83], [-.322, .74], [-.386, .67], [-.446, .62], [-.505, .58]].map(([x, y]) => [x * L, y * h])),
    leg: [[0, h, .050 * L * w], [.052 * L, .60 * h, .088 * L * w], [-.022 * L, .20 * h, .082 * L * w], [.010 * L, .055 * h, .080 * L * w], [.064 * L, .022 * h, .086 * L * w]], arm: [[.218 * L, .84 * h, .052 * L * w], [.180 * L, .47 * h, .086 * L * w], [.214 * L, .14 * h, .080 * L * w], [.228 * L, .050 * h, .080 * L * w], [.270 * L, .022 * h, .085 * L * w]],
    gait: { lift: .22 * h, width: .081 * L * w, ...gait }, ...o };
};
/** A side-necked turtle. S shell length, W its width against its length. */
const turtle = ({ S, W, h = .30, head = .16, name, kg }) => ({ name, rig: 'quad', turtle: 1, stiff: 1, kg, L: S * 1.25, shell: S, wide: W, high: h, skull: head * S, hip: .17 * S, reach: .55, dip: .35,
  pelvis: [0, .20 * S, 0], spine: rise([[.20, .22], [.42, .22]].map(([x, y]) => [x * S, y * S])), neck: rise([[.62, .17], [.675, .165], [.73, .165], [.785, .17], [.84, .175]].map(([x, y]) => [x * S, y * S])), headTip: [(.84 + head) * S, .165 * S, 0], jaw: [(.85) * S, .155 * S, 0], jawTip: [(.83 + head) * S, .145 * S, 0],
  tail: rise([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [(-.20 - .018 * i) * S, (.12 - .006 * i) * S])),
  leg: [[-.02, .15, .24], [.04, .125, .40], [-.08, .055, .45], [-.065, .022, .46], [.02, .010, .49]].map(([x, y, z]) => [x * S, y * S, z * S * W / .8]), arm: [[.50, .15, .24], [.57, .125, .41], [.64, .055, .46], [.655, .022, .47], [.735, .010, .50]].map(([x, y, z]) => [x * S, y * S, z * S * W / .8]), gait: { walk: .25, run: 1.0, lift: .05 * S, width: .46 * S * W / .8 } });

export const ANIMALS = {
  // You, the other you: two metres, a short snout for its family, long in the shin.
  cerrejonisuchus: croc({ name: 'Cerrejonisuchus', L: 2.0, h: .27, sk: .33, kg: 28, gait: { walk: .8, run: 3.2 } }),
  // A long thin snout on a body for quiet rivers.
  acherontisuchus: croc({ name: 'Acherontisuchus', L: 5.5, h: .58, sk: .92, kg: 480, neck: 1.1, gait: { walk: .8, run: 2.8 } }),
  // Short, blunt, wide and armoured. Its length is the least certain number here.
  anthracosuchus: croc({ name: 'Anthracosuchus', L: 4.6, h: .52, sk: .72, w: 1.22, kg: 420, gait: { walk: .7, run: 2.6 } }),
  carbonemys: turtle({ name: 'Carbonemys', S: 1.72, W: .80, h: .31, head: .155, kg: 600 }),
  puentemys: turtle({ name: 'Puentemys', S: 1.51, W: .97, h: .25, head: .15, kg: 420 }),
  lungfish: { name: 'Lungfish', rig: 'fish', kg: 9, L: 1.3, deep: .075, wide: .060, eel: 1 }, bonytongue: { name: 'Bonytongue', rig: 'fish', kg: 30, L: 1.5, deep: .125, wide: .072 }, minnow: { name: 'Small fish', rig: 'fish', kg: .15, L: .2, deep: .15, wide: .055 },
  // For the opening only: who stood in the older, more open forest. A long-necked
  // dinosaur there is our inference; a meat-eater of this family is known from teeth and bone.
  titanosaur: {
    name: 'Titanosaur', rig: 'quad', heavy: 1, reach: .55, dip: 1, kg: 9000, L: 13, hip: 2.1,
    pelvis: [0, 2.35, 0], spine: rise([[.80, 2.50], [1.75, 2.52]]), neck: rise([[2.65, 2.42], [3.45, 2.85], [4.30, 3.45], [5.15, 4.05], [5.95, 4.50]]), headTip: [6.50, 4.30, 0], jaw: [6.0, 4.36, 0], jawTip: [6.46, 4.20, 0],
    tail: rise([[-.55, 2.26], [-1.4, 2.02], [-2.3, 1.78], [-3.2, 1.60], [-4.1, 1.48], [-4.95, 1.42], [-5.75, 1.40], [-6.5, 1.42]]),
    leg: [[0, 2.10, .48], [.14, 1.22, .50], [-.06, .42, .47], [.05, .12, .47], [.36, .04, .48]], arm: [[2.35, 1.86, .50], [2.12, 1.18, .56], [2.28, .42, .50], [2.32, .11, .50], [2.46, .03, .50]], gait: { walk: 1.1, run: 3, lift: .22, width: .48 },
  },
  abelisaur: {
    name: 'Abelisaurid', rig: 'biped', reach: .84, kg: 900, L: 6.2, hip: 1.55,
    pelvis: [0, 1.64, 0], spine: rise([[.40, 1.68], [.92, 1.64]]), neck: rise([[1.38, 1.60], [1.56, 1.72], [1.71, 1.90], [1.84, 2.08], [1.99, 2.20]]), headTip: [2.60, 2.12, 0], jaw: [2.04, 2.09, 0], jawTip: [2.57, 2.00, 0],
    tail: rise([[-.26, 1.64], [-.80, 1.62], [-1.36, 1.61], [-1.92, 1.62], [-2.46, 1.64], [-2.96, 1.67], [-3.42, 1.69], [-3.84, 1.71]]),
    leg: [[0, 1.55, .18], [.36, .96, .22], [.02, .43, .19], [.13, .085, .17], [.50, .03, .17]], arm: [[1.40, 1.30, .19], [1.28, 1.14, .23], [1.34, 1.06, .23], [1.38, 1.03, .23], [1.44, .99, .22]], gait: { walk: 1.9, run: 8, lift: .2, width: .15 },
  },
};

const mirror = (p) => [p[0], p[1], -p[2]]; export const FISHN = 7;
/** The bone list: [{ name, parent, a, b }] with a = joint, b = far end, in bind space. */
export function bonesOf(kind) {
  const j = ANIMALS[kind], out = [], index = {}; const push = (name, parent, a, b) => { index[name] = out.length; out.push({ name, parent: parent === null ? -1 : index[parent], a, b }); };
  if (kind === 'boa') { push('head', null, [0, 0, 0], [1, 0, 0]); push('jaw', 'head', [.03, -.07, 0], [.97, -.09, 0]); push('tongue', 'head', [.80, -.075, 0], [1.3, -.075, 0]); return { bones: out, index }; }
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
