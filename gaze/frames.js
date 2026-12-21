// frames.js — the six-reading-frame strip as a canvas drawing, shared by the landing's
// introduction and the pattern cards. Browser only (it reads the page's CSS colours).
import { sixFrames } from './gaze.js';

const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const fmt = n => Math.round(n).toLocaleString('en-US');
let C = null;
const colours = () => (C ??= { fg: css('--fg'), muted: css('--muted'), line: css('--line'), fwd: css('--fwd') || '#338ced', rev: css('--rev') || '#e76624', mono: css('--mono') });

export function fit(cv, h) {
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px';
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return [ctx, w];
}

// d: { seq, start, org?, genes?: [{ s, e, d, n }] } with genes as [s, e) from the first letter.
// stops: the triplets that count as stops. genes: whether to draw the annotation rows.
// out: an element for the one-line summary (optional). Ticks are stops; bars are open
// stretches of minLen letters or more.
const GUT = 30, ROW = 22;
export function drawFrames(cv, d, stops, genes, out, minLen = 300) {
  const K = colours(), frames = sixFrames(d.seq, stops, minLen), n = d.seq.length, top = genes ? 50 : 8, H = top + 6 * ROW + 26;
  const [ctx, W] = fit(cv, H), x = p => GUT + p / n * (W - GUT - 4);
  ctx.font = `500 11px ${K.mono}`; ctx.textBaseline = 'middle';
  if (genes) for (const g of d.genes || []) {
    const y = g.d > 0 ? 6 : 26, x0 = x(g.s), w = Math.max(2, x(g.e) - x0 - 1);
    ctx.fillStyle = g.d > 0 ? K.fwd : K.rev; ctx.globalAlpha = .28; ctx.fillRect(x0, y, w, 16); ctx.globalAlpha = 1;
    ctx.fillRect(g.d > 0 ? x0 + w - 2 : x0, y, 2, 16); // the end the gene is read toward
    if (ctx.measureText(g.n).width < w - 8) { ctx.fillStyle = K.fg; ctx.fillText(g.n, x0 + 4, y + 8.5); }
  }
  const rowY = i => top + i * ROW + (i > 2 ? 6 : 0) + ROW / 2;
  frames.forEach((f, i) => {
    const y = rowY(i);
    ctx.fillStyle = K.muted; ctx.fillText(f.label, 4, y);
    ctx.fillStyle = K.line; ctx.fillRect(GUT, y, W - GUT - 4, 1);
    ctx.fillStyle = K.muted; for (const s of f.stops) ctx.fillRect(Math.round(x(s)), y - 5, 1, 10);
    ctx.fillStyle = f.strand > 0 ? K.fwd : K.rev; for (const o of f.orfs) ctx.fillRect(x(o.start), y - 5, Math.max(2, x(o.end) - x(o.start)), 10);
  });
  ctx.fillStyle = K.muted; ctx.textBaseline = 'alphabetic';
  ctx.fillText(fmt(d.start), GUT, H - 6); ctx.textAlign = 'right'; ctx.fillText(fmt(d.start + n - 1), W - 4, H - 6); ctx.textAlign = 'left';
  const longest = Math.max(0, ...frames.flatMap(f => f.orfs.map(o => o.end - o.start)));
  const bars = frames.reduce((s, f) => s + f.orfs.length, 0);
  cv._hit = e => {
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, p = Math.floor((px - GUT) / (W - GUT - 4) * n);
    if (p < 0 || p >= n) return null;
    if (genes && py < top) { const g = (d.genes || []).find(g => (g.d > 0 ? py < 24 : py >= 24) && p >= g.s && p < g.e); return g ? `annotated gene <b>${g.n}</b> · ${fmt(d.start + g.s)}–${fmt(d.start + g.e - 1)} · ${g.d > 0 ? 'forward' : 'reverse'} strand` : null; }
    const i = [0, 1, 2, 3, 4, 5].find(i => Math.abs(py - rowY(i)) <= ROW / 2);
    if (i === undefined) return null;
    const f = frames[i], o = f.orfs.find(o => p >= o.start && p < o.end);
    return o ? `reading ${f.label} · <b>open for ${fmt(o.end - o.start)} letters</b> (${fmt((o.end - o.start) / 3)} triplets) · ${fmt(d.start + o.start)}–${fmt(d.start + o.end - 1)}` : `reading ${f.label} · ${fmt(f.stops.length)} stops in ${fmt(n)} letters`;
  };
  cv._rest = `${d.org ? d.org + ' · ' : ''}${fmt(n)} letters · ${bars} open stretch${bars === 1 ? '' : 'es'} of ${minLen} letters or more, the longest <b>${fmt(longest)}</b>`;
  if (out) out.innerHTML = cv._rest;
  return { frames, bars, longest };
}
export function hover(cv, out) {
  cv.addEventListener('pointermove', e => { out.innerHTML = cv._hit?.(e) || cv._rest || ''; });
  cv.addEventListener('pointerleave', () => { out.innerHTML = cv._rest || ''; });
}
