#!/usr/bin/env node
// build-notes.mjs — bake the four notes of the playing game on a piano and a classical guitar.
//
//   node gaze/play/build-notes.mjs
//
// The instruments are the physical models clef and the studio play (packages/instruments:
// John O'Laughlin's pfsynth, MIT; the guitar's body is Manuel Contreras's 1971 guitar as
// measured by Robert Mores, Zenodo 4604577, CC BY 4.0). A game needs a note the instant a
// key goes down, and the models render a finished score, so each note is rendered once here
// and kept as sound: piano.wav and guitar.wav, four notes of SECONDS each, A C G T in that
// order, mono, 16-bit, 22,050 Hz (measured: under −42 dB of either instrument's energy at
// these pitches lies above 11 kHz). Deterministic: the same bytes every run.
import { writeFileSync } from 'node:fs';
import { renderPiano, renderGuitar, wav } from '../../packages/instruments/render.mjs';
import { LETTERS, MIDI, NOTE_SECONDS as SECONDS, NOTE_RATE as RATE } from './keys.js';

const FADE = 0.35, PEAK = 0.85, frames = Math.round(SECONDS * RATE);
const render = {
  piano: async m => renderPiano([{ at: 0, dur: 1.2, midi: m, velocity: 0.6 }], RATE),
  guitar: async m => (await renderGuitar({ events: [{ at: 0, dur: 1.4, midi: m, velocity: 0.7 }] }, RATE)).stereo,
};
for (const [name, f] of Object.entries(render)) {
  const all = new Float32Array(frames * 2 * 4);
  for (let k = 0; k < 4; k++) {
    const s = await f(MIDI[LETTERS[k]]);
    // the models start a note a few milliseconds in: begin at the first sample that is 2% of the peak
    let peak = 0; for (let i = 0; i < Math.min(s.length, frames * 2); i++) peak = Math.max(peak, Math.abs(s[i]));
    let from = 0; while (from < s.length / 2 && Math.max(Math.abs(s[2 * from]), Math.abs(s[2 * from + 1])) < 0.02 * peak) from++;
    from = Math.max(0, from - Math.round(0.002 * RATE));
    for (let i = 0; i < frames; i++) {
      const left = frames - i, g = (PEAK / peak) * (left < FADE * RATE ? 0.5 - 0.5 * Math.cos(Math.PI * left / (FADE * RATE)) : 1);
      all[(k * frames + i) * 2] = (s[2 * (from + i)] || 0) * g; all[(k * frames + i) * 2 + 1] = (s[2 * (from + i) + 1] || 0) * g;
    }
    console.log(`${name} ${LETTERS[k]} (MIDI ${MIDI[LETTERS[k]]}): starts ${(from / RATE * 1000).toFixed(1)} ms in, peak ${peak.toFixed(3)}`);
  }
  const bytes = wav(all, RATE, { mono: true });
  writeFileSync(new URL(`${name}.wav`, import.meta.url), bytes);
  console.log(`${name}.wav: ${bytes.length} bytes`);
}
