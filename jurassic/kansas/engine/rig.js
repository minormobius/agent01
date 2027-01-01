// Puts a body into a pose and hands back the skinning rows: three vec4 a bone.
// A swimmer's spine carries a wave from chest to tail and bends into its turns;
// a Pteranodon's wing is set bone by bone from angles out of the shoulder.
import { BODIES } from './bodies.js';
import { TAU, clamp, lerp, smooth, damp, attitude, m3, v3, about } from './maths.js';

const put = (out, i, R, a, P) => { const t = v3(R, a); for (let k = 0; k < 3; k++) { out[i * 12 + k * 4] = R[k * 3]; out[i * 12 + k * 4 + 1] = R[k * 3 + 1]; out[i * 12 + k * 4 + 2] = R[k * 3 + 2]; out[i * 12 + k * 4 + 3] = P[k] - t[k]; } };
const sc = (R, s) => R.map((x) => x * s), plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export class Rig {
  constructor(kind) { this.kind = kind; this.B = BODIES[kind]; this.skin = new Float32Array(96 * 4); this.beat = Math.random() * TAU; this.bend = 0; this.nod = 0; this.at = {}; this.fl = 0; this.fold = 0; this.sit = 0; this.dip = 0; this.amp = .2; this.leg = 0; }
  /** a: { p, yaw, pitch, roll, s, v, turn, climb, bite, effort, … }. Turn and climb are rates, rad/s. */
  pose(a, dt) { this.B.type === 'swim' ? this._swim(a, dt) : this._fly(a, dt); return this.skin; }

  _swim(a, dt) {
    const B = this.B, S = B.spine, n = B.names.length, s = a.s, L = B.len * s, v = Math.max(a.v, 0), [hz, wave, amp, from] = B.beat;
    const bl = v / L, eff = clamp(a.effort ?? .5), rate = (hz * (.55 + 1.1 * Math.sqrt(bl)) * (.8 + .9 * eff)) / Math.pow(L / B.len, .35); this.beat = (this.beat + TAU * rate * dt) % (TAU * 100);
    this.bend = damp(this.bend, clamp((a.turn || 0) / Math.max(v, L * .22), -1.15 / L, 1.15 / L), 3.2, dt); this.nod = damp(this.nod, clamp((a.climb || 0) / Math.max(v, L * .25), -.8 / L, .8 / L), 3, dt);
    const power = B.stroke === 'tail' ? amp * (.30 + .55 * Math.min(1, bl * 1.1) + .45 * eff) * (a.limp ? .15 : 1) : amp, x0 = B.bones[0].b[0], R = [], P = new Array(n + 1), mid = B.pivot ?? (B.pivot = S.reduce((q, p, i) => (Math.abs(p[0]) < Math.abs(S[q][0]) ? i : q), 0));
    for (let i = 0; i < n; i++) { const x = (S[i][0] + S[i + 1][0]) / 2, u = (x0 - x) / B.len, env = smooth(from * .6, 1, u), w = power * (.10 + 1.9 * env) * Math.cos(TAU * wave * u - this.beat), lead = clamp(x * s, -L * .6, L * .55); const long = S[i][0] > B.bones[B.index[B.names[mid]]].a[0] ? B.turn : 1;
      R.push(attitude(a.yaw + this.bend * lead * (lead > 0 ? long : .9) + w, a.pitch + this.nod * lead * .9 + (a.limp ? .10 * Math.sin(u * 5) : 0), (a.roll || 0) * (1 - .5 * smooth(.5, 1, u)))); }
    P[mid] = plus(a.p, v3(attitude(a.yaw, a.pitch, a.roll || 0), S[mid]).map((q) => q * s));
    for (let i = mid; i < n; i++) P[i + 1] = plus(P[i], v3(R[i], [S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1], 0]).map((q) => q * s));
    for (let i = mid - 1; i >= 0; i--) P[i] = plus(P[i + 1], v3(R[i], [S[i][0] - S[i + 1][0], S[i][1] - S[i + 1][1], 0]).map((q) => q * s));
    for (let i = 0; i < n; i++) put(this.skin, i + 2, sc(R[i], s), S[i], P[i]);
    // the head keeps its eye on where it is going and shakes what it bites
    const shake = a.shake ? Math.sin(this.beat * 5) * .35 * a.shake : 0, lx = clamp(S[0][0] * s * this.bend * B.turn * 1.15, -.9, .9), Rh = attitude(a.yaw + lx + shake - (B.stroke === 'tail' ? power * .22 * Math.cos(-this.beat) : 0), a.pitch + clamp(this.nod * S[0][0] * s, -.6, .6) + (a.bite || 0) * .10 + (a.look || 0), (a.roll || 0) * .8 + shake * .4);
    const H = put(this.skin, 0, sc(Rh, s), S[0], P[0]); void H; this.head = { R: Rh, p: P[0] };
    const jaw = B.bones[1], open = (a.bite || 0) * (B.gape ?? .62); const hj = plus(P[0], v3(Rh, [jaw.a[0] - S[0][0], jaw.a[1] - S[0][1], 0]).map((q) => q * s)); put(this.skin, 1, sc(m3(Rh, about.z(-open)), s), jaw.a, hj);
    this.at.mouth = plus(P[0], v3(Rh, [(B.bones[0].b[0] - S[0][0]) * .86, B.bones[0].b[1] - S[0][1] - .02, 0]).map((q) => q * s)); this.at.head = P[0]; this.at.mid = P[mid]; this.at.tail = P[n];
    // ---- fins
    const st = B.stroke, roll = clamp(a.roll || 0, -1, 1);
    B.fins.forEach(([name, on]) => { const k = B.index[on], par = R[k - 2], A = B.bones[k].a, front = name === 'f';
      for (const [side, Q] of [[1, 'R'], [-1, 'L']]) { const i = B.index[name + Q], b0 = B.bones[i], b1 = B.bones[i + 1]; let flap = 0, tip = 0, sweep = 0, twist = 0; const ph = this.beat;
        if (st === 'tail') { const fast = smooth(.25, 1.2, bl); sweep = .10 + .38 * fast * (front ? 1 : .8); flap = -.10 * fast + .09 * Math.sin(ph * .5 + (front ? 0 : 1.4)) * (1 - fast * .6) - side * roll * .25; twist = clamp(this.nod * L, -.6, .6) * (front ? .7 : -.5) + side * clamp(this.bend * L, -.8, .8) * .25; tip = flap * .5; }
        else if (st === 'four') { const q = ph + (front ? 0 : 2.3), e = .42 + .30 * eff; flap = e * Math.sin(q) + .05; tip = e * .55 * Math.sin(q - .8); twist = -.42 * Math.cos(q) * (.6 + .5 * eff) + clamp(this.nod * L, -.5, .5) * (front ? .5 : -.5); sweep = .08 + .10 * Math.cos(q); }
        else if (st === 'fore') { if (front) { const e = .55 + .25 * eff; flap = e * Math.sin(ph) + .12; tip = e * .6 * Math.sin(ph - .9); twist = -.5 * Math.cos(ph); sweep = .12 + .22 * Math.cos(ph); } else { flap = .08 * Math.sin(ph); sweep = .2 - side * clamp(this.bend * L, -.6, .6) * .6; } }
        else if (st === 'feet') { const q = ph; sweep = .15 + .75 * Math.sin(q) * (.5 + .5 * eff); tip = -.35 * Math.max(0, Math.cos(q)); flap = -.10; twist = .7 * Math.cos(q); }
        const loc = m3(about.x(-side * flap), m3(about.y(-side * sweep), about.z(twist))), R0 = m3(par, loc), p0 = plus(P[k - 2], v3(par, [b0.a[0] - A[0], b0.a[1] - A[1], b0.a[2] - A[2]]).map((q) => q * s)); put(this.skin, i, sc(R0, s), b0.a, p0);
        const R1 = m3(R0, about.x(-side * tip)), p1 = plus(p0, v3(R0, [b1.a[0] - b0.a[0], b1.a[1] - b0.a[1], b1.a[2] - b0.a[2]]).map((q) => q * s)); put(this.skin, i + 1, sc(R1, s), b1.a, p1); } });
  }

  /** a adds: { flap 0–1, fold 0–1 (stooping), sit 0–1 (afloat), dip 0–1 (head down to the water), bite, brake }. */
  _fly(a, dt) {
    const B = this.B, s = a.s, W = B.wing, D = Math.PI / 180, soft = (k, v, r = 6) => (this[k] = damp(this[k], v, r, dt)); const fl = soft('fl', a.flap || 0, 5), fold = soft('fold', a.fold || 0, 7), sit = soft('sit', a.sit || 0, 5), dip = soft('dip', a.dip || 0, 9), brake = soft('leg', a.brake || 0, 4);
    const rate = 1.55 / Math.pow(s, .5) * (1 + .25 * fl) * (a.rate || 1); this.beat = (this.beat + TAU * rate * dt * (fl > .02 ? 1 : .12)) % (TAU * 100); const q = this.beat, R = attitude(a.yaw, a.pitch, a.roll || 0), O = a.p, up = Math.sin(q), dn = Math.cos(q);
    const heave = -fl * .055 * Math.sin(q - .3) * s, C = plus(O, v3(R, [0, heave, 0])); put(this.skin, 0, sc(R, s), [0, 0, 0], C);
    const at = (p, from, P, Q) => plus(P, v3(Q, [p[0] - from[0], p[1] - from[1], p[2] - from[2]]).map((x) => x * s));
    // ---- neck and head: level gaze in a bank, head down to drink in a fish
    const lift = lerp(.05, .55, sit) - .22 * fold, np = [lift * .5 - dip * .32 - fl * .04 * up, lift * .5 - dip * .30, lift * .2 - dip * .16], ny = clamp((a.turn || 0) * .22, -.22, .22); let P = at(B.bones[1].a, [0, 0, 0], C, R), Q = R;
    for (let i = 0; i < 3; i++) { Q = m3(Q, m3(about.y(ny), about.z(np[i] - (i ? 0 : 0)))); put(this.skin, 1 + i, sc(Q, s), B.bones[1 + i].a, P); P = at(B.bones[1 + i].b, B.bones[1 + i].a, P, Q); }
    const nod = -np[0] - np[1] - np[2], Rh = m3(Q, m3(about.y(ny * 1.1), m3(about.x((a.roll || 0) * .45), about.z(nod * (1 - dip) - .10 - dip * .02 - fold * .02 - sit * .16 - a.pitch * .35 * (1 - dip) * (1 - fold) + (a.bite || 0) * .08)))); put(this.skin, 4, sc(Rh, s), B.bones[4].a, P); this.head = { R: Rh, p: P };
    const J = B.bones[5]; put(this.skin, 5, sc(m3(Rh, about.z(-(a.bite || 0) * .42)), s), J.a, at(J.a, B.bones[4].a, P, Rh)); this.at.mouth = at([1.16, .05, 0], B.bones[4].a, P, Rh); this.at.head = P; this.at.mid = C; this.at.tail = at([-.36, 0, 0], [0, 0, 0], C, R); put(this.skin, 6, sc(R, s), B.bones[6].a, at(B.bones[6].a, [0, 0, 0], C, R));
    // ---- wings. Absolute sweep (toward the nose) and lift (toward the sky) of each bone, degrees.
    const bind = [-20, 24, 5, -15, -21, -29, -40], air = bind, stoop = [-58, 30, 12, -62, -66, -70, -76], rest = [-58, 48, 26, -101, -99, -97, -95], lag = [0, .25, .5, .85, 1.1, 1.35, 1.6], swing = [30, 30, 28, 30, 33, 36, 40], flex = [-10, 16, 8, -12, -14, -15, -15];
    for (const [side, Z] of [[1, 'R'], [-1, 'L']]) { let p = at(W[0].map((x, i) => (i === 2 ? x * side : x)), [0, 0, 0], C, R); const bank = clamp((a.turn || 0) * .5 * side, -.5, .5);
      ['hum', 'fore', 'meta', 'p1', 'p2', 'p3', 'p4'].forEach((nm, i) => { const k = B.index[nm + Z], b = B.bones[k], rise = Math.max(0, Math.cos(q - .2)) * fl; // the upstroke is made with the wing part-closed
        let sw = lerp(air[i] + rise * flex[i] + brake * (i < 3 ? -4 : 7), stoop[i], fold), el = (4 - i * .2) * (1 - fl * .4) + swing[i] * fl * Math.sin(q - lag[i] * .55) * .92 + i * i * .16 * (1 - fl) + bank * -4; el = lerp(el, [10, -2, -4, 4, 3, 2, 1][i], fold); sw = lerp(sw, rest[i], sit); el = lerp(el, [-4, -12, -14, 15, 14, 12, 10][i], sit);
        const tw = ((i < 3 ? .4 : 1) * (-9 * fl * Math.cos(q - lag[i] * .5) + brake * 12 + bank * 9) + 2) * D * (1 - sit), loc = m3(about.x(-side * el * D), m3(about.y(side * (sw - bind[i]) * D), about.z(tw))), M = m3(R, loc); put(this.skin, k, sc(M, s), b.a, p); if (nm === 'meta') this.at['hand' + Z] = p; p = at(b.b, b.a, p, M); if (nm === 'p4') this.at['tip' + Z] = p; });
      // ---- legs trail behind with the membrane stretched between; they hang to brake and when afloat
      const hang = clamp(brake * .7 + sit * .55); let h = at(B.bones[B.index['thigh' + Z]].a, [0, 0, 0], C, R); [['thigh', hang * .75], ['shin', hang * .95], ['foot', hang * 1.0 - sit * .2]].forEach(([nm, g]) => { const k = B.index[nm + Z], b = B.bones[k], M = m3(R, m3(about.y(side * .10 * sit), about.z(g + .05 * fl * up))); put(this.skin, k, sc(M, s), b.a, h); h = at(b.b, b.a, h, M); }); }
    void dn;
  }
}
