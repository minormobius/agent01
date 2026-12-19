// synth.js — the instrument: one note a letter. Browser only. Three voices: a classical
// guitar and a piano (four notes each, baked by build-notes.mjs from the physical models
// clef and the studio play), and a plain plucked tone that needs no download and stands in
// until a voice has arrived. The audio context is made on the first call, which must come
// from a key press or a tap.
import { FREQ, LETTERS, NOTE_SECONDS, NOTE_RATE } from './keys.js';

export const VOICES = [['guitar', 'Guitar'], ['piano', 'Piano'], ['pluck', 'Plain tone']];
const LEVEL = { guitar: 0.62, piano: 0.95 };

// A 16-bit mono WAV's samples, read by hand so nothing waits on an audio context.
export function parseNotes(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0, false) !== 0x52494646 || dv.getUint16(22, true) !== 1 || dv.getUint16(34, true) !== 16) throw new Error('not a 16-bit mono WAV');
  const rate = dv.getUint32(24, true), n = (buf.byteLength - 44) >> 1, per = Math.round(NOTE_SECONDS * rate), out = {};
  if (rate !== NOTE_RATE || n < per * 4) throw new Error('not four notes');
  [...LETTERS].forEach((l, k) => { const x = new Float32Array(per); for (let i = 0; i < per; i++) x[i] = dv.getInt16(44 + 2 * (k * per + i), true) / 32768; out[l] = x; });
  return { rate, notes: out };
}

export function makeSynth() {
  let ctx = null, out = null, voice = 'pluck';
  const raw = {}, bufs = {}, wait = {};
  const ensure = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.15;
      out = ctx.createGain(); out.gain.value = 0.8; out.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const buffers = name => {
    if (bufs[name] || !raw[name]) return bufs[name];
    const b = {}; for (const l of LETTERS) { const ab = ctx.createBuffer(1, raw[name].notes[l].length, raw[name].rate); ab.getChannelData(0).set(raw[name].notes[l]); b[l] = ab; }
    return (bufs[name] = b);
  };
  return {
    get ready() { return !!ctx; },
    get voice() { return voice; },
    has: name => name === 'pluck' || !!raw[name],
    now: () => ensure().currentTime,
    // Choose a voice. The plain tone is immediate; the others are fetched once (282 KB each).
    // Resolves to the voice now in use: the one asked for, or the plain tone if it could not be had.
    async use(name) {
      if (name !== 'pluck' && !raw[name]) {
        try { raw[name] = await (wait[name] ??= fetch(new URL(`./${name}.wav`, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(parseNotes)); }
        catch { delete wait[name]; return voice; }
      }
      return (voice = name);
    },
    // when: context time (default now). loud: 0 to 1.
    tone(letter, when, loud = 1) {
      const c = ensure(), t = Math.max(when ?? c.currentTime, c.currentTime), g = c.createGain(), b = voice !== 'pluck' && buffers(voice);
      if (b) { const s = c.createBufferSource(); s.buffer = b[letter]; g.gain.value = LEVEL[voice] * loud; s.connect(g).connect(out); s.start(t); return; }
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = FREQ[letter];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.26 * loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.36);
    },
    // a dull knock for a wrong letter
    thud(when) {
      const c = ensure(), t = Math.max(when ?? c.currentTime, c.currentTime), o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.12);
      g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.16);
    },
  };
}
