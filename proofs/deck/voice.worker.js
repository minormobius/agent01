// voice.worker.js — renders a deck's lecture lines off the main thread with studio's formant voice
// (vendor/chipvoice, a byte-identical copy of studio/lib/chipvoice.js). 16 kHz mono. The deck sends
// its lexicon (its narration.js) first: { lexicon }, then { id, text } per line.
import { speak } from './vendor/chipvoice/chipvoice.js';

let LEXICON = {};
self.onmessage = (e) => {
  if (e.data.lexicon) { LEXICON = e.data.lexicon; return; }
  const { id, text } = e.data;
  try {
    const { audio, rate } = speak(text, LEXICON, { rate: 16000 });
    self.postMessage({ id, audio, rate }, [audio.buffer]);
  } catch (err) {
    self.postMessage({ id, error: String(err?.message || err) });
  }
};
