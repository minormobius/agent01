import { raster, renderTube } from '../tubes.mjs';
import { inks } from '../map.mjs';
import { context, selection, district, reference } from '../case.mjs';
import stations from './stations.mjs';
const $ = (id) => document.getElementById(id);
for (const [k, v] of Object.entries(stations)) $('site').add(new Option(k + ' · ' + v.name, k));
const q = new URLSearchParams(location.search);
$('site').value = Object.hasOwn(stations, q.get('site')) ? q.get('site') : 'B04';
if (['976', '8895', '16814'].includes(q.get('seed'))) $('seed').value = q.get('seed');
const titles = ['Original flow', 'Hotter inlet', 'Better engine', 'Current case'];
const tag = [
  '01   /   Reference',
  '02   /   Change heat',
  '03   /   Change efficiency',
  '04   /   Divide flow',
];
$('strip').innerHTML = titles
  .map(
    (s, i) =>
      '<article><div class="id">' +
      tag[i] +
      '</div><h2>' +
      s +
      '</h2><canvas aria-label="' +
      s +
      '"></canvas><div id="data' +
      i +
      '"></div></article>',
  )
  .join('');
let specimens, worker;
const canvases = Array.from(document.querySelectorAll('canvas'));
function paint() {
  if (!specimens) return;
  const span = Math.max(46, ...specimens.map((v) => v.height + 8));
  let wide = 40;
  for (const g of specimens)
    for (const a of g.bands)
      for (const b of g.bands)
        wide = Math.max(wide, Math.hypot(a.b[0] - b.b[0], a.b[2] - b.b[2]) + a.R + b.R + 4);
  for (const [j, canvas] of canvases.entries()) {
    const w = (canvas.width = canvas.clientWidth * 2),
      h = (canvas.height = canvas.clientHeight * 2),
      ctx = canvas.getContext('2d');
    const mesh = raster(ctx, w, h),
      g = specimens[j],
      s = Math.min(w / wide, h / span),
      base = h - 2.4 * s;
    renderTube(mesh, g, g.v, ($('angle').value * Math.PI) / 180, false, s, w / 2, base);
    mesh.finish();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#2b4550';
    for (let y = base; y >= 0; y -= 10 * s) ctx.fillRect(0, y, w, 1.5);
    const bg = ctx.createRadialGradient(w / 2, h * 0.58, 0, w / 2, h * 0.58, w * 0.56);
    bg.addColorStop(0, '#24505c');
    bg.addColorStop(1, '#0f273000');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }
}
function grow() {
  const site = $('site').value,
    seed = $('seed').value;
  const selected = selection(q);
  if (district()[selected.field - 1].seed !== 976) selected.field = reference.field;
  const state = context({ ...selected, year: reference.year, site, seed: +seed });
  history.replaceState(null, '', '?' + state);
  $('returnTube').href = document.querySelector('[data-section="tube"]').href = '/vent/?' + state;
  $('returnTube').textContent = 'Grow ' + site + ' in the current case →';
  for (const [k, path] of Object.entries({ sea: '../', flow: '../flow/', range: '../range/' }))
    document.querySelector('[data-section="' + k + '"]').href = path + '?' + state;
  if (worker) worker.terminate();
  worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
  worker.onerror = () => {
    $('key').textContent = 'Recalculation failed. Try another outlet.';
  };
  $('strip').style.opacity = '.48';
  $('key').textContent = 'Regrowing…';
  worker.onmessage = (e) => {
    specimens = e.data;
    for (const [j, g] of specimens.entries()) {
      if (g.forks !== g.expected) throw Error('Unexpected fork count');
      const v = [
        ['Inlet', g.hot.toFixed(1) + ' °C'],
        ['Open flow', g.feed.toFixed(3) + ' g/s'],
        ['Initial heat', g.watts.toFixed(1) + ' W'],
        ['Engine', g.engine === 1 ? '0.53%' : '5.30%'],
        ['Living tips', g.tips + ' of ' + (g.forks + 1)],
        ['Fusions', g.joins],
      ];
      $('data' + j).innerHTML =
        '<div class="big">' +
        g.forks +
        (g.forks === 1 ? ' fork' : ' forks') +
        '</div>' +
        v.map(([l, n]) => '<div class="pair"><span>' + l + '</span><b>' + n + '</b></div>').join('');
    }
    $('dot').style.background = inks[specimens[0].v];
    $('key').style.color = inks[specimens[0].v];
    $('key').textContent = 'Living tissue';
    $('strip').style.opacity = '1';
    paint();
  };
  worker.postMessage({ conditions: stations[$('site').value], seed: +$('seed').value });
}
let start = 0,
  deg = 0;
for (const c of canvases) {
  c.onpointerdown = (e) => {
    start = e.clientX;
    deg = +$('angle').value;
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = (e) => {
    if (c.hasPointerCapture(e.pointerId)) {
      $('angle').value = ((3780 + deg + e.clientX - start) % 360) - 180;
      paint();
    }
  };
}
$('site').onchange = $('seed').onchange = grow;
$('angle').oninput = paint;
window.addEventListener('resize', paint);
document.fonts.ready.then(paint);
grow();
