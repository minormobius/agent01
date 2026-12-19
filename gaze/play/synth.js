// synth.js — the instrument: one short plucked note a letter. Browser only. The context is
// made on the first call, which must come from a key press or a tap.
import { FREQ } from './keys.js';

export function makeSynth() {
  let ctx = null;
  const ensure = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  return {
    get ready() { return !!ctx; },
    now: () => ensure().currentTime,
    // when: context time (default now). loud: 0 to 1.
    tone(letter, when, loud = 1) {
      const c = ensure(), t = Math.max(when ?? c.currentTime, c.currentTime), o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = FREQ[letter];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 * loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.36);
    },
    // a dull knock for a wrong letter
    thud(when) {
      const c = ensure(), t = Math.max(when ?? c.currentTime, c.currentTime), o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.12);
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.16);
    },
  };
}
