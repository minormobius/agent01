// Closed-loop G1 (Unitree RL Gym, BSD-3-Clause). Only the simulated legs move.
// policy_lstm_1: 47 observations -> 64-cell LSTM -> Linear/ELU/Linear.
function makePolicy(buffer) {
  let pos = 0;
  const read = (n) => {
    const a = new Float32Array(buffer, 4 * pos, n);
    pos += n;
    return a;
  };
  const h0 = read(64),
    c0 = read(64),
    w1 = read(32 * 64),
    b1 = read(32),
    w2 = read(12 * 32),
    b2 = read(12);
  const wi = read(256 * 47),
    wh = read(256 * 64),
    bi = read(256),
    bh = read(256);
  if (pos * 4 !== buffer.byteLength) throw Error("Unexpected policy size");
  const h = h0.slice(),
    c = c0.slice(),
    gates = new Float32Array(256),
    layer = new Float32Array(32);
  const sigmoid = (x) => 1 / (1 + Math.exp(-x));
  function dot(w, k, x) {
    let y = 0;
    for (let j = 0; j < x.length; j++) y += w[k + j] * x[j];
    return y;
  }
  return {
    clear() {
      h.set(h0);
      c.set(c0);
    },
    predict(input, out) {
      for (let i = 0; i < 256; i++)
        gates[i] = bi[i] + bh[i] + dot(wi, 47 * i, input) + dot(wh, 64 * i, h);
      for (let i = 0; i < 64; i++) {
        c[i] =
          sigmoid(gates[i + 64]) * c[i] +
          sigmoid(gates[i]) * Math.tanh(gates[i + 128]);
        h[i] = sigmoid(gates[i + 192]) * Math.tanh(c[i]);
      }
      for (let i = 0; i < 32; i++) {
        const s = b1[i] + dot(w1, i * 64, h);
        layer[i] = s >= 0 ? s : Math.expm1(s);
      }
      for (let i = 0; i < 12; i++) out[i] = b2[i] + dot(w2, i * 32, layer);
    },
  };
}

export const defaults = { speed: 0.55, turn: 0, period: 0.8, grip: 1 };
const home = [-0.1, 0, 0, 0.3, -0.2, 0],
  kp = [100, 100, 100, 150, 40, 40],
  kd = [2, 2, 2, 4, 2, 2];
export class Walker {
  constructor(mj, xml, weights) {
    this.mj = mj;
    this.model = mj.MjModel.from_xml_string(xml);
    if (this.model.nu !== 12 || this.model.nq !== 19)
      throw Error("Expected a G1 with 12 motors");
    this.data = new mj.MjData(this.model);
    this.policy = makePolicy(weights);
    this.obs = new Float32Array(47);
    this.action = new Float32Array(12);
    this.param = { ...defaults };
    this.feet = [7, 13]; // IDs for the final ankle frames of this MJCF.
    this.soles = [];
    for (let i = 1; i < this.model.ngeom; i++) {
      if (this.feet.includes(this.model.geom_bodyid[i])) this.soles.push(i);
    }
    this.reset();
  }
  reset() {
    this.mj.mj_resetData(this.model, this.data);
    this.mj.mj_forward(this.model, this.data);
    this.policy.clear();
    this.obs.fill(0);
    this.action.fill(0);
    this.pulseEnd = 0;
    this.stepCount = 0;
    this.phase = 0;
    this.pushSteps = 0;
    this.fell = false;
    this.distance = 0;
    this.work = 0;
    this.speed = 0;
    this.contact = [false, false];
    this.strikes = [false, false];
    this.lastStep = [-1, -1];
    this.frameForce = 0;
  }
  nudge(force = 150) {
    // 120 ms sideways force, relative to current heading.
    const a = this.data.xmat;
    const k = force / (Math.hypot(a[10], a[13]) || 1);
    this.push = [a[10] * k, a[13] * k];
    this.pushSteps = 60;
    this.pulseEnd = this.stepCount + 220;
  }
  step() {
    if (this.fell) return;
    const d = this.data,
      q = d.qpos,
      v = d.qvel,
      cmd = this.param,
      act = this.action;
    const ctrl = d.ctrl,
      force = d.xfrc_applied;
    for (let i = 0; i < 12; i++)
      ctrl[i] =
        (home[i % 6] + 0.25 * act[i] - q[7 + i]) * kp[i % 6] -
        v[6 + i] * kd[i % 6];
    if (this.pushSteps > 0) {
      force[6] = this.push[0];
      force[7] = this.push[1];
      this.pushSteps--;
    } else force[6] = force[7] = 0;
    this.frameForce = Math.max(this.frameForce, Math.hypot(force[6], force[7]));
    const dx = q[0],
      dy = q[1];
    this.mj.mj_step(this.model, d);
    this.stepCount++;
    const dl = Math.hypot(q[0] - dx, q[1] - dy);
    this.distance += dl;
    this.speed += 0.01 * (dl / 0.002 - this.speed);
    const tau = d.actuator_force;
    for (let i = 0; i < 12; i++)
      this.work += Math.abs(v[6 + i] * tau[i]) * 0.002;
    if (this.stepCount % 10 === 0) {
      this.phase = (this.phase + 0.02 / cmd.period) % 1;
      const a = this.obs,
        w = q[3],
        x = q[4],
        y = q[5],
        z = q[6];
      for (let i = 0; i < 3; i++) a[i] = v[i + 3] * 0.25;
      a[3] = 2 * (w * y - z * x);
      a[4] = -2 * (z * y + w * x);
      a[5] = 1 - 2 * (w * w + z * z);
      a[6] = 2 * cmd.speed;
      a[7] = 0;
      a[8] = 0.25 * cmd.turn;
      for (let i = 0; i < 12; i++) {
        a[9 + i] = q[i + 7] - home[i % 6];
        a[21 + i] = v[i + 6] * 0.05;
        a[33 + i] = act[i];
      }
      a[45] = Math.sin(2 * Math.PI * this.phase);
      a[46] = Math.cos(2 * Math.PI * this.phase);
      this.policy.predict(a, act);
    }
    if (q[2] < 0.33 || !isFinite(q[2])) this.fell = true;
  }
  tick() {
    // One 20 ms sample. Track contact over all ten MuJoCo steps.
    this.frameForce = 0;
    const fr = this.model.geom_friction;
    fr[0] = this.param.grip;
    for (let i of this.soles) fr[i * 3] = this.param.grip;
    let touch = [false, false];
    for (let j = 0; j < 10 && !this.fell; j++) {
      this.step();
      const gp = this.data.geom_xpos;
      for (let i of this.soles)
        if (gp[3 * i + 2] <= 0.005001)
          touch[+(this.model.geom_bodyid[i] === 13)] = true;
    }
    for (let i = 0; i < 2; i++) {
      this.strikes[i] =
        touch[i] &&
        !this.contact[i] &&
        this.data.time - this.lastStep[i] > 0.18;
      if (this.strikes[i]) this.lastStep[i] = this.data.time;
    }
    this.contact = touch;
  }
}
