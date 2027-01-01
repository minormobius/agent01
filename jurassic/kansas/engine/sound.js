// The sound of the sea from both sides of its surface. Everything is synthesised;
// there are no recordings. Nobody knows what a mosasaur or a Pteranodon sounded
// like, so they have no voices here: only water, wind, wings, teeth and breath.
import { Sound as Base } from '../../dilophosaurus/engine/audio.js';
const rand = (a, b) => a + Math.random() * (b - a);

export class Sound extends Base {
  start() {
    if (this.c) return super.start(); super.start(); const c = this.c; if (!c) return;
    // everything passes through one filter, which closes when your ears go under
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; this.ears = c.createBiquadFilter(); this.ears.type = 'lowpass'; this.ears.frequency.value = 16000; this.ears.Q.value = .4; this.out.disconnect(); this.out.connect(this.ears); this.ears.connect(comp); comp.connect(c.destination);
    const bed = (buf, type, f, Q) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rand(.9, 1.1); const F = c.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = Q; const G = c.createGain(); G.gain.value = 0; s.connect(F); F.connect(G); G.connect(this.out); s.start(0, Math.random() * 2); return { F, G }; };
    this.deep = bed(this.pink, 'lowpass', 150, .6); this.wash = bed(this.pink, 'bandpass', 420, .5); this.air = bed(this.white, 'bandpass', 900, .5); this.flow = bed(this.pink, 'bandpass', 260, .8); this.beatT = 0;
  }
  /** under: ears below the water; h: metres from the surface; v: speed; k: 0–1 how hard you are going; t: clock */
  sea(under, h, v, k, wing) {
    if (!this.c) return; const T = this.c.currentTime, set = (p, x, q = .25) => p.setTargetAtTime(x, T, q), near = Math.exp(-Math.abs(h) / (under ? 7 : 16)), roll = .7 + .3 * Math.sin(T * .9) * Math.sin(T * .37);
    set(this.ears.frequency, under ? 950 : 15000, .06); set(this.deep.G.gain, under ? .30 + .22 * Math.min(1, Math.abs(h) / 50) : 0, .12); set(this.wash.G.gain, (under ? .10 : .26) * near * roll); set(this.wash.F.frequency, under ? 300 : 520 + 160 * roll);
    set(this.air.G.gain, under || !wing ? 0 : Math.min(.16, .012 + Math.pow(v / 30, 2) * .22)); set(this.air.F.frequency, 380 + v * 46); set(this.flow.G.gain, under ? Math.min(.34, v * .022 + k * .06) : 0); set(this.flow.F.frequency, 130 + v * 38);
  }
  gulp(big = 0) { this.noise({ f: 900, to: 300, Q: 1.4, a: .002, d: .06, g: .32 }); this.tone({ f: 190 - 60 * big, to: 70, a: .004, d: .12 + .08 * big, g: .3 }); if (big > .3) this.crunch(); }
  chew() { this.crunch(); this.tone({ f: 120, to: 45, a: .002, d: .14, g: .34 }); }
  jaws() { this.noise({ f: 1500, to: 600, Q: 1.2, a: .001, d: .04, g: .34 }); this.tone({ f: 170, to: 70, type: 'triangle', a: .001, d: .06, g: .3 }); }
  bubbles(n = 8, g = .1) { for (let i = 0; i < n; i++) { const f = rand(260, 900); this.tone({ f, to: f * 1.9, a: .004, d: rand(.03, .07), g: g * rand(.5, 1), when: rand(0, .5), pan: rand(-.4, .4) }); } }
  breath(s, near = 1, pan = 0) { this.noise({ f: 700 / Math.sqrt(s + .4), to: 1900, Q: .5, a: .03, d: .28 + .25 * s, g: .34 * near, pan }); this.noise({ f: 1500, to: 500, Q: .6, a: .12, d: .4 + .3 * s, g: .16 * near, when: .34 + .2 * s, pan }); }
  fall(n) { this.tone({ f: 95, to: 32, a: .002, d: .3 + .3 * n, g: .5 * n }); this.noise({ f: 2600, to: 340, Q: .35, a: .006, d: .5 + .8 * n, g: .2 + .32 * n }); this.noise({ f: 4200, to: 1600, Q: .4, a: .1, d: .9, g: .05 + .06 * n, when: .14 }); }
  cross(down) { down ? (this.noise({ f: 1800, to: 120, Q: .5, a: .01, d: .5, g: .26 }), this.bubbles(10, .08)) : this.noise({ f: 500, to: 3600, Q: .4, a: .02, d: .5, g: .2 }); }
  wing(s) { const big = Math.min(1.2, s); this.noise({ f: 240 / big, to: 110, Q: .9, a: .05, d: .2, g: .16 + .12 * big, buf: this.pink }); this.noise({ f: 900, to: 400, Q: .6, a: .04, d: .1, g: .03 }); }
  tern(near, pan) { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const f = rand(2300, 3000); this.tone({ f, to: f * rand(.62, .8), type: 'triangle', a: .008, d: .10, g: .05 * near, when: i * .15, pan }); } }
  heart(k) { this.tone({ f: 58, to: 38, a: .006, d: .10, g: .45 * k }); this.tone({ f: 50, to: 34, a: .006, d: .12, g: .32 * k, when: .17 }); }
  dread() { for (const [f, w] of [[73.4, 0], [77.8, .02]]) this.tone({ f, to: f * .94, type: 'sawtooth', lp: 260, a: .5, d: 1.5, g: .16, when: w }); }
  relief() { this.tone({ f: 196, d: .9, a: .08, g: .06, type: 'triangle' }); this.tone({ f: 293.7, d: 1.1, a: .08, g: .05, when: .1, type: 'triangle' }); }
  birth() { [261.6, 329.6, 392, 523.3].forEach((f, i) => this.tone({ f, d: 1.8, a: .05, g: .07, when: i * .16, type: 'triangle' })); }
}
