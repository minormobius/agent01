import { controls } from '../evolution/history.mjs';
import { editable, historyWorld, worldParams } from '../ice/history.mjs';

const $ = (id) => document.getElementById(id);
export function differentIndex(count, current, random = Math.random) {
  const n = Math.floor(random() * (count - 1));
  return n >= current ? n + 1 : n;
}
export function summary(frames) {
  const end = frames.at(-1);
  const depths = frames.filter((f) => f.time % 25 === 0).map((f) => [f.ice, f.ocean]);
  // Present-day screen from papers/evolution/ensemble.mjs, for this arm only.
  const passes = end.ocean > 0 && end.ice >= 19 && end.ice <= 39 && Math.abs(end.moment - 0.3547) <= 0.0024;
  return { depths, passes };
}
function chart({ depths }, onset) {
  const [ice, water] = depths.at(-1);
  $('todayIce').textContent = 'Ice ' + ice.toFixed(1) + ' km';
  $('todayWater').textContent = 'Ocean ' + water.toFixed(1) + ' km';
  $('tideTime').textContent = 'Tides at ' + onset.toFixed(1) + ' Gyr';
  const peak = Math.max(...depths.map(([i, w]) => i + w));
  const x = (300 * onset) / 4.5;
  $('onsetMarker').setAttribute('d', 'M' + x + ' 0V64');
  // Depth increases downward. Ice covers water, and the unfilled part is rock.
  for (const id of ['waterArea', 'iceArea']) {
    const edge = depths.map(
      ([i, w], k) =>
        ((300 * k) / (depths.length - 1)).toFixed(1) +
        ' ' +
        ((64 * (id === 'iceArea' ? i : i + w)) / peak).toFixed(2),
    );
    $(id).setAttribute('d', 'M0 0L' + edge.join(' ') + 'L300 0Z');
  }
}

export function historyEditor(worlds, params, change) {
  const ids = worlds.filter((w) => w.onset === 0.5).map((w) => w.id);
  for (const id of ids) $('draw').append(new Option('#' + id, id));
  const sliders = editable.map((key) => {
    const [title, unit, min, max, step] = controls[key];
    const label = document.createElement('label'),
      output = document.createElement('output'),
      input = document.createElement('input');
    Object.assign(input, { type: 'range', min, max, step, id: 'history-' + key, title });
    label.htmlFor = input.id;
    label.append(title, output);
    $('historyInputs').append(label, input);
    input.oninput = () => {
      output.textContent = input.value + ' ' + unit;
    };
    input.onchange = () => edit({ [key]: +input.value });
    return [key, input];
  });
  const entries = [];
  let index = -1,
    current,
    pendingIndex,
    error = '';
  function choose(q, target = null, message = '') {
    current = historyWorld(worlds, q);
    pendingIndex = target;
    error = message;
    $('historyNotice').style.visibility = 'hidden';
    $('draw').value = current.id;
    $('onset').value = current.onset;
    $('worldName').textContent =
      (current.edits ? 'Edited ' : '') +
      '#' +
      current.id +
      ' · ' +
      (current.onset === 0.5 ? 'Early' : 'Late');
    $('reliefSeed').value = current.input.seed;
    for (const [key, input] of sliders) {
      input.value = current.input[key];
      input.oninput();
    }
    $('historyBack').disabled = $('historyForward').disabled = true;
    $('reroll').disabled = false;
    $('revertHistory').disabled = !current.edits;
    $('resetHistory').disabled = current.id === 110 && current.onset === 0.5 && !current.edits;
    $('waterHistory').style.visibility = 'hidden';
    $('openHistory').href = '/evolution/?' + new URLSearchParams({ ...current.input, onset: current.onset });
    change(current);
  }
  function edit(values) {
    choose({ ...worldParams(current), ...values });
  }
  $('historyToggle').disabled = $('historyHome').disabled = false;
  $('draw').onchange = () => choose({ draw: +$('draw').value, onset: current.onset });
  $('onset').onchange = () => edit({ onset: +$('onset').value });
  $('reroll').onclick = () =>
    choose({ draw: ids[differentIndex(ids.length, ids.indexOf(current.id))], onset: current.onset });
  $('rerollRelief').onclick = () => edit({ reliefSeed: differentIndex(1000000, current.input.seed) });
  $('reliefSeed').onchange = () => {
    const seed = $('reliefSeed');
    if (!seed.value || !seed.validity.valid) seed.value = current.input.seed;
    else edit({ reliefSeed: +seed.value });
  };
  $('revertHistory').onclick = () => choose({ draw: current.id, onset: current.onset });
  $('resetHistory').onclick = () => choose({ draw: 110, onset: 0.5 });
  $('historyBack').onclick = () => choose(entries[index - 1], index - 1);
  $('historyForward').onclick = () => choose(entries[index + 1], index + 1);
  choose(Object.fromEntries(params));
  return {
    reject() {
      // A dry endpoint cannot drive the floating shell. Keep the prior map
      // and do not add a failed edit to the undo list.
      const fallback = entries[index] ?? { draw: current.id, onset: current.onset };
      const message =
        'Less than 1 km of ocean today. Restored ' + (index < 0 ? 'the parent draw.' : 'the last wet map.');
      choose(fallback, index < 0 ? null : index, message);
      return message;
    },
    accept(data) {
      const q = worldParams(current);
      if (pendingIndex != null) index = pendingIndex;
      else if (JSON.stringify(entries[index]) !== JSON.stringify(q)) {
        entries.splice(index + 1, Infinity, q);
        if (entries.length > 50) entries.shift();
        index = entries.length - 1;
      }
      $('historyBack').disabled = index <= 0;
      $('historyForward').disabled = index === entries.length - 1;
      chart(data, current.onset);
      $('waterHistory').style.visibility = '';
      const notice = error || (data.passes ? '' : 'Outside the paper’s ice or inertia range.');
      $('historyNotice').textContent = notice;
      $('historyNotice').hidden = !notice;
      $('historyNotice').style.visibility = '';
    },
  };
}
