import { history, snapshot } from '../snapshot.mjs';
import { meals } from './food.mjs';
import { replay } from '../../case.mjs';
let state,
  sim,
  key,
  order = [],
  busy = false,
  tubes;
function grow() {
  const i = order.shift();
  if (i === undefined) {
    busy = false;
    return;
  }
  busy = true;
  if (!tubes.has(i)) {
    tubes.add(i);
    const s = state.sites[i];
    if (s.strain >= 0)
      try {
        const { bands, links, mm } = replay(s);
        self.postMessage({ type: 'tube', i, bands, links, mm });
      } catch (e) {
        self.postMessage({ type: 'missing', i });
      }
  }
  setTimeout(grow, 12);
}
self.onmessage = ({ data: m }) => {
  try {
    if (m.type === 'focus') {
      const t = state.sites[m.i];
      order.sort((i, j) => distance(i) - distance(j));
      function distance(i) {
        let s = state.sites[i];
        return Math.hypot(s.x - t.x, s.z - t.z);
      }
      return;
    }
    const k = [m.layout, m.year, m.balanced].join('/');
    const changed = k !== key;
    if (changed) {
      sim = history(m);
      key = k;
      tubes = new Set();
    }
    state = snapshot(sim, m);
    const { p, r, sites } = state;
    const { nx, ny, dx } = p.grid;
    self.postMessage({
      type: 'frame',
      id: m.id,
      sites,
      nx,
      ny,
      dx,
      profiles: r.profiles,
      U: r.field.U,
      V: r.field.V,
      plumes: r.lids,
    });
    if (changed) {
      const a = sites[m.i];
      order = sites.map((s) => s.i).sort((i, j) => dist(i) - dist(j));
      function dist(i) {
        return Math.hypot(a.x - sites[i].x, a.z - sites[i].z);
      }
      if (!busy) grow();
    }
    const food = meals(state);
    self.postMessage(
      { type: 'food', id: m.id, food },
      food.pulses.map((f) => f.density.buffer),
    );
  } catch (e) {
    self.postMessage({ type: 'error', error: String(e) });
  }
};
