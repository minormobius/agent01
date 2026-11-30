// maps.mjs — maps of the sites, drawn from the public scene table (judgment/scene/data.json).
//
//   node maps.mjs          # writes judgment/maps/index.html
//
// Map 1: craft against pop. Craft = development depth, pop = crowd reception, each ranked among sites
// launched the same month (so the year's rise in skill and model capability doesn't tilt the map).
// Reads only the published table: no private data, so it can be rebuilt at any time.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const HERE = new URL('.', import.meta.url).pathname;
const SCENE = JSON.parse(readFileSync(join(HERE, '..', 'scene', 'data.json'), 'utf8'));
const DEST = join(HERE, '..', 'maps');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const hubs = SCENE.rows.filter((r) => r.hub);
const pts = SCENE.rows.filter((r) => !r.hub && r.depth_vintage != null && r.crowd_vintage != null).map((r) => ({
  n: r.site, k: r.key, u: r.url, x: r.depth_vintage, y: r.crowd_vintage,
  nv: (r.norvid_likes || 0) + (r.norvid_replies || 0) + (r.norvid_quotes || 0) + (r.norvid_reposts || 0),
  c: r.commits, d: r.active_days, p: r.your_posts, cr: r.crowd, e: r.era, m: (r.first_post || '').slice(0, 7),
}));
const Q = {
  'pop-craft': { name: 'Pop craft', blurb: 'worked hard and well received', test: (p) => p.x >= 50 && p.y >= 50 },
  'pop-slop': { name: 'Pop slop', blurb: 'quick, and well received anyway', test: (p) => p.x < 50 && p.y >= 50 },
  'esoteric-craft': { name: 'Esoteric craft', blurb: 'worked hard, little noticed', test: (p) => p.x >= 50 && p.y < 50 },
  'esoteric-slop': { name: 'Esoteric slop', blurb: 'quick, and little noticed', test: (p) => p.x < 50 && p.y < 50 },
};
for (const p of pts) p.q = Object.keys(Q).find((k) => Q[k].test(p));
const inQ = (k) => pts.filter((p) => p.q === k);
// Direct labels: the sites deepest into each corner (distance from the centre), a few per quadrant.
const corner = { 'pop-craft': [100, 100], 'pop-slop': [0, 100], 'esoteric-craft': [100, 0], 'esoteric-slop': [0, 0] };
const labelled = new Set();
for (const k of Object.keys(Q)) {
  const [cx, cy] = corner[k];
  inQ(k).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)).slice(0, 4).forEach((p) => labelled.add(p.k));
}
const nvShare = (k) => { const g = inQ(k); return g.length ? Math.round((100 * g.filter((p) => p.nv > 0).length) / g.length) : 0; };

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Maps — judgment</title>
<meta name="description" content="Maps of ${pts.length} sites: craft against pop, from the scene table. Slop to craft by development depth, esoteric to pop by crowd reception, both ranked within launch month.">
<link rel="stylesheet" href="/judge.css">
<style>
main { max-width: 64rem; }
.viz-root { --series-1: #257de0; --ring: var(--bg); --grid: var(--rule); --quad: var(--muted); }
@media (prefers-color-scheme: dark) { :root:where(:not([data-theme="light"])) .viz-root { --series-1: #338ced; } }
:root[data-theme="dark"] .viz-root { --series-1: #338ced; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: 0.6rem; list-style: none; padding: 0; margin: 1.25rem 0; }
.stats li { background: var(--surface); border: 1px solid var(--rule); border-radius: 6px; padding: 0.6rem 0.8rem; font-family: var(--sans); }
.stats b { display: block; font-size: 1.5rem; line-height: 1.1; color: var(--text); }
.stats span { font-size: 0.9rem; color: var(--muted); }
.legend { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; font-family: var(--sans); font-size: 0.95rem; color: var(--text); margin: 0.5rem 0; }
.legend span { display: inline-flex; align-items: center; gap: 0.4rem; }
.legend svg { width: 14px; height: 14px; }
.chart { position: relative; background: var(--surface); border: 1px solid var(--rule); border-radius: 8px; padding: 0.5rem; }
.chart svg.plot { display: block; width: 100%; height: auto; touch-action: none; }
.plot text { font-family: var(--sans); fill: var(--text); }
.plot .axis { fill: var(--muted); font-size: 13px; }
.plot .qname { fill: var(--quad); font-size: 15px; font-weight: 700; letter-spacing: 0.02em; }
.plot .lbl { font-size: 12px; paint-order: stroke; stroke: var(--surface); stroke-width: 3px; stroke-linejoin: round; }
.plot .dot { stroke: var(--surface); stroke-width: 2px; }
.plot .dot.nv { fill: var(--series-1); }
.plot .dot.no { fill: var(--surface); stroke: var(--muted); stroke-width: 1.5px; }
.plot .dot.hot { stroke: var(--text); stroke-width: 2.5px; }
.tip { position: absolute; pointer-events: none; background: var(--bg); color: var(--text); border: 1px solid var(--rule); border-radius: 6px; padding: 0.45rem 0.6rem; font-family: var(--sans); font-size: 0.85rem; line-height: 1.35; box-shadow: 0 2px 10px rgba(0,0,0,0.15); max-width: 16rem; }
.tip b { font-size: 0.95rem; }
.quads { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: 1rem; }
.quads section { background: var(--surface); border: 1px solid var(--rule); border-radius: 8px; padding: 0.8rem 1rem; }
.quads h3 { margin: 0 0 0.2rem; }
.quads p { margin: 0 0 0.5rem; font-family: var(--sans); font-size: 0.9rem; color: var(--muted); }
.quads ol { margin: 0; padding-left: 1.3rem; font-size: 0.95rem; columns: 2; column-gap: 1.5rem; overflow-wrap: anywhere; }
@media (max-width: 34rem) { .quads ol { columns: 1; } }
.quads li { break-inside: avoid; }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <a class="home" href="/">judgment</a>
  <nav aria-label="Site">
    <ul>
      <li><a href="/">About</a></li>
      <li><a href="/sources/">Sources</a></li>
      <li><a href="/thesis/">Thesis</a></li>
      <li><a href="/testbed/">Testbed</a></li>
      <li><a href="/field/">Field</a></li>
      <li><a href="/tools/">Tools</a></li>
      <li><a href="/reviews/">Reviews</a></li>
      <li><a href="/scene/">Scene</a></li>
      <li><a href="/maps/" aria-current="page">Maps</a></li>
    </ul>
  </nav>
</header>
<main id="main" class="viz-root">
<h1>Maps of the sites</h1>
<p class="lede">The <a href="/scene/">scene table</a> drawn as maps. The first sets the work that went into a site against how it was received.</p>

<h2 id="craft-pop">Craft against pop</h2>
<p><strong>Slop to craft</strong> (left to right) is development depth: commits, days worked, span, returns after a break, and lines changed. <strong>Esoteric to pop</strong> (bottom to top) is the crowd’s reception of the first post. Both are percentiles among sites launched the same month, so the year’s rise in skill and model capability doesn’t tilt the map. ${pts.length} sites with both measures; hubs are listed separately below.</p>

<ul class="stats" aria-label="Sites in each quadrant">
${Object.entries(Q).map(([k, q]) => `<li><b>${inQ(k).length}</b><span>${esc(q.name)}: ${esc(q.blurb)}. norvid-studies engaged with ${nvShare(k)}%.</span></li>`).join('\n')}
</ul>

<div class="legend" aria-label="Legend">
  <span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="var(--series-1)"/></svg>norvid-studies engaged</span>
  <span><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="var(--muted)" stroke-width="1.5"/></svg>no engagement</span>
</div>

<figure class="chart" aria-labelledby="cap1">
<svg class="plot" id="plot" viewBox="0 0 1000 720" role="img" aria-labelledby="cap1 desc1">
<desc id="desc1">Scatter of ${pts.length} sites: development depth percentile on the horizontal axis, crowd reception percentile on the vertical. The four quadrants are listed in text below the chart.</desc>
</svg>
<div class="tip" id="tip" hidden></div>
<figcaption id="cap1" class="visually-hidden">Craft against pop, ${pts.length} sites</figcaption>
</figure>
<p class="small muted">Point at a dot to see the site; click to open it. Both axes are within-month percentiles, so the middle lines are each month’s median, not an absolute standard. Reception measures popularity, not quality.</p>

<h3 id="lists">The quadrants, as lists</h3>
<div class="quads">
${Object.entries(Q).map(([k, q]) => `<section aria-labelledby="q-${k}"><h3 id="q-${k}">${esc(q.name)} <span class="muted small">${inQ(k).length}</span></h3><p>${esc(q.blurb)}; ordered from the corner inward.</p><ol>${(() => { const [cx, cy] = corner[k]; return inQ(k).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)).map((p) => `<li><a href="${esc(p.u)}">${esc(p.n)}</a></li>`).join(''); })()}</ol></section>`).join('\n')}
</div>
<h3 id="hubs">Hubs, not placed</h3>
<p>${hubs.length} sites are hubs: their folders hold other sites the person posted about separately (rite.mino.mobi holds font, lexicon, atlas, names and more). A hub’s own history is mostly upkeep of its shell, spread over months, which would read as craft it isn’t, and its launch post announces a whole suite. Its children are placed on the map as themselves.</p>
<p class="small">${hubs.map((h) => `<a href="${esc(h.url)}">${esc(h.site)}</a>`).join(' · ')}</p>
</main>
<footer class="site-footer"><p>Built from <a href="/scene/data.json">the scene table</a>. judge.mino.mobi is part of <a href="https://mino.mobi">mino.mobi</a>.</p></footer>
<script>
(() => {
  const P = ${JSON.stringify(pts.map((p) => ({ ...p, L: labelled.has(p.k) ? 1 : 0 })))};
  const svg = document.getElementById('plot'), tip = document.getElementById('tip'), NS = 'http://www.w3.org/2000/svg';
  // The drawing is sized to its container, so text stays at real pixel sizes on any screen.
  let VW, VH, M, W, H;
  const sx = (v) => M.l + (v / 100) * W, sy = (v) => M.t + (1 - v / 100) * H;
  const desc = svg.querySelector('desc');
  let dots = new Map(), hot = null;
  function draw() {
  VW = Math.max(320, Math.round(svg.parentNode.clientWidth - 16)); VH = Math.round(Math.max(360, Math.min(VW * 0.72, 760)));
  const narrow = VW < 600;
  M = { l: narrow ? 44 : 70, r: narrow ? 14 : 30, t: 44, b: 84 }; W = VW - M.l - M.r; H = VH - M.t - M.b;
  svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + VH); svg.replaceChildren(desc); dots = new Map(); hot = null;
  const el = (n, a, parent = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); parent.appendChild(e); return e; };
  // Grid and the median cross.
  for (const v of [0, 25, 50, 75, 100]) {
    el('line', { x1: sx(v), x2: sx(v), y1: M.t, y2: M.t + H, stroke: 'var(--grid)', 'stroke-width': v === 50 ? 1.5 : 0.75, 'stroke-dasharray': v === 50 ? '' : '2 4' });
    el('line', { y1: sy(v), y2: sy(v), x1: M.l, x2: M.l + W, stroke: 'var(--grid)', 'stroke-width': v === 50 ? 1.5 : 0.75, 'stroke-dasharray': v === 50 ? '' : '2 4' });
  }
  const t = (x, y, s, cls, anchor = 'start') => { const e = el('text', { x, y, class: cls, 'text-anchor': anchor }); e.textContent = s; return e; };
  t(M.l, M.t + H + 24, '← slop', 'axis'); t(M.l + W, M.t + H + 24, 'craft →', 'axis', 'end'); t(M.l + W / 2, M.t + H + 44, narrow ? 'development depth (percentile)' : 'development depth, percentile within launch month', 'axis', 'middle');
  const ya = el('text', { x: 0, y: 0, class: 'axis', 'text-anchor': 'middle', transform: 'translate(' + (narrow ? 14 : 22) + ' ' + (M.t + H / 2) + ') rotate(-90)' }); ya.textContent = narrow ? 'crowd reception (percentile)' : 'crowd reception, percentile within launch month';
  if (!narrow) { t(M.l - 10, M.t + 12, 'pop', 'axis', 'end'); t(M.l - 10, M.t + H, 'esoteric', 'axis', 'end'); }
  // Quadrant names sit in the margins, outside the plot, so they never collide with points or labels.
  t(M.l, M.t - 16, 'POP SLOP', 'qname'); t(M.l + W, M.t - 16, 'POP CRAFT', 'qname', 'end');
  t(M.l, M.t + H + 70, 'ESOTERIC SLOP', 'qname'); t(M.l + W, M.t + H + 70, 'ESOTERIC CRAFT', 'qname', 'end');
  // Dots: unengaged first, so the blue sits on top.
  const order = [...P].sort((a, b) => (a.nv > 0) - (b.nv > 0));
  for (const p of order) dots.set(p, el('circle', { cx: sx(p.x), cy: sy(p.y), r: p.nv > 0 ? 5.5 : 4.5, class: 'dot ' + (p.nv > 0 ? 'nv' : 'no') }));
  // Direct labels for the corner-most sites, pushed away from the centre.
  // A URL-named site is labelled by its last path segment; a label that would overlap one already
  // placed is dropped (the tooltip and the lists below still carry every site).
  const placed = [];
  const short = (n) => (n.includes('/') || n.includes('.mino.mobi') ? n.replace(/[/]$/, '').split('/').pop().replace('.mino.mobi', '') : n);
  for (const p of P.filter((p) => p.L)) {
    const right = p.x >= 50, up = p.y >= 50, s = short(p.n);
    const lab = t(sx(p.x) + (right ? -9 : 9), sy(p.y) + (up ? 16 : -9), s.length > 18 ? s.slice(0, 17) + '…' : s, 'lbl', right ? 'end' : 'start');
    const bb = lab.getBBox();
    if (placed.some((q) => bb.x < q.x + q.width + 4 && q.x < bb.x + bb.width + 4 && bb.y < q.y + q.height && q.y < bb.y + bb.height)) lab.remove(); else placed.push(bb);
  }
  }
  draw();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  // Nearest-point hover: the pointer finds the closest site within 28 screen pixels.
  const show = (p, ev) => {
    if (hot) hot.classList.remove('hot'); hot = p ? dots.get(p) : null; if (hot) hot.classList.add('hot');
    if (!p) { tip.hidden = true; svg.style.cursor = ''; return; }
    svg.style.cursor = 'pointer';
    tip.innerHTML = '<b></b><br>' + [
      'craft ' + p.x + ' · pop ' + p.y,
      'crowd ' + (p.cr == null ? '—' : p.cr + '× the month’s median post'),
      (p.c ?? 0) + ' commit' + (p.c === 1 ? '' : 's') + ' over ' + (p.d ?? 0) + ' day' + (p.d === 1 ? '' : 's') + ' · ' + p.p + ' post' + (p.p === 1 ? '' : 's'),
      'norvid-studies: ' + (p.nv ? p.nv + ' action' + (p.nv === 1 ? '' : 's') : 'none'),
      'launched ' + p.m + (p.e ? ' · ' + p.e + ' era' : ''),
    ].join('<br>');
    tip.querySelector('b').textContent = p.n;
    const box = svg.getBoundingClientRect(), host = svg.parentNode.getBoundingClientRect();
    const k = box.width / VW, px = sx(p.x) * k + box.left - host.left, py = sy(p.y) * k + box.top - host.top;
    tip.hidden = false;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    tip.style.left = Math.max(4, Math.min(host.width - tw - 4, px + (px > host.width / 2 ? -tw - 14 : 14))) + 'px';
    tip.style.top = Math.max(4, Math.min(host.height - th - 4, py - th / 2)) + 'px';
  };
  const nearest = (ev) => {
    const box = svg.getBoundingClientRect(), k = box.width / VW;
    const mx = (ev.clientX - box.left) / k, my = (ev.clientY - box.top) / k;
    let best = null, bd = 28 / k;
    for (const p of P) { const d = Math.hypot(sx(p.x) - mx, sy(p.y) - my); if (d < bd) { bd = d; best = p; } }
    return best;
  };
  svg.addEventListener('pointermove', (ev) => show(nearest(ev), ev));
  svg.addEventListener('pointerleave', () => show(null));
  svg.addEventListener('click', (ev) => { const p = nearest(ev); if (p) window.open(p.u, '_blank', 'noopener'); });
})();
</script>
</body>
</html>
`;
mkdirSync(DEST, { recursive: true });
writeFileSync(join(DEST, 'index.html'), html);
console.log(`judgment/maps: craft against pop, ${pts.length} sites; ` + Object.keys(Q).map((k) => `${k} ${inQ(k).length}`).join(', '));
