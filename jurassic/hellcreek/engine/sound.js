// Hell Creek by ear. Everything is synthesised; there are no recordings. The voices are
// ours: nobody knows what any of these animals sounded like. The big hunters get a low
// note made with the mouth shut, which is how living crocodiles and many large birds do it.
import { Sound as Base } from '../../dilophosaurus/engine/audio.js';
const rand = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export class Sound extends Base {
  start() {
    if (this.c) return super.start(); super.start(); const c = this.c; if (!c) return;
    // one filter over everything: it closes when you go below ground or put your head under
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; this.ears = c.createBiquadFilter(); this.ears.type = 'lowpass'; this.ears.frequency.value = 16000; this.ears.Q.value = .4; this.out.disconnect(); this.out.connect(this.ears); this.ears.connect(lim); lim.connect(c.destination);
    const bed = (buf, type, f, Q) => { const s = c.createBufferSource(), F = c.createBiquadFilter(), G = c.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = rand(.9, 1.1); F.type = type; F.frequency.value = f; F.Q.value = Q; G.gain.value = 0; s.connect(F); F.connect(G); G.connect(this.out); s.start(0, Math.random() * 2); return { F, G }; };
    this.earth = bed(this.pink, 'lowpass', 62, .8); this.wave = bed(this.pink, 'lowpass', 300, .5); this.fire = bed(this.white, 'bandpass', 1500, .4); this.chirpT = 1; this.tickT = .1; this.popT = .2; this.birdT = 3;
  }
  /** What the place sounds like. water: metres to it; rain, flood, wind, fern, quake, glass, heat, fire: 0–1; bore: how close the wave is, 0–1; quiet: there is nobody left to make a noise; under: below ground; v: your speed. */
  place({ water = 99, flood = 0, rain = 0, night = false, summer = 0, quake = 0, glass = 0, heat = 0, bore = 0, fire = 0, dark = 0, quiet = false, under = false, v = 0, dt = .016 }) {
    if (!this.c) return; const T = this.c.currentTime, set = (p, x, k = .5) => p.setTargetAtTime(x, T, k), calm = under ? .34 : 1, gust = Math.sin(T * .37) * Math.sin(T * .13);
    set(this.ears.frequency, under ? 620 : 15500, .14); set(this.wind.G.gain, (.065 + .045 * gust + .009 * Math.min(v, 9) + .06 * dark + .05 * heat) * (under ? .5 : 1)); set(this.wind.F.frequency, 250 + 70 * Math.sin(T * .5) + v * 20);
    set(this.river.G.gain, clamp(.07 * Math.exp(-Math.max(0, water) / 22) * (.7 + flood), 0, .12) * calm); set(this.river.F.frequency, 820 - 200 * flood); set(this.rain.G.gain, .05 * rain * calm);
    const b = quiet || dark > .1 || rain > .4 || heat > .05 || quake > .05 ? 0 : (night ? .012 * (.4 + summer) : .013 * summer) * calm; set(this.bugs.G.gain, b, quiet ? .05 : .5); set(this.bugsAM.gain, b * .9, quiet ? .05 : .5);
    set(this.earth.G.gain, clamp(1.5 * quake, 0, 1.3) * (under ? 1.2 : 1), .2); set(this.earth.F.frequency, 48 + 40 * quake); set(this.wave.G.gain, clamp(1.1 * bore * bore, 0, 1) * (under ? .7 : 1), .3); set(this.wave.F.frequency, 180 + 620 * bore, .3); set(this.fire.G.gain, .11 * fire * calm, .6);
    if (night && !under && !quiet && rain < .3 && dark < .1 && (this.chirpT -= dt) < 0) { this.chirpT = rand(.5, 2.4); const f = rand(2700, 4100), n = 2 + (Math.random() * 4 | 0), pan = rand(-.9, .9), g = rand(.004, .014); for (let i = 0; i < n; i++) this.tone({ f, to: f * .99, a: .006, d: .028, g, when: i * .062, pan }); }
    if (!night && !under && !quiet && rain < .4 && dark < .1 && (this.birdT -= dt) < 0) { this.birdT = rand(2.5, 9); const f = rand(1500, 2600), pan = rand(-.9, .9), g = rand(.006, .018), n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) this.tone({ f: f * rand(.9, 1.1), to: f * rand(.7, 1.3), type: 'triangle', a: .012, d: rand(.06, .14), g, when: i * .17, pan }); } // birds lived here too
    if (glass > .04 && (this.tickT -= dt) < 0) { this.tickT = rand(.02, .12) / (.25 + glass); const f = rand(2600, 6200); this.tone({ f, to: f * .8, a: .001, d: .022, g: rand(.008, .035) * (under ? .5 : 1), pan: rand(-1, 1) }); }
    if (fire > .05 && !under && (this.popT -= dt) < 0) { this.popT = rand(.03, .25) / (.3 + fire); this.noise({ f: rand(700, 3200), to: 400, Q: 1.6, a: .001, d: rand(.01, .05), g: rand(.03, .16) * fire, pan: rand(-.9, .9) }); }
  }
  /** A call. kind decides the voice; s is size against an adult. */
  call(kind, s = 1, near = 1, pan = 0) {
    if (near < .04) return; const g = near;
    if (kind === 'tyrannosaurus') { if (s > .6) return this.boom(s * 1.25, g, pan); const f = 150 / Math.pow(Math.max(s, .1), .6); this.tone({ f, to: f * .6, type: 'sawtooth', lp: 900, a: .03, d: .34, g: .22 * g, pan }); this.noise({ f: 1200, to: 600, Q: .8, a: .03, d: .3, g: .08 * g, pan }); }
    else if (kind === 'nanotyrannus') { this.tone({ f: 170, to: 96, type: 'sawtooth', lp: 700, a: .04, d: .5, g: .26 * g, pan }); this.noise({ f: 1100, to: 500, Q: .8, a: .05, d: .5, g: .12 * g, pan }); }
    else if (kind === 'triceratops') { const f = 78 / Math.pow(Math.max(s, .12), .7); this.tone({ f, to: f * .7, type: 'sawtooth', lp: 260 / Math.sqrt(s), a: .10, d: .7, g: .34 * g, pan }); this.noise({ f: 480, to: 230, Q: .9, a: .06, d: .6, g: .13 * g, pan }); }
    else if (kind === 'edmontosaurus') { const f = 128 / Math.sqrt(s) * rand(.95, 1.08); this.tone({ f, to: f * 1.22, type: 'sawtooth', lp: 520, a: .08, d: .5, g: .15 * g, pan }); this.tone({ f: f * 1.5, to: f * 1.7, type: 'triangle', a: .09, d: .55, g: .12 * g, pan }); }
    else if (kind === 'digger' || kind === 'didelphodon') { const f = (kind === 'digger' ? 1500 : 620) / Math.pow(s, .6); for (let i = 0; i < (s < .6 ? 3 : 2); i++) this.tone({ f: f * rand(.95, 1.08), to: f * 1.4, type: 'triangle', a: .008, d: .06, g: .10 * g, when: i * .11, pan }); this.noise({ f: 2600, to: 1500, Q: .8, a: .02, d: .12, g: .03 * g, pan }); }
    else if (kind === 'azhdarchid') { for (let i = 0; i < 4; i++) { this.noise({ f: 1500, to: 900, Q: 3, a: .001, d: .03, g: .16 * g, when: i * .09, pan }); this.tone({ f: 420, to: 330, type: 'triangle', a: .001, d: .03, g: .10 * g, when: i * .09, pan }); } }
    else if (kind === 'anzu' || kind === 'thescelosaurus' || kind === 'pachycephalosaurus') { const f = { anzu: 540, thescelosaurus: 300, pachycephalosaurus: 210 }[kind] * rand(.94, 1.06); this.tone({ f, to: f * .7, type: 'triangle', a: .01, d: .12, g: .13 * g, pan }); this.tone({ f: f * 1.1, to: f * .75, type: 'triangle', a: .01, d: .15, g: .10 * g, when: .18, pan }); }
    else if (kind === 'ankylosaurus') { this.tone({ f: 88, to: 62, type: 'sawtooth', lp: 320, a: .05, d: .4, g: .22 * g, pan }); this.noise({ f: 600, to: 300, Q: .9, a: .04, d: .5, g: .12 * g, pan }); }
    else if (kind === 'croc' || kind === 'mosasaur') { this.tone({ f: 74, to: 50, type: 'sawtooth', lp: 300, a: .05, d: .5, g: .24 * g, pan }); this.noise({ f: 800, to: 420, Q: .8, a: .05, d: .55, g: .12 * g, pan }); }
    else this.noise({ f: 900, to: 500, Q: .7, a: .05, d: .4, g: .12 * g, pan });
  }
  chirp(near = 1, pan = 0) { const f = rand(800, 1100); for (let i = 0; i < 2; i++) this.tone({ f, to: f * .72, type: 'triangle', a: .006, d: .07, g: .07 * near, when: i * .11, pan }); }
  sip() { this.noise({ f: 700, to: 1500, Q: 3, a: .01, d: .07, g: .12 }); this.tone({ f: 240, to: 420, a: .01, d: .06, g: .09 }); }
  sniff() { for (const w of [0, .17]) this.noise({ f: 1900, to: 3400, Q: .9, a: .03, d: .09, g: .09, when: w }); }
  munch() { for (let i = 0; i < 2; i++) this.noise({ f: rand(1500, 2400), to: 900, Q: .9, a: .012, d: .07, g: .13, when: i * .12 }); }
  dig() { this.noise({ f: 620, to: 280, Q: .9, a: .006, d: .12, g: .20 }); this.noise({ f: 2600, to: 1200, Q: .5, a: .03, d: .16, g: .05, when: .05 }); }
  thud(k = 1) { this.tone({ f: 96, to: 34, a: .002, d: .22 + .2 * k, g: .55 * k }); this.noise({ f: 500, to: 160, Q: .7, a: .004, d: .18, g: .22 * k }); }
  horn(k = 1, pan = 0) { this.noise({ f: 1100, to: 380, Q: 1.6, a: .001, d: .07, g: .34 * k, pan }); this.tone({ f: 190, to: 70, type: 'triangle', a: .001, d: .16, g: .42 * k, pan }); }
  tear() { this.noise({ f: 900, to: 340, Q: 1.1, a: .03, d: .16, g: .20 }); if (Math.random() < .4) this.crunch(); }
  splash(k = 1, near = 1, pan = 0) { this.noise({ f: 1500, to: 420, Q: .5, a: .006, d: .28 + .3 * k, g: clamp(.13 + .25 * k, 0, .42) * near, pan }); this.noise({ f: 420, to: 130, Q: .6, a: .01, d: .3 * k + .12, g: .22 * k * near, pan, buf: this.pink }); }
  heart(k) { this.tone({ f: 58, to: 38, a: .006, d: .10, g: .42 * k }); this.tone({ f: 50, to: 34, a: .006, d: .12, g: .30 * k, when: .17 }); }
  dread() { for (const [f, w] of [[69.3, 0], [73.4, .02]]) this.tone({ f, to: f * .94, type: 'sawtooth', lp: 250, a: .5, d: 1.5, g: .17, when: w }); }
  relief() { this.tone({ f: 196, d: .9, a: .08, g: .06, type: 'triangle' }); this.tone({ f: 293.7, d: 1.1, a: .08, g: .05, when: .1, type: 'triangle' }); }
  season(s) { const k = { spring: [220, 329.6, 440], summer: [196, 293.7, 392], autumn: [196, 246.9, 329.6], winter: [164.8, 196, 246.9] }[s]; k?.forEach((f, i) => this.tone({ f, d: 1.8, a: .08, g: .055, when: i * .16, type: 'triangle' })); }
  birth() { [261.6, 329.6, 392, 523.3].forEach((f, i) => this.tone({ f, d: 1.8, a: .05, g: .07, when: i * .16, type: 'triangle' })); }
  thunder(near = .5) { this.noise({ f: 130, to: 42, Q: .4, a: .05, d: 2.6, g: .55 * near, buf: this.pink }); this.noise({ f: 300, to: 70, Q: .5, a: .3, d: 2.2, g: .22 * near, when: .2, buf: this.pink }); }
  /** The sky has changed: one long low note under everything. */
  omen() { for (const [f, g] of [[55, .16], [55.6, .16], [82.4, .06]]) this.tone({ f, to: f * .98, type: 'sawtooth', lp: 190, a: 2.2, d: 5, g }); }
  /** The sun is back. */
  morning() { [261.6, 392, 523.3, 659.3, 784].forEach((f, i) => this.tone({ f, d: 2.6, a: .12, g: .06, when: i * .28, type: 'triangle' })); }
}
