import { loadMath } from './numeric.mjs';
const $ = (id) => document.getElementById(id);
const mod = (x) => ((x % 360) + 360) % 360;
const rad = Math.PI / 180;
const coord = (p, d = 3) =>
  Math.abs(p.lat).toFixed(d) + '°' + (p.lat < 0 ? 'S' : 'N') + '  ' + mod(p.lng).toFixed(d) + '°E';
const escapeText = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '');
let timer;
function toast(msg, ms = 2400) {
  clearTimeout(timer);
  $('notice').textContent = msg;
  $('notice').hidden = false;
  timer = setTimeout(() => ($('notice').hidden = true), ms);
}
async function load(file) {
  const r = await fetch('/data/' + file);
  if (!r.ok) throw Error(file);
  return file.endsWith('.bin') ? new Float32Array(await r.arrayBuffer()) : r.json();
}
const [sites, places, images, math] = await Promise.all([
  load('sites.json'),
  load('places.json'),
  load('images.json'),
  loadMath(),
]).catch((err) => {
  toast('Map data unavailable. Reload to try again.', 60000);
  throw err;
});

// A cylindrical map with east-positive longitude, a 1280 × 640 base
// raster and no Earth or Web Mercator constants in the scale calculation.
const crs = L.extend({}, L.CRS.Simple, {
  projection: L.extend({}, L.Projection.LonLat, { bounds: L.bounds([0, -90], [360, 90]) }),
  transformation: new L.Transformation(640 / 180, 0, -640 / 180, 320),
  infinite: false,
  wrapLng: [0, 360],
});
const map = L.map('map', {
  crs,
  zoomControl: false,
  attributionControl: false,
  zoomSnap: 0.1,
  minZoom: 0,
  maxZoom: 11,
  maxBounds: [
    [-90, -540],
    [90, 900],
  ],
  maxBoundsViscosity: 1,
  zoomAnimation: false,
  fadeAnimation: false,
  worldCopyJump: false,
});
L.tileLayer('/tiles/{z}-{x}-{y}.webp', { tileSize: 640, maxNativeZoom: 4, maxZoom: 11, keepBuffer: 1 }).addTo(
  map,
);
const labels = L.layerGroup().addTo(map),
  grid = L.layerGroup().addTo(map),
  route = L.layerGroup().addTo(map);
const photos = new Map();
let site = null,
  overlay = null,
  elevation = true,
  measuring = false,
  picking = false,
  points = [],
  pin = null;
const pos = (s) => L.latLngBounds(s.box).getCenter();
const near = (x, ref = map.getCenter().lng) => x + 360 * Math.round((ref - x) / 360);
function shift(s) {
  const offset = near(pos(s).lng) - pos(s).lng;
  return s.box.map(([y, x]) => [y, x + offset]);
}
function globalView() {
  leaveSite();
  map.setView([5, 145], Math.max(0.35, Math.log2(map.getSize().y / 640) + 0.14), { animate: false });
}
function closeMenus() {
  for (const id of ['results', 'sites', 'options']) $(id).hidden = true;
  for (const id of ['layers', 'surveys']) $(id).setAttribute('aria-expanded', 'false');
}
for (const [id, box] of [
  ['layers', 'options'],
  ['surveys', 'sites'],
]) {
  $(id).onclick = () => {
    const open = $(box).hidden;
    closeMenus();
    $(box).hidden = !open;
    $(id).setAttribute('aria-expanded', open);
  };
}
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#searchBox,#left')) closeMenus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMenus();
    $('q').blur();
    if (measuring) toggleMeasure();
    if (picking) togglePick();
  }
});
$('plus').onclick = () => map.zoomIn();
$('minus').onclick = () => map.zoomOut();
$('reset').onclick = () => {
  if (measuring) toggleMeasure();
  if (picking) togglePick();
  globalView();
};

function regional() {
  const show = new Set();
  if ($('detail').checked && map.getZoom() >= 3.5) {
    images.forEach((im, i) => {
      const box = shift(im);
      if (!map.getBounds().intersects(box)) return;
      const key = im.id + ':' + Math.round(box[0][1]);
      show.add(key);
      if (!photos.has(key)) {
        const tile = L.imageOverlay('/data/' + im.id + '.webp', box, { className: 'detail', zIndex: i + 1 });
        tile.on('error', () => toast('Regional image could not load.'));
        photos.set(key, tile.addTo(map));
      }
    });
  }
  for (const [id, layer] of photos)
    if (!show.has(id)) {
      layer.remove();
      photos.delete(id);
    }
}

for (const im of [...images].reverse()) {
  const btn = document.createElement('button');
  btn.innerHTML = im.id + '<span>' + im.step + ' m/px</span>';
  btn.onclick = () => {
    closeMenus();
    leaveSite();
    $('detail').checked = true;
    map.fitBounds(im.box, { padding: [20, 50], animate: false });
    if (map.getZoom() < 4) map.setZoom(4);
    toast(im.id + ' · ' + im.step + ' m per pixel');
  };
  $('sequences').append(btn);
}

function annotate() {
  labels.clearLayers();
  grid.clearLayers();
  const b = map.getBounds(),
    size = map.getSize(),
    z = map.getZoom();
  if ($('grid').checked) {
    const step =
      [60, 30, 15, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05, 0.025].find((x) => ((x * 640) / 180) * 2 ** z < 260) ||
      0.025;
    const line = { color: 'white', opacity: 0.38, weight: 1, dashArray: '4 6', interactive: false };
    const tick = (pt, text) =>
      L.marker(pt, {
        icon: L.divIcon({ className: 'grid', html: text }),
        interactive: false,
        keyboard: false,
      }).addTo(grid);
    for (let x = Math.ceil(b.getWest() / step) * step; x <= b.getEast(); x += step) {
      L.polyline(
        [
          [-90, x],
          [90, x],
        ],
        line,
      ).addTo(grid);
      tick([Math.min(86, b.getNorth() - step * 0.12), x], +mod(x).toFixed(3) + '°E');
    }
    for (
      let y = Math.ceil(Math.max(-90, b.getSouth()) / step) * step;
      y <= Math.min(90, b.getNorth());
      y += step
    ) {
      L.polyline(
        [
          [y, b.getWest()],
          [y, b.getEast()],
        ],
        line,
      ).addTo(grid);
      tick([y, b.getWest() + step * 0.12], +y.toFixed(3) + '°');
    }
  }
  const occupied = [];
  function mark(p, name, spot, click) {
    if (!b.contains(p)) return;
    const { x, y } = map.latLngToContainerPoint(p),
      w = name.length * 7.4 + (spot ? 34 : 0);
    if (x + w > size.x + 10 || y > size.y - 40 || y < 12) return;
    if (occupied.some((r) => Math.abs(r.y - y) < 32 && r.x < x + w + 5 && x < r.x + r.w + 5)) return;
    occupied.push({ x, y, w });
    const icon = L.divIcon({
      html: escapeText(name),
      className: spot ? 'spot' : 'place',
      iconAnchor: spot ? [13, 14] : [0, 8],
      iconSize: null,
    });
    L.marker(p, { icon, interactive: !measuring, keyboard: !measuring, title: name })
      .on('click', click)
      .addTo(labels);
  }
  if ($('markers').checked)
    for (const s of sites) {
      if ((s.id === 'inset' && z < 6) || s === site || (site && L.latLngBounds(site.box).contains(pos(s))))
        continue;
      const p = pos(s);
      p.lng = near(p.lng);
      mark(p, s.name, true, () => visit(s, true));
    }
  if ($('names').checked)
    for (const f of [...places].sort((a, b) => b.size - a.size)) {
      const p = L.latLng(f.lat, near(f.lon));
      if (site && elevation && L.latLngBounds(shift(site)).contains(p)) continue;
      mark(p, f.name, false, () => inspect(p, f));
    }
}
function status(p) {
  $('coords').textContent = Math.abs(p.lat) > 90 ? 'Outside map' : coord(p, 4);
}
function refresh() {
  regional();
  annotate();
  const c = map.getCenter();
  status(c);
  const kmPx = (math.kilometers(rad) * Math.cos(c.lat * rad) * 180) / (640 * 2 ** map.getZoom());
  const base = 10 ** Math.floor(Math.log10(125 * kmPx));
  const km = [5, 2, 1].map((v) => base * v).find((v) => v / kmPx <= 125);
  $('scale').style.width = km / kmPx + 'px';
  $('scale').textContent = km < 1 ? Math.round(km * 1000) + ' m' : Math.round(km) + ' km';
  if (overlay) overlay.setBounds(shift(site));
}
map.on('moveend resize', refresh);
map.on('mousemove', (e) => status(e.latlng));
for (const id of ['markers', 'grid', 'detail', 'names']) $(id).onchange = refresh;

// Color each original post, explicitly keeping no-data transparent.
// Northwest illumination is for visual contrast only; the probe reads the grid.
const colors = ['25205b', '2754ae', '27aece', '8bd5ae', 'ffdf7d', 'f88045', 'a72136'].map((h) =>
  h.match(/../g).map((x) => parseInt(x, 16)),
);
function relief(s) {
  const canvas = document.createElement('canvas');
  canvas.width = s.w;
  canvas.height = s.h;
  const ctx = canvas.getContext('2d'),
    img = ctx.createImageData(s.w, s.h);
  s.values.forEach((v, i, a) => {
    if (v === -32768) return;
    const t = math.ramp(v, s.low, s.high) * 6,
      j = Math.min(5, Math.floor(t));
    const val = (k) => (a[k] === -32768 || a[k] === undefined ? v : a[k]);
    const dx = (i % s.w === s.w - 1 ? v : val(i + 1)) - (i % s.w ? v : val(i - 1));
    const dy = val(i + s.w) - val(i - s.w);
    const light = 1 + 0.32 * Math.tanh(((dx + dy) * 3) / s.step);
    for (let k = 0; k < 3; k++)
      img.data[i * 4 + k] = light * ((1 - t + j) * colors[j][k] + (t - j) * colors[j + 1][k]);
    img.data[i * 4 + 3] = 255;
  });
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}
function sample(s, p) {
  const [[south, west], [north, east]] = s.box;
  if (!s.values || mod(p.lng) < west || mod(p.lng) >= east || p.lat > north || p.lat <= south) return null;
  const x = Math.floor(math.column(mod(p.lng), west, (east - west) / s.w));
  const y = Math.floor(math.row(p.lat, north, (north - south) / s.h));
  if (x < 0 || x >= s.w || y < 0 || y >= s.h) return null;
  const v = s.values[y * s.w + x];
  return v === -32768 ? null : v;
}
function mode(visible) {
  elevation = visible;
  $('photo').classList.toggle('active', !visible);
  $('relief').classList.toggle('active', visible);
  $('legend').hidden = !visible;
  if (overlay) overlay.setOpacity(visible ? $('opacity').querySelector('input').value / 100 : 0);
  annotate();
}
$('photo').onclick = () => mode(false);
$('relief').onclick = () => mode(true);
$('opacity').oninput = () => mode(true);
function leaveSite() {
  if (overlay) overlay.remove();
  overlay = site = null;
  $('profile').hidden = true;
  $('widget').hidden = true;
  map.closePopup();
  if (map.getZoom() !== undefined) annotate();
}
$('closeSite').onclick = leaveSite;
async function visit(s, visible = true, fit = true) {
  if (measuring) toggleMeasure();
  if (picking) togglePick();
  closeMenus();
  leaveSite();
  site = s;
  $('q').value = '';
  if (fit) {
    const mobile = innerWidth < 700;
    map.fitBounds(s.box, {
      paddingTopLeft: [mobile ? 20 : 340, 80],
      paddingBottomRight: [mobile ? 22 : 80, mobile ? 290 : 70],
      maxZoom: 10,
      animate: false,
    });
  }
  $('siteName').textContent = s.name;
  $('lo').textContent = s.low + ' m';
  $('hi').textContent = s.high + ' m';
  $('meta').innerHTML =
    Math.round(s.step) +
    ' m grid <a href="' +
    s.url +
    '" target="_blank" rel="noopener">' +
    (s.usgs ? 'USGS' : 'Steinbrügge') +
    ' ↗</a>';
  $('widget').hidden = false;
  mode(visible);
  try {
    s.values ??= await load(s.id + '.bin');
    if (site !== s) return;
    s.raster ??= relief(s);
    overlay = L.imageOverlay(s.raster, shift(s), { className: 'elevation', zIndex: 80 }).addTo(map);
    mode(elevation);
  } catch (err) {
    leaveSite();
    toast('Could not load this terrain model. Try again.');
  }
}
$('sites').innerHTML = '<p>9 areas · 10 stereo models</p>';
for (const s of sites) {
  const button = document.createElement('button');
  button.innerHTML = s.name + '<small>' + Math.round(s.step) + ' m grid</small>';
  button.onclick = () => visit(s);
  $('sites').append(button);
}

function surfaceURL(p) {
  const q = new URLSearchParams({ lat: p.lat.toFixed(7), lon: mod(p.lng).toFixed(7) });
  if (site && L.latLngBounds(shift(site)).contains(p)) q.set('site', site.id);
  return '/surface/?' + q;
}
function togglePick() {
  if (measuring) toggleMeasure();
  map.closePopup();
  closeMenus();
  picking = !picking;
  $('map').classList.toggle('picking', picking);
  $('walk').setAttribute('aria-pressed', String(picking));
  if (picking) toast('Pick a point to walk the simulated surface', 6000);
  else $('notice').hidden = true;
}
$('walk').onclick = togglePick;

function inspect(p, f) {
  map.closePopup();
  pin = p;
  const content = document.createElement('div');
  content.innerHTML = '<h3>' + escapeText(f ? f.name : 'Surface point') + '</h3>' + coord(p, 4);
  if (f)
    content.innerHTML +=
      '<p>' +
      escapeText(f.type) +
      (f.size ? ' · ' + f.size + ' km' : '') +
      '</p><p>' +
      escapeText(f.origin) +
      '</p><a target="_blank" rel="noopener" href="https://planetarynames.wr.usgs.gov/Feature/' +
      f.id +
      '">IAU entry ↗</a>';
  const options = sites.filter((s) => L.latLngBounds(shift(s)).contains(p));
  const value = site ? sample(site, p) : null;
  if (value !== null) {
    content.innerHTML +=
      '<p class="reading">' +
      Math.round(value) +
      ' m · local height</p>' +
      escapeText(site.name) +
      (site.usgs ? '<p>USGS models have 36–100 m vertical precision across sites.</p>' : '');
  } else if (!options.length || options.includes(site))
    content.innerHTML +=
      '<p>No elevation here in ' + (options.includes(site) ? escapeText(site.name) : 'this atlas') + '.</p>';
  for (const s of options.filter((o) => o !== site)) {
    const btn = document.createElement('button');
    btn.textContent = 'View ' + s.name + ' terrain →';
    btn.onclick = () => visit(s);
    content.append(btn);
  }
  const walk = document.createElement('a');
  walk.className = 'surfaceLink';
  walk.href = surfaceURL(p);
  walk.textContent = 'Simulated surface view →';
  content.append(walk);
  const frost = document.createElement('a');
  frost.className = 'surfaceLink';
  frost.href = surfaceURL(p).replace('/surface/', '/frost/');
  frost.textContent = 'Shade and temperature →';
  content.append(frost);
  const small = innerWidth < 700;
  L.popup({
    maxHeight: Math.max(135, innerHeight - (small && site ? 420 : 235)),
    autoPanPaddingTopLeft: [12, 72],
    autoPanPaddingBottomRight: [15, small && site ? 270 : 50],
    maxWidth: 245,
    minWidth: 185,
  })
    .setLatLng(p)
    .setContent(content)
    .openOn(map);
}
map.on('popupclose', () => (pin = null));
map.on('click', (e) => {
  closeMenus();
  if (Math.abs(e.latlng.lat) > 90) return;
  if (picking) {
    togglePick();
    location.assign(surfaceURL(e.latlng));
  } else if (measuring) {
    if (points.length >= 50) return toast('A path can contain up to 50 points.');
    points.push(e.latlng);
    drawRoute();
  } else inspect(e.latlng);
});

function matches() {
  closeMenus();
  const list = $('results'),
    q = normalize($('q').value.trim());
  list.hidden = false;
  list.replaceChildren();
  function result(name, sub, fn) {
    const button = document.createElement('button');
    button.innerHTML = escapeText(name) + '<small>' + escapeText(sub) + '</small>';
    button.onclick = () => {
      closeMenus();
      $('q').blur();
      fn();
    };
    list.append(button);
  }
  const pair = q.match(/^([+-]?\d+(?:\.\d+)?)°?\s*([ns]?)\s*[, ]\s*([+-]?\d+(?:\.\d+)?)°?\s*([ew]?)$/);
  if (pair && Math.abs(+pair[1]) <= 90 && Math.abs(+pair[3]) <= 360) {
    const p = L.latLng(+pair[1] * (pair[2] === 's' ? -1 : 1), mod(+pair[3] * (pair[4] === 'w' ? -1 : 1)));
    result(coord(p), 'Coordinates', () => locate(p));
  }
  if (q)
    for (const s of sites.filter((s) => normalize(s.name).includes(q)))
      result(s.name, 'Terrain', () => visit(s));
  for (const f of places
    .filter((f) => normalize(f.name).includes(q))
    .sort((a, b) => a.name.localeCompare(b.name))) {
    result(f.name, f.type, () => locate(L.latLng(f.lat, f.lon), f));
  }
  if (!list.children.length) list.innerHTML = '<p>No match. Try Pwyll or -25.2, 88.6</p>';
}
function locate(p, f) {
  if (measuring) toggleMeasure();
  if (picking) togglePick();
  leaveSite();
  $('q').value = f ? f.name : coord(p);
  const zoom = f && f.size ? Math.max(1, Math.min(7, Math.log2(2500 / f.size))) : 5;
  map.setView(p, zoom, { animate: false });
  inspect(p, f);
}
$('q').oninput = $('q').onfocus = matches;
$('q').form.onsubmit = (e) => {
  e.preventDefault();
  $('results').querySelector('button')?.click();
};

function arc(a, b) {
  const t = math.haversine(
    Math.sin(((b.lat - a.lat) * rad) / 2),
    Math.sin(((b.lng - a.lng) * rad) / 2),
    Math.cos(a.lat * rad),
    Math.cos(b.lat * rad),
  );
  return 2 * Math.atan2(Math.sqrt(t), Math.sqrt(1 - t));
}
// Follow the same spherical segments used by the distance tool. Leave
// breaks in the profile at invalid posts, including gaps within a survey.
function profile(path, total) {
  const box = $('profile');
  box.hidden = true;
  if (!site?.values || !total) return;
  const heights = [];
  let sum = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const length = math.kilometers(arc(a, b));
    const steps = Math.max(1, Math.ceil((600 * length) / total));
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const v = sample(site, { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t });
      heights.push([(sum + t * length) / total, v]);
    }
    sum += length;
  }
  const good = heights.map((h) => h[1]).filter((v) => v !== null);
  if (good.length < 2) return;
  const high = Math.max(...good),
    low = Math.min(...good);
  const c = box.querySelector('canvas').getContext('2d');
  c.clearRect(0, 0, 400, 140);
  c.beginPath();
  c.lineWidth = 3;
  c.strokeStyle = '#ff794d';
  let drawing = false;
  for (const [f, v] of heights) {
    if (v === null) {
      drawing = false;
      continue;
    }
    const y = high === low ? 70 : 133 - (126 * (v - low)) / (high - low);
    if (drawing) c.lineTo(400 * f, y);
    else c.moveTo(400 * f, y);
    drawing = true;
  }
  c.stroke();
  const [left, right] = box.querySelectorAll('span');
  left.textContent = 'Local height';
  right.textContent = Math.round(low) + ' to ' + Math.round(high) + ' m';
  box.hidden = false;
}
function drawRoute() {
  route.clearLayers();
  let total = 0;
  const path = [];
  for (const [i, p] of points.entries()) {
    const a = points[i - 1];
    if (a) {
      const angle = arc(a, p);
      total += math.kilometers(angle);
      const count = Math.ceil(angle * 60);
      for (let j = 1; j < count; j++) {
        const t = j / count;
        const u = Math.sin((1 - t) * angle),
          v = Math.sin(t * angle);
        const x =
          u * Math.cos(a.lat * rad) * Math.cos(a.lng * rad) +
          v * Math.cos(p.lat * rad) * Math.cos(p.lng * rad);
        const y =
          u * Math.cos(a.lat * rad) * Math.sin(a.lng * rad) +
          v * Math.cos(p.lat * rad) * Math.sin(p.lng * rad);
        const z = u * Math.sin(a.lat * rad) + v * Math.sin(p.lat * rad);
        path.push(
          L.latLng(Math.atan2(z, Math.hypot(x, y)) / rad, near(Math.atan2(y, x) / rad, path.at(-1).lng)),
        );
      }
    }
    const q = L.latLng(p.lat, near(p.lng, path.at(-1)?.lng ?? p.lng));
    path.push(q);
    L.circleMarker(q, {
      radius: 5,
      weight: 2,
      color: '#171719',
      fillColor: '#ff794d',
      fillOpacity: 1,
      interactive: false,
    }).addTo(route);
  }
  L.polyline(path, { color: '#ff794d', weight: 3, interactive: false }).addTo(route);
  profile(path, total);
  $('total').textContent =
    points.length > 1
      ? total.toFixed(2) + ' km · ' + points.length + ' points'
      : points.length
        ? 'Select the next point'
        : 'Select a starting point';
  $('actions').hidden = !points.length;
}
function toggleMeasure() {
  if (picking) togglePick();
  measuring = !measuring;
  points = [];
  map.closePopup();
  closeMenus();
  $('measure').classList.toggle('active', measuring);
  $('distance').hidden = !measuring;
  $('map').style.cursor = measuring ? 'crosshair' : '';
  annotate();
  drawRoute();
}
$('undo').onclick = () => {
  points.pop();
  drawRoute();
};
$('clear').onclick = () => {
  points = [];
  drawRoute();
};
$('stop').onclick = $('measure').onclick = toggleMeasure;
$('share').onclick = async () => {
  const url = new URL(location.pathname, location.origin);
  const p = map.getCenter();
  url.searchParams.set('view', [p.lat.toFixed(6), mod(p.lng).toFixed(6), map.getZoom().toFixed(1)].join(','));
  if (site) url.searchParams.set('site', site.id);
  if (site && !elevation) url.searchParams.set('photo', '1');
  if (measuring && points.length > 0 && points.length <= 50) {
    url.searchParams.set(
      'path',
      points.map((p) => [p.lat.toFixed(6), mod(p.lng).toFixed(6)].join(',')).join('/'),
    );
  }
  if (pin) url.searchParams.set('pin', [pin.lat, mod(pin.lng)].join(','));
  try {
    await navigator.clipboard.writeText(url.href);
    toast('Map link copied');
  } catch {
    prompt('Copy map link', url.href);
  }
};
const params = new URLSearchParams(location.search);
function param(key, n) {
  const a = params.get(key)?.split(',').map(Number);
  if (a?.length === n && a.every(Number.isFinite) && Math.abs(a[0]) <= 90 && a[1] >= 0 && a[1] <= 360)
    return a;
}
const view = param('view', 3),
  marker = param('pin', 2),
  selected = sites.find((s) => s.id === params.get('site'));
if (view) map.setView(view.slice(0, 2), view[2]);
else globalView();
if (selected) await visit(selected, !params.has('photo'), !view);
if (marker) inspect(L.latLng(marker[0], near(marker[1])));

const shared = params.get('path');
if (shared && shared.length <= 1400) {
  const path = shared.split('/').map((x) => x.split(',').map(Number));
  if (
    path.length <= 50 &&
    path.every((p) => p.length === 2 && Math.abs(p[0]) <= 90 && p[1] >= 0 && p[1] <= 360)
  ) {
    toggleMeasure();
    points = path.map(([lat, lon]) => L.latLng(lat, near(lon)));
    drawRoute();
  }
}
if (params.has('walk') && !measuring) togglePick();
