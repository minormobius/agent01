import { mount } from './ride.mjs';
import { settings, encode } from '../frost/patch.mjs';
import { sky, steps } from '../frost/thermal.mjs';
import { editable, selectHistory, worldParams } from '../ice/history.mjs';
import { inside, scenario, parameters } from '../ice/scene.mjs';
import { createRenderer, direction } from './render.mjs';
import { rad, R, frame, sample, contains, terrain, clamp, mod, delta, cell } from './world.mjs';
const $ = (id) => document.getElementById(id);
const canvas = $('scene'),
  params = new URLSearchParams(location.search);
const num = (k, fallback, min, max) =>
  params.has(k) && Number.isFinite(+params.get(k)) ? clamp(+params.get(k), min, max) : fallback;
const la = num('lat', 8.981645, -90, 90),
  lo = mod(num('lon', 85.720824, -360, 360));
const driving = params.get('drive') === '1';
document.body.classList.toggle('driving', driving);
if (driving) {
  document.title = 'Rocket truck · Europa Atlas';
  canvas.setAttribute(
    'aria-label',
    'Rocket truck on Europa. WASD to drive, Space to hop or drop, C for camera and R to restart.',
  );
  $('progress').textContent = 'Preparing the rocket truck…';
}
const inPatch = inside(la, lo);
if (!inPatch) $('style').querySelector('[value=shear]').remove();
const style =
  [...$('style').options].find((o) => o.value === params.get('style'))?.value ||
  (inPatch ? 'shear' : 'broken');
let experiment, icePlates;
// Retain the selected map history on return, even outside the shear patch.
const mapParams = new URLSearchParams();
for (const key of ['draw', 'onset', ...editable, 'reliefSeed'])
  if (params.has(key)) mapParams.set(key, params.get(key));
const weather = settings(params);
let phase = params.has('phase') ? Math.round(num('phase', 0, 0, steps - 1)) : null;
const state = {
  beam: 1,
  heading: num('h', 258, 0, 360),
  pitch: num('p', -4, -87, 87),
  fov: num('fov', 68, 28, 95),
  sunEl: num('el', 18, 4, 80),
  sunAz: num('az', 176, 0, 360),
  height: num('height', 1.8, 1.8, 1400),
  seed: num('seed', 1, 1, 99999) | 0,
  style,
};
if (phase != null) {
  const sun = sky(la, lo, (phase * 360) / steps, weather.eclipse, 360 / steps);
  state.sunEl = sun.el;
  state.sunAz = sun.az;
  state.beam = sun.up > 0 ? sun.sun : 0;
}
$('weather').checked = params.get('frost') !== '0';
// Preserve the local scatter grid when sharing a view after walking.
let origin = [Math.round(la * 2) / 2, mod(Math.round(lo * 2) / 2)];
const shared = params.get('frame')?.split(',').map(Number);
if (
  shared?.length === 2 &&
  Math.abs(shared[0]) <= 90 &&
  shared[1] >= 0 &&
  shared[1] < 360 &&
  Math.abs(shared[0] - la) < 1 &&
  Math.abs(delta(shared[1] - lo)) < 6 &&
  Math.hypot(...frame(...shared).local(la, lo)) < 21999
)
  origin = shared;
state.frame = frame(...origin);
let [x, z] = state.frame.local(la, lo);
state.uvOffset = [origin[0] * 0.539, origin[1] * 0.391];
const stops = [
  ['inset', 'Conamara Chaos', 8.981645, 85.720824, 258, 'conamara'],
  ['pwyll', 'Pwyll Crater', -25.096117, 87.695407, 270],
  ['manannan', 'Manannán Crater', 2.98462, 120.226989, 270, 'data/14ESCRATER01'],
  ['cilix', 'Cilix Crater', 2.481303, 178.062723, 270],
  ['yelland', 'Yelland Ridges', -16.789966, 163.104251, 275],
  ['rhad', 'Rhadamanthys', 35.295924, 134.158959, 274],
  ['agenor', 'Agenor Linea', -43.581448, 141.833787, 261],
  ['conamara', 'Conamara wide', 8.782698, 86.714289, 270],
  ['dark', 'Dark Spot', -1.486729, 134.703688, 270],
  ['powys', 'Powys', 30.683088, 218.17286, 270],
];
for (const [key, name, lat, lon, h, pic] of stops) {
  const a = document.createElement('a');
  a.href = '?' + new URLSearchParams({ lat, lon, h, site: key });
  a.innerHTML =
    '<img src="/' +
    (pic || key) +
    '.webp" alt=""><span>' +
    name +
    '<small>' +
    coordinates(lat, lon) +
    '</small></span>';
  if (driving) a.href += '&drive=1';
  $('regionList').append(a);
}
function coordinates(lat, lon) {
  return Math.abs(lat).toFixed(5) + '°' + (lat < 0 ? 'S' : 'N') + ' · ' + lon.toFixed(5) + '°E';
}
let noticeTimeout;
function notice(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => ($('notice').hidden = true), 2600);
}
function fail(error) {
  $('progress').textContent = error.message || 'The surface could not load. Please try again.';
  $('loading').hidden = false;
  console.error(error);
}
const load = async (file) => {
  const r = await fetch('/data/' + file + '.json');
  if (!r.ok) throw Error('Could not load atlas data. Please reload the page.');
  return r.json();
};
// Use a nearby survey for the entire local patch. Never average different
// datums, including the two overlapping surveys at Conamara.
function rangeToBox(s) {
  const [[bottom, left], [top, right]] = s.box;
  const a = clamp(la, bottom, top),
    b = clamp(lo, left, right);
  return R * rad * Math.hypot(la - a, delta(lo - b) * Math.cos(la * rad));
}
async function survey(sites) {
  const nearby = sites.filter((s) => rangeToBox(s) < 16000).sort((a, b) => a.step - b.step);
  await Promise.all(
    nearby.map(async (s) => {
      const r = await fetch('/data/' + s.id + '.bin');
      if (!r.ok) throw Error('A local survey failed to load. Please reload the page.');
      s.data = new Float32Array(await r.arrayBuffer());
      if (s.data.length !== s.w * s.h) throw Error('Incomplete survey grid.');
    }),
  );
  return (
    nearby.find((s) => s.id === params.get('site')) ??
    nearby.find((s) => sample(s, la, lo) !== null) ??
    nearby.sort((a, b) => rangeToBox(a) - rangeToBox(b))[0]
  );
}
function orbital(picture) {
  const i = Math.floor(lo / 11.25),
    j = clamp(Math.floor((90 - la) / 11.25), 0, 15);
  const [[south, west], [north, east]] = picture?.box || [
    [90 - 11.25 * (j + 1), i * 11.25],
    [90 - 11.25 * j, (i + 1) * 11.25],
  ];
  const sx = 1 / (R * rad * Math.max(0.002, Math.cos(la * rad)) * (east - west)),
    sz = 1 / (R * rad * (north - south));
  return {
    url: picture ? '/data/' + picture.id + '.webp' : '/tiles/4-' + i + '-' + j + '.webp',
    uv: [(lo - west) / (east - west) - x * sx, (north - la) / (north - south) - z * sz, sx, sz],
  };
}
let model,
  site,
  renderer,
  worker,
  loaded = false,
  building = false,
  cx,
  cz,
  mini,
  picture,
  obstacles = [];
let target = null,
  flight = null;
const joystick = { forward: 0, right: 0 },
  keys = new Set(),
  touches = new Map();
const ride = driving ? mount(keys, refresh, engage) : null;
let rig, orbit;
let pending = false,
  last = 0;
function refresh() {
  if (!pending && loaded) {
    pending = true;
    if (driving && !last) last = performance.now();
    requestAnimationFrame(tick);
  }
}
function requestMesh(first = false) {
  building = true;
  const lead = driving && rig && !first ? rig.speed * 0.05 : 0;
  worker.postMessage(
    first
      ? { origin, site, seed: state.seed, style: state.style, plates: icePlates, driving, x, z }
      : { x: x + lead * Math.sin(state.heading * rad), z: z - lead * Math.cos(state.heading * rad) },
  );
}
let frostWorker,
  skinOrigin,
  deferredFrost = false;
function waterMap() {
  const url = viewURL();
  url.pathname = '/frost/';
  url.searchParams.delete('drive');
  if (phase != null) url.searchParams.set('t', phase);
  $('frost-map').href = $('water-study').href = url;
}
function weatherLayer(first = false) {
  if (!renderer) return;
  if (frostWorker) frostWorker.terminate();
  frostWorker = null;
  if (first) {
    delete canvas.dataset.weather;
    renderer.setSkin();
  }
  if (rig && Math.abs(rig.speed) > 12) {
    deferredFrost = true;
    $('weatherNote').textContent = 'Local frost updates resume at low speed.';
    return;
  }
  deferredFrost = false;
  if (!$('weather').checked) {
    $('weatherNote').textContent = 'Surface processing off.';
    refresh();
    return;
  }
  let px = x,
    pz = z;
  if (first && params.has('anchor')) {
    const a = params.get('anchor').split(',').map(Number);
    if (a.length === 2 && a.every(Number.isFinite) && Math.abs(a[0]) <= 90) {
      const [u, v] = state.frame.local(...a);
      if (Math.hypot(u - x, v - z) < weather.spacing * 70) {
        px = u;
        pz = v;
      }
    }
  }
  skinOrigin = [px, pz];
  $('weatherNote').textContent = 'Solving the local water cycle…';
  const job = new Worker(new URL('../frost/worker.mjs', import.meta.url), { type: 'module' });
  frostWorker = job;
  const end = () => {
    job.terminate();
    if (frostWorker === job) frostWorker = null;
  };
  function failed() {
    end();
    skinOrigin = null;
    delete canvas.dataset.weather;
    renderer.setSkin();
    refresh();
    $('weatherNote').textContent = 'Weather data unavailable. Showing base ice.';
  }
  job.onerror = failed;
  job.onmessage = ({ data }) => {
    if (job !== frostWorker) return;
    if (data.error) return failed();
    if (!data.colors) return;
    renderer.setSkin(data.colors, data.span, px, pz, weather.spacing);
    $('weatherNote').textContent =
      'Frost, residue and ice grains · ' + Math.round(weather.heat * 1000) + ' mW/m² internal heat.';
    canvas.dataset.weather = 'ready';
    end();
    refresh();
    if (Math.hypot(x - px, z - pz) > 32 * weather.spacing) weatherLayer();
  };
  job.postMessage({
    origin,
    site,
    seed: state.seed,
    style: state.style,
    plates: icePlates,
    x: px,
    z: pz,
    opts: weather,
    paint: true,
  });
}
$('slopeHeating').hidden = !$('weather').checked;
$('slopeIR').value = weather.ir * 100;
$('slopeIRValue').textContent = $('slopeIR').value + '%';
$('slopeIR').oninput = () => {
  $('slopeIRValue').textContent = $('slopeIR').value + '%';
};
$('slopeIR').onchange = () => {
  weather.ir = +$('slopeIR').value / 100;
  weatherLayer(true);
  waterMap();
};
$('weather').onchange = () => {
  $('slopeHeating').hidden = !$('weather').checked;
  weatherLayer(true);
  waterMap();
};
function showSource() {
  const [lat, lon] = state.frame.coords(x, z);
  const v = sample(site, lat, lon);
  const src = $('source');
  let text = '<p>This view simulates Europa’s surface.</p>';
  if (site) {
    text +=
      '<p><a target="_blank" rel="noopener" href="' +
      site.url +
      '">' +
      site.name +
      ' ↗</a> · ' +
      Math.round(site.step) +
      ' m grid<br>';
    if (v !== null) {
      const [i, j] = cell(site, lat, lon);
      const [[south, west], [north, east]] = site.box;
      text +=
        'Nearest sample · ' +
        Math.round(v) +
        ' m local<br>' +
        coordinates(
          north - ((Math.round(j) + 0.5) * (north - south)) / site.h,
          west + ((Math.round(i) + 0.5) * (east - west)) / site.w,
        );
      if (site.usgs) text += '<br>USGS estimates 36–100 m vertical precision across its five models.';
    } else
      text += 'No elevation reading at this point. The nearby survey constrains part of the landscape.';
    text += '</p>';
  } else
    text +=
      '<p>No local elevation survey is loaded here. All relief is generated. Orbital imagery influences shading only.</p>';
  if (state.style === 'shear') text += '<p>' + $('ice-note').textContent + '</p>';
  if (src.innerHTML !== text) src.innerHTML = text;
}
const miniContext = $('mini').getContext('2d');
function updatePosition() {
  const [lat, lon] = state.frame.coords(x, z);
  state.sky = frame(lat, lon);
  $('position').textContent = coordinates(lat, lon);
  const v = sample(site, lat, lon);
  $('datum').textContent =
    v === null ? 'Generated relief' : 'Stereo grid · ' + Math.round(site.step) + ' m';
  if (!$('info').hidden) showSource();
  const link =
    '/map/?view=' +
    [lat.toFixed(6), lon.toFixed(6), site ? 7 : 4].join(',') +
    '&pin=' +
    lat.toFixed(6) +
    ',' +
    lon.toFixed(6) +
    (site ? '&site=' + site.id : '') +
    (mapParams.size ? '&' + mapParams : '');
  $('backlink').href = $('locator').href = link;
  locator(lat, lon);
  if (!$('panel').hidden || !$('info').hidden) waterMap();
  if (
    (!rig || Math.abs(rig.speed) <= 12) &&
    !frostWorker &&
    $('weather').checked &&
    (deferredFrost ||
      (skinOrigin && Math.hypot(x - skinOrigin[0], z - skinOrigin[1]) > 32 * weather.spacing))
  )
    weatherLayer();
}
const tiles = new Map();
function locator(lat, lon) {
  // Draw across global tile boundaries. Retain a basemap underneath
  // transparent pixels at the edge of a regional Galileo observation.
  const [[south, west], [north, east]] = picture?.box || [
    [0, 0],
    [0, 0],
  ];
  let span = 11.25 / 4;
  if (mini?.naturalWidth) {
    const scale = (east - west) / mini.naturalWidth;
    span = clamp(2400 / (R * rad * Math.cos(la * rad)), 160 * scale, 600 * scale);
  }
  const zoom = 200 / span;
  const ox = lon / 11.25,
    oy = (90 - lat) / 11.25;
  const size = 11.25 * zoom;
  miniContext.fillStyle = '#313337';
  miniContext.fillRect(0, 0, 288, 200);
  for (let i = Math.floor(ox - 144 / size); i <= ox + 144 / size; i++) {
    for (let j = Math.floor(oy - 100 / size); j <= oy + 100 / size; j++) {
      if (j < 0 || j >= 16) continue;
      const url = '/tiles/4-' + ((i + 32) % 32) + '-' + j + '.webp';
      if (!tiles.has(url)) {
        const image = new Image();
        tiles.set(url, image);
        image.onload = updatePosition;
        image.src = url;
      }
      const image = tiles.get(url);
      if (image.complete && image.naturalWidth)
        miniContext.drawImage(image, 144 + (i - ox) * size, 100 + (j - oy) * size, size + 0.5, size + 0.5);
    }
  }
  if (mini?.complete && mini.naturalWidth) {
    miniContext.drawImage(
      mini,
      144 + (west - lon) * zoom,
      100 + (lat - north) * zoom,
      (east - west) * zoom,
      (north - south) * zoom,
    );
  }
}
const ticks = [];
for (let i = -9; i <= 9; i++) {
  const bar = document.createElement('span');
  $('tape').append(bar);
  ticks.push(bar);
}
let lastBearing;
function instruments() {
  const h = mod(state.heading);
  if (driving && h === lastBearing) return;
  lastBearing = h;
  $('bearing').textContent = String(Math.round(h) % 360).padStart(3, '0') + '°';
  $('needle').style.transform = 'translate(-50%,-50%) rotate(' + h + 'deg)';
  for (let i = 0; i < ticks.length; i++) {
    const angle = Math.round(h / 5) * 5 + (i - 9) * 5,
      t = ticks[i],
      d = mod(angle);
    t.style.left = 50 + (angle - h) * 1.34 + '%';
    t.className = d % 45 === 0 ? 'major' : '';
    t.textContent = d % 45 === 0 ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][d / 45] : '';
  }
  if (driving) return;
  $('heightValue').textContent = state.height.toFixed(state.height < 10 ? 1 : 0) + ' m';
  $('height').value = (Math.log(state.height / 1.8) / Math.log(1400 / 1.8)) * 1000;
  const high = state.height > 5;
  $('altitude')
    .querySelector('use')
    .setAttribute('href', high ? '#walk' : '#air');
  $('altitude').querySelector('span').textContent = high ? 'Walk' : 'Rise';
  $('altitude').setAttribute('aria-label', high ? 'Return to ground' : 'Rise above the terrain');
}
function eye() {
  let floor = model.ground(x, z);
  for (let i = 0; i < obstacles.length; i += 4) {
    const distance = Math.hypot(x - obstacles[i], z - obstacles[i + 1]);
    const r = obstacles[i + 2];
    const t = clamp((r * 1.72 - distance) / (0.64 * r));
    floor += Math.max(0, obstacles[i + 3] - floor) * t * t * (3 - 2 * t);
  }
  return [x, floor + state.height, z];
}
// For unscripted map drops, find a clear horizon without changing the
// chosen position. Sample an arc on both sides of each candidate heading.
function faceOpenGround() {
  const y = eye()[1];
  const horizon = Array.from({ length: 36 }, (_, i) => {
    const a = i * 10 * rad;
    let slope = -1;
    for (let d = 1; d < 1500; d *= 1.17) {
      slope = Math.max(slope, (model.ground(x + d * Math.sin(a), z - d * Math.cos(a)) - y) / d);
    }
    return slope;
  });
  let best = Infinity;
  for (let i = 0; i < horizon.length; i++) {
    let cost = (0.035 * Math.abs(delta(i * 10 - 265))) / 180;
    for (let k = -3; k <= 3; k++)
      cost += Math.max(0, horizon[(i + k + 36) % 36] - 0.045) / (1 + Math.abs(k));
    if (cost < best) {
      best = cost;
      state.heading = i * 10;
    }
  }
  const angle = Math.atan(horizon[state.heading / 10]) / rad;
  state.pitch = clamp(angle - 9, -9, 48);
}
function busy() {
  return keys.size || target || flight || joystick.forward || joystick.right;
}
// Change tangent planes without dropping a moving vehicle back onto the
// ice. Rotate its compass bearing into the new east/north basis.
function recenter() {
  const a = rig.heading * rad;
  const forward = state.frame.coords(x + Math.sin(a), z - Math.cos(a));
  origin = state.frame.coords(x, z);
  const next = frame(...origin);
  const [u, v] = next.local(...forward);
  rig.heading = state.heading = mod(Math.atan2(u, -v) / rad);
  orbit.uv[0] += x * orbit.uv[2];
  orbit.uv[1] += z * orbit.uv[3];
  state.uvOffset[0] += x;
  state.uvOffset[1] += z;
  x = z = rig.x = rig.z = 0;
  state.frame = next;
  model = terrain(origin, site, state.seed, state.style, icePlates);
  loaded = false;
  renderer.setSkin();
  frostWorker?.terminate();
  frostWorker = null;
  skinOrigin = [0, 0];
  worker.onmessage = ({ data }) => {
    worker.onmessage = ({ data }) => apply(data);
    last = performance.now();
    loaded = true;
    apply(data);
  };
  requestMesh(true);
}
// Keep the map link exact on activation, without repainting the locator
// and 19 compass marks at the frame rate of the truck.
let instrumentsDue = 0;
if (driving) {
  for (const id of ['backlink', 'locator']) $(id).addEventListener('click', updatePosition);
}
function driveTick(dt) {
  const moving = ride.update(model, dt, touches.size);
  x = rig.x;
  z = rig.z;
  state.heading = rig.heading;
  if (!building && Math.hypot(x, z) > 21000) {
    recenter();
    return;
  }
  if (!building && Math.hypot(x - cx, z - cz) > 15) requestMesh();
  if (!moving || last >= instrumentsDue) {
    instrumentsDue = moving ? last + 80 : 0;
    updatePosition();
    instruments();
  }
  ride.draw(state, canvas, model, renderer, moving || touches.size > 0, dt);
  if (moving) refresh();
  else last = 0; // Do not integrate parked time as the first steering impulse.
}
function tick(now) {
  pending = false;
  if (!loaded) return;
  const dt = clamp((now - last) / 1000, 0.001, driving ? 0.18 : 0.1);
  last = now;
  if (driving) return driveTick(dt);
  if (flight) {
    const u = clamp((now - flight.start) / 1050);
    const t = u * u * (3 - 2 * u);
    state.height = flight.h0 + (flight.h1 - flight.h0) * t;
    state.pitch = flight.p0 + (flight.p1 - flight.p0) * t;
    if (u === 1) flight = null;
  }
  let right = Number(keys.has('KeyD')) - Number(keys.has('KeyA')) + joystick.right;
  let forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS')) + joystick.forward;
  const speed =
    (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 4 : 1) * Math.min(40, 3 + state.height * 0.21);
  let dx = 0,
    dz = 0;
  state.heading += dt * 64 * (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft')));
  state.pitch = clamp(
    state.pitch + dt * 52 * (Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'))),
    -87,
    87,
  );
  if (right || forward) {
    const s = Math.sin(state.heading * rad),
      c = Math.cos(state.heading * rad);
    const step = (speed * dt) / Math.max(1, Math.hypot(right, forward));
    dx = (right * c + forward * s) * step;
    dz = (-forward * c + right * s) * step;
    target = null;
  } else if (target) {
    const d = Math.hypot(target.x - x, target.z - z);
    const t = Math.min(1, (dt * Math.max(4, Math.min(155, d * 2.6))) / Math.max(0.001, d));
    dx = (target.x - x) * t;
    dz = (target.z - z) * t;
    if (t === 1) target = null;
  }
  if (dx || dz) {
    // Don't outrun the half-metre ring while its replacement is building.
    if (!building || Math.hypot(x + dx - cx, z + dz - cz) < 24) {
      x += dx;
      z += dz;
      if (Math.hypot(x - cx, z - cz) > 8 && !building) requestMesh();
      updatePosition();
      if (Math.hypot(x, z) > 22000) {
        location.replace(viewURL());
        return;
      }
    }
  }
  instruments();
  const moving = !!busy();
  renderer.render(state, eye(), moving || touches.size > 0, dt);
  if (moving) refresh();
}
function engage() {
  $('help').hidden = true;
  closePanels();
}
function viewURL() {
  const [lat, lon] = state.frame.coords(x, z);
  const url = new URL('/surface/', location.origin);
  url.search = new URLSearchParams({
    lat: lat.toFixed(8),
    lon: lon.toFixed(8),
    h: mod(state.heading).toFixed(3),
    p: state.pitch.toFixed(3),
    height: state.height.toFixed(2),
    fov: state.fov.toFixed(2),
    el: state.sunEl,
    az: state.sunAz,
    seed: state.seed,
    style: state.style,
    frost: +$('weather').checked,
    ...encode(weather),
  });
  if (driving) url.searchParams.set('drive', '1');
  if (phase != null) url.searchParams.set('phase', phase);
  for (const [key, value] of mapParams) url.searchParams.set(key, value);
  if (experiment)
    for (const [key, value] of Object.entries(parameters(experiment))) url.searchParams.set(key, value);
  if (site) url.searchParams.set('site', site.id);
  url.searchParams.set('frame', origin.join(','));
  return url;
}
$('drive').onclick = () => {
  const url = viewURL();
  url.searchParams.set('drive', '1');
  location.assign(url);
};
$('dismount').onclick = () => {
  const url = viewURL();
  url.searchParams.delete('drive');
  url.searchParams.set('height', '1.8');
  url.searchParams.set('p', '-4');
  location.assign(url);
};
$('sources').onclick = () => $('evidence').click();
if (driving) $('places').querySelector('.full').href = '/map/?drive=1';
function goToGround(event) {
  const [dx, dy, dz] = direction(state, canvas, event.clientX, event.clientY);
  const eyeY = eye()[1];
  for (let i = 0.3; i < 6000; i += Math.max(0.4, i * 0.023)) {
    const xx = x + dx * i,
      zz = z + dz * i;
    if (eyeY + i * dy <= model.ground(xx, zz)) {
      const d = Math.hypot(xx - x, zz - z);
      if (d < 0.1) return;
      if (d > 135) {
        const [lat, lon] = state.frame.coords(xx, zz);
        const u = viewURL();
        u.searchParams.set('lat', lat);
        u.searchParams.set('lon', lon);
        u.searchParams.delete('site');
        u.searchParams.delete('frame');
        location.assign(u);
        return;
      }
      target = { x: xx, z: zz };
      const mark = $('destination');
      mark.style.left = event.clientX + 'px';
      mark.style.top = event.clientY + 'px';
      mark.style.display = 'block';
      setTimeout(() => (mark.style.display = 'none'), 340);
      refresh();
      return;
    }
  }
  notice('Tap the ice nearby, or choose a point on the map.');
}
function setZoom(amount) {
  if (driving) ride.zoom(amount);
  else state.fov = clamp(state.fov + amount, 28, 95);
  refresh();
}
let dragDistance = 0;
const pinch = () => {
  const [a, b] = [...touches.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
};
canvas.onpointerdown = (e) => {
  if (!loaded || e.button !== 0) return;
  engage();
  target = null;
  flight = null;
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragDistance = touches.size > 1 ? 100 : 0;
};
canvas.onpointermove = (e) => {
  const p = touches.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  dragDistance += Math.hypot(dx, dy);
  const gap = touches.size === 2 ? pinch() : 0;
  p.x = e.clientX;
  p.y = e.clientY;
  if (touches.size === 1) {
    const gain = state.fov / Math.min(850, canvas.clientWidth);
    if (driving) {
      ride.orient(dx * gain, dy * gain);
      refresh();
      return;
    }
    state.heading -= dx * gain;
    state.pitch = clamp(state.pitch + dy * gain, -87, 87);
  } else if (gap) setZoom((gap - pinch()) * 0.18);
  refresh();
};
canvas.onpointerup = (e) => {
  if (!touches.delete(e.pointerId)) return;
  if (!driving && dragDistance < 6 && !touches.size) goToGround(e);
  refresh();
};
canvas.onpointercancel = (e) => {
  touches.delete(e.pointerId);
  refresh();
};
canvas.onwheel = (e) => {
  e.preventDefault();
  engage();
  setZoom(clamp(e.deltaY, -100, 100) * 0.07);
};
$('plus').onclick = () => setZoom(-9);
$('minus').onclick = () => setZoom(9);
$('compass').onclick = () => {
  if (driving && rig) {
    ride.look.yaw = ride.look.pitch = 0;
    rig.heading = 0;
  }
  state.heading = 0;
  refresh();
};
$('altitude').onclick = () => {
  engage();
  target = null;
  flight = {
    h0: state.height,
    h1: state.height <= 5 ? 190 : 1.8,
    p0: state.pitch,
    p1: state.height <= 5 ? -31 : -4,
    start: performance.now(),
  };
  refresh();
};
const stick = $('stick');
function steer(e) {
  const box = stick.getBoundingClientRect();
  let a = e.clientX - box.left - box.width / 2,
    b = e.clientY - box.top - box.height / 2;
  const f = Math.max(Math.hypot(a, b), 26);
  joystick.right = a / f;
  joystick.forward = -b / f;
  stick.firstElementChild.style.transform = 'translate(' + (26 * a) / f + 'px,' + (26 * b) / f + 'px)';
  refresh();
}
stick.onpointerdown = (e) => {
  engage();
  stick.setPointerCapture(e.pointerId);
  steer(e);
};
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) steer(e);
};
stick.onlostpointercapture = () => {
  joystick.forward = joystick.right = 0;
  stick.firstElementChild.style.transform = '';
  refresh();
};
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closePanels();
    target = flight = null;
    refresh();
    return;
  }
  if (e.target.matches('input,select') || e.altKey || e.metaKey || e.ctrlKey) return;
  if (driving && ride.key(e)) return;
  if (
    [
      'KeyW',
      'KeyS',
      'KeyA',
      'KeyD',
      'ShiftLeft',
      'ShiftRight',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
    ].includes(e.code)
  ) {
    e.preventDefault();
    engage();
    keys.add(e.code);
    refresh();
  }
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  refresh();
});
window.addEventListener('blur', () => {
  keys.clear();
  touches.clear();
  refresh();
});
window.addEventListener('resize', refresh);

const panels = { settings: 'panel', where: 'places', evidence: 'info' };
function closePanels() {
  for (const [key, id] of Object.entries(panels)) {
    $(id).hidden = true;
    $(key).setAttribute('aria-expanded', 'false');
  }
}
for (const [key, id] of Object.entries(panels)) {
  $(key).onclick = () => {
    const show = $(id).hidden;
    engage();
    $(id).hidden = !show;
    $(key).setAttribute('aria-expanded', String(show));
    if (id === 'info' && show) showSource();
    if (show) waterMap();
  };
}
document.querySelectorAll('.close').forEach((btn) => (btn.onclick = closePanels));
$('share').onclick = async () => {
  const url = viewURL().href;
  try {
    await navigator.clipboard.writeText(url);
    notice('View link copied');
  } catch {
    prompt('Copy view link', url);
  }
};
if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notice('Fullscreen is unavailable here.');
  }
};
for (const id of ['sunEl', 'sunAz']) {
  $(id).value = state[id];
  $(id + 'Value').textContent = Math.round(state[id]) + '°';
  $(id).oninput = () => {
    if (phase != null) {
      phase = null;
      state.beam = 1;
      for (const key of ['sunEl', 'sunAz']) {
        state[key] = +$(key).value;
        $(key + 'Value').textContent = state[key] + '°';
      }
      if ($('weather').checked) $('weatherNote').textContent = 'Modeled frost with manual lighting.';
    }
    state[id] = +$(id).value;
    waterMap();
    $(id + 'Value').textContent = state[id] + '°';
    refresh();
  };
}
$('height').oninput = () => {
  flight = null;
  state.height = 1.8 * (1400 / 1.8) ** (+$('height').value / 1000);
  refresh();
};
function methods() {
  $('style').value = state.style;
  $('seed').textContent = String(state.seed).padStart(5, '0');
  $('variation').disabled = state.style === 'smooth';
  $('ice-note').hidden = state.style !== 'shear';
  $('method').textContent =
    state.style === 'shear'
      ? 'Old ridges shift and turn with the ice. New cracks cross the direction of stretch. Fragments cluster along damaged edges. Survey samples stay fixed.'
      : state.style === 'smooth'
        ? 'Only the smooth survey fit shapes the terrain. It levels off outside coverage. The ice texture is simulated.'
        : !site
          ? 'All terrain here is generated. Vary the seed to build a new landscape at these coordinates.'
          : state.style === 'linear'
            ? 'Bilinear interpolation joins survey samples with straight slopes. Each sample stays fixed.'
            : 'Keep survey samples fixed and change the ice between them using a smooth cubic fit.';
}
function rebuild() {
  target = flight = null;
  keys.clear();
  loaded = false;
  $('style').disabled = $('variation').disabled = true;
  notice('Building new terrain…');
  worker.terminate();
  startWorker();
  requestMesh(true);
  worker.onmessage = ({ data }) => {
    model = terrain(origin, site, state.seed, state.style, icePlates);
    if (driving) rig = ride.start(x, z, state.heading, model);
    worker.onmessage = ({ data }) => apply(data);
    loaded = true;
    apply(data);
    $('style').disabled = false;
    $('notice').hidden = true;
    methods();
    weatherLayer(true);
    waterMap();
    history.replaceState(null, '', viewURL());
  };
}
$('style').onchange = () => {
  state.style = $('style').value;
  rebuild();
};
$('variation').onclick = () => {
  state.seed = (state.seed % 99999) + 1;
  rebuild();
};
const originalView = location.href;
$('restart').onclick = () => {
  if (!loaded) return;
  const [startX, startZ] = state.frame.local(la, lo);
  if (Math.hypot(startX - cx, startZ - cz) > 28) return location.replace(originalView);
  x = startX;
  z = startZ;
  state.heading = initialHeading;
  rig = ride.start(x, z, state.heading, model);
  ride.look.yaw = ride.look.pitch = 0;
  refresh();
};
let initialHeading;
$('restore').onclick = () => location.assign(originalView);
canvas.addEventListener('webglcontextlost', () =>
  fail(Error('The graphics context was lost. Reload the page to continue.')),
);

function startWorker() {
  worker = new Worker(new URL('./mesh.mjs', import.meta.url), { type: 'module' });
  worker.onerror = (e) => fail(Error(e.message || 'Could not build the terrain.'));
}
function apply(data) {
  cx = data.cx;
  cz = data.cz;
  obstacles = data.obstacles;
  building = false;
  renderer.update(data, model.ground(cx, cz));
  refresh();
}
async function main() {
  const [sites, images] = await Promise.all([load('sites'), load('images')]);
  site = await survey(sites);
  picture = images.filter((s) => contains(s, la, lo)).sort((a, b) => a.step - b.step)[0];
  orbit = orbital(picture);
  if (picture) {
    mini = new Image();
    mini.onload = updatePosition;
    mini.src = orbit.url;
  }
  if (!site) {
    for (const opt of [...$('style').options]) {
      if (['linear', 'smooth'].includes(opt.value)) opt.remove();
    }
    if (['linear', 'smooth'].includes(state.style)) state.style = 'broken';
  }
  if (inPatch) {
    try {
      const r = await fetch('/ice/forcing.json');
      if (!r.ok) throw Error('Missing forcing');
      experiment = selectHistory(await r.json(), params);
      for (const [key, value] of Object.entries(worldParams(experiment.world))) mapParams.set(key, value);
      const result = scenario(experiment);
      icePlates = result.plates;
      const m = result.metrics;
      $('ice-note').textContent =
        (experiment.world.edits ? 'Conamara · Edited draw ' : 'Conamara simulation · Draw ') +
        experiment.world.id +
        ' · ' +
        experiment.world.onset +
        ' Gyr onset. ' +
        m.moved +
        ' of 139 model blocks move at least 0.5 km. Displacements are illustrative within the 100 km patch.' +
        (m.extreme ? ' Extreme shifts are limited for display.' : '');
      $('ice-study').href = $('ice-lab').href = '/ice/?' + new URLSearchParams(parameters(experiment));
    } catch (e) {
      console.warn(e);
      $('style').querySelector('[value=shear]').remove();
      if (state.style === 'shear') {
        state.style = 'quiet';
        notice('Ice model unavailable. Showing low relief.', 8000);
      }
    }
  }
  methods();
  $('location').textContent = site ? (site.id === 'inset' ? 'Conamara Chaos' : site.name) : 'Europa';
  model = terrain(origin, site, state.seed, state.style, icePlates);
  startWorker();
  const meshReady = new Promise((resolve) => {
    worker.onmessage = ({ data }) => resolve(data);
  });
  requestMesh(true);
  const [initial, engine] = await Promise.all([meshReady, createRenderer(canvas, orbit, driving)]);
  renderer = engine;
  worker.onmessage = ({ data }) => apply(data);
  apply(initial);
  if (params.has('lat') && !params.has('h') && !params.has('p')) faceOpenGround();
  state.uvOffset = state.uvOffset.map((x) => x % 1000);
  updatePosition();
  instruments();
  if (driving) {
    initialHeading = state.heading;
    rig = ride.start(x, z, state.heading, model);
    ride.draw(state, canvas, model, renderer, false, 0);
  } else renderer.render(state, eye(), false);
  canvas.dataset.ready = true;
  loaded = true;
  waterMap();
  weatherLayer(true);
  $('loading').hidden = true;
  setTimeout(() => ($('help').hidden = true), 8500);
}
main().catch(fail);
