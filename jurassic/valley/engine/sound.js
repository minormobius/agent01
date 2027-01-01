// The valley by ear. Everything is synthesised; there are no recordings. The calls
// are ours: nobody knows what any of these animals sounded like. Hunters are low and
// breathy, the little ones squeak, and the insects are a guess at a Triassic night.
import { Sound as Base } from '../../dilophosaurus/engine/audio.js';
const rand = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export class Sound extends Base {
  start() {
    if (this.c) return super.start(); super.start(); const c = this.c; if (!c) return;
    // one filter over everything: it closes when you go below ground or put your head under
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; this.ears = c.createBiquadFilter(); this.ears.type = 'lowpass'; this.ears.frequency.value = 16000; this.ears.Q.value = .4; this.out.disconnect(); this.out.connect(this.ears); this.ears.connect(lim); lim.connect(c.destination); this.chirpT = 1; this.dripT = 1;
  }
  /** What the place sounds like. water: metres to it; flow, rain, dry, flood: 0–1; night; under: below ground; v: your speed. */
  place({ water = 99, flow = 0, rain = 0, dry = 0, flood = 0, night = false, ash = 0, under = false, v = 0, dt = .016 }) {
    if (!this.c) return; const T = this.c.currentTime, set = (p, x, k = .5) => p.setTargetAtTime(x, T, k), calm = under ? .35 : 1, gust = Math.sin(T * .37) * Math.sin(T * .13);
    set(this.ears.frequency, under ? 620 : 15500, .14); set(this.wind.G.gain, (.085 + .07 * dry + .05 * gust + .010 * Math.min(v, 9)) * (under ? .5 : 1)); set(this.wind.F.frequency, 250 + 70 * Math.sin(T * .5) + v * 20 + dry * 90);
    set(this.river.G.gain, clamp(.075 * Math.exp(-Math.max(0, water) / 20) * (.12 + flow) + .05 * flood * Math.exp(-Math.max(0, water) / 60), 0, .13) * calm); set(this.river.F.frequency, 760 + 420 * flow - 240 * flood); set(this.rain.G.gain, .052 * rain * calm);
    const b = ash > .3 || rain > .4 ? 0 : (night ? .016 : .020 * dry) * calm; set(this.bugs.G.gain, b); set(this.bugsAM.gain, b * .9);
    if (night && !under && rain < .3 && ash < .3 && (this.chirpT -= dt) < 0) { this.chirpT = rand(.5, 2.4); const f = rand(2900, 4300), n = 2 + (Math.random() * 4 | 0), pan = rand(-.9, .9), g = rand(.004, .016); for (let i = 0; i < n; i++) this.tone({ f, to: f * .99, a: .006, d: .028, g, when: i * .062, pan }); }
    if (under && rain > .2 && (this.dripT -= dt) < 0) { this.dripT = rand(.4, 1.8); this.tone({ f: rand(600, 900), to: 1500, a: .002, d: .05, g: .05, pan: rand(-.5, .5) }); }
  }
  /** A call. kind decides the voice; s is size against an adult. */
  call(kind, s = 1, near = 1, pan = 0) {
    if (near < .04) return; const g = near;
    if (kind === 'herrerasaurus') { const f = 118 / Math.pow(s, .8); this.tone({ f, to: f * .62, type: 'sawtooth', lp: 620 / Math.sqrt(s), a: .05, d: .5 + .25 * s, g: .30 * g, pan }); this.tone({ f: f * 1.5, to: f * .8, type: 'triangle', a: .04, d: .4, g: .12 * g, pan }); this.noise({ f: 900, to: 420, Q: .8, a: .05, d: .5, g: .10 * g, pan }); }
    else if (kind === 'saurosuchus') { this.tone({ f: 62, to: 40, type: 'sawtooth', lp: 230, a: .18, d: 1.4, g: .5 * g, pan }); this.noise({ f: 300, to: 150, Q: .7, a: .2, d: 1.5, g: .24 * g, pan, buf: this.pink }); }
    else if (kind === 'chiniquodon') { const f = 760 / Math.pow(s, .7); for (let i = 0; i < (s < .6 ? 3 : 2); i++) this.tone({ f: f * rand(.95, 1.08), to: f * 1.45, type: 'triangle', a: .008, d: .07, g: .13 * g, when: i * .12, pan }); this.noise({ f: 2600, to: 1500, Q: .8, a: .02, d: .12, g: .025 * g, pan }); }
    else if (kind === 'hyperodapedon') { const f = rand(150, 190) / Math.sqrt(s); this.tone({ f, to: f * .8, type: 'sawtooth', lp: 700, a: .03, d: .18, g: .12 * g, pan }); this.tone({ f: f * 1.02, to: f * .7, type: 'sawtooth', lp: 600, a: .03, d: .26, g: .10 * g, when: .24, pan }); }
    else if (kind === 'exaeretodon') { const f = 240 / Math.sqrt(s); this.tone({ f, to: f * 1.3, type: 'sawtooth', lp: 800, a: .02, d: .16, g: .10 * g, pan }); this.noise({ f: 700, to: 400, Q: 1.2, a: .01, d: .14, g: .07 * g, pan }); }
    else if (kind === 'ischigualastia') { this.tone({ f: 74, to: 52, type: 'sawtooth', lp: 300, a: .12, d: .8, g: .30 * g, pan }); this.noise({ f: 420, to: 220, Q: .9, a: .08, d: .7, g: .12 * g, pan }); }
    else if (kind === 'eoraptor') { const f = rand(900, 1200); this.tone({ f, to: f * .7, type: 'triangle', a: .006, d: .08, g: .08 * g, pan }); this.tone({ f: f * 1.1, to: f * .75, type: 'triangle', a: .006, d: .09, g: .07 * g, when: .13, pan }); }
    else if (kind === 'trialestes') this.noise({ f: 1900, to: 3200, Q: .7, a: .05, d: .34, g: .12 * g, pan });
    else this.noise({ f: 900, to: 500, Q: .7, a: .05, d: .4, g: .12 * g, pan });
  }
  hiss(near = 1, pan = 0) { this.noise({ f: 2400, to: 3600, Q: .5, a: .06, d: .5, g: .16 * near, pan }); }
  sip() { this.noise({ f: 700, to: 1500, Q: 3, a: .01, d: .07, g: .12 }); this.tone({ f: 240, to: 420, a: .01, d: .06, g: .09 }); }
  sniff() { for (const w of [0, .17]) this.noise({ f: 1900, to: 3400, Q: .9, a: .03, d: .09, g: .09, when: w }); }
  dig() { this.noise({ f: 620, to: 280, Q: .9, a: .006, d: .12, g: .20 }); this.noise({ f: 2600, to: 1200, Q: .5, a: .03, d: .16, g: .05, when: .05 }); }
  thud(k = 1) { this.tone({ f: 96, to: 34, a: .002, d: .22 + .2 * k, g: .55 * k }); this.noise({ f: 500, to: 160, Q: .7, a: .004, d: .18, g: .22 * k }); }
  tear() { this.noise({ f: 900, to: 340, Q: 1.1, a: .03, d: .16, g: .20 }); if (Math.random() < .4) this.crunch(); }
  heart(k) { this.tone({ f: 58, to: 38, a: .006, d: .10, g: .42 * k }); this.tone({ f: 50, to: 34, a: .006, d: .12, g: .30 * k, when: .17 }); }
  dread() { for (const [f, w] of [[69.3, 0], [73.4, .02]]) this.tone({ f, to: f * .94, type: 'sawtooth', lp: 250, a: .5, d: 1.5, g: .17, when: w }); }
  relief() { this.tone({ f: 196, d: .9, a: .08, g: .06, type: 'triangle' }); this.tone({ f: 293.7, d: 1.1, a: .08, g: .05, when: .1, type: 'triangle' }); }
  season(s) { const k = { rains: [174.6, 261.6, 349.2], green: [220, 329.6, 440], drying: [196, 246.9, 329.6], dry: [164.8, 196, 246.9] }[s]; k?.forEach((f, i) => this.tone({ f, d: 1.8, a: .08, g: .055, when: i * .16, type: 'triangle' })); }
  birth() { [261.6, 329.6, 392, 523.3].forEach((f, i) => this.tone({ f, d: 1.8, a: .05, g: .07, when: i * .16, type: 'triangle' })); }
  thunder(near = .5) { this.noise({ f: 130, to: 42, Q: .4, a: .05, d: 2.6, g: .55 * near, buf: this.pink }); this.noise({ f: 300, to: 70, Q: .5, a: .3, d: 2.2, g: .22 * near, when: .2, buf: this.pink }); }
}
