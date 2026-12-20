import { tile, palette } from './plot.mjs';
// The controls select paired precomputed maps. Keep the palette and the
// probe coordinates fixed when moving between experiments.
const $ = (id) => document.getElementById(id);
const clamp = (x, m) => Math.min(m, Math.max(0, x));
const fmt = (x) => (x < 0.0001 ? x.toExponential(1) : x.toPrecision(3));
async function start() {
  const get = async (name) => {
    const res = await fetch(name);
    if (!res.ok) throw Error('Could not load ' + name);
    return name.endsWith('.bin') ? res.arrayBuffer() : res.json();
  };
  const [{ span: n, cases }, data] = await Promise.all([get('trace.json'), get('loss.bin')]);
  if (data.byteLength !== n * n * cases.length * 4) throw Error('Unexpected map size');
  const results = cases.map((c, i) => ({ ...c, values: new Float32Array(data, i * n * n * 4, n * n) }));
  const maps = [$('smooth'), $('shear')],
    params = new URLSearchParams(location.search);
  for (const key of ['seed', 'ir', 'heat']) {
    const input = $(key);
    if ([...input.options].some((o) => o.value === params.get(key))) input.value = params.get(key);
    input.onchange = change;
  }
  $('bar').style.background = 'linear-gradient(90deg,' + palette.join(',') + ')';
  const mid = (n - 1) / 2;
  let k = /^\d+$/.test(params.get('cell')) ? clamp(+params.get('cell'), n * n - 1) : 1725;
  let pair;
  function paint() {
    const x = k % n,
      y = Math.floor(k / n);
    maps.forEach((canvas, i) => {
      const ctx = canvas.getContext('2d'),
        s = canvas.width / n;
      ctx.drawImage(pair[i].tile, 0, 0, canvas.width, canvas.height);
      ctx.beginPath();
      ctx.arc((x + 0.5) * s, (y + 0.5) * s, 14, 0, Math.PI * 2);
      ctx.strokeStyle = '#031829';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    $('pin').textContent =
      'Cell ' +
      k +
      ' · ' +
      Math.abs(x - mid) * 2 +
      ' m ' +
      (x >= mid ? 'E' : 'W') +
      ' · ' +
      Math.abs(y - mid) * 2 +
      ' m ' +
      (y <= mid ? 'N' : 'S');
    $('reading').textContent = pair.map((c) => fmt(c.values[k])).join(' → ') + ' µm/yr';
    $('open').href =
      '/frost/?' +
      new URLSearchParams({
        draw: 110,
        style: 'shear',
        layer: 'loss',
        cell: k,
        seed: pair[1].seed,
        heat: pair[1].heat,
      });
  }
  function remember() {
    const q = new URLSearchParams({ seed: $('seed').value, heat: $('heat').value, ir: $('ir').value, cell: k });
    history.replaceState(null, '', '?' + q + location.hash);
  }
  function change(e) {
    const ref = $('heat').value === 'default',
      ir = +$('ir').value,
      seed = +$('seed').value;
    pair = ['smooth', 'shear'].map((style) =>
      results.find(
        (c) =>
          c.style === style &&
          (style === 'smooth' || c.seed === seed) &&
          c.infrared === ir &&
          (c.heat === 0.05) === ref,
      ),
    );
    pair.forEach((c, i) => {
      c.tile ??= tile(c.values, n);
      $('m' + i).textContent = c.meanLoss.toFixed(4) + ' µm/yr';
    });
    const pct = 100 * (pair[1].meanLoss / pair[0].meanLoss - 1);
    $('effect').textContent = (pct > 0 ? '+' : '−') + Math.abs(pct).toFixed(1) + '%';
    $('effect').style.color = pct > 0 ? 'var(--warm)' : 'var(--mint)';
    $('result').textContent =
      'The ridged landscape releases ' +
      (pct > 0 ? 'more' : 'less') +
      ' water on average. Terrain blocks ' +
      (pair[1].meanShade * 100).toFixed(1) +
      '% of daylight there, compared with ' +
      (pair[0].meanShade * 100).toFixed(1) +
      '% on the smooth survey.';
    $('open').textContent =
      ir === 1 ? 'Inspect the ridges in Frost & shadow →' : 'Open the same point with full infrared heating →';
    paint();
    if (e) remember();
  }
  for (const canvas of maps) {
    canvas.onclick = (e) => {
      const box = canvas.getBoundingClientRect();
      k =
        clamp(Math.floor((n * (e.clientY - box.top)) / box.height), n - 1) * n +
        clamp(Math.floor((n * (e.clientX - box.left)) / box.width), n - 1);
      paint();
      remember();
    };
    canvas.onkeydown = (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      k = clamp(Math.floor(k / n) + d[1], n - 1) * n + clamp((k % n) + d[0], n - 1);
      paint();
      remember();
    };
  }
  change();
  $('static').hidden = true;
  $('interactive').hidden = $('controls').hidden = false;
}
start().catch((e) => {
  console.error(e);
  $('error').hidden = false;
});
