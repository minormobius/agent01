import { elasticOptions, fraction, halfWave, rhoIce, rhoWater } from './flexure.mjs';

// Analytic single-wave example. The map itself uses the full grid operator.
export function plateGuide(current, change) {
  const $ = (id) => document.getElementById(id);
  const el = $('guideTe'),
    slider = $('waveKm'),
    panel = $('plateGuide');
  for (const te of elasticOptions) el.append(new Option(te ? te + ' km' : 'Free', te));
  const free = 1000 * (1 - rhoIce / rhoWater);
  function plot() {
    const w = +slider.value,
      te = +el.value;
    const h = free * fraction(te, w);
    $('waveLabel').textContent = w + ' km';
    $('rise').textContent = '+' + h.toFixed(1) + ' m';
    $('sink').textContent = '−' + (1000 - h).toFixed(1) + ' m';
    $('waveText').textContent = te
      ? 'Half the floating rise at a wavelength of ' +
        halfWave(te).toFixed(1) +
        ' km. Shorter features bend the plate less.'
      : 'Without bending strength, every wavelength gets the full floating rise.';
    // The axes for the two boundaries have different vertical exaggerations.
    const points = Array.from({ length: 241 }, (_, i) => [i * 2, Math.cos(((i - 120) * 2 * Math.PI) / 240)]);
    function line(origin, scale) {
      return points.map(([x, c], i) => (i ? 'L' : 'M') + x + ',' + (origin - scale * c).toFixed(2)).join('');
    }
    const top = line(54, h * 0.39),
      bottom = line(140, -(1000 - h) * 0.029);
    $('freeLine').setAttribute('d', line(54, free * 0.39));
    $('iceLine').setAttribute('d', top);
    $('baseLine').setAttribute('d', bottom);
    $('iceBody').setAttribute(
      'd',
      top +
        ' ' +
        points
          .slice()
          .reverse()
          .map(([x, c]) => 'L' + x + ',' + (140 + 0.029 * (1000 - h) * c).toFixed(2))
          .join('') +
        ' Z',
    );
    $('waterBody').setAttribute('d', bottom + ' L480,192 L0,192 Z');
  }
  el.onchange = () => {
    change(+el.value);
    plot();
  };
  slider.oninput = plot;
  $('closePlate').onclick = () => panel.close();
  panel.onclick = (e) => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) panel.close();
  };
  return () => {
    el.value = current();
    plot();
    panel.showModal();
    panel.scrollTop = 0;
  };
}
