// The skeletons. Metres, for one reference adult of each animal; individuals are
// scaled from these. Forward is +x, up is +y, right is +z.
//
// Swimmers hang on a spine listed from the back of the skull to the tip of the
// tail, so a turn or a tail-beat can travel down it. Fins have two bones each.
// The Pteranodon is its own thing: its wing bones carry the proportions in
// Eaton (1910), table A, specimen YPM 2493.

const P = (x, y = 0, z = 0) => [x, y, z];

const swim = ({ len, snout, hinge, jawTip, spine, names, fins, ...rest }) => {
  const bones = [{ name: 'head', a: spine[0], b: snout }, { name: 'jaw', a: hinge, b: jawTip, on: 'head' }];
  for (let i = 0; i < names.length; i++) bones.push({ name: names[i], a: spine[i], b: spine[i + 1] });
  for (const [n, on, a, m, b] of fins) for (const [s, S] of [[1, 'R'], [-1, 'L']]) { const q = (p) => [p[0], p[1], p[2] * s]; bones.push({ name: n + S, a: q(a), b: q(m), on }, { name: n + S + 2, a: q(m), b: q(b), on: n + S }); }
  return finish({ type: 'swim', len, spine, names, fins, bones, ...rest });
};
function finish(b) { b.index = {}; b.bones.forEach((q, i) => { b.index[q.name] = i; }); return b; }

// beat: [tail-beat frequency at 1 body length/s, wave number along the body, amplitude, where it starts (0–1)]
export const BODIES = {
  tylosaurus: swim({
    len: 12, snout: P(4.43, -.02), hinge: P(2.86, -.17, 0), jawTip: P(4.36, -.17),
    spine: [P(2.75, .02), P(2.15, .0), P(1.15, .02), P(0, .02), P(-1.1, 0), P(-2, 0), P(-2.9, 0), P(-3.8, 0), P(-4.7, 0), P(-5.5, -.04), P(-6.3, -.28), P(-7.57, -.98)],
    names: ['neck', 'chest', 'back', 'loin', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
    fins: [['f', 'chest', P(1.66, -.36, .40), P(1.18, -.62, .98), P(.62, -.80, 1.48)], ['h', 'loin', P(-1.0, -.32, .34), P(-1.42, -.54, .82), P(-1.92, -.68, 1.24)]],
    beat: [0.62, 1.05, 0.34, 0.34], stroke: 'tail', turn: 1,
  }),
  platecarpus: swim({
    len: 5.4, snout: P(1.94, -.01), hinge: P(1.32, -.09), jawTip: P(1.91, -.085),
    spine: [P(1.28, .01), P(.98, 0), P(.5, .01), P(0, .01), P(-.52, 0), P(-.95, 0), P(-1.36, 0), P(-1.76, 0), P(-2.16, 0), P(-2.5, -.03), P(-2.86, -.17), P(-3.42, -.53)],
    names: ['neck', 'chest', 'back', 'loin', 't1', 't2', 't3', 't4', 't5', 't6', 't7'],
    fins: [['f', 'chest', P(.74, -.18, .19), P(.52, -.31, .44), P(.26, -.40, .66)], ['h', 'loin', P(-.46, -.16, .16), P(-.64, -.26, .36), P(-.84, -.32, .54)]],
    beat: [0.72, 1.05, 0.34, 0.34], stroke: 'tail', turn: 1,
  }),
  xiphactinus: swim({
    len: 5, snout: P(2.14, .16), hinge: P(1.70, -.20), jawTip: P(2.10, .13),
    spine: [P(1.42, .02), P(.85, .02), P(.2, .02), P(-.45, .02), P(-1.05, .02), P(-1.6, .02), P(-2.1, .02), P(-2.86, .02)],
    names: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'],
    fins: [['f', 'b1', P(1.22, -.33, .10), P(.95, -.56, .32), P(.66, -.76, .46)], ['h', 'b4', P(-.5, -.36, .06), P(-.68, -.48, .12), P(-.86, -.58, .16)]],
    beat: [0.95, 0.95, 0.36, 0.42], stroke: 'tail', turn: .8,
  }),
  cretoxyrhina: swim({
    len: 6, snout: P(2.86, .02), hinge: P(2.02, -.22), jawTip: P(2.46, -.20),
    spine: [P(1.72, .02), P(1.05, .02), P(.3, .02), P(-.45, .02), P(-1.15, .02), P(-1.75, .03), P(-2.3, .05), P(-3.0, .46)],
    names: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'],
    fins: [['f', 'b1', P(1.28, -.34, .36), P(.86, -.56, .86), P(.34, -.72, 1.28)], ['h', 'b4', P(-.92, -.34, .14), P(-1.06, -.40, .26), P(-1.22, -.44, .36)]],
    beat: [0.95, 0.85, 0.30, 0.45], stroke: 'tail', turn: .7,
  }),
  squalicorax: swim({
    len: 2.6, snout: P(1.2, .0), hinge: P(.86, -.09), jawTip: P(1.06, -.085),
    spine: [P(.72, .0), P(.44, .0), P(.14, .0), P(-.18, .0), P(-.48, .0), P(-.74, .0), P(-.98, .02), P(-1.38, .22)],
    names: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'],
    fins: [['f', 'b1', P(.52, -.12, .13), P(.34, -.19, .31), P(.12, -.24, .46)], ['h', 'b4', P(-.38, -.12, .05), P(-.44, -.14, .10), P(-.52, -.16, .14)]],
    beat: [1.1, 0.95, 0.38, 0.40], stroke: 'tail', turn: .9,
  }),
  dolichorhynchops: swim({
    len: 3.1, snout: P(1.84, -.03), hinge: P(1.28, -.08), jawTip: P(1.82, -.055),
    spine: [P(1.24, .0), P(.98, -.01), P(.72, -.02), P(.42, -.01), P(-.1, .0), P(-.62, .0), P(-.92, .01), P(-1.28, .02)],
    names: ['n1', 'n2', 'n3', 'chest', 'back', 't1', 't2'],
    fins: [['f', 'chest', P(.34, -.14, .26), P(.24, -.20, .62), P(.02, -.24, .96)], ['h', 'back', P(-.46, -.12, .22), P(-.58, -.18, .58), P(-.82, -.22, .92)]],
    beat: [0.55, 0.3, 0.03, 0.5], stroke: 'four', turn: .5,
  }),
  styxosaurus: swim({
    len: 11, snout: P(6.54, .02), hinge: P(6.18, -.06), jawTip: P(6.52, -.04),
    spine: [P(6.12, .0), P(5.5, .02), P(4.9, .03), P(4.3, .03), P(3.7, .02), P(3.1, .0), P(2.5, -.02), P(1.9, -.02), P(1.3, .0), P(.5, .0), P(-.6, .0), P(-1.6, .0), P(-2.5, .02), P(-3.5, .04), P(-4.46, .05)],
    names: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'chest', 'back', 'loin', 't1', 't2', 't3'],
    fins: [['f', 'chest', P(.98, -.36, .66), P(.72, -.52, 1.34), P(.22, -.62, 2.0)], ['h', 'loin', P(-1.2, -.32, .54), P(-1.5, -.46, 1.16), P(-2.0, -.56, 1.74)]],
    beat: [0.28, 0.3, 0.04, 0.55], stroke: 'four', turn: .35,
  }),
  protostega: swim({
    len: 3, snout: P(1.46, -.02), hinge: P(1.16, -.10), jawTip: P(1.40, -.11),
    spine: [P(1.02, .0), P(.78, .0), P(-.1, .04), P(-1.0, .0), P(-1.34, -.04)],
    names: ['n1', 'shell', 'rump', 't1'],
    fins: [['f', 'shell', P(.66, -.10, .46), P(.58, -.16, 1.10), P(.10, -.22, 1.78)], ['h', 'rump', P(-.86, -.10, .34), P(-1.06, -.14, .56), P(-1.30, -.17, .74)]],
    beat: [0.42, 0.2, 0.0, 0.9], stroke: 'fore', turn: 0,
  }),
  hesperornis: swim({
    len: 1.5, snout: P(.98, .10), hinge: P(.75, .07), jawTip: P(.96, .085),
    spine: [P(.72, .10), P(.56, .09), P(.40, .04), P(.24, .0), P(-.06, .0), P(-.36, .0), P(-.58, .01)],
    names: ['n1', 'n2', 'n3', 'chest', 'back', 't1'],
    fins: [['h', 'back', P(-.24, -.06, .09), P(-.34, -.13, .20), P(-.50, -.15, .28)]],
    beat: [0.9, 0.3, 0.02, 0.9], stroke: 'feet', turn: .6,
  }),
};

// ------------------------------------------------------------------ Pteranodon
// Plan view of one spread wing, shoulder to tip, built from the bone lengths and
// a sweep at each joint. 4.9 m across, as Eaton estimated for the same animal.
export const WING = { hum: .202, fore: .296, meta: .454, p1: .550, p2: .474, p3: .318, p4: .190, femur: .192, tibia: .290 };
const wing = (() => {
  const go = (p, L, deg) => [p[0] + L * Math.sin(deg * Math.PI / 180), p[1], p[2] + L * Math.cos(deg * Math.PI / 180)];
  const s = P(.10, .035, .085), e = go(s, WING.hum, -20), w = go(e, WING.fore, 24), k = go(w, WING.meta, 5), a = go(k, WING.p1, -15), b = go(a, WING.p2, -21), c = go(b, WING.p3, -29), t = go(c, WING.p4, -40);
  return [s, e, w, k, a, b, c, t];
})();
const LEG = [P(-.17, -.015, .045), P(-.335, -.03, .145), P(-.615, -.03, .205), P(-.735, -.035, .215)];
export const pteranodonBody = (() => {
  const bones = [
    { name: 'body', a: P(-.20, 0), b: P(.16, .02) }, { name: 'neck1', a: P(.16, .02), b: P(.31, .05) }, { name: 'neck2', a: P(.31, .05), b: P(.46, .085) }, { name: 'neck3', a: P(.46, .085), b: P(.60, .11) },
    { name: 'head', a: P(.60, .11), b: P(1.30, .06) }, { name: 'jaw', a: P(.655, .045), b: P(1.20, .035), on: 'head' }, { name: 'tail', a: P(-.20, 0), b: P(-.36, 0) }];
  for (const [s, S] of [[1, 'R'], [-1, 'L']]) {
    const m = (p) => [p[0], p[1], p[2] * s], n = ['hum', 'fore', 'meta', 'p1', 'p2', 'p3', 'p4'];
    n.forEach((q, i) => bones.push({ name: q + S, a: m(wing[i]), b: m(wing[i + 1]), on: i ? n[i - 1] + S : 'body' }));
    ['thigh', 'shin', 'foot'].forEach((q, i) => bones.push({ name: q + S, a: m(LEG[i]), b: m(LEG[i + 1]), on: i ? ['thigh', 'shin'][i - 1] + S : 'body' }));
  }
  return finish({ type: 'wing', len: 1.9, span: 2 * wing[7][2], wing, leg: LEG, bones });
})();
BODIES.pteranodon = pteranodonBody;

/** Every animal, and the mesh that draws it. */
export const KINDS = Object.keys(BODIES);
