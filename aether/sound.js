// Studio's Speakeasy instruments provide the physical sounds. Its piano
// worker renders a score in four parts, each anchored to one monument.
import { renderBand } from './studio/lib/band.js';
import { icon } from './icons.js';

const cues = {
  resolve: [
    4.8,
    ['ding', 0.35, 0, 50],
    ['ding', 0.25, 0.12, 57],
    ['ding', 0.21, 0.23, 62],
    ['ding', 0.24, 0.38, 66],
    ['ding', 0.19, 0.48, 69],
  ],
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
  roomBus,
  radioBus,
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
      s.connect(pan).connect(gain).connect(roomBus);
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
// Spatial piano while walking, Duende while reading. Both use the same audio
// clock so the room and the radio can fade into one another without a cut.
let text = null,
  station,
  streaming,
  radioReady,
  failed = false,
  roomStarted = false,
  retire;
function indicate() {
  const visible = enabled && station;
  const value = station ? Number(station.score.toFixed(1)) : 0;
  const score = (value > 0 ? '+' : '') + value;
  const name = station && station.name.replace(/^./, (c) => c.toUpperCase());
  const description = visible ? 'Duende Radio · ' + name + ' · AFINN ' + score : 'Hall ambience';
  for (const status of document.querySelectorAll('[data-station]')) {
    status.hidden = !visible;
    if (!visible || status.title === description) continue;
    status.title = description;
    status.setAttribute('aria-label', description);
    if (!status.firstElementChild) status.innerHTML = '<i aria-hidden="true"></i><span></span><b></b>';
    status.querySelector('span').textContent = name;
    status.querySelector('b').textContent = score;
    status.style.setProperty('--needle', 50 + value * 9 + '%');
  }
  for (const button of document.querySelectorAll('[data-action="sound"], [data-turn="sound"]')) {
    const label = enabled ? 'Mute sound · ' + description : 'Enable sound and Duende Radio';
    button.title = button.ariaLabel = label;
    if (button.getAttribute('aria-pressed') !== String(enabled) || !button.firstElementChild) {
      button.innerHTML = icon(enabled ? 'volume' : 'mute');
      button.setAttribute('aria-pressed', String(enabled));
    }
  }
}

function gain(bus, level) {
  bus.gain.setTargetAtTime(level, ctx.currentTime, 0.14);
}
function hall() {
  if (!roomStarted) {
    roomStarted = true;
    playScore();
  }
  gain(roomBus, 1);
  gain(radioBus, 0);
  if (streaming && !retire)
    retire = setTimeout(() => {
      streaming?.dispose();
      streaming = null;
      retire = null;
    }, 850);
}

function unavailable(error) {
  console.warn('Duende unavailable', error);
  failed = true;
  station = null;
  if (enabled) hall();
  indicate();
}
async function mix() {
  if (!enabled || document.hidden) return;
  if (text === null || failed) return hall();
  try {
    radioReady ??= import('./duende.js').then(async (m) => ({
      tune: await m.loadRadio(),
      start: m.streamRadio,
    }));
    const radio = await radioReady;
    // Loading is asynchronous. Always take the latest open post.
    if (!enabled || document.hidden || text === null || failed || station) return;
    clearTimeout(retire);
    retire = null;
    station = radio.tune(text);
    if (!streaming) streaming = radio.start(ctx, radioBus, station.knobs, unavailable);
    else streaming.tune(station.knobs);
    gain(roomBus, 0);
    gain(radioBus, 0.79);
    indicate();
  } catch (error) {
    unavailable(error);
  }
}

export function scorePost(post) {
  const next = post ? post.record.text || '' : null;
  if (next !== text) {
    text = next;
    station = null;
    mix();
  }
  // A new folio may have opened on the same post.
  indicate();
}

// Keep dialogue in videos and embedded pages audible above the music.
function volume() {
  if (!ctx) return;
  let media = !!document.querySelector('#viewer[open] iframe');
  for (const v of document.querySelectorAll('video')) {
    if (v.paused || v.muted || v.ended) continue;
    media = true;
    // A page turn can remove the player before it pauses. Those events
    // no longer reach document, so listen on the active player itself.
    v.addEventListener('pause', volume);
    v.addEventListener('emptied', volume);
  }
  const level = !enabled || document.hidden ? 0 : media ? 0.075 : 0.68;
  master.gain.setTargetAtTime(level, ctx.currentTime, 0.045);
}
function update() {
  clearTimeout(suspendTimer);
  station = null;
  if (enabled && !document.hidden) {
    ctx.resume().catch(() => {});
    listen(...pose);
    mix();
  } else {
    clearTimeout(retire);
    retire = null;
    suspendTimer = setTimeout(() => {
      streaming?.dispose();
      streaming = null;
      ctx.suspend();
    }, 320);
  }
  volume();
  indicate();
}
export function sound() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    roomBus = ctx.createGain();
    radioBus = ctx.createGain();
    roomBus.gain.value = radioBus.gain.value = 0;
    roomBus.connect(master);
    radioBus.connect(master);
    air();
    for (const event of ['playing', 'ended', 'volumechange'])
      document.addEventListener(event, volume, true);
    new MutationObserver(volume).observe(document.querySelector('#viewer'), {
      attributes: true,
      attributeFilter: ['open'],
    });
    document.addEventListener('visibilitychange', update);
  }
  enabled = !enabled;
  update();
  if (enabled) chime('room');
}
