// Everything you hear is synthesised here; there are no recordings. The animal's
// voice is a closed-mouth boom, after Riede et al. (2016), and is a hypothesis.

const rand = (a, b) => a + Math.random() * (b - a);
export class Sound {
  constructor() { this.muted = false; this.c = null; }
  /** Must be called from a user gesture. */
  start() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    const A = self.AudioContext || self.webkitAudioContext; if (!A) return; const c = this.c = new A();
    this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : 0.9; const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 6; this.out.connect(lim); lim.connect(c.destination);
    const n = c.sampleRate * 3, b = this.white = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const pk = this.pink = c.createBuffer(1, n, c.sampleRate), q = pk.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * 0.985 + (Math.random() * 2 - 1) * 0.1; q[i] = l * 2.2; } for (let i = 0; i < 4000; i++) { const k = i / 4000; q[i] = q[i] * k + q[n - 4000 + i] * (1 - k); }
    const bed = (buf, type, f, Q, g = 0) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rand(.92, 1.08); const F = c.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = Q; const G = c.createGain(); G.gain.value = g; s.connect(F); F.connect(G); G.connect(this.out); s.start(0, Math.random() * 2); return { F, G }; };
    this.wind = bed(pk, 'bandpass', 320, 0.7); this.river = bed(b, 'bandpass', 900, 0.5); this.rain = bed(b, 'highpass', 3200, 0.3); this.bugs = bed(b, 'bandpass', 5200, 18);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 21; lg.gain.value = 0.02; this.bugsAM = lg; lfo.connect(lg); lg.connect(this.bugs.G.gain); lfo.start();
  }
  mute(m) { this.muted = m; if (this.c) this.out.gain.setTargetAtTime(m ? 0 : 0.9, this.c.currentTime, 0.05); }
  pause(p) { if (this.c) p ? this.c.suspend() : this.c.resume(); }
  /** The world's bed of sound. river: metres to the water; t: season 0–1; v: your speed. */
  ambient(t, river, dune, v, ash) {
    if (!this.c) return; const T = this.c.currentTime, set = (p, x, k = 0.6) => p.setTargetAtTime(x, T, k);
    const wet = t < 0.32 ? Math.sin(Math.PI * Math.min(1, t / 0.32)) : 0, dry = Math.max(0, (t - 0.4) / 0.6);
    set(this.wind.G.gain, 0.10 + 0.16 * dune + 0.012 * v + 0.05 * Math.sin(T * 0.37) * Math.sin(T * 0.13)); set(this.wind.F.frequency, 260 + 60 * Math.sin(T * 0.5) + v * 22 + dune * 120);
    set(this.river.G.gain, 0.055 * Math.exp(-Math.max(0, river) / 16) * (1 - 0.6 * dry)); set(this.rain.G.gain, 0.045 * wet * (1 - dune * .7)); const b = 0.028 * dry * (1 - dune) * (ash ? 0 : 1); set(this.bugs.G.gain, b); set(this.bugsAM.gain, b * 0.9);
  }
  _env(g, a, d, peak, when = 0) { const T = this.c.currentTime + when; g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + a + d); return T + a + d + 0.05; }
  noise({ f = 800, to = f, Q = 0.8, type = 'bandpass', a = 0.003, d = 0.1, g = 0.3, when = 0, pan = 0, buf = this.white }) {
    if (!this.c) return; const c = this.c, s = c.createBufferSource(), F = c.createBiquadFilter(), G = c.createGain(), P = c.createStereoPanner(); s.buffer = buf; F.type = type; F.Q.value = Q; F.frequency.setValueAtTime(f, c.currentTime + when); F.frequency.exponentialRampToValueAtTime(Math.max(20, to), c.currentTime + when + a + d); P.pan.value = pan; s.connect(F); F.connect(G); G.connect(P); P.connect(this.out); const end = this._env(G, a, d, g, when); s.start(c.currentTime + when, Math.random() * 2); s.stop(end);
  }
  tone({ f = 200, to = f, type = 'sine', a = 0.004, d = 0.15, g = 0.3, when = 0, pan = 0, lp = 0 }) {
    if (!this.c) return; const c = this.c, o = c.createOscillator(), G = c.createGain(), P = c.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f, c.currentTime + when); o.frequency.exponentialRampToValueAtTime(Math.max(15, to), c.currentTime + when + a + d); let n = o; if (lp) { const F = c.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = lp; o.connect(F); n = F; } n.connect(G); G.connect(P); P.pan.value = pan; P.connect(this.out); const end = this._env(G, a, d, g, when); o.start(c.currentTime + when); o.stop(end);
  }
  step(surf, v, mass, near = 1, pan = 0) {
    const g = Math.min(1, 0.25 + v * 0.09) * near, big = Math.min(1.2, Math.cbrt(mass / 372)); if (g < 0.03) return;
    if (big > 0.4) this.tone({ f: 88 / big, to: 40, d: 0.11, g: 0.34 * g * big, pan });
    if (surf === 'water') this.noise({ f: 1500, to: 500, d: 0.17, g: 0.15 * g, pan }); else if (surf === 'mud') { this.noise({ f: 420, to: 180, Q: 1.6, d: 0.11, g: 0.25 * g, pan }); this.noise({ f: 900, to: 1700, Q: 3, d: 0.06, g: 0.05 * g, when: 0.10, pan }); } else this.noise({ f: surf === 'dune' ? 2600 : 1300, to: 600, Q: 0.6, d: surf === 'dune' ? 0.16 : 0.08, g: 0.11 * g, pan });
  }
  snap() { this.noise({ f: 2600, to: 900, Q: 1.4, a: 0.001, d: 0.035, g: 0.4 }); this.tone({ f: 260, to: 90, type: 'triangle', a: 0.001, d: 0.05, g: 0.3 }); this.noise({ f: 700, to: 1200, a: 0.03, d: 0.08, g: 0.07 }); }
  crunch() { for (let i = 0; i < 4; i++) this.noise({ f: rand(700, 1900), to: 400, Q: 2, a: 0.001, d: 0.03, g: 0.22, when: i * 0.035 + rand(0, .02) }); }
  splash() { this.noise({ f: 2400, to: 500, Q: 0.4, a: 0.008, d: 0.45, g: 0.28 }); }
  clack() { this.tone({ f: 1900, to: 1500, type: 'triangle', a: 0.001, d: 0.035, g: 0.35 }); this.tone({ f: 730, to: 640, a: 0.001, d: 0.06, g: 0.3 }); }
  crash() { this.tone({ f: 130, to: 34, a: 0.002, d: 0.45, g: 0.8 }); for (let i = 0; i < 9; i++) this.noise({ f: rand(500, 2600), to: 300, Q: 1.8, a: 0.001, d: rand(.03, .09), g: 0.32, when: rand(0, .35) }); this.noise({ f: 5000, to: 2500, Q: .4, a: 0.1, d: 0.9, g: 0.06, when: 0.15 }); }
  swipe() { this.noise({ f: 500, to: 2300, Q: 1.2, a: 0.05, d: 0.10, g: 0.22 }); this.tone({ f: 110, to: 60, d: 0.1, g: 0.4, when: 0.09 }); }
  chirp(kind, near, pan) { const f = kind === 'sarahsaurus' ? 190 : kind === 'syntarsus' ? 620 : kind === 'kayentatherium' ? 900 : 1500; for (let i = 0; i < (f > 800 ? 3 : 2); i++) this.tone({ f: f * rand(.95, 1.1), to: f * 1.5, type: 'triangle', a: 0.01, d: 0.07, g: 0.11 * near, when: i * 0.11, pan }); }
  /** A boom made with the mouth shut, throat inflated. s: body scale. */
  boom(s = 1, near = 1, pan = 0) {
    if (!this.c) return; const c = this.c, T = c.currentTime, f = 58 / Math.pow(s, 0.9), D = 1.9 + s * 0.5, G = c.createGain(), F = c.createBiquadFilter(), P = c.createStereoPanner(), am = c.createGain(), lfo = c.createOscillator(), ld = c.createGain(); F.type = 'lowpass'; F.frequency.setValueAtTime(150, T); F.frequency.linearRampToValueAtTime(330, T + D * .35); F.frequency.linearRampToValueAtTime(130, T + D); F.Q.value = 3; P.pan.value = pan; am.gain.value = 0.75; lfo.frequency.setValueAtTime(13, T); lfo.frequency.linearRampToValueAtTime(24, T + D); ld.gain.value = 0.3; lfo.connect(ld); ld.connect(am.gain);
    for (const [m, type, g] of [[1, 'sine', 0.9], [1, 'sawtooth', 0.34], [2.01, 'sine', 0.36]]) { const o = c.createOscillator(), q = c.createGain(); o.type = type; q.gain.value = g; o.frequency.setValueAtTime(f * m * .82, T); o.frequency.linearRampToValueAtTime(f * m * 1.12, T + D * .3); o.frequency.linearRampToValueAtTime(f * m * .78, T + D); o.connect(q); q.connect(F); o.start(T); o.stop(T + D + .1); }
    F.connect(am); am.connect(G); G.connect(P); P.connect(this.out); G.gain.setValueAtTime(0.0001, T); G.gain.exponentialRampToValueAtTime(0.75 * near, T + D * .28); G.gain.setValueAtTime(0.75 * near, T + D * .55); G.gain.exponentialRampToValueAtTime(0.0001, T + D); lfo.start(T); lfo.stop(T + D + .1);
  }
  note() { this.tone({ f: 392, d: 0.5, a: 0.01, g: 0.09, type: 'triangle' }); this.tone({ f: 587.3, d: 0.8, a: 0.01, g: 0.09, when: 0.11, type: 'triangle' }); }
  year() { [196, 293.7, 392].forEach((f, i) => this.tone({ f, d: 1.4, a: 0.05, g: 0.07, when: i * 0.12, type: 'triangle' })); }
  hurt() { this.tone({ f: 150, to: 70, type: 'sawtooth', lp: 500, d: 0.28, a: 0.01, g: 0.22 }); }
  end() { [98, 146.8, 196].forEach((f, i) => this.tone({ f, d: 5, a: 0.8, g: 0.10, when: i * 0.5, type: 'triangle' })); }
}
