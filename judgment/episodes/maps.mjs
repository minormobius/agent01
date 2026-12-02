// maps.mjs — maps of the sites, drawn from the public scene table (judgment/scene/data.json).
//
//   node maps.mjs          # writes judgment/maps/index.html
//
// One map with choosable axes of merit (craft, pop, critic, talk, endurance, commitment, advocacy,
// leverage, time). Every axis except time is a percentile among sites launched the same month, so the
// year's rise in skill and model capability doesn't tilt any map. Hubs (folders holding other posted
// sites) are kept off the plot and listed. Zoom (wheel, pinch, buttons), pan (drag), and export (PNG,
// SVG, CSV of the plotted points). The view is in the URL (?x=craft&y=pop), so a map can be linked.
// Reads only the published table: no private data, so it can be rebuilt at any time.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const HERE = new URL('.', import.meta.url).pathname;
const SCENE = JSON.parse(readFileSync(join(HERE, '..', 'scene', 'data.json'), 'utf8'));
const DEST = join(HERE, '..', 'maps');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const hubs = SCENE.rows.filter((r) => r.hub);
const rows = SCENE.rows.filter((r) => !r.hub && r.first_post >= '2026-02').map((r) => ({
  n: r.site, k: r.key, u: r.url, m: r.first_post.slice(0, 7), d0: r.first_post, e: r.era,
  dv: r.depth_vintage, cv: r.crowd_vintage, p: r.your_posts, cr: r.crowd,
  li: r.likes, rp: r.replies, qu: r.quotes,
  nl: r.norvid_likes || 0, nr: r.norvid_replies || 0, nq: r.norvid_quotes || 0, ns: r.norvid_reposts || 0,
  c: r.commits, ad: r.active_days, sp: r.span_days, rt: r.returns, ins: r.instructions ? 1 : 0, host: r.own_host ? 1 : 0, t: r.tests,
  fg: r.first_go, bo: r.built_out, fx: r.fixed, po: r.polished,
}));

const AXES = {
  craft: { label: 'Craft', lo: 'slop', hi: 'craft', what: 'development depth: commits, days, span, returns and lines changed' },
  pop: { label: 'Pop', lo: 'esoteric', hi: 'pop', what: 'the crowd’s reception of the first post, against the month’s typical post' },
  critic: { label: 'Critic', lo: 'unremarked', hi: 'remarked', what: 'norvid-studies’ replies and quotes (and half their likes) per post by the person' },
  talk: { label: 'Talk', lo: 'applause', hi: 'argument', what: 'the crowd’s replies and quotes per like: does it start a conversation or just get liked' },
  endurance: { label: 'Endurance', lo: 'one-shot', hi: 'returned-to', what: 'returns after a gap of more than two weeks, then the span of work' },
  commitment: { label: 'Commitment', lo: 'sketch', hi: 'committed', what: 'costly signs it was meant to last: its own instructions file, its own host, tests' },
  advocacy: { label: 'Advocacy', lo: 'launched once', hi: 'championed', what: 'how many posts the person made about it' },
  leverage: { label: 'Leverage', lo: 'overbuilt', hi: 'punches above', what: 'reception percentile minus craft percentile: more reception than the work would predict' },
  onego: { label: 'One go', lo: 'reworked', hi: 'one go', what: 'the share of all the lines it changed that landed by the day of its first post' },
  repair: { label: 'Repair', lo: 'built out', hi: 'repaired', what: 'of the commits after launch, the share that fixed or polished it rather than added to it (only sites that were returned to)' },
  time: { label: 'Time', lo: 'early', hi: 'late', what: 'the launch date, February to November 2026 (not a percentile)' },
};
const PRESETS = [
  ['craft', 'pop', 'Craft × pop'],
  ['pop', 'critic', 'The two judges'],
  ['endurance', 'pop', 'Lasting × liked'],
  ['commitment', 'critic', 'Committed × remarked'],
  ['pop', 'talk', 'Liked × argued'],
  ['time', 'craft', 'The year'],
  ['craft', 'leverage', 'Leverage'],
  ['onego', 'pop', 'One go × liked'],
  ['repair', 'critic', 'Built out or repaired'],
];

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Maps — judgment</title>
<meta name="description" content="Maps of ${rows.length} sites on choosable axes of merit (craft, pop, critic, talk, endurance, commitment, advocacy, leverage, time), from the scene table. Zoom, pan, and export.">
<link rel="stylesheet" href="/judge.css">
<style>
main { max-width: 72rem; }
.viz-root { --series-1: #257de0; --grid: var(--rule); --quad: var(--muted); }
@media (prefers-color-scheme: dark) { :root:where(:not([data-theme="light"])) .viz-root { --series-1: #338ced; } }
:root[data-theme="dark"] .viz-root { --series-1: #338ced; }
h1 { margin: 0.75rem 0 0.5rem; font-size: clamp(1.4rem, 4vw, 2.2rem); }
.bar { display: flex; flex-wrap: wrap; gap: 0.4rem 0.6rem; align-items: end; font-family: var(--sans); font-size: 0.9rem; margin: 0 0 0.5rem; }
.bar label { display: flex; flex-direction: column; gap: 0.15rem; font-weight: 600; font-size: 0.78rem; color: var(--muted); }
.bar select, .bar button { font: inherit; font-size: 0.9rem; min-height: 2.5rem; padding: 0.3rem 0.5rem; border: 1px solid var(--muted); border-radius: 4px; background: var(--bg); color: var(--text); }
.bar button { cursor: pointer; min-width: 2.5rem; }
.bar .grp { display: flex; gap: 0.25rem; align-items: end; }
.presets { display: flex; gap: 0.35rem; overflow-x: auto; padding-bottom: 0.25rem; margin: 0 0 0.5rem; font-family: var(--sans); scrollbar-width: thin; }
.presets button { font: inherit; font-size: 0.85rem; white-space: nowrap; padding: 0.35rem 0.6rem; min-height: 2.25rem; border: 1px solid var(--rule); border-radius: 999px; background: var(--surface); color: var(--text); cursor: pointer; }
.presets button[aria-pressed="true"] { border-color: var(--accent); background: var(--tag-bg); font-weight: 700; }
.bar label .ls { display: none; }
.under { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.4rem 1rem; margin: 0.5rem 0 0; }
.under .bar { margin: 0; }
.legend { display: flex; flex-wrap: wrap; gap: 0.3rem 1rem; font-family: var(--sans); font-size: 0.85rem; color: var(--text); margin: 0.25rem 0; }
.legend span { display: inline-flex; align-items: center; gap: 0.35rem; }
.legend svg { width: 12px; height: 12px; }
.chart { position: relative; background: var(--surface); border: 1px solid var(--rule); border-radius: 8px; overflow: hidden; }
.chart svg.plot { display: block; width: 100%; touch-action: none; user-select: none; -webkit-user-select: none; }
.plot text { font-family: var(--sans); fill: var(--text); }
.plot .axis { fill: var(--muted); font-size: 12px; }
.plot .qname { fill: var(--quad); font-size: 13px; font-weight: 700; letter-spacing: 0.03em; }
.plot .lbl { font-size: 11.5px; paint-order: stroke; stroke: var(--surface); stroke-width: 3px; stroke-linejoin: round; }
.plot .dot { stroke: var(--surface); stroke-width: 2px; }
.plot .dot.nv { fill: var(--series-1); }
.plot .dot.no { fill: var(--surface); stroke: var(--muted); stroke-width: 1.5px; }
.plot .dot.hot { stroke: var(--text); stroke-width: 2.5px; }
.tip { position: absolute; pointer-events: none; background: var(--bg); color: var(--text); border: 1px solid var(--rule); border-radius: 6px; padding: 0.4rem 0.55rem; font-family: var(--sans); font-size: 0.82rem; line-height: 1.35; box-shadow: 0 2px 10px rgba(0,0,0,0.15); max-width: 15rem; z-index: 2; }
.tip b { font-size: 0.92rem; }
#axisnote { font-family: var(--sans); font-size: 0.88rem; color: var(--muted); margin: 0.4rem 0 0; }
.quads { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: 1rem; }
.quads section { background: var(--surface); border: 1px solid var(--rule); border-radius: 8px; padding: 0.8rem 1rem; }
.quads h3 { margin: 0 0 0.2rem; }
.quads p { margin: 0 0 0.5rem; font-family: var(--sans); font-size: 0.88rem; color: var(--muted); }
.quads ol { margin: 0; padding-left: 1.3rem; font-size: 0.95rem; columns: 2; column-gap: 1.5rem; overflow-wrap: anywhere; }
@media (max-width: 34rem) {
  .quads ol { columns: 1; }
  /* The figure first: full width, about two thirds of the screen. */
  .chart { margin: 0 -16px; border-radius: 0; border-left: 0; border-right: 0; }
  /* Chrome above the figure kept to about a quarter of the screen. */
  .site-header { padding-top: 0.6rem; gap: 0.25rem 1rem; }
  .site-header nav { width: 100%; overflow-x: auto; scrollbar-width: none; }
  .site-header nav ul { flex-wrap: nowrap; white-space: nowrap; }
  h1 { font-size: 1.15rem; margin: 0.4rem 0 0.4rem; }
  .presets { margin-bottom: 0.4rem; }
  .bar { flex-wrap: nowrap; gap: 0.3rem; }
  .bar label { flex-direction: row; align-items: center; gap: 0.2rem; flex: 1 1 0; min-width: 0; font-size: 1rem; }
  .bar label .lt { display: none; } .bar label .ls { display: inline; }
  .bar label select { flex: 1; min-width: 0; padding: 0.3rem 0.25rem; }
  .bar .grp button { min-width: 2.4rem; padding: 0.3rem; }
}
</style>
</head>
<body>
<a class="skip" href="#plotwrap">Skip to the map</a>
<header class="site-header">
  <a class="home" href="/">judgment</a>
  <nav aria-label="Site">
    <ul>
      <li><a href="/">About</a></li>
      <li><a href="/sources/">Sources</a></li>
      <li><a href="/field/">Field</a></li>
      <li><a href="/thesis/">Thesis</a></li>
      <li><a href="/synthesis/">Synthesis</a></li>
      <li><a href="/testbed/">Testbed</a></li>
      <li><a href="/scene/">Scene</a></li>
      <li><a href="/maps/" aria-current="page">Maps</a></li>
      <li><a href="/board/">Board</a></li>
      <li><a href="/tools/">Tools</a></li>
      <li><a href="/reviews/">Reviews</a></li>
    </ul>
  </nav>
</header>
<main id="main" class="viz-root">
<h1>Maps of the sites</h1>
<div class="presets" role="group" aria-label="Preset maps">
${PRESETS.map(([x, y, name]) => `<button type="button" data-x="${x}" data-y="${y}" aria-pressed="false">${esc(name)}</button>`).join('')}
</div>
<form class="bar" id="bar" onsubmit="return false">
  <label><span class="lt">Across</span><span class="ls" aria-hidden="true">→</span><select id="ax">${Object.entries(AXES).map(([k, a]) => `<option value="${k}">${esc(a.label)}</option>`).join('')}</select></label>
  <label><span class="lt">Up</span><span class="ls" aria-hidden="true">↑</span><select id="ay">${Object.entries(AXES).map(([k, a]) => `<option value="${k}">${esc(a.label)}</option>`).join('')}</select></label>
  <span class="grp" role="group" aria-label="Zoom">
    <button type="button" id="zin" aria-label="Zoom in">+</button><button type="button" id="zout" aria-label="Zoom out">−</button><button type="button" id="zreset" aria-label="Reset zoom">↺</button>
  </span>
</form>
<figure class="chart" id="plotwrap" aria-labelledby="cap1" style="margin:0">
<svg class="plot" id="plot" role="img" aria-labelledby="cap1 desc1"><desc id="desc1"></desc></svg>
<div class="tip" id="tip" hidden></div>
<figcaption id="cap1" class="visually-hidden">Map of the sites</figcaption>
</figure>
<div class="under">
<div class="legend" aria-label="Legend">
  <span><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="var(--series-1)"/></svg>norvid-studies engaged</span>
  <span><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="none" stroke="var(--muted)" stroke-width="1.5"/></svg>no engagement</span>
</div>
<span class="grp bar" role="group" aria-label="Export this view"><button type="button" id="xpng">PNG</button><button type="button" id="xsvg">SVG</button><button type="button" id="xcsv">CSV</button></span>
</div>
<p id="axisnote"></p>
<p class="small muted">Point at a dot for the site, click to open it. Scroll or pinch to zoom, drag to pan; zooming in names more sites. Axes are percentiles among sites launched the same month (except time), so the middle lines are each month’s median. Reception measures popularity, not quality. ${rows.length} sites; hubs are listed at the end.</p>

<h2 id="axes">The axes</h2>
<dl class="small">
${Object.entries(AXES).map(([, a]) => `<div style="margin-bottom:0.4rem"><dt style="display:inline;font-weight:700;font-family:var(--sans)">${esc(a.label)}</dt> <dd style="display:inline;margin:0">(${esc(a.lo)} → ${esc(a.hi)}): ${esc(a.what)}.</dd></div>`).join('\n')}
</dl>

<h2 id="lists">The quadrants, as lists</h2>
<div class="quads" id="quads"></div>

<h2 id="hubs">Hubs, not placed</h2>
<p>${hubs.length} sites are hubs: their folders hold other sites the person posted about separately (rite.mino.mobi holds font, lexicon, atlas, names and more). A hub’s own history is mostly upkeep of its shell, and its launch post announces a whole suite, so it isn’t placed. Its children are placed as themselves.</p>
<p class="small">${hubs.map((h) => `<a href="${esc(h.url)}">${esc(h.site)}</a>`).join(' · ')}</p>
</main>
<footer class="site-footer"><p>Built from <a href="/scene/data.json">the scene table</a>. judge.mino.mobi is part of <a href="https://mino.mobi">mino.mobi</a>.</p></footer>
<script>
(() => {
  const ROWS = ${JSON.stringify(rows)};
  const AXES = ${JSON.stringify(AXES)};
  const T0 = Date.parse('2026-02-01'), T1 = Date.parse('2026-12-01');
  // Raw scores per axis (higher = more); percentiles are taken within launch month.
  const RAW = {
    craft: (r) => r.dv, pop: (r) => r.cv,
    critic: (r) => (r.nr + r.nq + 0.5 * r.nl) / Math.max(1, r.p),
    talk: (r) => (r.li == null ? null : (r.rp + r.qu) / (r.li + 1)),
    endurance: (r) => (r.c ? r.rt * 1000 + r.sp : null),
    commitment: (r) => (r.c ? r.ins + r.host + (r.t > 0 ? 1 : 0) + Math.min(r.c, 50) / 1000 : null),
    advocacy: (r) => r.p,
    leverage: (r) => (r.dv == null || r.cv == null ? null : r.cv - r.dv),
    onego: (r) => r.fg,
    repair: (r) => (r.bo + r.fx + r.po ? (r.fx + r.po) / (r.bo + r.fx + r.po) : null),
  };
  const byMonth = {}; for (const r of ROWS) (byMonth[r.m] ||= []).push(r);
  const pctCache = {};
  function pct(axis) {
    if (pctCache[axis]) return pctCache[axis];
    const out = new Map();
    if (axis === 'time') { for (const r of ROWS) out.set(r, Math.max(0, Math.min(100, ((Date.parse(r.d0) - T0) / (T1 - T0)) * 100))); }
    else if (axis === 'craft' || axis === 'pop') { for (const r of ROWS) { const v = RAW[axis](r); if (v != null) out.set(r, v); } }
    else for (const g of Object.values(byMonth)) {
      const have = g.filter((r) => RAW[axis](r) != null); if (!have.length) continue;
      const vals = have.map((r) => RAW[axis](r)); const sorted = [...vals].sort((a, b) => a - b);
      have.forEach((r, i) => { const v = vals[i]; const lo = sorted.indexOf(v), hi = sorted.lastIndexOf(v); out.set(r, have.length > 1 ? Math.round(((lo + hi) / 2 / (have.length - 1)) * 100) : 50); });
    }
    return (pctCache[axis] = out);
  }

  const svg = document.getElementById('plot'), tip = document.getElementById('tip'), wrap = document.getElementById('plotwrap'), NS = 'http://www.w3.org/2000/svg';
  const ax = document.getElementById('ax'), ay = document.getElementById('ay');
  const q = new URLSearchParams(location.search);
  ax.value = AXES[q.get('x')] ? q.get('x') : 'craft'; ay.value = AXES[q.get('y')] ? q.get('y') : 'pop';
  let dom = { x0: 0, x1: 100, y0: 0, y1: 100 };
  let VW, VH, M, W, H, P = [], dots = new Map(), hot = null;
  const sx = (v) => M.l + ((v - dom.x0) / (dom.x1 - dom.x0)) * W, sy = (v) => M.t + (1 - (v - dom.y0) / (dom.y1 - dom.y0)) * H;
  const el = (n, a, parent = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); parent.appendChild(e); return e; };
  const short = (n) => (n.includes('/') || n.includes('.mino.mobi') ? n.replace(/[/]$/, '').split('/').pop().replace('.mino.mobi', '') : n);

  function points() {
    const X = pct(ax.value), Y = pct(ay.value);
    P = ROWS.filter((r) => X.has(r) && Y.has(r)).map((r) => ({ r, x: X.get(r), y: Y.get(r), nv: r.nl + r.nr + r.nq + r.ns }));
  }
  function size() {
    const narrow = innerWidth < 560;
    VW = Math.max(300, Math.round(wrap.clientWidth));
    // On a phone the figure takes about two thirds of the screen; elsewhere a wide, capped aspect.
    VH = narrow ? Math.max(380, Math.round(innerHeight * 0.66)) : Math.round(Math.max(420, Math.min(VW * 0.66, innerHeight - 190)));
    M = narrow ? { l: 30, r: 10, t: 30, b: 50 } : { l: 64, r: 24, t: 40, b: 72 };
    W = VW - M.l - M.r; H = VH - M.t - M.b;
    svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH); svg.setAttribute('width', VW); svg.setAttribute('height', VH);
    return narrow;
  }
  function draw() {
    const narrow = size(), A = AXES[ax.value], B = AXES[ay.value];
    const desc = svg.querySelector('desc'); svg.replaceChildren(desc); dots = new Map(); hot = null;
    desc.textContent = 'Scatter of ' + P.length + ' sites: ' + A.label + ' across, ' + B.label + ' up. The quadrants are listed in text below.';
    const clip = el('clipPath', { id: 'clipplot' }, el('defs', {})); el('rect', { x: M.l, y: M.t, width: W, height: H }, clip);
    const g = el('g', { 'clip-path': 'url(#clipplot)' });
    for (const v of [0, 25, 50, 75, 100]) {
      if (v >= dom.x0 && v <= dom.x1) el('line', { x1: sx(v), x2: sx(v), y1: M.t, y2: M.t + H, stroke: 'var(--grid)', 'stroke-width': v === 50 ? 1.5 : 0.75, 'stroke-dasharray': v === 50 ? '' : '2 4' }, g);
      if (v >= dom.y0 && v <= dom.y1) el('line', { y1: sy(v), y2: sy(v), x1: M.l, x2: M.l + W, stroke: 'var(--grid)', 'stroke-width': v === 50 ? 1.5 : 0.75, 'stroke-dasharray': v === 50 ? '' : '2 4' }, g);
    }
    const t = (x, y, s, cls, anchor = 'start', parent = svg) => { const e = el('text', { x, y, class: cls, 'text-anchor': anchor }, parent); e.textContent = s; return e; };
    t(M.l, M.t + H + 18, '← ' + A.lo, 'axis'); t(M.l + W, M.t + H + 18, A.hi + ' →', 'axis', 'end');
    if (!narrow) t(M.l + W / 2, M.t + H + 36, A.label + (ax.value === 'time' ? ', launch date' : ', percentile within launch month'), 'axis', 'middle');
    const ya = el('text', { x: 0, y: 0, class: 'axis', 'text-anchor': 'middle', transform: 'translate(' + (narrow ? 12 : 20) + ' ' + (M.t + H / 2) + ') rotate(-90)' }); ya.textContent = (narrow ? '' : B.label + ' · ') + B.lo + ' → ' + B.hi;
    const up = (s) => s.toUpperCase();
    t(M.l, M.t - 12, up(B.hi + ' ' + A.lo), 'qname'); t(M.l + W, M.t - 12, up(B.hi + ' ' + A.hi), 'qname', 'end');
    t(M.l, M.t + H + (narrow ? 38 : 60), up(B.lo + ' ' + A.lo), 'qname'); t(M.l + W, M.t + H + (narrow ? 38 : 60), up(B.lo + ' ' + A.hi), 'qname', 'end');
    const vis = P.filter((p) => p.x >= dom.x0 && p.x <= dom.x1 && p.y >= dom.y0 && p.y <= dom.y1);
    for (const p of [...P].sort((a, b) => (a.nv > 0) - (b.nv > 0))) dots.set(p, el('circle', { cx: sx(p.x), cy: sy(p.y), r: p.nv > 0 ? 5.5 : 4.5, class: 'dot ' + (p.nv > 0 ? 'nv' : 'no') }, g));
    // Labels: at full view the corner-most four per quadrant; zoomed in, every visible site that fits.
    const zoom = 100 / (dom.x1 - dom.x0);
    const cx = (dom.x0 + dom.x1) / 2, cy = (dom.y0 + dom.y1) / 2;
    let cand = vis;
    if (zoom < 1.5) { cand = []; for (const [qx, qy] of [[0, 0], [0, 1], [1, 0], [1, 1]]) cand.push(...vis.filter((p) => (p.x >= 50) === !!qx && (p.y >= 50) === !!qy).sort((a, b) => Math.hypot(a.x - qx * 100, a.y - qy * 100) - Math.hypot(b.x - qx * 100, b.y - qy * 100)).slice(0, 4)); }
    else cand = [...vis].sort((a, b) => Math.hypot(b.x - cx, b.y - cy) - Math.hypot(a.x - cx, a.y - cy));
    const placed = [];
    for (const p of cand) {
      const right = p.x >= cx, upp = p.y >= cy, s = short(p.r.n);
      const lab = t(sx(p.x) + (right ? -8 : 8), sy(p.y) + (upp ? 15 : -8), s.length > 18 ? s.slice(0, 17) + '…' : s, 'lbl', right ? 'end' : 'start', g);
      const bb = lab.getBBox();
      if (bb.x < M.l || bb.x + bb.width > M.l + W || bb.y < M.t || bb.y + bb.height > M.t + H || placed.some((o) => bb.x < o.x + o.width + 3 && o.x < bb.x + bb.width + 3 && bb.y < o.y + o.height && o.y < bb.y + bb.height)) lab.remove(); else placed.push(bb);
    }
    document.getElementById('axisnote').textContent = A.label + ': ' + A.what + '. ' + B.label + ': ' + B.what + '.';
    for (const b of document.querySelectorAll('.presets button')) b.setAttribute('aria-pressed', String(b.dataset.x === ax.value && b.dataset.y === ay.value));
    lists();
  }
  function lists() {
    const A = AXES[ax.value], B = AXES[ay.value];
    const Q = [[1, 1], [0, 1], [1, 0], [0, 0]];
    document.getElementById('quads').innerHTML = Q.map(([qx, qy]) => {
      const name = (qy ? B.hi : B.lo) + ' ' + (qx ? A.hi : A.lo);
      const g = P.filter((p) => (p.x >= 50) === !!qx && (p.y >= 50) === !!qy).sort((a, b) => Math.hypot(a.x - qx * 100, a.y - qy * 100) - Math.hypot(b.x - qx * 100, b.y - qy * 100));
      const engaged = g.length ? Math.round((100 * g.filter((p) => p.nv > 0).length) / g.length) : 0;
      return '<section><h3></h3><p></p><ol>' + g.map((p) => '<li><a></a></li>').join('') + '</ol></section>';
    }).join('');
    [...document.querySelectorAll('#quads section')].forEach((sec, i) => {
      const [qx, qy] = Q[i]; const name = (qy ? B.hi : B.lo) + ' ' + (qx ? A.hi : A.lo);
      const g = P.filter((p) => (p.x >= 50) === !!qx && (p.y >= 50) === !!qy).sort((a, b) => Math.hypot(a.x - qx * 100, a.y - qy * 100) - Math.hypot(b.x - qx * 100, b.y - qy * 100));
      sec.querySelector('h3').textContent = name.charAt(0).toUpperCase() + name.slice(1) + ' (' + g.length + ')';
      sec.querySelector('p').textContent = 'Ordered from the corner inward. norvid-studies engaged with ' + (g.length ? Math.round((100 * g.filter((p) => p.nv > 0).length) / g.length) : 0) + '%.';
      sec.querySelectorAll('a').forEach((a, j) => { a.href = g[j].r.u; a.textContent = g[j].r.n; });
    });
  }
  // ---- hover, click, zoom, pan
  const toPlot = (ev) => { const b = svg.getBoundingClientRect(); return { mx: ((ev.clientX - b.left) / b.width) * VW, my: ((ev.clientY - b.top) / b.height) * VH }; };
  const nearest = (ev) => { const { mx, my } = toPlot(ev); let best = null, bd = 26; for (const p of P) { if (p.x < dom.x0 || p.x > dom.x1 || p.y < dom.y0 || p.y > dom.y1) continue; const d = Math.hypot(sx(p.x) - mx, sy(p.y) - my); if (d < bd) { bd = d; best = p; } } return best; };
  function show(p) {
    if (hot) hot.classList.remove('hot'); hot = p ? dots.get(p) : null; if (hot) hot.classList.add('hot');
    if (!p) { tip.hidden = true; return; }
    const r = p.r;
    tip.innerHTML = '<b></b><br>' + [AXES[ax.value].label + ' ' + Math.round(p.x) + ' · ' + AXES[ay.value].label + ' ' + Math.round(p.y),
      'crowd ' + (r.cr == null ? '—' : r.cr + '× the month’s median post'),
      (r.c ?? 0) + ' commit' + (r.c === 1 ? '' : 's') + ' over ' + (r.ad ?? 0) + ' day' + (r.ad === 1 ? '' : 's') + ' · ' + r.p + ' post' + (r.p === 1 ? '' : 's'),
      'norvid-studies: ' + (p.nv ? p.nv + ' action' + (p.nv === 1 ? '' : 's') : 'none'), 'launched ' + r.m + (r.e ? ' · ' + r.e + ' era' : '')].join('<br>');
    tip.querySelector('b').textContent = r.n;
    const b = svg.getBoundingClientRect(), hb = wrap.getBoundingClientRect(), k = b.width / VW;
    const px = sx(p.x) * k + b.left - hb.left, py = sy(p.y) * k + b.top - hb.top;
    tip.hidden = false; const tw = tip.offsetWidth, th = tip.offsetHeight;
    tip.style.left = Math.max(4, Math.min(hb.width - tw - 4, px + (px > hb.width / 2 ? -tw - 12 : 12))) + 'px';
    tip.style.top = Math.max(4, Math.min(hb.height - th - 4, py - th - 10 > 4 ? py - th - 10 : py + 14)) + 'px';
  }
  function zoomAt(f, fx, fy) {
    const span = Math.min(100, Math.max(6, (dom.x1 - dom.x0) / f)), spanY = Math.min(100, Math.max(6, (dom.y1 - dom.y0) / f));
    const vx = dom.x0 + ((fx - M.l) / W) * (dom.x1 - dom.x0), vy = dom.y0 + (1 - (fy - M.t) / H) * (dom.y1 - dom.y0);
    const rx = (vx - dom.x0) / (dom.x1 - dom.x0), ry = (vy - dom.y0) / (dom.y1 - dom.y0);
    dom = clampDom({ x0: vx - rx * span, x1: vx - rx * span + span, y0: vy - ry * spanY, y1: vy - ry * spanY + spanY }); draw();
  }
  const clampDom = (d) => { const w = d.x1 - d.x0, h = d.y1 - d.y0; const x0 = Math.max(-2, Math.min(102 - w, d.x0)), y0 = Math.max(-2, Math.min(102 - h, d.y0)); return w >= 100 ? { x0: -2, x1: 102, y0: -2, y1: 102 } : { x0, x1: x0 + w, y0, y1: y0 + h }; };
  const ptrs = new Map(); let pinch0 = null, drag = null, moved = false;
  svg.addEventListener('pointerdown', (ev) => { svg.setPointerCapture(ev.pointerId); ptrs.set(ev.pointerId, ev); moved = false;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), dom: { ...dom } }; drag = null; }
    else drag = { x: ev.clientX, y: ev.clientY, dom: { ...dom } }; });
  svg.addEventListener('pointermove', (ev) => {
    if (ptrs.has(ev.pointerId)) ptrs.set(ev.pointerId, ev);
    if (pinch0 && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); const c = toPlot({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }); dom = pinch0.dom; zoomAt(d / pinch0.d, c.mx, c.my); moved = true; return; }
    if (drag && ptrs.size === 1) { const k = svg.getBoundingClientRect().width / VW; const dx = (ev.clientX - drag.x) / k, dy = (ev.clientY - drag.y) / k;
      if (Math.abs(dx) + Math.abs(dy) > 4 && drag.dom.x1 - drag.dom.x0 < 100) { moved = true; const sxv = (drag.dom.x1 - drag.dom.x0) / W, syv = (drag.dom.y1 - drag.dom.y0) / H; dom = clampDom({ x0: drag.dom.x0 - dx * sxv, x1: drag.dom.x1 - dx * sxv, y0: drag.dom.y0 + dy * syv, y1: drag.dom.y1 + dy * syv }); draw(); return; } }
    show(nearest(ev)); });
  const end = (ev) => { ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch0 = null; if (!ptrs.size) drag = null; };
  svg.addEventListener('pointerup', (ev) => { const wasMoved = moved; end(ev); if (!wasMoved && ev.pointerType === 'mouse') { const p = nearest(ev); if (p) window.open(p.r.u, '_blank', 'noopener'); } else if (!wasMoved) show(nearest(ev)); });
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse') show(null); });
  svg.addEventListener('wheel', (ev) => { ev.preventDefault(); const c = toPlot(ev); zoomAt(ev.deltaY < 0 ? 1.25 : 0.8, c.mx, c.my); }, { passive: false });
  svg.addEventListener('dblclick', (ev) => { const c = toPlot(ev); zoomAt(2, c.mx, c.my); });
  document.getElementById('zin').onclick = () => zoomAt(1.6, M.l + W / 2, M.t + H / 2);
  document.getElementById('zout').onclick = () => zoomAt(1 / 1.6, M.l + W / 2, M.t + H / 2);
  document.getElementById('zreset').onclick = () => { dom = { x0: -2, x1: 102, y0: -2, y1: 102 }; draw(); };
  // ---- axes and presets, kept in the URL so a map can be linked
  const setAxes = (x, y) => { ax.value = x; ay.value = y; dom = { x0: -2, x1: 102, y0: -2, y1: 102 }; const u = new URL(location); u.searchParams.set('x', x); u.searchParams.set('y', y); history.replaceState(null, '', u); points(); draw(); };
  ax.onchange = ay.onchange = () => setAxes(ax.value, ay.value);
  for (const b of document.querySelectorAll('.presets button')) b.onclick = () => setAxes(b.dataset.x, b.dataset.y);
  // ---- export: the current view, with colours resolved so it stands alone
  const fname = () => 'judge-map-' + ax.value + '-' + ay.value;
  function standalone() {
    const clone = svg.cloneNode(true), src = svg.querySelectorAll('*'), dst = clone.querySelectorAll('*');
    src.forEach((s, i) => { const cs = getComputedStyle(s); for (const p of ['fill', 'stroke', 'stroke-width', 'font-size', 'font-weight', 'font-family', 'paint-order', 'stroke-linejoin', 'letter-spacing', 'opacity']) dst[i].style.setProperty(p, cs.getPropertyValue(p)); });
    clone.setAttribute('xmlns', NS);
    const bg = document.createElementNS(NS, 'rect'); bg.setAttribute('width', VW); bg.setAttribute('height', VH + 20); clone.setAttribute('viewBox', '0 0 ' + VW + ' ' + (VH + 20)); clone.setAttribute('height', VH + 20); bg.setAttribute('fill', getComputedStyle(wrap).backgroundColor); clone.insertBefore(bg, clone.firstChild);
    const cap = document.createElementNS(NS, 'text'); cap.setAttribute('x', VW - 8); cap.setAttribute('y', VH + 13); cap.setAttribute('text-anchor', 'end'); cap.setAttribute('style', 'font: 10px sans-serif; fill: ' + getComputedStyle(document.body).color + '; opacity: 0.6'); cap.textContent = 'judge.mino.mobi/maps · ' + AXES[ax.value].label + ' × ' + AXES[ay.value].label; clone.appendChild(cap);
    return new XMLSerializer().serializeToString(clone);
  }
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  document.getElementById('xsvg').onclick = () => save(new Blob([standalone()], { type: 'image/svg+xml' }), fname() + '.svg');
  document.getElementById('xpng').onclick = () => {
    const img = new Image(), s = 2; img.onload = () => { const c = document.createElement('canvas'); c.width = VW * s; c.height = (VH + 20) * s; const x = c.getContext('2d'); x.scale(s, s); x.drawImage(img, 0, 0); c.toBlob((b) => save(b, fname() + '.png')); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(standalone());
  };
  document.getElementById('xcsv').onclick = () => {
    const head = ['site', 'url', 'launch_month', 'era', ax.value + '_pct', ay.value + '_pct', 'crowd', 'commits', 'active_days', 'your_posts', 'norvid_actions'];
    const cell = (v) => { const s = String(v ?? ''); return /[",\\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const lines = [head.join(',')].concat(P.map((p) => [p.r.n, p.r.u, p.r.m, p.r.e, Math.round(p.x), Math.round(p.y), p.r.cr, p.r.c, p.r.ad, p.r.p, p.nv].map(cell).join(',')));
    save(new Blob([lines.join('\\n') + '\\n'], { type: 'text/csv' }), fname() + '.csv');
  };
  dom = { x0: -2, x1: 102, y0: -2, y1: 102 };
  points(); draw();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
})();
</script>
</body>
</html>
`;
mkdirSync(DEST, { recursive: true });
writeFileSync(join(DEST, 'index.html'), html);
console.log(`judgment/maps: ${rows.length} sites, ${Object.keys(AXES).length} axes, ${PRESETS.length} presets; ${hubs.length} hubs listed`);
