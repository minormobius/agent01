/* Paper 1's numbers. text/paper.md carries {{tokens}}; this fills each from the data and writes draft/paper.md, which
   page.mjs renders. Nothing in draft/ is edited by hand.
     data/capacity.json   the runs of ana/dice/tools/capacity.mjs (section 8.1)
     data/retrofit.json   the runs of ana/dice/tools/retrofit.mjs (section 8.2)
     data/accel.json      its control: the pull-away rule with no roundabout
     data/recorded.json   the earlier tables, as recorded from their tools' output, and the model's constants
     figures/2.svg        capacity against conflict spacing (figures/make.mjs, from data/capacity.json)
   node ana/papers/p1/build.mjs           write draft/paper.md and figures/2.svg
   node ana/papers/p1/build.mjs --check   exit 1 if either differs from what the data gives */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { capacityFigure } from './figures/make.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), J = (f) => JSON.parse(readFileSync(join(HERE, 'data', f), 'utf8'));
const CAP = J('capacity.json').runs, RF = J('retrofit.json').runs, ACC = J('accel.json').runs, REC = J('recorded.json');
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => Math.sqrt(a.reduce((x, y) => x + (y - mean(a)) ** 2, 0) / Math.max(1, a.length - 1));
const x2 = (v) => `×${v.toFixed(2)}`, pct = (v) => `${Math.round(100 * v)}%`;
const NAME = { cube: 'cube', diamond: 'diamond', kelvin: 'Kelvin' };

/** Section 8.1: per design, fraction and arrangement, the means over seeds. */
export function capacityRows() {
  const keys = [...new Set(CAP.map((r) => `${r.d}|${r.f}|${r.mode}`))];
  const order = (k) => { const [d, f, m] = k.split('|'); return ['cube', 'diamond', 'kelvin'].indexOf(d) * 10 + +f * 10 + (m === 'even' ? 1 : 0); };
  return keys.sort((a, b) => order(a) - order(b)).map((k) => {
    const rs = CAP.filter((r) => `${r.d}|${r.f}|${r.mode}` === k), [d, f, mode] = k.split('|');
    return { d, f: +f, mode, n: rs.length, cap: mean(rs.map((r) => r.cap)), sd: sd(rs.map((r) => r.cap)), lo: Math.min(...rs.map((r) => r.cap)), hi: Math.max(...rs.map((r) => r.cap)),
      spacing: mean(rs.map((r) => r.perConflict)), conflicts: mean(rs.map((r) => r.conflicts)), detour: mean(rs.map((r) => r.detour)) };
  });
}
const row = (d, f, mode = 'random') => capacityRows().find((r) => r.d === d && r.f === f && r.mode === mode);
/** The pooled correlations over every run, and the partial one with detour held fixed. */
export function correlations() {
  const x = CAP.map((r) => Math.log(r.perConflict)), z = CAP.map((r) => Math.log(r.detour)), y = CAP.map((r) => Math.log(r.cap));
  const corr = (a, b) => { const ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb); };
  const rxy = corr(x, y), rzy = corr(z, y), rxz = corr(x, z);
  return { n: CAP.length, sp: rxy, det: rzy, partial: (rxy - rzy * rxz) / Math.sqrt((1 - rzy ** 2) * (1 - rxz ** 2)) };
}
/** Section 8.2: mean capacity after each round, per design, retrofit and pick. */
export function retrofitCells() {
  const out = {};
  for (const r of RF) { const k = `${r.d}.${r.kind}.${r.pick}`; (out[k] ||= []).push(r); }
  return Object.fromEntries(Object.entries(out).map(([k, rs]) => [k, rs[0].rounds.map((_, i) => ({ count: rs[0].rounds[i].count, cap: mean(rs.map((r) => r.rounds[i].capacity)), seeds: rs.map((r) => r.rounds[i].capacity) }))]));
}
function tableMd(head, rows) { return [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n'); }

export function tokens() {
  const t = {};
  for (const [k, v] of Object.entries(REC.values)) t[`v.${k}`] = typeof v === 'number' ? v.toLocaleString('en-US') : String(v);
  for (const d of ['cube', 'diamond', 'kelvin']) for (const f of [0, 0.25, 0.5]) { const r = row(d, f), p = Math.round(f * 100);
    t[`cap.${d}.${p}`] = x2(r.cap); t[`sp.${d}.${p}`] = r.spacing.toFixed(0); t[`det.${d}.${p}`] = r.detour.toFixed(2); t[`conf.${d}.${p}`] = r.conflicts.toFixed(1); }
  const c0 = row('cube', 0), c50 = row('cube', 0.5);
  const route = (r) => mean(CAP.filter((x) => x.d === r.d && x.f === r.f && x.mode === r.mode).map((x) => x.perConflict * (x.conflicts + 1)));
  t['route.cube.50'] = pct(route(c50) / route(c0) - 1); t['drop.cube.50'] = pct(1 - c50.cap / c0.cap);
  const cr = correlations(); t['corr.n'] = String(cr.n); t['corr.sp'] = cr.sp.toFixed(2); t['corr.det'] = cr.det.toFixed(2); t['corr.partial'] = cr.partial.toFixed(2);
  const rc = retrofitCells(), at = (k, count) => rc[k].find((c) => c.count === count).cap;
  t['rf.cube.bridge.need.24'] = x2(at('cube.bridge.need', 24)); t['rf.cube.bridge.random.24'] = x2(at('cube.bridge.random', 24));
  t['rf.cube.ring.none'] = x2(at('cube.ring.need', 0)); t['rf.cube.ring.need.2'] = x2(at('cube.ring.need', 2));
  const acc = (d) => ACC.filter((r) => r.d === d).map((r) => r.rounds[0].capacity);
  t['accel.cube'] = acc('cube').every((v) => Math.abs(v - acc('cube')[0]) < 1e-9) ? `${x2(acc('cube')[0])} on both seeds` : acc('cube').map(x2).join(' and ');
  t['accel.diamond'] = acc('diamond').map(x2).join(' and ');
  // tables
  for (const [k, tb] of Object.entries(REC.tables)) t[`table:${k}`] = tableMd(tb.head, tb.rows);
  t['table:capacity'] = tableMd(['design', 'bridged', 'capacity', 'm per junction', 'junctions a trip', 'detour'],
    capacityRows().map((r) => [NAME[r.d], r.f ? `${Math.round(r.f * 100)}% ${r.mode === 'even' ? 'even' : 'random'}` : 'none', r.cap < 0.27 && r.sd < 0.02 ? `≤ ${x2(r.cap)}` : `${x2(r.cap)} ± ${r.sd.toFixed(2)}`, `${r.spacing.toFixed(0)} m`, r.conflicts.toFixed(1), r.detour.toFixed(2)]));
  const counts = rc['cube.bridge.need'].map((c) => c.count);
  const rfRows = [];
  for (const d of ['cube', 'diamond']) for (const kind of ['bridge', 'ring']) {
    const need = rc[`${d}.${kind}.need`], rnd = rc[`${d}.${kind}.random`];
    rfRows.push([`${NAME[d]}, ${kind === 'bridge' ? 'bridges' : 'roundabouts'}`, x2(need[0].cap), ...counts.slice(1).map((c, i) => `${x2(need[i + 1].cap)} / ${x2(rnd[i + 1].cap)}`)]);
  }
  // the junction maps (live/bake.mjs): one figure of panels each; a panel is a picture that wakes into the live view
  const jd = join(HERE, 'live/data'), panels = readdirSync(jd).map((f) => JSON.parse(readFileSync(join(jd, f), 'utf8')));
  for (const n of [...new Set(panels.map((p) => p.figure))]) {
    const ps = panels.filter((p) => p.figure === n).sort((a, b) => a.panel - b.panel), cols = ps.length === 4 ? 2 : Math.min(3, ps.length);
    const html = ps.map((p, i) => `<div class="pan"><img src="../figures/j-${p.id}.webp" alt="${p.label}" width="1000" height="1000" loading="lazy" data-live="../live/?s=${p.id}&amp;embed"><span>(${'abcd'[i]}) ${p.label}</span></div>`).join('');
    t[`jfig:${n}`] = `<figure id="fig-${n}" class="jfig">\n<div class="pans" style="--cols:${cols}${ps.length === 1 ? ';max-width:55%;margin:0 auto' : ''}">${html}</div>\n<figcaption>\n`;
  }
  t['/jfig'] = '\n<span class="tap">Tap a panel to turn it.</span></figcaption>\n</figure>';
  t['table:retrofit'] = tableMd(['design, retrofit', 'none', ...counts.slice(1).map((c) => `worst ${c} / random ${c}`)], rfRows);
  return t;
}
export function fill(src, t = tokens()) {
  return src.replace(/\{\{([^}]+)\}\}/g, (m, k) => { if (!(k in t)) throw new Error(`no token ${k}`); return t[k]; });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = '<!-- Generated by ana/papers/p1/build.mjs from text/paper.md and data/: do not edit. -->\n' + fill(readFileSync(join(HERE, 'text/paper.md'), 'utf8'));
  const fig = capacityFigure(capacityRows().filter((r) => r.mode === 'random'));
  const files = [[join(HERE, 'draft/paper.md'), out], [join(HERE, 'figures/2.svg'), fig]];
  if (process.argv.includes('--check')) { const bad = files.filter(([f, s]) => !existsSync(f) || readFileSync(f, 'utf8') !== s); if (bad.length) { console.error(`papers/p1 stale: ${bad.map(([f]) => f).join(', ')}`); process.exit(1); } console.log('papers/p1: current'); }
  else { mkdirSync(join(HERE, 'draft'), { recursive: true }); for (const [f, s] of files) { writeFileSync(f, s); console.log(`wrote ${f.slice(HERE.length + 1)}`); } }
}
