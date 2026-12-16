// Studio's Speakeasy instruments provide the physical sounds. Its piano
// worker renders a score in four parts, each anchored to one monument.
import { renderBand } from './studio/lib/band.js';
import { icon } from './icons.js';

const cues = {
  step: [0.86, ['step', 0.92], ['thud', 0.115, 0.025]],
  page: [0.81, ['swish', 0.91], ['ratchet', 0.15, 0.08], ['step', 0.22, 0.24]],
  type: [0.44, ['type', 0.72], ['step', 0.23]],
  carriage: [1.75, ['carriage', 0.54], ['ratchet', 0.32, 0.17], ['step', 0.42, 0.4]],
  room: [3.6, ['ding', 0.37, 0, 62], ['ding', 0.21, 0.12, 69]],
};
const score = [
  [
    [0, 38],
    [0.13, 45],
    [1.5, 53],
    [4, 41],
    [5, 48],
    [8.5, 36],
    [10, 43],
    [11, 52],
    [14, 34],
    [15, 41],
    [17.5, 45],
    [19, 50],
  ],
  [
    [0, 50],
    [0.7, 57],
    [1, 64],
    [3, 65],
    [5.25, 60],
    [6, 57],
    [9, 48],
    [9.3, 55],
    [10, 62],
    [11.75, 64],
    [14, 53],
    [15, 60],
    [16, 62],
    [19, 57],
  ],
  [
    [0.3, 69],
    [2.5, 76],
    [3, 74],
    [6, 72],
    [7, 77],
    [8, 76],
    [10.5, 67],
    [11.5, 74],
    [13, 72],
    [15.5, 69],
    [17, 65],
    [18, 72],
    [19, 74],
  ],
  [
    [0, 38],
    [0.4, 62],
    [0.95, 65],
    [1.1, 69],
    [1.6, 77],
    [3.6, 64],
    [4.15, 72],
    [6, 53],
    [6.5, 69],
    [7.3, 76],
    [8, 43],
    [9.12, 72],
    [10.4, 74],
    [11.62, 77],
    [13.5, 65],
    [14.4, 41],
    [15, 60],
    [16.2, 69],
    [17.4, 72],
    [18.2, 76],
    [18.36, 81],
    [19.45, 74],
  ],
];
let ctx,
  master,
  enabled = false,
  foot = 0,
  suspendTimer;
const cache = new Map(),
  parts = [];
let pose = [0, 0, 0];
export function listen(x, z, yaw) {
  pose = [x, z, yaw];
  if (!enabled) return;
  for (const { id, gain, pan } of parts) {
    const dx = (id === 3 ? 0 : (id - 1) * 32) - x,
      dz = (id === 3 ? -44 : -12) - z;
    const r = Math.max(1, Math.hypot(dx, dz));
    gain.gain.setTargetAtTime(0.62 / (1 + (r / 15) ** 3), ctx.currentTime, 0.22);
    pan.pan.setTargetAtTime(
      (0.79 * (dx * Math.cos(yaw) + dz * Math.sin(yaw))) / r,
      ctx.currentTime,
      0.15,
    );
  }
}
function source(buffer, loop = false) {
  const s = ctx.createBufferSource();
  s.buffer = buffer;
  s.loop = loop;
  return s;
}
function playScore() {
  const worker = new Worker(new URL('./studio/lib/piano-worker.js', import.meta.url), {
    type: 'module',
  });
  const rate = 44100,
    period = 24;
  const distance = (id) =>
    Math.hypot((id === 3 ? 0 : (id - 1) * 32) - pose[0], (id === 3 ? -44 : -12) - pose[1]);
  const order = [1, 0, 2, 3].sort((a, b) => distance(a) - distance(b));
  let buffer, start;
  function next() {
    if (!order.length) {
      worker.terminate();
      return;
    }
    const id = order.shift();
    buffer = ctx.createBuffer(2, period * rate, rate);
    const events = score[id].map(([at, midi], i) => ({
      at,
      dur: id === 0 ? 3.7 : 2.1,
      midi,
      velocity: 0.31 + (i % 3) * 0.054,
    }));
    worker.postMessage({ type: 'render', id, events, sampleRate: rate, gain: 110 });
  }
  worker.onmessage = ({ data: { type, id, frame, frames, pcm, message } }) => {
    if (type === 'chunk') {
      const audio = new Float32Array(pcm);
      for (let c = 0; c < 2; c++) {
        const channel = buffer.getChannelData(c);
        for (let j = 0; j < frames && j + frame < channel.length; j++) {
          const fade = Math.min(1, (channel.length - frame - j) / rate);
          channel[frame + j] = audio[j * 2 + c] * fade;
        }
      }
    } else if (type === 'done') {
      const gain = ctx.createGain(),
        pan = ctx.createStereoPanner();
      gain.gain.value = 0;
      const s = source(buffer, true);
      s.connect(pan).connect(gain).connect(master);
      parts.push({ id, gain, pan });
      start ??= ctx.currentTime;
      s.start(0, (ctx.currentTime - start) % period);
      listen(...pose);
      next();
    } else if (type === 'error') {
      console.warn('Studio piano unavailable', message);
      worker.terminate();
    }
  };
  next();
}
function air() {
  const b = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
  const a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  const wind = source(b, true),
    filter = ctx.createBiquadFilter(),
    g = ctx.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = 275;
  g.gain.value = 0.095;
  const swell = ctx.createOscillator(),
    amplitude = ctx.createGain();
  swell.frequency.value = 0.069;
  amplitude.gain.value = 120;
  swell.connect(amplitude).connect(filter.frequency);
  swell.start();
  wind.connect(filter).connect(g).connect(master);
  wind.start();
}
export function chime(name) {
  if (!enabled) return;
  if (!cache.has(name)) {
    const [seconds, ...hits] = cues[name],
      rate = 24000;
    const events = hits.map(([inst, velocity, at = 0, midi]) => ({
      inst,
      at,
      velocity,
      midi,
      dur: 0.21,
      pan: 0,
    }));
    const { L, R } = renderBand(events, rate, { seconds, wet: () => 0.43, slap: () => 0.13 });
    const b = ctx.createBuffer(2, L.length, rate);
    b.copyToChannel(L, 0);
    b.copyToChannel(R, 1);
    cache.set(name, b);
  }
  const s = source(cache.get(name));
  if (name === 'step') {
    foot = foot ? 0 : 1;
    const pan = ctx.createStereoPanner();
    pan.pan.value = foot ? 0.21 : -0.21;
    s.playbackRate.value = (foot ? 0.8 : 0.94) + Math.random() * 0.075;
    s.connect(pan).connect(master);
  } else {
    s.playbackRate.value = name === 'type' ? 0.83 + Math.random() * 0.34 : name === 'page' ? 0.74 : 1;
    s.connect(master);
  }
  s.start();
}
export function sound() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    air();
    playScore();
  }
  clearTimeout(suspendTimer);
  enabled = !enabled;
  master.gain.setTargetAtTime(enabled ? 0.68 : 0, ctx.currentTime, 0.045);
  if (enabled) {
    ctx.resume();
    listen(...pose);
    chime('room');
  } else suspendTimer = setTimeout(() => ctx.suspend(), 350);
  const button = document.querySelector('#sound');
  button.innerHTML = icon(enabled ? 'volume' : 'mute');
  button.ariaLabel = button.title = enabled ? 'Mute sound' : 'Enable sound';
  button.setAttribute('aria-pressed', String(enabled));
}
