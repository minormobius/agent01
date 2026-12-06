// tube.js — draws a knot as a shaded tube on a canvas, and turns it under a drag. Browser only.
//
// Segments are painted back to front, each with an outline in the page colour, so a strand nearer
// the eye cuts a gap in the one behind it: the over/under of a knot diagram, drawn by the picture
// itself. Colours come from the theme's tokens on every draw.
import { css, noSelect } from '../deck/kit.js';
import * as K from './knot3d.js';

// colours are parsed once and mixes quantised to 1/32, so painting thousands of triangles stays cheap
const RGB = new Map(), MIX = new Map();
const rgbOf = (c) => { let v = RGB.get(c); if (!v) { const h = hex(c); v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); RGB.set(c, v); } return v; };
const mix = (a, b, t) => { const q = Math.round(Math.max(0, Math.min(1, t)) * 32), k = a + '|' + b + '|' + q; let v = MIX.get(k); if (!v) { const A = rgbOf(a), B = rgbOf(b); v = `rgb(${A.map((x, i) => Math.round(x + ((B[i] - x) * q) / 32)).join(',')})`; if (MIX.size > 4000) MIX.clear(); MIX.set(k, v); } return v; };
function hex(c) {
  c = c.trim();
  if (c.startsWith('#') && c.length === 4) return '#' + [...c.slice(1)].map((x) => x + x).join('');
  if (c.startsWith('#')) return c.slice(0, 7);
  const m = c.match(/\d+(\.\d+)?/g); if (!m) return '#888888';
  return '#' + m.slice(0, 3).map((v) => Math.round(+v).toString(16).padStart(2, '0')).join('');
}

// the colour actually behind the canvas, so a strand's outline reads as a gap in the one behind it
function backdrop(el) {
  for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|transparent/.test(c)) return c; }
  return css('--bg');
}

/** A turnable knot on `canvas`. opts: { yaw, pitch, onTurn(yaw, pitch), onTurnEnd(yaw, pitch), onTap(x, y) }.
 *  Returns { draw(P, style), get yaw/pitch, set(yaw, pitch), toScreen([x, y]) }. P: points already
 *  viewed (x right, y up, z toward the eye). style: { color(i) → css colour, width, marks: [{ x, y, label, on }] }. */
export function turnable(canvas, opts = {}) {
  let yaw = opts.yaw || 0, pitch = opts.pitch || 0, last = null, scale = 1, cx = 0, cy = 0;
  canvas.style.touchAction = 'none';
  noSelect(canvas);
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || opts.fixed) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved < 4) return;
    yaw += dx * 0.012; pitch = Math.max(-1.5, Math.min(1.5, pitch + dy * 0.012));
    opts.onTurn?.(yaw, pitch);
  });
  const up = (e) => {
    if (!drag) return;
    const moved = drag.moved; drag = null;
    if (moved < 6) { const r = canvas.getBoundingClientRect(); opts.onTap?.((e.clientX - r.left - cx) / scale, -(e.clientY - r.top - cy) / scale); }
    else opts.onTurnEnd?.(yaw, pitch);
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { drag = null; });

  function size() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(120, r.width), h = Math.max(100, r.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(w, h) * 0.44; cx = w / 2; cy = h / 2;
    return { g, w, h };
  }
  const toScreen = (p) => [cx + p[0] * scale, cy - p[1] * scale];

  function draw(P, style = {}) { drawMany([{ pts: P, color: style.color, width: style.width, open: style.open }], style); }
  /** Several tubes in one depth order. items: [{ pts (viewed), color: css colour or i → colour, width, open, alpha }]. */
  function drawMany(items, style = {}) {
    last = [items, style, true];
    const { g, w, h } = size();
    const bg = backdrop(canvas), fg = css('--fg'), accent = css('--accent');
    g.clearRect(0, 0, w, h);
    const segs = [];
    items.forEach((it, k) => {
      if (it.tris) { it.tris.forEach((t, i) => segs.push([(t[0][2] + t[1][2] + t[2][2]) / 3, k, i])); return; }
      const P = it.pts, M = P.length, n = it.open ? M - 1 : M; for (let i = 0; i < n; i++) segs.push([(P[i][2] + P[(i + 1) % M][2]) / 2, k, i]);
    });
    segs.sort((p, q) => p[0] - q[0]);
    g.lineJoin = 'round';
    for (const [z, k, i] of segs) {
      const it = items[k];
      if (it.tris) { // a lit triangle, both sides, light from the viewer's upper left
        const [p, q, r] = it.tris[i], u = q.map((v, m) => v - p[m]), v = r.map((x, m) => x - p[m]);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1;
        const lit = Math.abs((-0.35 * n[0] + 0.45 * n[1] + 0.82 * n[2]) / L);
        const A = toScreen(p), B = toScreen(q), C = toScreen(r), c = mix(it.color || accent, bg, 0.55 - 0.5 * lit);
        g.globalAlpha = it.alpha ?? 1; g.fillStyle = c;
        g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.closePath(); g.fill();
        if (!it.thin) { g.strokeStyle = c; g.lineWidth = 0.6; g.stroke(); }
        g.globalAlpha = 1; continue;
      }
      const P = it.pts, M = P.length, W = (it.width || 0.055) * scale;
      const c = typeof it.color === 'function' ? it.color(i) : it.color || accent;
      const a = toScreen(P[i]), b = toScreen(P[(i + 1) % M]);
      const depth = Math.max(0, Math.min(1, (1 - z) / 2)); // 0 near, 1 far
      g.globalAlpha = it.alpha ?? 1;
      if (!it.flat) { g.lineCap = 'butt'; g.strokeStyle = bg; g.lineWidth = W + 4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      g.lineCap = 'round'; g.strokeStyle = mix(c, bg, depth * 0.45); g.lineWidth = W;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      if (!it.flat) {
        g.strokeStyle = mix(c, '#ffffff', 0.45); g.globalAlpha = (it.alpha ?? 1) * 0.55 * (1 - depth * 0.6); g.lineWidth = W * 0.28;
        const o = W * 0.2; g.beginPath(); g.moveTo(a[0] - o, a[1] - o); g.lineTo(b[0] - o, b[1] - o); g.stroke();
      }
      g.globalAlpha = 1;
    }
    for (const m of style.marks || []) {
      const [x, y] = toScreen([m.x, m.y]);
      if (m.text) { g.fillStyle = m.color || fg; g.font = '10px ' + css('--mono'); g.textAlign = 'center'; g.fillText(m.text, x, y); continue; }
      g.beginPath(); g.arc(x, y, Math.max(9, 4), 0, 2 * Math.PI);
      g.lineWidth = 1.5; g.strokeStyle = m.on ? css('--claim') || fg : fg; g.globalAlpha = 0.75; g.stroke(); g.globalAlpha = 1;
    }
  }
  return {
    draw, drawMany, toScreen, redraw: () => last && drawMany(last[0], last[1]),
    get yaw() { return yaw; }, get pitch() { return pitch; },
    set(y, p) { yaw = y; pitch = p; },
  };
}

/** A flat drawing of one resolution: each circle in its own colour, the smoothing bridges dashed in. */
export function drawResolution(canvas, S, marks, palette) {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  const w = Math.max(120, r.width), h = Math.max(100, r.height);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const scale = Math.min(w, h) * 0.44, T = ([x, y]) => [w / 2 + x * scale, h / 2 - y * scale];
  g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
  const col = (c) => palette[c % palette.length];
  for (const [e, pts] of Object.entries(S.edges)) {
    g.strokeStyle = col(S.comp[e]); g.lineWidth = 5;
    g.beginPath(); pts.forEach((p, i) => { const [x, y] = T(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
  }
  for (const b of S.bridges) {
    const A = T(b.a), B = T(b.b), C = T(b.c);
    g.strokeStyle = col(b.comp); g.lineWidth = 5;
    g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(C[0] + (A[0] + B[0] - 2 * C[0]) * 0.1, C[1] + (A[1] + B[1] - 2 * C[1]) * 0.1, B[0], B[1]); g.stroke();
  }
  for (const m of marks) {
    const [x, y] = T([m.x, m.y]);
    g.beginPath(); g.arc(x, y, 13, 0, 2 * Math.PI); g.lineWidth = 1.2; g.strokeStyle = css('--muted'); g.setLineDash([2, 3]); g.stroke(); g.setLineDash([]);
    g.fillStyle = css('--fg'); g.font = '10px ' + css('--mono'); g.textAlign = 'center'; g.fillText(m.label, x + 17, y - 11);
  }
  return { scale, cx: w / 2, cy: h / 2 };
}

export { K, mix as mixCss };
