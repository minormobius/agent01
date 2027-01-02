// The rig: joints in, bone matrices out. Pure arithmetic, no DOM and no WebGL,
// so the selftest can walk an animal in node and measure whether its feet slide.
// Grown from ../../jungle/engine/rig.js: adds lowering the horns and tossing them, a
// club swung from the hips, and ten metres of wing.
//
// Rotations are relative to the bind pose, so an unposed animal is the identity.
// Limbs are solved backwards from where the foot is planted; everything else is
// forward. Headings: yaw 0 faces +x, positive yaw turns left.

import { ANIMALS, bonesOf, BONE_COUNT, FISHN } from './anatomy.js';
import {
  TAU, clamp, lerp, smooth, damp, wrapPi, add, sub, mul, mad, dot, cross, len, dist, norm,
  rot, mulR, rotX, rotY, rotZ, frame, transpose3, I3,
} from './maths.js';

const G = 9.81;

/** Alexander (1976): speed from stride length and hip height (all SI). */
export const trackSpeed = (stride, hip) => 0.25 * Math.sqrt(G) * Math.pow(stride, 1.67) * Math.pow(hip, -1.17);
/** …run backwards, to choose the stride for a speed. */
export const strideFor = (v, hip) => Math.pow(Math.max(v, 0.01) / (0.25 * Math.sqrt(G) * Math.pow(hip, -1.17)), 1 / 1.67);

// ------------------------------------------------------------------------ gait
export class Gait {
  constructor(kind, scale) {
    const J = ANIMALS[kind];
    this.J = J; this.quad = J.rig === 'quad'; this.phase = Math.random(); this.set(scale);
    const mk = (side, off, x) => ({ side, off, x, p: null, yaw: 0, from: null, planted: true, u: 0, y: 0, step: 0 });
    this.feet = this.quad ? [mk(1, 0, 0), mk(-1, 0.5, 0), mk(1, 0.72, J.arm[3][0]), mk(-1, 0.22, J.arm[3][0])] : [mk(1, 0, 0), mk(-1, 0.5, 0)];
    this.onPlant = null;
  }
  set(scale) { this.S = scale; }
  home(f, x, z, yaw) {
    const c = Math.cos(yaw), s = Math.sin(yaw), w = this.J.gait.width * this.S * f.side, a = (f.x + (this.quad ? 0 : 0.07 * this.J.hip)) * this.S;
    return [x + c * a + s * w, 0, z - s * a + c * w];
  }
  /** Advance to a new root position; plants and lifts feet. */
  step(dt, x, z, yaw, v, yawRate) {
    const hip = this.J.hip * this.S, run = smooth(1.2, 3.4, v / Math.sqrt(G * hip) * 2.2);
    const SL = Math.max(strideFor(v, hip), hip * 0.35), duty = Math.min(lerp(0.62, 0.36, run), (this.J.reach || (this.quad ? 0.62 : 1.12)) * hip / SL), T = clamp(SL / Math.max(v, 0.01), 0.12, 1.15 * Math.sqrt(hip / 1.2) + 0.25);
    this.duty = duty; this.run = run; this.stride = SL; const moving = v > 0.12 * Math.sqrt(hip);
    this.moving = moving;
    if (moving) this.phase = (this.phase + dt / T) % 1;
    if (this.quad && moving) { const q = smooth(.25, .8, run); this.feet[2].off = lerp(.72, .52, q); this.feet[3].off = lerp(.22, .02, q); }
    for (const f of this.feet) {
      if (!f.p) { f.p = this.home(f, x, z, yaw); f.yaw = yaw; f.planted = true; }
      if (moving) {
        f.step = 0;
        const ph = (this.phase + f.off) % 1;
        if (ph < duty) {
          if (!f.planted) { f.p = f.to || f.p; f.planted = true; f.y = 0; if (this.onPlant) this.onPlant(f, v); }
        } else {
          if (f.planted) { f.planted = false; f.from = f.p; f.fromYaw = f.yaw; }
          const tl = (1 - ph) * T, yl = yaw + clamp(yawRate * tl, -0.9, 0.9), ym = yaw + clamp(yawRate * tl * 0.5, -0.5, 0.5), a = v * tl + v * T * duty * 0.5;
          const h = this.home(f, x + Math.cos(ym) * v * tl, z - Math.sin(ym) * v * tl, yl), k = v * T * duty * 0.5 - (this.quad ? 0 : 0.07 * hip * 0.6);
          f.to = [h[0] + Math.cos(yl) * k, 0, h[2] - Math.sin(yl) * k];
          const u = (ph - duty) / (1 - duty), e = u * u * (3 - 2 * u);
          f.u = u; f.p = [lerp(f.from[0], f.to[0], e), 0, lerp(f.from[2], f.to[2], e)];
          f.yaw = f.fromYaw + wrapPi(yl - f.fromYaw) * e;
          f.y = this.J.gait.lift * this.S * Math.sin(Math.PI * Math.pow(u, 0.85)) * lerp(0.8, 2.1, run);
        }
      } else {
        // standing: shuffle only when the body has turned or drifted off its feet
        const h = this.home(f, x, z, yaw);
        if (f.step > 0) {
          f.step = Math.max(0, f.step - dt / 0.28); const u = 1 - f.step, e = u * u * (3 - 2 * u);
          f.p = [lerp(f.from[0], h[0], e), 0, lerp(f.from[2], h[2], e)]; f.yaw = f.fromYaw + wrapPi(yaw - f.fromYaw) * e; f.y = this.J.gait.lift * this.S * 0.7 * Math.sin(Math.PI * u); f.u = u;
          if (f.step === 0) { f.planted = true; f.y = 0; if (this.onPlant) this.onPlant(f, v); }
        } else {
          const off = Math.hypot(h[0] - f.p[0], h[2] - f.p[2]), turned = Math.abs(wrapPi(yaw - f.yaw));
          const busy = this.feet.some((g) => g !== f && g.step > 0);
          if (!f.planted || (!busy && (off > hip * 0.20 || turned > 0.5))) { f.from = f.p; f.fromYaw = f.yaw; f.step = 1; f.planted = false; }
        }
      }
    }
  }
}

// ------------------------------------------------------------------------- rig
const REST = { sh: 0, el: 0, wr: 0, ab: 0, curl: 0 };
export class Rig {
  constructor(kind, scale = 1) {
    this.kind = kind; this.J = ANIMALS[kind]; const b = bonesOf(kind); this.bones = b.bones; this.index = b.index;
    this.S = scale; this.gait = new Gait(kind, scale);
    this.P = this.bones.map((q) => q.a.slice()); this.R = this.bones.map(() => I3);
    this.skin = new Float32Array(BONE_COUNT * 12);
    this.tailYaw = null; this.K = new Float32Array(this.bones.length).fill(1); this.bob = 0; this.t = Math.random() * 50; this.breath = 0;
    const L = (n) => { const q = this.bones[this.index[n]]; return dist(q.a, q.b); };
    this.L = { th: L('thighR'), sh: L('shinR'), mt: L('metaR'), ar: L('armR'), fo: L('foreR'), ha: L('handR') };
    this.metaBack = Math.atan2(this.J.leg[3][0] - this.J.leg[2][0], this.J.leg[2][1] - this.J.leg[3][1]);
    this.handBack = Math.atan2(this.J.arm[3][0] - this.J.arm[2][0], this.J.arm[2][1] - this.J.arm[3][1]);
  }
  /** s: size against the adult. young: 1 for a newborn, 0 grown; babies are mostly head. */
  setScale(s, young = 0) { this.S = s; this.gait.set(s); this.K[this.index.head] = this.K[this.index.jaw] = 1 + .42 * young; }
  at(name, local = 0) {                               // world position of a bone's joint (0) or far end (1)
    const i = this.index[name]; return local ? add(this.P[i], mul(rot(this.R[i], sub(this.bones[i].b, this.bones[i].a)), this.S * this.K[i] * local)) : this.P[i];
  }
  _child(name, R) {                                   // place a bone on its parent
    const i = this.index[name], p = this.bones[i].parent;
    this.P[i] = add(this.P[p], mul(rot(this.R[p], sub(this.bones[i].a, this.bones[p].a)), this.S * this.K[p])); this.R[i] = R; return i;
  }
  _aim(name, dir, side, bindSide) {
    const i = this.index[name], b = this.bones[i];
    this.R[i] = mulR(frame(dir, side), transpose3(frame(sub(b.b, b.a), bindSide)));
  }
  /** Two-bone solve from hip to ankle with the joint thrown towards `pole`. */
  _limb(H, A, l1, l2, pole) {
    let d = sub(A, H), D = len(d); const max = (l1 + l2) * 0.998, min = Math.abs(l1 - l2) * 1.05 + 1e-4;
    if (D > max) { A = mad(H, d, max / D); d = sub(A, H); D = max; } else if (D < min) { D = min; }
    const x = norm(d), c = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), s = Math.sqrt(1 - c * c);
    const side = norm(cross(x, pole)), up = cross(side, x);
    return { K: add(H, add(mul(x, l1 * c), mul(up, l1 * s))), A };
  }

  /**
   * Pose the animal. `st`: x, z, yaw, v, yawRate, and any of
   *   neck (−1 feeding … 1 alert), look (yaw), jaw, crouch, rest, dead, lunge,
   *   clutch, hurtL, hurtR, display, sink, shake, dig, curl,
   *   butt (−1 head down and aimed … 1 thrown up), swing (the tail, −1 … 1), swim
   * `ground(x, z)` gives terrain height.
   */
  pose(st, dt, ground) {
    const J = this.J, S = this.S, ix = this.index, g = this.gait, quad = g.quad; this.t += dt;
    const dead = st.dead || 0, rest = st.rest || 0, crouch = st.crouch || 0, lunge = st.lunge || 0, disp = st.display || 0, dig = (st.dig || 0) * (1 - dead), curl = st.curl || 0, butt = (st.butt || 0) * (1 - dead), swing = (st.swing || 0) * (1 - dead), dip = J.dip || 1, neck = clamp((st.neck || 0) + disp * 0.55, -1, 1);
    const alive = 1 - dead; const v = st.v || 0, yr = clamp(st.yawRate || 0, -3, 3);
    if (dead < 0.5) g.step(dt, st.x, st.z, st.yaw, v, yr);
    const swim = (st.swim || 0) * (1 - dead * .6), sp = this.sp = (this.sp || 0) + dt * (1.6 + 7.5 * v / Math.max(.3, J.L * S)); const row = swim * clamp(v / (.25 * J.L * S + .05), .12, 1);
    const run = (g.run || 0) * (1 - swim), mv = (g.moving ? 1 : 0) * (1 - swim), hipH = J.hip * S, ph = g.phase * TAU;
    // ---- pelvis
    const gy = ground(st.x, st.z), ahead = ground(st.x + Math.cos(st.yaw) * hipH, st.z - Math.sin(st.yaw) * hipH);
    const slope = clamp(Math.atan2(ahead - gy, hipH), -0.45, 0.45) * (quad ? 0.95 : 0.45);
    this.bob = damp(this.bob, mv * lerp(0.018, 0.055, run), 8, dt);
    const breathe = Math.sin(this.t * (1.5 + 2.6 * run)) * 0.004 * alive;
    const drop = 0.10 * crouch + 0.60 * rest + 0.05 * run + 0.08 * Math.max(0, -neck) + 0.05 * lunge;
    let py = lerp(gy, (gy * 2 + ground(st.x - Math.cos(st.yaw) * hipH * .4, st.z + Math.sin(st.yaw) * hipH * .4)) / 3, 0.5) + (J.pelvis[1] - J.hip * drop + Math.cos(ph * 2) * this.bob * J.hip) * S;
    if (swim > 0) py = lerp(py, Math.max(st.y, gy + J.hip * S * .55), swim);   // afloat: the spine is where the swimmer put it
    const lean = clamp(-yr * v * 0.055, -0.34, 0.34) * (quad ? 0.4 : 1) * alive;
    const pitch = slope * (1 - swim) + (st.pitch || 0) * swim + (1 - swim) * (0.05 - 0.10 * run - 0.26 * Math.max(0, -neck) * (quad ? 0.2 : 1) - 0.10 * lunge + 0.10 * disp + 0.05 * rest - (quad ? .16 * dig + .05 * Math.max(0, -neck) * (dip - 1) : 0)) * alive + (J.walkUp || 0);
    const roll = lean + Math.sin(ph) * 0.03 * mv * alive;
    const side = st.deadSide || 1;
    let R = mulR(rotY(st.yaw + (quad ? Math.sin(ph) * 0.07 * mv : Math.sin(ph) * 0.035 * mv)), mulR(rotX(lerp(roll, side * 1.5, dead)), rotZ(pitch)));
    if (dead) py = lerp(py, gy + 0.17 * J.hip * S, dead);
    this.P[0] = [st.x - Math.cos(st.yaw) * lunge * -0.10 * hipH, py, st.z + Math.sin(st.yaw) * lunge * -0.10 * hipH]; this.R[0] = R;
    // ---- trunk
    const bend = J.stiff ? 0 : clamp(yr * 0.055, -0.16, 0.16) + (quad ? Math.sin(ph) * -0.09 * mv : 0) + curl * .48 + Math.sin(this.sp + .9) * .035 * row * (J.croc ? 1 : .3) - swing * .07; const stiff = J.stiff ? 0 : 1;
    const down = Math.max(0, -neck), up = Math.max(0, neck);
    const q = quad ? 0.45 * Math.min(1.6, dip) : 1;
    this._child('spine', R = mulR(R, mulR(rotY(bend), rotZ((-0.05 * down * q + 0.03 * up + breathe) * alive * stiff))));
    this._child('chest', R = mulR(R, mulR(rotY(bend), rotZ((-0.14 * down * q + 0.04 * up + breathe) * alive * stiff))));
    const chestR = R;
    // ---- neck: a chain of small rotations that together carry the head to its aim
    const look = clamp(st.look || 0, -1.5, 1.5) * alive, shake = (st.shake || 0) * Math.sin(this.t * 21) * 0.24;
    const nod = quad ? 0 : Math.cos(ph * 2 + 0.6) * 0.035 * mv * (1 - run * 0.5);
    const dn = quad ? [-0.10 * dip, -0.10 * dip, -0.08 * dip, -0.06 * dip] : [-0.66, -0.52, -0.30, -0.10], upA = quad ? [0.05, 0.05, 0.05, 0.05] : [0.26, 0.18, 0.02, -0.10];
    const lu = quad ? [0, 0, 0, 0] : [-0.34, -0.36, -0.30, -0.12], ru = quad ? [0, 0, 0, 0] : [-0.16, -0.14, -0.06, 0.0], cr = quad ? [0, 0, 0, 0] : [-0.26, -0.20, -0.04, 0.06];
    const opi = [0.42, 0.55, 0.62, 0.60];             // the arched-back neck of a dead one
    let tot = 0;
    for (let i = 0; i < 4; i++) {
      let a = dn[i] * down + upA[i] * up + (lu[i] * lunge + ru[i] * run + cr[i] * crouch) * (1 - down) + (i === 0 ? nod : 0) + rest * (quad ? 0 : [-0.06, 0.02, 0.06, 0][i]);
      a += butt < 0 ? butt * (quad ? .035 : [.50, .42, .22, .05][i]) : butt * (quad ? .07 : .10);
      a = lerp(a, opi[i] * (quad ? 0.3 : 1), dead); tot += a;
      this._child('neck' + (i + 1), R = mulR(R, mulR(rotY((look * 0.20 + shake * 0.3) * (i > 0 ? 1.1 : 0.7) + curl * .34), rotZ(a))));
    }
    // the head levels itself against whatever the neck just did
    const want = (st.headPitch || 0) - 0.12 * up * 0 - 0.62 * down * q - 0.10 * lunge + 0.10 * disp + (butt < 0 ? butt * (J.horns || .75) : butt * .55) + (J.tilt || 0), headP = lerp(want - (tot + pitch * 0.9 + (-0.19 * down * q + 0.07 * up)), 0.25, dead);
    this._child('head', R = mulR(R, mulR(rotY(look * 0.24 + shake), rotZ(headP))));
    this._child('jaw', mulR(R, rotZ(-(st.jaw || 0) * (quad ? 0.5 : 0.62) - dead * 0.12)));
    // ---- tail: each segment trails the one in front
    if (!this.tailYaw) this.tailYaw = new Array(7).fill(st.yaw);
    let prev = st.yaw; const baseR = this.R[0], wag = (quad ? 0.05 : 0.045) + 0.02 * run + 0.05 * disp;
    for (let i = 0; i < 7; i++) {
      let d = wrapPi(this.tailYaw[i] - prev); d = clamp(d * Math.exp(-dt * (11 - i * 0.6)), -0.30, 0.30); this.tailYaw[i] = prev + d; prev = this.tailYaw[i]; const coil = -curl * .42 * (i + 1);
      const sway = Math.sin(this.sp - i * .62) * row * (J.croc ? .05 + .062 * i : .03 + .02 * i) + swing * (i < 2 ? .22 : .13) + (Math.sin(ph - i * 0.55) * wag * mv + Math.sin(this.t * 0.9 - i * 0.7) * 0.018 * (1 + disp * 3)) * alive;
      if (dead > 0.5) { const Rp = i ? this.R[ix['tail' + i]] : baseR; this._child('tail' + (i + 1), mulR(Rp, rotZ(quad ? 0 : -0.10))); continue; }
      const lift = (pitch * 0.5 + slope * 0.3) * (1 - i / 9) + (quad ? 0 : (-0.03 + 0.03 * run + 0.10 * down * (i < 3 ? 1 : 0) - rest * (i < 2 ? 0.0 : -0.02))) * -1 * (i < 3 ? 1 : 0.3);
      const Rt = mulR(rotY(this.tailYaw[i] + sway + coil), rotZ(lift + (J.croc ? .06 * i * swim * .5 : 0) + rest * (quad ? 0 : [0.10, 0.06, 0, -0.04, -0.04, -0.03, 0][i])));
      const k = this._child('tail' + (i + 1), Rt);
      // keep it off the ground
      const e = add(this.P[k], mul(rot(Rt, sub(this.bones[k].b, this.bones[k].a)), S)), gg = ground(e[0], e[2]) + 0.03 * S * (7 - i) * J.hip * 0.6;
      if (e[1] < gg) this.R[k] = mulR(rotY(this.tailYaw[i] + sway + coil), rotZ(lift - clamp((gg - e[1]) / (dist(this.bones[k].a, this.bones[k].b) * S), 0, 0.7)));
    }
    // ---- limbs
    const pelvR = this.R[0];
    if (dead > 0.5) {
      for (const s of ['R', 'L']) {
        const k = s === 'R' ? 1 : -1, near = k === side ? 1 : 0;
        let L = this._child('thigh' + s, mulR(pelvR, mulR(rotX(-k * 0.10), rotZ(near ? -0.25 : 0.10)))); L = this._child('shin' + s, mulR(this.R[L], rotZ(near ? 0.30 : -0.05))); L = this._child('meta' + s, mulR(this.R[L], rotZ(near ? -0.5 : -0.3))); this._child('toes' + s, mulR(this.R[L], rotZ(-0.7)));
        L = this._child('arm' + s, mulR(chestR, rotZ(near ? 0.2 : -0.3))); L = this._child('fore' + s, mulR(this.R[L], rotZ(0.3))); L = this._child('hand' + s, mulR(this.R[L], rotZ(-0.2))); this._child('fing' + s, mulR(this.R[L], rotZ(-0.2)));
      }
      return this._write();
    }
    const nf = quad ? 4 : 2;
    for (let i = 0; i < nf; i++) {
      const f = g.feet[i], front = i > 1, sd = f.side > 0 ? 'R' : 'L', names = front ? ['arm', 'fore', 'hand', 'fing'] : ['thigh', 'shin', 'meta', 'toes'], C = front ? J.arm : J.leg;
      const l1 = (front ? this.L.ar : this.L.th) * S, l2 = (front ? this.L.fo : this.L.sh) * S, l3 = (front ? this.L.ha : this.L.mt) * S, back = front ? this.handBack : this.metaBack;
      const h = this._child(names[0] + sd, I3); let H = this.P[h]; const fy = f.yaw, fx = [Math.cos(fy), 0, -Math.sin(fy)];
      const ph1 = (g.phase + f.off) % 1, st1 = g.moving && f.planted ? ph1 / g.duty : 0.4;
      // toe-off: the metatarsus rolls up and forward over planted toes
      const roll1 = g.moving ? (f.planted ? lerp(0.16, -0.62, Math.pow(st1, 1.6)) * lerp(0.6, 1, run) : lerp(-0.62, 0.35, smooth(0, 0.6, f.u)) + 0.5 * Math.sin(Math.PI * f.u) * run) : (f.step > 0 ? 0.3 * Math.sin(Math.PI * f.u) : 0);
      let th = back + (quad ? roll1 * 0.4 : roll1) + rest * (1.42 - back) * (quad ? 0.3 : 1) + crouch * 0.12;
      let T = [f.p[0], ground(f.p[0], f.p[2]) + f.y + C[3][1] * S, f.p[2]];
      if (swim > .001) { // in the water a foot is wherever the body carries it
        const Rb = front ? chestR : pelvR, reach = l1 + l2; let o; if (!J.croc) { const a = this.sp * (quad ? 1 : 1.25) + (f.side > 0 ? 0 : Math.PI) + (front ? 1.6 : 0); o = [(front ? .12 : -.10) * reach + Math.cos(a) * .42 * reach, -(.66 + .18 * Math.sin(a)) * reach, f.side * reach * .14]; th = lerp(th, -.35 + .5 * Math.sin(a), swim); } else { const k = Math.sin(this.sp * .5 + (f.side > 0 ? 0 : Math.PI) + (front ? 1.6 : 0)) * (1 - row) * .18; o = [-(front ? .62 : .80) * reach + k * reach, -(front ? .42 : .24) * reach, f.side * reach * .36]; th = lerp(th, -1.35, swim); }
        T = T.map((t, c) => lerp(t, add(H, rot(Rb, o))[c], swim)); }
      if (dig && front) { const a = this.t * 15 + (f.side > 0 ? 0 : Math.PI), r = (.10 + .26 * Math.cos(a)) * hipH * dig; T[0] += fx[0] * r; T[2] += fx[2] * r; T[1] += Math.max(-.05, Math.sin(a)) * .34 * hipH * dig; }
      if (rest && !quad) { T[0] += fx[0] * rest * 0.20 * hipH; T[2] += fx[2] * rest * 0.20 * hipH; }
      const ank = (a) => add(T, add(mul(fx, -Math.sin(a) * l3), [0, Math.cos(a) * l3, 0]));
      let A = ank(th);
      for (let n = 0; n < 28 && swim < .5 && dist(H, A) > (l1 + l2) * 0.985; n++) { th -= 0.035; A = ank(th); }      // reach by standing up on the toes
      if (quad && swim < .5) { const q = dist(H, A) - (l1 + l2) * .985; if (q > 0) { const s2 = Math.min(q + .002, (l1 + l2) * .22), d = norm(sub(A, H)); this.P[h] = H = add(H, mul(d, s2)); } }   // the last of the reach comes from the shoulder blade sliding
      const rSide = rot(front ? chestR : pelvR, [0, 0, 1]);
      const fwd = rot(front ? chestR : pelvR, [1, 0, 0]), pole = front ? add(mul(fwd, -1), mul(rSide, f.side * (quad ? 0.9 : 0.2))) : add(fwd, mul(rSide, f.side * (quad ? 0.8 : 0.13)));
      const { K, A: A2 } = this._limb(H, A, l1, l2, pole), bs = [0, 0, 1];
      const nrm = norm(cross(sub(K, H), sub(A2, K))), sgn = dot(nrm, rSide) < 0 ? -1 : 1, hinge = len(cross(sub(K, H), sub(A2, K))) < 1e-6 ? rSide : mul(nrm, sgn);
      const bh = (() => { const n = norm(cross(sub(this.bones[ix[names[0] + sd]].b, this.bones[ix[names[0] + sd]].a), sub(this.bones[ix[names[1] + sd]].b, this.bones[ix[names[1] + sd]].a))); return n[2] < 0 ? mul(n, -1) : n; })();
      this._aim(names[0] + sd, sub(K, H), hinge, bh); const k1 = ix[names[1] + sd], k2 = ix[names[2] + sd], k3 = ix[names[3] + sd];
      this.P[k1] = K; this._aim(names[1] + sd, sub(A2, K), hinge, bh);
      this.P[k2] = A2; const slid = sub(A2, A); const Tp = add(T, slid);
      this._aim(names[2] + sd, sub(Tp, A2), rot(rotY(fy), [0, 0, 1]), bs);
      this.P[k3] = Tp; const gs = swim > .5 ? (J.croc ? -1.25 : -.7) : Math.atan2(ground(T[0] + fx[0] * .2 * S, T[2] + fx[2] * .2 * S) - ground(T[0], T[2]), 0.2 * S);
      const tp = f.planted || swim > .5 ? gs : lerp(gs, -0.75, Math.sin(Math.PI * Math.min(1, f.u * 1.05)) * (quad ? 0.4 : 1));
      this.R[k3] = mulR(rotY(fy), rotZ(tp));
      f.err = len(slid);
    }
    // ---- arms: palms face each other and there is no reaching forward (Senter & Sullivan 2019)
    if (!quad) {
      const cl = st.clutch || 0;
      for (const [s, k, hurt] of [['R', 1, st.hurtR || 0], ['L', -1, st.hurtL || 0]]) {
        const sw = Math.sin(ph + (k > 0 ? Math.PI : 0)) * 0.10 * mv * (1 - run * 0.4), c = cl * (1 - hurt * 0.75);
        const tuck = run * 0.45 + rest * 0.35 + crouch * 0.2, idle = Math.sin(this.t * 1.1 + k) * 0.03;
        const P = { sh: sw + idle - tuck * 0.55 + c * (-0.30 + 0.14 * Math.sin(this.t * 13)) + hurt * 0.35, el: tuck * 0.55 + c * 0.75 - hurt * 0.55, wr: -tuck * 0.5 + c * 0.25 - hurt * 0.5, ab: disp * 0.35 + hurt * -0.10 + c * 0.12, curl: 0.15 + c * 0.95 + run * 0.35 };
        let i = this._child('arm' + s, mulR(chestR, mulR(rotX(-k * P.ab), rotZ(P.sh))));
        i = this._child('fore' + s, mulR(this.R[i], mulR(rotY(k * c * 0.35), rotZ(P.el))));
        i = this._child('hand' + s, mulR(this.R[i], mulR(rotY(k * c * 0.35), rotZ(P.wr))));
        this._child('fing' + s, mulR(this.R[i], mulR(rotY(k * P.curl * 0.8), rotZ(-0.12))));
      }
    }
    return this._write();
  }
  _write() { return write(this.skin, this.bones, this.P, this.R, this.S, this.K); }
}

/** Bone matrices from joints and turns, for any list of bones. */
function write(o, bones, P, R, S, K) { for (let i = 0; i < bones.length; i++) { const s = S * (K ? K[i] : 1), r = R[i], p = P[i], t = rot(r, bones[i].a), k = i * 12; for (let c = 0; c < 3; c++) { o[k + c * 4] = r[0][c] * s; o[k + c * 4 + 1] = r[1][c] * s; o[k + c * 4 + 2] = r[2][c] * s; o[k + c * 4 + 3] = p[c] - t[c] * s; } } return o; }

/** A fish: a wave runs down it. st: x, y, z, yaw, v, yawRate, pitch, jaw, dead. */
export class FishRig {
  constructor(kind, scale = 1) { this.kind = kind; this.J = ANIMALS[kind]; const b = bonesOf(kind); this.bones = b.bones; this.index = b.index; this.S = scale; this.P = this.bones.map((q) => q.a.slice()); this.R = this.bones.map(() => I3); this.skin = new Float32Array(BONE_COUNT * 12); this.t = Math.random() * 9; this.ph = Math.random() * 6; this.trail = 0; }
  setScale(s) { this.S = s; }
  at(name, local = 0) { const i = this.index[name]; return local ? add(this.P[i], mul(rot(this.R[i], sub(this.bones[i].b, this.bones[i].a)), this.S * local)) : this.P[i]; }
  pose(st, dt) {
    const S = this.S, L = this.J.L * S, v = st.v || 0, alive = 1 - (st.dead || 0), eel = this.J.eel ? 1 : 0; this.t += dt; this.ph += dt * (1.2 + 5.5 * v / Math.max(L, .12)) * alive; this.trail = damp(this.trail, clamp(st.yawRate || 0, -3, 3), 5, dt); const A = (.05 + .11 * clamp(v / (L * 1.4))) * (1 + eel * .5) * alive;
    const R0 = mulR(rotY(st.yaw + Math.sin(this.ph) * A * .5), mulR(rotX((st.dead || 0) * 1.5 + (st.roll || 0)), rotZ(st.pitch || 0))); this.R[0] = R0; this.P[0] = add([st.x, st.y, st.z], rot(R0, mul(this.bones[0].a, S))); const ch = (i, R) => { const p = this.bones[i].parent; this.P[i] = add(this.P[p], mul(rot(this.R[p], sub(this.bones[i].a, this.bones[p].a)), S)); this.R[i] = R; };
    ch(1, mulR(R0, rotZ(-(st.jaw || 0) * .6))); let R = R0; for (let i = 1; i < FISHN; i++) { R = mulR(R, rotY(Math.sin(this.ph - i * (.85 + .25 * eel)) * A * (.5 + i * .34) - this.trail * .055)); ch(i + 1, R); }
    return write(this.skin, this.bones, this.P, this.R, S);
  }
}

/** Ten metres of wing. The arm bones carry it: arm, fore, hand, and the long finger folded out to the tip. st: x, y, z, yaw, pitch, roll, flap 0…1, v, look. */
export class FlyRig {
  constructor(kind = 'azhdarchidFly', scale = 1) { this.kind = kind; this.J = ANIMALS[kind]; const b = bonesOf(kind); this.bones = b.bones; this.index = b.index; this.S = scale; this.P = this.bones.map((q) => q.a.slice()); this.R = this.bones.map(() => I3); this.skin = new Float32Array(BONE_COUNT * 12); this.t = Math.random() * 9; this.beat = Math.random() * 6; this.fl = 0; }
  setScale(s) { this.S = s; }
  at(name, local = 0) { const i = this.index[name]; return local ? add(this.P[i], mul(rot(this.R[i], sub(this.bones[i].b, this.bones[i].a)), this.S * local)) : this.P[i]; }
  pose(st, dt) {
    const S = this.S, ix = this.index; this.t += dt; this.fl = damp(this.fl, st.flap || 0, 1.6, dt); const fl = this.fl; this.beat += dt * TAU * (.15 + .75 * fl) / Math.sqrt(S); const q = this.beat, soar = (1 - fl) * .012 * Math.sin(this.t * .7);
    const R0 = mulR(rotY(st.yaw), mulR(rotX(st.roll || 0), rotZ((st.pitch || 0) + .03))); this.R[0] = R0; this.P[0] = add([st.x, st.y - Math.sin(q - .3) * fl * .22 * S, st.z], rot(R0, mul(this.bones[0].a, S)));
    const ch = (n, R) => { const i = ix[n], p = this.bones[i].parent; this.P[i] = add(this.P[p], mul(rot(this.R[p], sub(this.bones[i].a, this.bones[p].a)), S)); this.R[i] = R; return R; };
    let R = ch('spine', R0); R = ch('chest', R); const C = R, look = clamp(st.look || 0, -.9, .9), nod = -(st.pitch || 0) * .2 + .02 * Math.sin(q - 1.2) * fl; for (let i = 1; i < 5; i++) R = ch('neck' + i, mulR(R, mulR(rotY(look * .16), rotZ((i < 3 ? .04 : -.03) + nod)))); R = ch('head', mulR(R, mulR(rotX(-(st.roll || 0) * .4), mulR(rotY(look * .3), rotZ(-.06 - nod * 3 - (st.pitch || 0) * .3))))); ch('jaw', mulR(R, rotZ(-(st.jaw || 0) * .4)));
    R = R0; for (let i = 1; i < 8; i++) R = ch('tail' + i, R);
    for (const [s, k] of [['R', 1], ['L', -1]]) { const bank = clamp((st.roll || 0) * k * .12, -.1, .1); R = C; ['arm', 'fore', 'hand', 'fing'].forEach((n, i) => { const up = [.10, .05, .03, -.02][i] + soar + bank + fl * [.34, .22, .16, .20][i] * Math.sin(q - i * .55), sweep = fl * [0, .10, -.05, -.20][i] * Math.max(0, Math.cos(q - .3)), tw = -fl * .10 * Math.cos(q - i * .5); R = ch(n + s, mulR(R, mulR(rotX(-k * up), mulR(rotY(-k * sweep), rotZ(tw))))); }); R = R0; for (const n of ['thigh', 'shin', 'meta', 'toes']) R = ch(n + s, mulR(R, rotZ(.02 * Math.sin(q - 1) * fl))); }
    return write(this.skin, this.bones, this.P, this.R, S);
  }
}
