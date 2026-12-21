import { fractions, coords, count, targets, directions } from './mechanics.mjs';
import { selectHistory } from './history.mjs';
import { select, scenario, parameters, viscosities } from './scene.mjs';
import { map } from './map.mjs';
const $ = (id) => document.getElementById(id);
const fmt = (n, digits = 1) => n.toFixed(digits);
const pct = (f) => fmt(100 * f) + '%';
const controls = ['draw', 'onset', 'pressure', 'eta', 'law', 'mode'];
let worlds,
  report,
  current,
  result,
  locations,
  animation,
  layer = 'distance',
  selected = 59;
const matches = [];
function updateLink() {
  const params = new URLSearchParams(parameters(current));
  if (layer !== 'distance') params.set('layer', layer);
  if (selected !== 59) params.set('block', selected + 1);
  history.replaceState(null, '', '?' + params + location.hash);
}
function place(i) {
  const [lat, lon] = coords(result.blocks[i].x, result.blocks[i].y);
  return { lat: +lat.toFixed(6), lon: +lon.toFixed(6) };
}
function probe() {
  const m = result.motions[selected],
    point = place(selected);
  $('block').textContent = 'Block ' + (selected + 1);
  $('travel').textContent = fmt(m.distance, 2) + ' km';
  $('angle').textContent =
    fmt(Math.abs(m.rotation)) + '° ' + (m.rotation > 0 ? 'CCW' : m.rotation < 0 ? 'CW' : '');
  $('stress').textContent = fmt(m.peak / 1000) + ' kPa';
  const plate = result.plates[selected];
  $('strain').textContent =
    'Neighboring motion gives an estimated shear strain of ' +
    fmt(plate.shear, 2) +
    '. ' +
    (plate.extension > 0
      ? 'New cracks cross the direction of maximum stretch.'
      : 'Both principal directions are compressive.') +
    ' This approximation assumes small strains.';
  $('blocknote').textContent =
    point.lat +
    '° N · ' +
    point.lon +
    '° E. Select a block or use the arrow keys. Shear is peak resolved cyclic stress before friction.';
  updateLink();
  const pin = new URLSearchParams({ ...parameters(current), ...point, style: 'shear' });
  $('walk-block').href = '/surface/?' + pin;
  $('shade-block').href = '/frost/?layer=shade&' + pin;
}
function draw() {
  const progress = +$('progress').value;
  locations = map($('patch'), result, progress / 100, selected, layer);
  $('percent').textContent = progress + '%';
}
function stop() {
  cancelAnimationFrame(animation);
  animation = null;
  $('play').textContent = +$('progress').value === 100 ? 'Replay' : 'Play';
}
function chart() {
  const canvas = $('plot'),
    c = canvas.getContext('2d'),
    narrow = canvas.clientWidth < 540;
  const w = narrow ? 460 : 850,
    h = narrow ? 295 : 310;
  canvas.height = Math.round((canvas.width * h) / w);
  c.scale(canvas.width / w, canvas.height / h);
  const L = 54,
    B = h - 42,
    T = 28,
    R = w - 20;
  const x = (m) => L + ((R - L) * (m / 0.01 / count - 60)) / 40,
    y = (r) => B - ((B - T) * r) / count;
  c.fillStyle = '#56857a52';
  c.fillRect(
    x(0.68 * count),
    y(0.91 * count),
    x(0.88 * count) - x(0.68 * count),
    y(0.71 * count) - y(0.91 * count),
  );
  c.font = '12px Plex';
  c.fillStyle = '#cddbe5';
  c.fillText('Rotated ↑', L, 16);
  c.textAlign = 'right';
  c.strokeStyle = '#cfedff30';
  for (let i = 0; i <= 100; i += 20) {
    const v = y((i * count) / 100);
    c.fillText(i + '%', L - 7, v + 4);
    c.beginPath();
    c.moveTo(L, v);
    c.lineTo(R, v);
    c.stroke();
  }
  c.textAlign = 'center';
  for (let i = 60; i <= 100; i += 10) c.fillText(i + '%', x((i * count) / 100), B + 19);
  c.fillText('Translated →', (L + R) / 2, h - 2);
  c.strokeStyle = '#cddbe599';
  c.setLineDash([4, 4]);
  c.strokeRect(
    x(0.68 * count),
    y(0.91 * count),
    x(0.88 * count) - x(0.68 * count),
    y(0.71 * count) - y(0.91 * count),
  );
  c.setLineDash([]);
  function dot(m, r, color, radius) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x(m), y(r), radius, 0, Math.PI * 2);
    c.fill();
  }
  for (const [, onset, , , m, r] of report.scatter) dot(m, r, onset === 0.5 ? '#84e7e24a' : '#ff92644a', 2.3);
  for (const { moved, rotated, onset } of matches)
    dot(moved, rotated, onset === 0.5 ? '#84e7e2' : '#ff9264', 3.3);
  const m = result.metrics;
  const selectedX = x(m.moved);
  $('plotkey').textContent = selectedX >= L ? '◇ Selected' : 'Selected · below 60% travel';
  if (selectedX >= L) {
    c.translate(selectedX, y(m.rotated));
    c.rotate(Math.PI / 4);
    c.lineWidth = 2;
    c.strokeStyle = 'white';
    c.strokeRect(-5, -5, 10, 10);
  }
  canvas.onclick = (event) => {
    const rect = canvas.getBoundingClientRect(),
      px = ((event.clientX - rect.left) * w) / rect.width,
      py = ((event.clientY - rect.top) * h) / rect.height;
    let pick,
      dist = 12;
    for (const row of report.scatter) {
      const d = Math.hypot(px - x(row[4]), py - y(row[5]));
      if (d < dist) {
        pick = row;
        dist = d;
      }
    }
    if (pick) {
      load({ id: pick[0], onset: pick[1], p: pick[2], e: pick[3] });
      document.querySelector('.lab').scrollIntoView();
    }
  };
}
function paint() {
  stop();
  result = scenario(current);
  const q = parameters(current),
    url = new URLSearchParams(q);
  for (const id of controls) $(id).value = q[id];
  const at = matches.findIndex(
    (v) => v.id === q.draw && v.onset === q.onset && v.e === q.eta && v.p === current.p,
  );
  $('customHistory').hidden = !current.world.edits;
  $('match').value = !current.world.edits && current.law === 'combined' && current.mode === 'full' ? at : -1;
  $('walk').href = '/surface/?style=shear&' + url;
  $('frost').href = '/frost/?style=shear&' + url;
  $('paper').href = '/paper/#draw-' + q.draw;
  $('ocean').href =
    '/ocean/?' +
    new URLSearchParams({ ...current.world.input, onset: q.onset, x: 400, y: 121, level: 'ice' });
  const { metrics: m, grid } = result,
    g = grid[4];
  $('lid').textContent = fmt(g.h / 1000) + ' km';
  $('speed').textContent = fmt(g.speed * 100, 2) + ' cm/s';
  $('heat').textContent = fmt((g.q + g.m) * 1000, 2) + ' mW/m²';
  $('exchange').textContent =
    'Center cell · 9° N, 87° E. Current heat exchange contributes ' +
    fmt(g.m * 1000, 2) +
    ' mW/m². Direct drag is ' +
    fmt(g.drag * 1e6, 1) +
    ' µPa. Speed shows the source ocean.';
  for (const [key, value, ok] of [
    ['moved', m.moved / count, m.translation],
    ['range', m.moderate / (m.moved || 1), 2 * m.moderate > m.moved],
    ['turned', m.rotated / count, Math.abs(m.rotated / count - targets.rotated) <= 0.1],
  ]) {
    $(key).textContent = key === 'range' && !m.moved ? '—' : pct(value);
    $(key).className = ok ? 'good' : 'bad';
  }
  $('mean').textContent = m.rotated ? fmt(m.mean) + '°' : '—';
  $('decision').textContent = m.pass ? 'Passes screen' : 'Outside screen';
  $('decision').className = m.pass ? 'good' : 'bad';
  $('angleCheck').textContent =
    '* Mean over all blocks is ' +
    fmt(m.all) +
    '°. Of ' +
    m.rotated +
    ' rotators, ' +
    m.positive +
    ' turn counterclockwise. Magnitude and direction are separate checks.';
  const d = directions(result.blocks, result.motions);
  for (const k of ['inward', 'clockwise']) {
    $(k).textContent = d[k] == null ? '—' : (d[k] > 0 ? '+' : '') + fmt(d[k], 3);
  }
  $('directionnote').textContent =
    'Positive scores follow the reported directions. A score near zero means weak alignment. ' +
    d.margin +
    ' outer and ' +
    d.center +
    ' inner movers contribute.';
  $('warning').textContent = m.extreme
    ? m.extreme +
      ' blocks exceed 10 km or 90°. The model is unreliable here. Only the illustration is capped.'
    : '';
  $('progress').value = 100;
  $('play').textContent = 'Replay';
  draw();
  probe();
  chart();
}
function load(v) {
  $('status').hidden = true;
  current = select(
    worlds,
    new URLSearchParams({ draw: v.id, onset: v.onset, pressure: fractions[v.p], eta: v.e }),
  );
  paint();
}
function option(id, label, value) {
  $(id).add(new Option(label, value));
}
async function init() {
  const data = await Promise.all(['forcing', 'results'].map(async (k) => (await fetch(k + '.json')).json()));
  [worlds, report] = data;
  matches.push(...report.candidates, ...report.extension);
  for (const w of worlds) if (w.onset === 0.5) option('draw', '#' + w.id, w.id);
  fractions.forEach((v) => option('pressure', Math.round(v * 100) + '% of overburden', v));
  viscosities.forEach((v) => option('eta', v.toFixed(2), v));
  option('match', 'Custom comparison', -1);
  $('match').options[0].disabled = true;
  for (const tail of [false, true]) {
    for (const [i, v] of matches.entries())
      if (!!v.extreme === tail)
        option(
          'match',
          '#' +
            v.id +
            ' · ' +
            (v.onset === 0.5 ? 'Early' : 'Late') +
            ' · ' +
            v.e.toFixed(2) +
            ' · ' +
            Math.round(fractions[v.p] * 100) +
            '%' +
            (tail ? ' · extreme' : ''),
          i,
        );
  }
  $('match').onchange = () => {
    const m = matches[+$('match').value];
    if (m) load(m);
  };
  for (const id of controls)
    $(id).onchange = () => {
      const q = new URLSearchParams(controls.map((k) => [k, $(k).value]));
      if (id !== 'draw') for (const [key, v] of Object.entries(current.world.edits || {})) q.set(key, v);
      try {
        current = selectHistory(worlds, q, current.world);
        $('status').hidden = true;
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        $('status').hidden = false;
        $('status').textContent = error.message;
      }
      paint();
    };
  $('progress').oninput = () => {
    stop();
    draw();
  };
  $('play').onclick = () => {
    if (animation) return stop();
    const start = performance.now() - (+$('progress').value === 100 ? 0 : +$('progress').value * 60);
    $('play').textContent = 'Pause';
    function frame(t) {
      $('progress').value = Math.min(100, Math.max(0, (t - start) / 60));
      draw();
      if (t - start >= 6000) stop();
      else animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  };
  for (const id of ['distance', 'rotation', 'region'])
    $(id).onclick = () => {
      layer = id;
      updateLink();
      for (const k of ['distance', 'rotation', 'region']) $(k).setAttribute('aria-pressed', k === layer);
      $('zones').hidden = layer !== 'region';
      $('key').textContent = layer !== 'rotation' ? 'Travel · km' : 'Absolute turn · °';
      $('max').textContent = layer !== 'rotation' ? '5+' : '35+';
      $('caption').textContent =
        (layer === 'distance'
          ? 'Orange arrows trace shifts of at least 0.35 km.'
          : layer === 'region'
            ? 'The circles mark the two zones at the final positions. Arrows show direction only for movers of at least 0.5 km.'
            : 'Orange arcs turn clockwise. Pale arcs turn counterclockwise.') +
        ' Replay interpolates between endpoints. The shapes and paths are hypothetical.';
      draw();
    };
  for (const link of document.querySelectorAll('[data-draw]'))
    link.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      load(matches.find((v) => v.id === +link.dataset.draw && !v.extreme));
      $('region').click();
      document.querySelector('.lab').scrollIntoView();
    };
  $('patch').onclick = (event) => {
    const rect = $('patch').getBoundingClientRect(),
      x = ((event.clientX - rect.left) * 110) / rect.width - 55,
      y = ((event.clientY - rect.top) * 110) / rect.height - 55;
    let best = Infinity;
    locations.forEach(([a, b], i) => {
      const d = Math.hypot(a - x, b - y);
      if (d < best) {
        best = d;
        selected = i;
      }
    });
    probe();
    draw();
  };
  $('patch').onkeydown = (e) => {
    const step = { ArrowUp: 12, ArrowDown: -12, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    selected = (selected + step + count) % count;
    probe();
    draw();
  };
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $('copy').textContent = 'Copied';
    } catch {
      $('copy').textContent = 'Copy address bar';
    }
    setTimeout(() => ($('copy').textContent = 'Copy link'), 1800);
  };
  $('status').hidden = true;
  document.querySelector('.lab').hidden = false;
  const url = new URLSearchParams(location.search);
  try {
    current = selectHistory(worlds, url);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    current = select(worlds, url);
    $('status').hidden = false;
    $('status').textContent = error.message + ' Showing the parent draw.';
  }
  const block = Number(url.get('block'));
  if (Number.isInteger(block) && block >= 1 && block <= count) selected = block - 1;
  paint();
  if (['region', 'rotation'].includes(url.get('layer'))) $(url.get('layer')).click();
  addEventListener('resize', chart);
}
init().catch((e) => {
  $('status').hidden = false;
  $('status').textContent = 'The experiment could not load. Reload the page or download the study below.';
  console.error(e);
});
