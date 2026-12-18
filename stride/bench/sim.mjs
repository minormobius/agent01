// Workbench uses fixed simulation time. Model lengths are metres and angles radians.
export const step = 0.002,
  cap = [0.415, -0.175, 0.082],
  base = { left: 3, right: 17 };
export const clamp = (x, l, h) => Math.max(l, Math.min(x, h));
export function tip(d, side) {
  const id = base[side] + 13;
  return [0, 1, 2].map((k) => d.xpos[3 * id + k] + 0.047 * d.xmat[9 * id + 3 * k]);
}
const ease = (t) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
// Use target angles for a kinematic shadow. Its fingertip can be behind a surface.
// Only the separate simulated robot makes contact and contributes measurements.
export class Workbench {
  constructor(mj, xml, metadata) {
    this.mj = mj;
    this.model = mj.MjModel.from_xml_string(xml);
    const m = this.model;
    if (m.nu !== 31 || m.nq !== 39 || m.nbody !== 35) throw new Error("Unexpected bench model");
    this.d = new mj.MjData(m);
    this.ik = new mj.MjData(m);
    this.joints = metadata.joints;
    this.k = 240;
    this.offset = 0;
    this.depth = 22;
    this.goal = new Float64Array(31);
    this.reset();
  }
  fk() {
    this.ik.qpos.set(this.goal);
    this.mj.mj_kinematics(this.model, this.ik);
  }
  // Damped least-squares inverse kinematics. Leave the other arm, the waist and grip alone.
  reach(side, goal) {
    this.targets[side] = goal;
    const b = base[side],
      q = this.goal,
      d = this.ik;
    this.fk();
    for (let it = 0; it < 18; it++) {
      const [x, y, z] = tip(d, side),
        a = goal[0] - x,
        h = goal[1] - y,
        c = goal[2] - z;
      if (a * a + h * h + c * c < 1e-9) break;
      const axis = d.xaxis,
        o = d.xanchor;
      let xx = 0.001,
        yy = 0.001,
        zz = 0.001,
        xy = 0,
        yz = 0,
        xz = 0;
      const jac = [];
      for (let j = b; j < b + 7; j++) {
        const i = j * 3,
          rx = x - o[i],
          ry = y - o[i + 1],
          rz = z - o[i + 2];
        const u = axis[i + 1] * rz - axis[i + 2] * ry,
          v = axis[i + 2] * rx - axis[i] * rz,
          w = axis[i] * ry - axis[i + 1] * rx;
        xx += u * u;
        yy += v * v;
        zz += w * w;
        xy += u * v;
        yz += v * w;
        xz += u * w;
        jac.push([u, v, w]);
      }
      const A = yy * zz - yz * yz,
        B = xz * yz - xy * zz,
        C = xy * yz - yy * xz,
        D = xx * zz - xz * xz,
        E = xy * xz - xx * yz,
        F = xx * yy - xy * xy;
      const div = xx * A + xy * B + xz * C;
      const u = (A * a + B * h + C * c) / div,
        v = (B * a + D * h + E * c) / div,
        w = (C * a + E * h + F * c) / div;
      let mag = 1;
      const dz = jac.map(([i, j, k]) => {
        let dx = i * u + j * v + k * w;
        mag = Math.max(mag, Math.abs(dx) / 0.17);
        return dx;
      });
      for (let j = 0; j < 7; j++) {
        const i = b + j;
        q[i] = clamp(q[i] + dz[j] / mag, ...this.joints[i].range);
      }
      this.fk();
    }
  }
  setJoint(i, v) {
    this.goal[i] = clamp(v, ...this.joints[i].range);
    this.fk();
    for (const side of ["left", "right"]) this.targets[side] = tip(this.ik, side);
  }
  reset() {
    this.mj.mj_resetData(this.model, this.d);
    this.model.jnt_stiffness[31] = this.k;
    this.goal.fill(0);
    this.targets = {};
    for (let side of ["left", "right"]) {
      const b = base[side],
        s = side === "left" ? 1 : -1;
      this.goal.set(
        [-0.51, 0.28 * s, -0.24 * s, 0.02, 0, 0.95, 0, 0, 0.14 * s, 0.11 * s, 0, 0, 0, 0],
        b,
      );
      this.reach(side, [0.415, 0.175 * s, side === "right" ? 0.142 : 0.108]);
    }
    this.d.qpos.set(this.goal);
    this.d.ctrl.set(this.goal);
    this.mj.mj_forward(this.model, this.d);
    this.ticks = 0;
    this.cycle = null;
    this.trace = [];
    this.peak = 0;
    this.work = 0;
    this.sat = 0;
    this.distance = 0;
  }
  pose(angles) {
    this.goal.set(angles);
    this.fk();
    for (const s of ["left", "right"]) this.targets[s] = tip(this.ik, s);
  }
  sequence(poses, seconds) {
    this.start("sequence");
    this.frames = [Array.from(this.goal), ...poses.map((p) => p.slice())];
    this.interval = seconds;
  }
  start(which) {
    this.reset();
    this.cycle = which;
  }
  get travel() {
    return Math.max(0, -this.d.qpos[31] * 1000);
  }
  get spring() {
    return this.travel * 0.001 * this.k;
  }
  get block() {
    return this.d.qpos.slice(32, 35);
  }
  drive() {
    const t = this.ticks * step;
    if (this.cycle === "sequence") {
      const u = t / this.interval,
        i = Math.min(Math.floor(u), this.frames.length - 2),
        q = ease(u - i);
      this.pose(this.frames[i].map((a, j) => a + (this.frames[i + 1][j] - a) * q));
      if (t >= (this.frames.length - 1) * this.interval + 0.35) this.cycle = null;
    } else if (this.cycle === "press") {
      const y = cap[1] + 0.001 * this.offset * ease(t / 0.55);
      this.reach("right", [
        cap[0],
        y,
        0.142 - (0.06 + this.depth * 0.001) * (ease((t - 0.55) / 1.2) - ease((t - 2.2) / 0.85)),
      ]);
      if (t >= 3.25) this.cycle = null;
    } else if (this.cycle === "sweep") {
      const z = 0.108 - 0.154 * (ease((t - 0.5) / 0.75) - ease((t - 2.45) / 0.65));
      const y = 0.175 + 0.099 * ease(t / 0.5) - 0.221 * ease((t - 1.35) / 1.05);
      this.reach("left", [0.415, y, z]);
      if (t >= 3.35) this.cycle = null;
    }
  }
  tick() {
    if (this.cycle && this.ticks % 5 === 0) this.drive();
    const d = this.d,
      c = d.ctrl;
    for (let j = 0; j < 31; j++) c[j] += clamp(this.goal[j] - c[j], -0.005, 0.005);
    this.mj.mj_step(this.model, d);
    this.ticks++;
    this.peak = Math.max(this.peak, this.travel);
    this.distance = Math.max(
      this.distance,
      Math.hypot(d.qpos[32] - 0.415, d.qpos[33] - 0.175) * 1000,
    );
    const tau = d.actuator_force,
      v = d.qvel;
    let sat = 0;
    for (let j = 0; j < 31; j++) {
      this.work += Math.abs(tau[j] * v[j]) * step;
      sat = Math.max(sat, Math.abs(tau[j]) / this.joints[j].limit);
    }
    this.sat = sat;
    if (this.ticks % 10 === 0) {
      const a = [
        this.ticks * step,
        this.travel,
        this.spring,
        this.work,
        this.distance,
        sat,
        ...tip(d, "right"),
        ...tip(d, "left"),
        ...this.block,
      ];
      this.trace.push(a);
      if (this.trace.length > 1000) this.trace.shift();
    }
  }
}
