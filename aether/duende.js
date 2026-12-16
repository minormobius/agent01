// The same continuous, bar-by-bar composer as Studio Radio. Only the local
// dial values go to the synth. It never receives a post or an account.
import { KNOBS, STATIONS } from './studio/radio/composer.js';
import { tuning } from './tuning.js';

export async function loadRadio() {
  const response = await fetch(new URL('./afinn.json', import.meta.url));
  if (!response.ok) throw Error('AFINN unavailable');
  const lexicon = await response.json();
  return (text) => tuning(text, lexicon, STATIONS, KNOBS);
}

export function streamRadio(ctx, out, start, failed) {
  const worker = new Worker(new URL('./studio/radio/worker.js', import.meta.url), { type: 'module' });
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.Q.value = -3;
  tone.connect(out);
  // Short lookahead makes a new setting audible at the next unscored bar.
  const rate = ctx.sampleRate,
    lead = 1.15;
  let until = 0,
    elapsed = 0,
    knobs = start,
    stopped = false;
  function tune(k) {
    knobs = k;
    // The colour shifts immediately while the players finish their bar.
    tone.frequency.setTargetAtTime(1700 + 12500 * k.light ** 2, ctx.currentTime, 0.19);
    worker.postMessage({ type: 'knobs', knobs: k });
  }
  const timer = setInterval(() => {
    if (!until || ctx.state !== 'running') return;
    const left = until - ctx.currentTime;
    if (left < lead)
      worker.postMessage({
        type: 'want',
        want: elapsed + Math.round(rate * (lead - Math.max(0, left))),
      });
  }, 150);
  function dispose() {
    stopped = true;
    clearInterval(timer);
    worker.terminate();
    tone.disconnect();
  }
  worker.onerror = (e) => failed(e.message);
  worker.onmessage = ({ data: m }) => {
    if (stopped) return;
    if (m.type === 'error') return failed(m.message);
    if (m.type !== 'chunk') return;
    // start() in Studio waits for the WASM and guitar body before assigning
    // its initial knobs. Resend any change made during that load.
    if (!elapsed && knobs !== start) tune(knobs);
    const pcm = new Float32Array(m.pcm),
      buffer = ctx.createBuffer(2, m.frames, rate);
    const left = buffer.getChannelData(0),
      right = buffer.getChannelData(1);
    for (let i = 0; i < m.frames; i++) {
      left[i] = pcm[2 * i];
      right[i] = pcm[2 * i + 1];
    }
    const chunk = ctx.createBufferSource();
    chunk.buffer = buffer;
    chunk.connect(tone);
    chunk.onended = () => chunk.disconnect();
    until = Math.max(until, ctx.currentTime + 0.045);
    chunk.start(until);
    elapsed = m.frame + m.frames;
    until += buffer.duration;
  };
  worker.postMessage({
    type: 'start',
    seed: 1 + Math.floor(Math.random() * 9999),
    sampleRate: rate,
    knobs: start,
    want: Math.round(rate * lead),
  });
  tone.frequency.value = 1700 + 12500 * start.light ** 2;
  return { tune, dispose };
}
