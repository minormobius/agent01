/* Paper 1's drawn figures, as SVG strings, from the rows build.mjs computes from the data. No DOM.
   capacityFigure(rows): figure 2, capacity against conflict spacing, one line per design from no bridges to 50%.
   mfdFigure(…): figure A1, the ring test against Daganzo & Geroliminis (data/mfd-theory.json). */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const HUE = { cube: '#2f6fb3', diamond: '#d0652b', kelvin: '#2a9d74' }, NAME = { cube: 'cube', diamond: 'diamond', kelvin: 'Kelvin' };

export function capacityFigure(rows) {
  const W = 760, H = 380, left = 70, right = 730, y0 = 20, bottom = 320;
  const X = (s) => left + ((s - 30) / 70) * (right - left);
  const Y = (v) => bottom - ((Math.log(v) - Math.log(0.2)) / (Math.log(3) - Math.log(0.2))) * (bottom - y0);
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Latin Modern Roman, Computer Modern, Times New Roman, serif" font-size="13" role="img" aria-label="Capacity against conflict spacing">`];
  for (const v of [0.25, 0.5, 1, 2]) out.push(`<line x1="${left}" x2="${right}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ddd"/><text x="${left - 8}" y="${Y(v) + 4}" text-anchor="end" fill="#444">×${v}</text>`);
  out.push(`<line x1="${left}" x2="${right}" y1="${Y(1)}" y2="${Y(1)}" stroke="#888" stroke-dasharray="4 4"/><text x="${right}" y="${Y(1) + 16}" text-anchor="end" fill="#444">realistic peak</text>`);
  out.push(`<line x1="${left}" x2="${right}" y1="${Y(0.25)}" y2="${Y(0.25)}" stroke="#888" stroke-dasharray="4 4"/><text x="${right}" y="${Y(0.25) - 6}" text-anchor="end" fill="#444">floor of the search</text>`);
  out.push(`<line x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}" stroke="#111"/>`);
  for (const s of [40, 60, 80, 100]) out.push(`<text x="${X(s)}" y="${bottom + 18}" text-anchor="middle" fill="#444">${s} m</text>`);
  out.push(`<text x="${(left + right) / 2}" y="${bottom + 40}" text-anchor="middle" fill="#111">metres driven per junction crossed</text>`);
  out.push(`<text transform="translate(18 ${(y0 + bottom) / 2}) rotate(-90)" text-anchor="middle" fill="#111">capacity (× realistic peak)</text>`);
  for (const d of ['cube', 'diamond', 'kelvin']) {
    const pts = rows.filter((r) => r.d === d).sort((a, b) => a.f - b.f); if (!pts.length) continue;
    out.push(`<polyline points="${pts.map((r) => `${X(r.spacing)},${Y(r.cap)}`).join(' ')}" fill="none" stroke="${HUE[d]}" stroke-width="2"/>`);
    for (const r of pts) {
      out.push(`<line x1="${X(r.spacing)}" x2="${X(r.spacing)}" y1="${Y(r.lo)}" y2="${Y(r.hi)}" stroke="${HUE[d]}" stroke-width="1.5"/><circle cx="${X(r.spacing)}" cy="${Y(r.cap)}" r="4.5" fill="${HUE[d]}"><title>${esc(`${NAME[d]}, ${Math.round(r.f * 100)}% bridged: ×${r.cap.toFixed(2)}`)}</title></circle>`);
      if (r.f > 0) { const lft = d === 'kelvin'; out.push(`<text x="${X(r.spacing) + (lft ? -9 : 9)}" y="${Y(r.cap) + (lft ? 15 : -7)}" text-anchor="${lft ? 'end' : 'start'}" fill="#444">${Math.round(r.f * 100)}%</text>`); }
    }
    out.push(`<text x="${X(pts[0].spacing) - 10}" y="${Y(pts[0].cap) + 4}" text-anchor="end" fill="#111">${NAME[d]}</text>`);
  }
  out.push('</svg>');
  return out.join('\n') + '\n';
}

/** Appendix A's figure: the ring against Daganzo & Geroliminis. (a) with lights: the ring's flows, the cuts' envelope T
 *  (the triangle's theory, dashed) and the kinematic-wave Q with IDM's own curve (solid); (b) without: the ring's
 *  flows against IDM's equilibrium curve. rows: { k, q, unlitK, unlit }; T, I, E: [k, q] curves. */
export function mfdFigure({ rows, T, I, E }) {
  const W = 760, H = 360, y0 = 24, bottom = 300, panels = [{ left: 66, right: 366, ymax: 0.25, title: '(a) lights, 44 s cycle' }, { left: 446, right: 746, ymax: 0.5, title: '(b) no lights' }];
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Latin Modern Roman, Computer Modern, Times New Roman, serif" font-size="13" role="img" aria-label="Flow against density on the ring, with and without lights, against the theory">`];
  for (const [n, p] of panels.entries()) {
    const X = (k) => p.left + (k / 0.15) * (p.right - p.left), Y = (q) => bottom - (q / p.ymax) * (bottom - y0), path = (c) => c.map(([k, q]) => `${X(k).toFixed(1)},${Y(q).toFixed(1)}`).join(' ');
    const ticks = n ? [0.1, 0.2, 0.3, 0.4, 0.5] : [0.05, 0.1, 0.15, 0.2, 0.25];
    for (const v of ticks) out.push(`<line x1="${p.left}" x2="${p.right}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ddd"/><text x="${p.left - 6}" y="${Y(v) + 4}" text-anchor="end" fill="#444">${v.toFixed(2)}</text>`);
    out.push(`<line x1="${p.left}" x2="${p.right}" y1="${bottom}" y2="${bottom}" stroke="#111"/><line x1="${p.left}" x2="${p.left}" y1="${y0}" y2="${bottom}" stroke="#111"/>`);
    for (const k of [0, 0.05, 0.1, 0.15]) out.push(`<text x="${X(k)}" y="${bottom + 18}" text-anchor="middle" fill="#444">${k}</text>`);
    out.push(`<text x="${(p.left + p.right) / 2}" y="${bottom + 38}" text-anchor="middle" fill="#111">density k (cars per m)</text><text x="${p.left + 8}" y="${y0 + 4}" fill="#111">${p.title}</text>`);
    if (!n) {
      out.push(`<polyline points="${path(T)}" fill="none" stroke="#888" stroke-width="1.8" stroke-dasharray="6 4"/><polyline points="${path(I)}" fill="none" stroke="#2f6fb3" stroke-width="1.8"/>`);
      for (const r of rows) out.push(`<circle cx="${X(r.k)}" cy="${Y(r.q)}" r="4" fill="#d0652b"><title>${esc(`k ${r.k.toFixed(3)}: ring ${r.q.toFixed(4)}`)}</title></circle>`);
      out.push(`<text x="${X(0.105)}" y="${Y(0.145) - 6}" fill="#2f6fb3">Q, IDM's curve</text><text x="${X(0.098)}" y="${Y(0.072)}" fill="#666">T, triangle</text><text x="${X(0.006)}" y="${Y(0.2)}" fill="#d0652b">ring</text>`);
    } else {
      out.push(`<polyline points="${path(E)}" fill="none" stroke="#2f6fb3" stroke-width="1.8"/>`);
      for (const r of rows) out.push(`<circle cx="${X(r.unlitK)}" cy="${Y(r.unlit)}" r="4" fill="#d0652b"><title>${esc(`k ${r.unlitK.toFixed(3)}: ring ${r.unlit.toFixed(4)}`)}</title></circle>`);
      out.push(`<text x="${X(0.085)}" y="${Y(0.45)}" fill="#2f6fb3">IDM's equilibrium</text>`);
    }
  }
  out.push(`<text transform="translate(16 ${(y0 + bottom) / 2}) rotate(-90)" text-anchor="middle" fill="#111">flow q (cars per s past a junction)</text>`);
  out.push('</svg>');
  return out.join('\n') + '\n';
}
