import * as T from '../../../lib/three.mjs';
import { bed, stoneMaterial, tissueMaterial, seabed, stacks, lattice } from './rock.mjs';
import { sky, plumes, flecks, grazers, drift } from './water.mjs';
import { shell, mist } from '../mouth/shell.mjs';
import { experiment } from '../mouth/settings.mjs';
import { diver } from './dive.mjs';
import { code, names } from '../../../field/field.mjs';
const $ = (id) => document.getElementById(id),
  say = (id, t) => ($(id).textContent = t);
const { min, max, hypot } = Math;
const q = new URLSearchParams(location.search);
const get = (key, options, d) => (options.includes(q.get(key)) ? q.get(key) : d);
const layout = get('layout', ['0', '120', '180', '240', 'spread'], '180'),
  year = /^\d{1,3}$/.test(q.get('year')) ? min(300, +q.get('year')) : 250;
const config = {
  layout,
  year,
  balanced: q.get('balanced') === '1',
  weather: get('weather', ['quiet', 'swift'], 'quiet'),
  touch: +get('touch', ['0', '.75', '0.75', '1'], '1'),
};
const trial = q.get('mouth') === '1' ? experiment(q) : null;
const extra = trial
  ? '&mouth=1&' +
    new URLSearchParams({
      form: trial.form,
      ...(trial.genes ? { genes: trial.genes } : {}),
      spread: Math.round(100 * trial.spread),
      uptake: Math.round(100 * trial.efficiency),
      mode: trial.mode,
      head: trial.head,
      day: trial.day,
      goal: Math.round(trial.goal * 100),
    })
  : '';
let spray,
  first = true;
if (trial) {
  $('baseline').hidden = false;
  $('foodNote').hidden = false;
}
const origin = Array.from({ length: 96 }, (_, i) => code(i)).indexOf(q.get('site'));
let selected = origin >= 0 ? origin : 19,
  frame,
  food,
  vapor,
  nearest,
  sites = [],
  near = [],
  hour = 0,
  fraction = 0.25,
  clock = 0,
  last = 0,
  update = 0,
  playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let id = 0;
const zones = layout === 'spread' ? ['West', 'East'] : ['Rook Rift', 'Sill Ring'];
const tone = ['#8bf0c0', '#c5adff', '#ffbf75'];
const canvas = $('sea'),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(65, 1, 0.004, 130);
const worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
const device = diver(camera, canvas, $('stick'), buttons);
const pos = camera.position;
function message(text) {
  $('loading').hidden = !text;
  say('loading', text);
}
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  message('This dive needs WebGL 2. Use the map above to return to the seafloor.');
  throw e;
}
const stone = stoneMaterial(),
  tissue = tissueMaterial(stone),
  terrain = seabed(scene, stone),
  particles = flecks(scene),
  swarm = grazers(scene);
sky(scene);
let scale = 1,
  slow = 0;
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  renderer.setPixelRatio(scale * min(devicePixelRatio, 1.6, Math.sqrt(1480000 / (w * h))));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
function links() {
  const link = new URLSearchParams({
    layout,
    year,
    balanced: +config.balanced,
    weather: config.weather,
    touch: config.touch,
    site: code(selected),
  });
  $('back').href = $('edit').href = '../?' + link;
  history.replaceState(null, '', '?' + link + extra);
  visit(selected);
}
function visit(i) {
  const params = new URLSearchParams(location.search);
  params.set('site', code(i));
  params.delete('mouth');
  $('experiment').href = '../mouth/?' + params;
  if (trial) {
    $('baseline').href = './?' + params;
    $('experiment').textContent = 'Edit vent';
  }
}
function frameAt() {
  links();
  food = null;
  hour = 0;
  say('capture', 'Calculating two releases…');
  say('ledger', '');
  $('cloud').getContext('2d').clearRect(0, 0, $('cloud').width, $('cloud').height);
  $('hour').value = 0;
  say('elapsed', '0.0 h');
  worker.postMessage({ ...config, trial, id: ++id, i: selected });
}
function jump(i) {
  if (!sites.length) return;
  selected = i;
  device.place(i);
  worker.postMessage({ type: 'focus', i });
  links();
  update = 0;
  $('route').close();
}
function buttons() {
  const active = device.macro;
  $('macro').classList.toggle('on', active);
  say('macro', active ? 'Pull back' : 'Close up');
  $('macro').disabled = !active && !(nearest?.tube && nearest.anchors.length);
  $('cruise').setAttribute('aria-pressed', device.cruise);
  say('cruise', device.cruise ? 'Steer' : 'Cruise');
}
worker.onerror = (e) => message(e.message || 'Could not load the vent model. Reload to retry.');
worker.onmessage = ({ data: m }) => {
  if (m.type === 'error') {
    message(m.error);
    return;
  }
  if (m.id && m.id !== id) return;
  if (m.type === 'frame') {
    frame = m;
    if (!sites.length) {
      sites = m.sites;
      for (const s of sites) {
        s.peak = s.y + s.height;
        s.rock = new T.Mesh(stacks(s), stone);
        scene.add(s.rock);
        $('spring').add(new Option(s.code, s.i));
      }
      device.connect(sites);
      device.place(selected);
      message('');
      document.body.dataset.ready = 'true';
    }
    if (trial) {
      for (const s of sites) {
        s.collar = m.sites[s.i].collar;
        s.tube = { mm: s.collar.h };
        if (s.collar.tree?.form === 'evolve') {
          // Frame the full fan, even if it dwarfs the hot ducts.
          let reach = s.radius + 10,
            high = s.collar.h;
          for (const edge of s.collar.tree.edges) {
            reach = max(reach, hypot(edge.b[0], edge.b[2]));
            high = max(high, edge.b[1]);
          }
          for (const [x, , z] of s.collar.tree.tips) reach = max(reach, hypot(x, z) + 5);
          s.tube.reach = reach;
          s.tube.mm = high;
        }
        s.anchors = [[s.x, s.peak, s.z]];
        if (s.cluster) {
          scene.remove(s.cluster);
          s.cluster.geometry.dispose();
          s.cluster = null;
        }
      }
      // The first metre belongs to the resolved jets. The field farther up
      // continues to show the reference terrace, with its original mergers.
      m.profiles = m.profiles.filter((p) => {
        const s = sites[p[9]];
        return p[7] > 1 || p[4] > s.peak + s.tube.mm * 0.001 + 0.72;
      });
      if (first) {
        device.closeUp(selected);
        first = false;
      }
      nearest = null;
      update = 0;
    }
    vapor?.dispose();
    vapor = plumes(scene, m);
  } else if (m.type === 'tube') {
    const s = sites[m.i];
    s.tube = m;
    if (s.anchors.length) {
      s.cluster = new T.Mesh(lattice(s, m), tissue);
      scene.add(s.cluster);
    }
    buttons();
  } else if (m.type === 'food') {
    food = m.food;
    document.body.dataset.food = String(m.id);
    budget();
  }
};
function hud() {
  const a = device.macro ? device.target : nearest;
  if (!a) return;
  const zone = zones[+(a.i >= 48)];
  say('place', zone);
  say(
    'target',
    trial
      ? (trial.form === 'collar'
          ? 'MOUTH TRIAL'
          : trial.form === 'evolve'
            ? 'RADIAL ROOTS'
            : trial.form.toUpperCase()) +
          ' · DAY ' +
          trial.day
      : device.macro
        ? 'TUBE REPLAY · YEAR 3'
        : (device.parked ? 'SELECTED MOUTH · ' : 'NEAREST MOUTH · ') + a.distance.toFixed(1) + ' m',
  );
  say('name', a.code + '  ·  ' + (names[a.strain] || 'Vacant'));
  $('name').style.color = tone[a.strain] || '#cce0e2';
  say(
    'facts',
    trial
      ? (a.collar.h / 10).toFixed(1) +
          ' cm  ·  ' +
          (a.collar.tree?.tips.length ?? a.collar.n) +
          (a.collar.tree ? ' outlets  ·  ' : ' ducts  ·  ') +
          Math.round(a.collar.captured * 100) +
          '% routed'
      : device.macro
        ? a.tube.mm.toFixed(1) + ' mm tall · ' + a.tube.bands.length + ' segments'
        : a.height.toFixed(2) +
          ' m stack  ·  ' +
          (a.W / 1000).toFixed(1) +
          ' kW  ·  ' +
          Math.round(a.shoal).toLocaleString('en-US') +
          ' krill equiv.',
  );
  say('depth', (pos.y - bed(pos.x, pos.z)).toFixed(1) + ' m above bed');
  buttons();
}
function tick(ms) {
  requestAnimationFrame(tick);
  if (!frame) return;
  const dt = min(0.15, (ms - last) / 1000);
  if (last && ms - last > 95 && !document.hidden && scale > 0.75) {
    if (++slow === 4) {
      scale *= 0.76;
      slow = 0;
      resize();
    }
  } else if (ms - last < 36) slow = 0;
  last = ms;
  if (document.hidden) return;
  const menu = document.querySelector('dialog[open]');
  if (!menu) device.tick(dt);
  if (playing && food && fraction > 0) hour = (hour + dt * 0.6) % 24;
  clock += dt;
  terrain(pos.x, pos.z);
  if (ms >= update) {
    update = ms + 155;
    for (const s of sites) {
      s.distance = hypot(s.x - pos.x, s.peak - pos.y, s.z - pos.z);
      s.rock.visible = s.distance < 45;
      if (trial?.form === 'evolve' && s.distance > 12 && s.cluster) {
        scene.remove(s.cluster);
        s.cluster.geometry.dispose();
        s.cluster = null;
      }
      if (trial && s.distance < 9 && !s.cluster) {
        s.cluster = new T.Mesh(shell(s), stone);
        scene.add(s.cluster);
      }
      if (s.cluster) s.cluster.visible = s.distance < (trial ? 9 : 5.7);
    }
    near = sites.slice().sort((a, b) => a.distance - b.distance);
    const chosen = device.parked || device.macro ? device.target : near[0];
    if (nearest !== chosen) {
      nearest = chosen;
      visit(nearest.i);
      if (trial) {
        spray?.dispose();
        spray = mist(scene, nearest, config.weather, config.touch);
      } else worker.postMessage({ type: 'focus', i: nearest.i });
    }
    hud();
    if ($('meals').open) cloud();
  }
  const local = drift(frame, pos.x, pos.z);
  const light = (side) => {
    const c = food?.pulses[side].density;
    if (!c) return 0;
    const h = Math.floor(hour),
      u = hour - h,
      n = frame.nx * frame.ny;
    const a = c[h * n + local.k],
      b = c[min(24, h + 1) * n + local.k];
    return min(1, Math.sqrt(fraction * (a + (b - a) * u) * 2e4));
  };
  particles(clock, canvas.height, dt, local, light(0), light(1));
  vapor.tick(clock, canvas.height);
  spray?.tick(clock, canvas.height);
  swarm(clock, near, food, fraction);
  if (!menu) renderer.render(scene, camera);
}
function open(id) {
  if (!frame) return;
  device.reset();
  $(id).showModal();
  if (id === 'route') {
    chart();
    $('spring').value = nearest.i;
  }
  if (id === 'meals') {
    budget();
    cloud();
  }
}
function chart() {
  const c = $('chart'),
    g = c.getContext('2d');
  g.fillStyle = '#0c2935';
  g.fillRect(0, 0, c.width, c.height);
  const xs = sites.map((s) => s.x),
    zs = sites.map((s) => s.z);
  const lo = min(...xs, pos.x),
    hi = max(...xs, pos.x),
    b = min(...zs, pos.z),
    t = max(...zs, pos.z);
  const scale = min(838 / (hi - lo), 300 / (t - b));
  const X = (x) => 450 + scale * (x - (lo + hi) / 2),
    Z = (z) => 185 + scale * (z - (b + t) / 2);
  for (const s of sites) {
    s.map = [X(s.x), Z(s.z)];
    g.beginPath();
    g.arc(...s.map, min(9, max(4, scale * 1.1)), 0, 2 * Math.PI);
    g.fillStyle = tone[s.strain] || '#638291';
    g.fill();
  }
  const x = X(pos.x),
    y = Z(pos.z);
  g.save();
  g.translate(x, y);
  g.rotate(device.yaw);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-45, -84);
  g.lineTo(45, -84);
  g.closePath();
  g.fillStyle = '#ffffff42';
  g.fill();
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, -72);
  g.strokeStyle = 'white';
  g.lineWidth = 3;
  g.stroke();
  g.beginPath();
  g.arc(0, 0, 13, 0, 2 * Math.PI);
  g.stroke();
  g.restore();
  g.fillStyle = 'white';
  g.font = '23px Inter';
  g.fillText(zones[0], 18, 343);
  g.fillText(zones[1], 765, 343);
}
function amount(g) {
  if (!g) return '0 g';
  if (g < 1e-8) return '<0.01 µg';
  return g >= 1
    ? g.toFixed(2) + ' g'
    : g >= 0.001
      ? (1000 * g).toFixed(2) + ' mg'
      : (1e6 * g).toFixed(2) + ' µg';
}
function budget() {
  say('percent', Math.round(fraction * 100) + '%');
  if (!food) return;
  const [a, b] = food.pulses,
    tot = (k) => amount((a[k] + b[k]) * fraction);
  $('capture').innerHTML = [
    [zones[0] + ' → ' + zones[1], amount(a.cross * fraction)],
    [zones[1] + ' → ' + zones[0], amount(b.cross * fraction)],
    ['Same side', tot('local')],
  ]
    .map(([k, v]) => '<div class="pair"><span>' + k + '</span><b>' + v + ' C</b></div>')
    .join('');
  say(
    'ledger',
    tot('mass') +
      ' C released. ' +
      tot('up') +
      ' rose with plumes, ' +
      tot('out') +
      ' left the terrace and ' +
      tot('left') +
      ' remained suspended. This estimates delivery only. Growth stays fixed.',
  );
}
const heat = document.createElement('canvas');
function cloud() {
  if (!food) return;
  $('hour').value = hour;
  say('elapsed', hour.toFixed(1) + ' h');
  const c = $('cloud'),
    g = c.getContext('2d'),
    { nx, ny } = frame;
  if (heat.width !== nx) {
    heat.width = nx;
    heat.height = ny;
  }
  const pen = heat.getContext('2d'),
    image = pen.createImageData(nx, ny);
  for (let i = 0; i < nx * ny; i++) {
    const weight = (k) => {
      const v = food.pulses[k].density;
      return min(1, Math.pow(fraction * v[Math.round(hour) * nx * ny + i] * 22000, 0.42));
    };
    const a = weight(0),
      b = weight(1);
    image.data.set([8 + a * 64 + b * 242, 29 + a * 202 + b * 109, 40 + a * 117 + b * 18, 255], 4 * i);
  }
  pen.putImageData(image, 0, 0);
  g.drawImage(heat, 0, 0, c.width, c.height);
  g.fillStyle = '#ffffffbd';
  for (const s of sites) g.fillRect((s.x + 300) * 1.5 - 2, (s.z + 100) * 1.5 - 2, 4, 4);
  g.strokeStyle = 'white';
  g.lineWidth = 3;
  g.beginPath();
  g.arc((pos.x + 300) * 1.5, (pos.z + 100) * 1.5, 10, 0, 2 * Math.PI);
  g.stroke();
}
function toggle() {
  playing = !playing;
  say('run', playing ? 'Pause' : 'Play');
}
$('run').onclick = toggle;
say('run', playing ? 'Pause' : 'Play');
$('hour').oninput = (e) => {
  if (playing) toggle();
  hour = +e.target.value;
  cloud();
};
$('share').oninput = (e) => {
  fraction = +e.target.value / 100;
  budget();
  cloud();
};
$('current').value = config.weather;
$('current').onchange = (e) => {
  config.weather = e.target.value;
  frameAt();
};
$('jump').onclick = () => open('route');
$('showFood').onclick = () => open('meals');
$('help').onclick = () => open('guide');
$('macro').onclick = () => device.closeUp(nearest.i);
$('cruise').onclick = () => {
  if (nearest) device.tour(nearest);
};
$('light').onclick = () => {
  const v = stone.uniforms.lamp;
  v.value = 1 - v.value;
  $('light').setAttribute('aria-pressed', !!v.value);
};
$('west').onclick = () => jump(19);
$('east').onclick = () => jump(49);
$('go').onclick = () => jump(+$('spring').value);
$('chart').onclick = (e) => {
  const b = e.target.getBoundingClientRect(),
    x = ((e.clientX - b.left) / b.width) * 900,
    y = ((e.clientY - b.top) / b.height) * 370;
  const d = (s) => hypot(s.map[0] - x, s.map[1] - y);
  jump(sites.reduce((a, b) => (d(a) < d(b) ? a : b)).i);
};
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
for (const d of document.querySelectorAll('dialog'))
  d.onclick = (e) => {
    if (
      e.target === d &&
      !(
        e.clientX >= d.getBoundingClientRect().left &&
        e.clientX <= d.getBoundingClientRect().right &&
        e.clientY >= d.getBoundingClientRect().top &&
        e.clientY <= d.getBoundingClientRect().bottom
      )
    )
      d.close();
  };
say('west', zones[0]);
say('east', zones[1]);
say('label', 'YEAR ' + year + ' · 976');
$('legend').innerHTML = zones.map((z) => '<span>● ' + z + '</span>').join('');
if (matchMedia('(pointer:coarse)').matches)
  say('hint', 'Drag to look · Left stick to swim · Arrows to rise or dive');
frameAt();
requestAnimationFrame(tick);
