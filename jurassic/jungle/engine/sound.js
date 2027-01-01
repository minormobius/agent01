// The river by ear. Everything is synthesised; there are no recordings. The voices are
// ours: nobody knows what any of these animals sounded like, and no frog is known from
// Cerrejón at all. No birds, because none have been found there.
import { Sound as Base } from '../../dilophosaurus/engine/audio.js';
const rand = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export class Sound extends Base {
  start() {
    if (this.c) return super.start(); super.start(); const c = this.c; if (!c) return;
    // one filter over everything: it closes when your head goes under
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; this.ears = c.createBiquadFilter(); this.ears.type = 'lowpass'; this.ears.frequency.value = 16000; this.ears.Q.value = .4; this.out.disconnect(); this.out.connect(this.ears); this.ears.connect(lim); lim.connect(c.destination); this.dripT = 1; this.cicT = 3; this.cic = 0;
  }
  /** What the place sounds like. water: metres to it; flow, rain: 0–1; roof: leaves overhead; night; under: head below water; v: your speed. */
  place({ water = 99, flow = 0, rain = 0, roof = 1, night = false, under = false, v = 0, dark = 0, dt = .016 }) {
    if (!this.c) return; const T = this.c.currentTime, set = (p, x, k = .5) => p.setTargetAtTime(x, T, k), calm = under ? .30 : 1, gust = Math.sin(T * .31) * Math.sin(T * .11);
    set(this.ears.frequency, under ? 430 : 15500, .10); set(this.wind.G.gain, (.040 + .025 * gust + .010 * Math.min(v, 6) + .10 * dark) * (under ? 1.4 : 1)); set(this.wind.F.frequency, 230 + 60 * Math.sin(T * .5) + v * 22);
    set(this.river.G.gain, clamp(.06 * Math.exp(-Math.max(0, water) / 16) * (.25 + flow), 0, .11) * calm + (under ? .05 : 0)); set(this.river.F.frequency, 620 + 420 * flow); set(this.rain.G.gain, .066 * rain * calm);
    if ((this.cicT -= dt) < 0) { this.cicT = rand(7, 16); this.cic = this.cic ? 0 : rand(.4, 1); } const b = (rain > .35 || dark > .2 ? 0 : night ? .010 : .018 * this.cic) * calm; set(this.bugs.G.gain, b, 1.1); set(this.bugsAM.gain, b * .9, 1.1);
    if (!under && (this.dripT -= dt) < 0) { this.dripT = rand(.5, 3.2) * (rain > .1 ? .3 : 1); if (roof > .4) this.tone({ f: rand(700, 1300), to: rand(1500, 2300), a: .002, d: .04, g: rand(.006, .02), pan: rand(-.8, .8) }); }
    if (under && Math.random() < dt * 1.3) this.bubble(rand(.02, .05), rand(-.5, .5));
  }
  bubble(g = .05, pan = 0) { const f = rand(280, 620); this.tone({ f, to: f * 1.9, a: .004, d: .07, g, pan }); }
  /** One frog. Each has a pitch of its own. */
  frog(k, near, pan) { if (near < .03) return; const f = 420 + 900 * k, n = k > .6 ? 3 : 1; for (let i = 0; i < n; i++) { this.tone({ f, to: f * (k > .3 ? 1.35 : .8), type: 'triangle', a: .008, d: k > .6 ? .05 : .16, g: .055 * near, when: i * .085, pan }); this.tone({ f: f * 2.02, to: f * 2.5, a: .006, d: .05, g: .012 * near, when: i * .085, pan }); } }
  /** A voice. s is size against a full-grown one; for snakes, metres. */
  call(kind, s = 1, near = 1, pan = 0) {
    if (near < .04) return; const g = near;
    if (kind === 'titanoboa' || kind === 'palaeophiid') { this.noise({ f: 1500, to: 3100, Q: .5, a: .16, d: .9, g: .20 * g, pan }); this.noise({ f: 260, to: 180, Q: .7, a: .2, d: 1.1, g: .12 * g, pan, buf: this.pink }); }
    else if (/suchus$/.test(kind)) { const f = 92 / Math.pow(Math.max(s, .2), .7) * (kind === 'cerrejonisuchus' ? 1.9 : 1); this.tone({ f, to: f * .7, type: 'sawtooth', lp: 420, a: .05, d: .5, g: .26 * g, pan }); this.noise({ f: 800, to: 420, Q: .8, a: .05, d: .55, g: .12 * g, pan }); }
    else this.noise({ f: 900, to: 500, Q: .7, a: .05, d: .4, g: .10 * g, pan });
  }
  /** Young ones, from inside the egg and after. */
  chirp(near = 1, pan = 0) { const f = rand(900, 1200); for (let i = 0; i < 2; i++) this.tone({ f, to: f * .72, type: 'triangle', a: .006, d: .07, g: .07 * near, when: i * .11, pan }); }
  splash(k = 1, near = 1, pan = 0) { this.noise({ f: 1500, to: 420, Q: .5, a: .006, d: .28 + .3 * k, g: clamp(.13 + .25 * k, 0, .42) * near, pan }); this.noise({ f: 420, to: 130, Q: .6, a: .01, d: .3 * k + .12, g: .22 * k * near, pan, buf: this.pink }); }
  plunge(down) { this.noise({ f: down ? 900 : 300, to: down ? 180 : 1500, Q: .6, a: .02, d: .42, g: .26 }); for (let i = 0; i < 5; i++) setTimeout(() => this.bubble(.05, rand(-.4, .4)), i * 70); }
  lunge() { this.noise({ f: 700, to: 2600, Q: .7, a: .004, d: .12, g: .26 }); }
  squeeze(good) { this.noise({ f: good ? 240 : 360, to: 110, Q: 1.3, a: .02, d: .3, g: good ? .34 : .14, buf: this.pink }); if (good) this.tone({ f: 88, to: 60, type: 'sawtooth', lp: 210, a: .02, d: .26, g: .22 }); }
  gulp(k = 1) { for (let i = 0; i < 2; i++) { this.noise({ f: 360, to: 820, Q: 2.2, a: .02, d: .13, g: .18 * k, when: i * .2 }); this.tone({ f: 150, to: 250, a: .02, d: .11, g: .14 * k, when: i * .2 }); } }
  taste() { for (let i = 0; i < 3; i++) this.noise({ f: 4200, to: 5600, Q: 1.4, a: .012, d: .05, g: .045, when: i * .10 }); }
  sniff() { for (const w of [0, .17]) this.noise({ f: 1900, to: 3400, Q: .9, a: .03, d: .09, g: .09, when: w }); }
  dig() { this.noise({ f: 620, to: 280, Q: .9, a: .006, d: .12, g: .18 }); this.noise({ f: 2600, to: 1200, Q: .5, a: .03, d: .16, g: .05, when: .05 }); }
  thud(k = 1) { this.tone({ f: 96, to: 34, a: .002, d: .22 + .2 * k, g: .55 * k }); this.noise({ f: 500, to: 160, Q: .7, a: .004, d: .18, g: .22 * k }); }
  tear() { this.noise({ f: 900, to: 340, Q: 1.1, a: .03, d: .16, g: .20 }); if (Math.random() < .4) this.crunch(); }
  heart(k) { this.tone({ f: 58, to: 38, a: .006, d: .10, g: .46 * k }); this.tone({ f: 50, to: 34, a: .006, d: .12, g: .32 * k, when: .17 }); }
  dread() { for (const [f, w] of [[69.3, 0], [73.4, .02]]) this.tone({ f, to: f * .94, type: 'sawtooth', lp: 250, a: .5, d: 1.5, g: .17, when: w }); }
  relief() { this.tone({ f: 196, d: .9, a: .08, g: .06, type: 'triangle' }); this.tone({ f: 293.7, d: 1.1, a: .08, g: .05, when: .1, type: 'triangle' }); }
  season(s) { const k = { rising: [174.6, 233.1, 349.2], high: [196, 293.7, 440], falling: [220, 277.2, 329.6], low: [164.8, 196, 246.9] }[s]; k?.forEach((f, i) => this.tone({ f, d: 1.8, a: .08, g: .055, when: i * .16, type: 'triangle' })); }
  birth() { [261.6, 329.6, 392, 523.3].forEach((f, i) => this.tone({ f, d: 1.8, a: .05, g: .07, when: i * .16, type: 'triangle' })); }
  thunder(near = .5) { this.noise({ f: 130, to: 42, Q: .4, a: .05, d: 2.6, g: .55 * near, buf: this.pink }); this.noise({ f: 300, to: 70, Q: .5, a: .3, d: 2.2, g: .22 * near, when: .2, buf: this.pink }); }
  /** The day it all changed: heard a long way off, for the page. */
  boom(k = 1) { this.noise({ f: 90, to: 24, Q: .3, a: .3, d: 5, g: .7 * k, buf: this.pink }); this.tone({ f: 38, to: 22, a: .3, d: 4, g: .5 * k }); }
}
