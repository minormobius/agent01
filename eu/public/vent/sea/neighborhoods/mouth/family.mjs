import { rounds } from './selection.mjs';
import { traits } from './radial.mjs';
const $ = (id) => document.getElementById(id);
const say = (id, s) => ($(id).textContent = s);
const grams = (x) => x.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' g';
// A generation is one column. Keep the actual parent indices, including
// self crosses, immigrants, elite copies and ties in carbon balance.
function pedigree(history, G, I) {
  const family = new Set(),
    lines = [],
    nodes = [];
  function trace(g, i) {
    if (family.has(10 * g + i)) return;
    family.add(10 * g + i);
    for (const parent of history[g].population[i].parents) trace(g - 1, parent);
  }
  trace(G, I);
  const max = Math.max(0.001, ...history.map((h) => h.population[h.best].score));
  for (const { gen: g, population, best } of history) {
    population.forEach(({ score, parents }, i) => {
      const relative = family.has(10 * g + i);
      for (const p of parents) {
        const y = i * 24 + 12,
          from = p * 24 + 12,
          x = g * 32 + 16;
        const path =
          '<path d="M' +
          (x - 32) +
          ' ' +
          from +
          ' C' +
          (x - 16) +
          ' ' +
          from +
          ' ' +
          (x - 16) +
          ' ' +
          y +
          ' ' +
          x +
          ' ' +
          y +
          '" stroke="' +
          (relative ? '#72d5ba' : '#24424c') +
          '"/>';
        if (relative) lines.push(path);
        else lines.unshift(path);
      }
      const label =
        'Generation ' + (g + 1) + ', colony ' + (i + 1) + ', ' + grams(score) + ' C at three years';
      const cls = [
        relative ? 'relative' : '',
        g === G && i === I ? 'selected' : '',
        best === i ? 'first' : '',
      ].join(' ');
      nodes.push(
        '<button data-g="' +
          g +
          '" data-i="' +
          i +
          '" title="' +
          label +
          '" aria-label="' +
          label +
          '" class="' +
          cls +
          '" style="grid-column:' +
          (1 + g) +
          ';grid-row:' +
          (1 + i) +
          ';--size:' +
          (5 + 8 * Math.sqrt(score / max)) +
          'px"></button>',
      );
    });
  }
  const board = $('population'),
    focus = board.contains(document.activeElement);
  board.innerHTML =
    '<svg viewBox="0 0 288 216" preserveAspectRatio="none" fill="none" aria-hidden="true">' +
    lines.join('') +
    '</svg>' +
    nodes.join('');
  if (focus) board.querySelector('.selected').focus({ preventScroll: true });
  const member = history[G].population[I];
  say('rank', 'Gen ' + (G + 1) + ' · #' + (I + 1) + ' · ' + grams(member.score) + ' at 3 yr');
  const last = history.at(-1);
  const initial = history[0].population[history[0].best].score,
    final = last.population[last.best].score;
  say(
    'caption',
    final === initial && last.gen === rounds - 1
      ? 'No gain over the best founder. Try another spring or current.'
      : 'Best at 3 yr · ' +
          grams(initial) +
          ' → ' +
          grams(final) +
          '. Tap a dot to trace its ancestry. Gold marks each generation’s best.',
  );
}
export function family(settings, render, site) {
  const q = new URLSearchParams(location.search);
  let seed = /^\d{1,9}$/.test(q.get('seed')) ? +q.get('seed') : 976;
  let history = [],
    worker,
    follow = true,
    ancestor;
  function stop() {
    worker?.terminate();
    worker = null;
    $('breed').disabled = false;
  }
  function reset() {
    stop();
    history = [];
    $('pedigree').hidden = true;
    $('population').replaceChildren();
    $('slice').value = 0;
  }
  function select(g, i) {
    settings.genes = history[g].population[i].genes;
    $('slice').value = 0;
    pedigree(history, g, i);
    render();
  }
  function leader() {
    const last = history.at(-1);
    follow = true;
    if (last) select(last.gen, last.best);
  }
  $('winner').onclick = leader;
  $('population').onclick = (e) => {
    const { g, i } = e.target.dataset;
    if (g === undefined) return;
    follow = false;
    select(+g, +i);
  };
  $('slice').oninput = render;
  function start(parent = null) {
    const s = site();
    if (!s || s.strain < 0) return;
    reset();
    follow = true;
    ancestor = parent;
    settings.form = 'evolve';
    if (settings.mode === 'bare') $('goal').value = 100;
    settings.mode = 'collar';
    const options = {
      weather: $('current').value,
      head: +$('pressure').value,
      goal: +$('goal').value / 100,
      efficiency: +$('uptake').value / 100,
    };
    const run = (worker = new Worker(new URL('./evolve.mjs', import.meta.url), { type: 'module' }));
    run.onmessage = ({ data }) => {
      if (run !== worker) return;
      history.push(data);
      $('pedigree').hidden = false;
      if (history.length === rounds) stop();
      if (follow) leader();
      else {
        const current = $('population').querySelector('.selected');
        pedigree(history, +current.dataset.g, +current.dataset.i);
        render();
      }
    };
    run.onerror = () => {
      if (worker !== run) return;
      stop();
      render();
      say('runLabel', 'Run interrupted');
    };
    run.postMessage({ s, seed, options, parent });
    render();
  }
  $('breed').onclick = () => {
    if (worker) {
      stop();
      render();
    } else {
      const parent = settings.form === 'evolve' ? settings.genes : null;
      if (parent) seed++;
      start(parent);
    }
  };
  $('reroll').onclick = () => {
    seed++;
    start();
  };
  function update(f) {
    const evolved = settings.form === 'evolve';
    const vacant = site().strain < 0;
    $('breed').disabled = vacant;
    $('restore').hidden = evolved || !settings.genes;
    $('pedigree').hidden = !evolved || !history.length;
    if (evolved && history.length) {
      const params = new URL($('dive').href).searchParams;
      params.delete('mouth');
      params.delete('genes');
      params.set('seed', seed);
      if (ancestor) params.set('parent', ancestor);
      $('rebuild').href = '?' + params;
    }
    $('reroll').hidden = !evolved || vacant;
    $('asymmetry').hidden = evolved;
    $('growthRule').hidden = !evolved;
    $('crossSection').hidden = true;
    say('breed', worker ? 'Stop' : evolved ? 'Breed on' : 'Evolve roots');
    say(
      'runLabel',
      vacant
        ? 'Vacant spring'
        : !evolved
          ? '9 generations · 3 yr score'
          : worker
            ? 'Gen ' + history.length + ' / ' + rounds
            : history.length
              ? 'Seed ' + seed
              : 'Saved form',
    );
    if (!evolved) return;
    const t = traits(settings.genes);
    const tree = f.tree;
    const duct = t.fork
      ? 'Fork target ' + (t.stem + 72) + ' mm'
      : t.flare
        ? 'Flaring ducts'
        : 'Straight ducts';
    say(
      'growthRule',
      (tree?.buds || 0) +
        ' shoots · ' +
        (tree?.levels || 0) +
        ' tiers · ' +
        (tree?.bridges || 0) +
        ' bridges. ' +
        duct +
        ' · ' +
        t.spacing +
        ' mm between tiers.',
    );
    if (!tree?.buds) return;
    const origins = [...new Set(tree.edges.filter((e) => e.kind === 'root').map((e) => e.origin))].sort(
      (a, b) => a - b,
    );
    $('crossSection').hidden = origins.length < 2;
    $('slice').max = origins.length;
    const index = +$('slice').value;
    const height = origins[index - 1];
    say('sliceHeight', index ? height.toFixed(1) + ' mm' : 'All');
    return height;
  }
  $('restore').onclick = () => {
    settings.form = 'evolve';
    if (settings.mode === 'bare') {
      settings.mode = 'collar';
      $('goal').value = 100;
    }
    render();
  };
  return { reset, start, update, stop };
}
