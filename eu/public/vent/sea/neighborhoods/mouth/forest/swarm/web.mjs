// Annual source data, quarterly ledgers. All live carbon and litter in g C.
// Krill are one-gram wet equivalents. Oxygen is charged in g O2.
import catalog from '../migration/sources.mjs';
import { ration, move, assimilation, carbon, loss, yieldC } from '../../../../../field/grazing.mjs';
export { catalog };
const { min, max, abs } = Math;
export const sum = (a) => a.reduce((s, n) => s + n, 0);
const gas = 1.428 / 0.48,
  diet = ration(2);
export const defaults = {
  web: 'linked',
  oxygen: 1,
  access: 0.75,
  pressure: 0.125,
  shock: 'food',
  drop: 0.5,
  length: 2,
  bridge: 0.45,
  refuge: 0.15,
  priority: 1,
};
export function field(source, config = {}) {
  const o = { ...defaults, ...config };
  const C = source.nodes.map((n) => n[0] / 4),
    O = source.nodes.map((n) => (n[1] * o.oxygen) / 4);
  const caps = C.map((c, i) => min((c * o.access) / diet.food, O[i] / diet.gas));
  return {
    o,
    source,
    C,
    O,
    caps,
    K: caps.map((x) => (2000 * x) / (sum(caps) || 1)),
    L: C.map(() => 0),
    D: C.map((c) => (o.web === 'chain' ? 0 : 0.01 * c)),
    allow: [],
    spare: [],
  };
}
// Reserve a fraction of the post-growth stock for all hunters together.
// D is a detritivore guild, L is settled particulate carbon.
export function grow(t, hit = false) {
  const { o, L, D, K } = t,
    keep = hit ? 1 - o.drop : 1;
  const arriving = move(K, t.caps, 0.35);
  const b = {
    direct: 0,
    scavenged: 0,
    via: 0,
    live: 0,
    film: 0,
    litter: 0,
    respired: 0,
    shed: 0,
    unused: 0,
    source: 0,
    buried: 0,
    oxygen: 0,
    filmGas: 0,
    error: 0,
  };
  for (let i = 0; i < K.length; i++) {
    const start = arriving[i] * carbon + L[i] + D[i];
    const c = t.C[i] * keep;
    let left = (t.O[i] * (o.shock === 'vent' ? keep : 1)) / gas;
    const gas0 = left,
      first = left * o.priority;
    // Consume mature litter before receiving this quarter's new waste.
    const waste = min(L[i], (4 * D[i] * L[i]) / (L[i] + 0.45 * t.C[i] || 1), first / 0.25);
    const upkeep = min(0.2 * D[i], max(0, first - 0.25 * waste));
    const spent = 0.25 * waste + upkeep;
    left = max(0, left - spent);
    const turnover = 0.18 * D[i] + (0.2 * D[i] - upkeep);
    D[i] += 0.25 * waste - upkeep - turnover;
    L[i] += turnover - 0.5 * waste;
    // Prefer fresh carbon. Only switch when direct food cannot fund full growth.
    const n = arriving[i],
      need = (diet.respiration * n) / 4,
      maxEat = (n * carbon * 0.05 * 365) / 4;
    const target = (need + (n * carbon) / (4 * yieldC)) / assimilation;
    const fresh = c * o.access;
    const alternative =
      o.web === 'linked'
        ? min((o.bridge * D[i] * D[i]) / (D[i] + o.refuge * t.C[i] || 1), max(0, target - fresh))
        : 0;
    const offered = assimilation * min(maxEat, fresh + alternative);
    const met = min(offered, need, left);
    const build =
      met < need ? 0 : min(offered - met, (left - met) / (1 - yieldC), (n * carbon) / (4 * yieldC));
    const gain = build * yieldC,
      resp = met + build - gain;
    const bite = (met + build) / assimilation,
      via = min(alternative, max(0, bite - fresh)),
      direct = bite - via;
    const death = n * carbon * (1 - (1 - loss / 4) * (need ? met / need : 0));
    K[i] = max(0, n + (gain - death) / carbon);
    D[i] -= via;
    const shed = death + bite * (1 - assimilation);
    L[i] += c - direct + shed;
    // Extinct local scavengers become litter. No regrowth from numerical dust.
    if (D[i] < 1e-6) {
      L[i] += D[i];
      D[i] = 0;
    }
    const buried = 0.25 * L[i];
    L[i] -= buried;
    t.spare[i] = max(0, left - resp) * gas;
    t.allow[i] = min(o.pressure * K[i], t.spare[i] / (carbon * assimilation * gas));
    const error = abs(start + c - K[i] * carbon - D[i] - L[i] - buried - spent - resp);
    if (!(
      error < 1e-6 &&
      L[i] >= -1e-8 &&
      D[i] >= -1e-8 &&
      via <= alternative + 1e-7 &&
      spent + resp <= gas0 + 1e-7
    ))
      throw Error(
        'Web inventory ' +
          JSON.stringify({
            i,
            error,
            c,
            via,
            alternative,
            left,
            l: L[i],
            d: D[i],
            spent,
            resp,
            gas0,
            waste,
            n,
          }),
      );
    b.error = max(error, b.error);
    b.source += c;
    b.film += D[i];
    b.litter += L[i];
    b.live += K[i];
    b.respired += resp;
    b.buried += buried;
    b.via += via;
    b.direct += direct;
    b.shed += shed;
    b.unused += c - direct;
    b.scavenged += waste;
    b.filmGas += spent * gas;
    b.oxygen += gas0 * gas;
  }
  b.allowed = sum(t.allow);
  b.spare = sum(t.spare);
  return b;
}
export function remove(t, grams) {
  const allowed = sum(t.allow);
  if (!(grams >= 0 && grams <= allowed + 1e-6)) throw Error('Catch exceeds allowance');
  const frac = allowed ? min(1, grams / allowed) : 0;
  for (let i = 0; i < t.K.length; i++) {
    const take = frac * t.allow[i];
    t.K[i] -= take;
    t.allow[i] -= take;
    t.spare[i] -= take * carbon * assimilation * gas;
    if (!(t.K[i] >= -1e-6 && t.spare[i] >= -1e-6)) throw Error('Prey or oxygen overdraw');
  }
}
export function warm(source, o, harvest = false, quarters = 400) {
  const t = field(source, o);
  for (let j = 0; j < quarters; j++) {
    const r = grow(t);
    if (harvest && j >= quarters / 2) remove(t, r.allowed);
  }
  return t;
}
export const onset = 8;
export function recovery(source, options = {}) {
  const o = { ...defaults, ...options };
  const t = warm(source, o, true, 800),
    reference = structuredClone(t),
    rows = [];
  let worst = 1,
    debt = 0,
    via = 0;
  for (let q = 0; q < onset + o.length + 60; q++) {
    const hit = q >= onset && q < onset + o.length;
    const b = grow(t, hit),
      control = grow(reference);
    remove(t, b.allowed);
    remove(reference, control.allowed);
    const ratio = control.live ? b.live / control.live : 0;
    if (q >= onset) {
      worst = min(worst, ratio);
      debt += max(0, control.live - b.live) / 4000;
      if (hit) via += b.via;
    }
    rows.push({ ...b, q, hit, ratio, base: control.live, control: control.allowed });
  }
  const restored = rows
    .slice(onset + o.length)
    .findIndex((r, i, a) => i + 3 < a.length && a.slice(i, i + 4).every((p) => abs(p.ratio - 1) <= 0.05));
  return {
    rows,
    via,
    worst,
    debt,
    baseline: rows[onset - 1].live,
    recovery: restored >= 0 ? restored + 1 : null,
  };
}
