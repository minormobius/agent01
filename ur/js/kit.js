// Small shared things: escaping, dates, the year chart.
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const num = (n) => n.toLocaleString('en-US'), some = (n, a, b = a + 's') => `${num(n)} ${n === 1 ? a : b}`;
export const KINGS = [['Ur-Namma', 0, 18], ['Shulgi', 18, 48], ['Amar-Suen', 66, 9], ['Shu-Suen', 75, 9], ['Ibbi-Suen', 84, 24]], YEARS = 108;
export const kingOf = (y) => KINGS.findIndex(([, a, n]) => y >= a && y < a + n), bc = (y) => 2112 - y;
export const reign = (y) => { const k = KINGS[kingOf(y)]; return `${k[0]} ${y - k[1] + 1}`; }, dated = (y) => `${reign(y)}, ${bc(y)} BC`;
const MONTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth'];
export const fullDate = (y, k, m, d) => (y < 0 ? (k >= 0 ? `Reign of ${KINGS[k][0]}` : 'No date') : `${d ? `Day ${d}, ` : ''}${m ? `${d ? '' : ''}${MONTH[m]} month, ` : ''}${dated(y)}`).replace(/^./, (c) => c.toUpperCase());
export const pnum = (p) => 'P' + String(p).padStart(6, '0');
export const go = (params) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.set(k, v); const s = u.toString(); return s ? '?' + s : ''; };

// 108 years as bars, the kings beneath. One measure, one colour; the chosen year is the other.
export function years(box, n, { h = 70, sel = -1, span = null, pick, label = (y) => `<b>${num(n[y])}</b> ${dated(y)}`, kings = true, small = false, cut = [0, YEARS] } = {}) {
  const [A, Z] = cut, W = Z - A;
  const top = Math.max(1, ...n), on = (y) => (span ? y >= span[0] && y <= span[1] : y === sel), any = span || sel >= 0;
  box.classList.add('yrs'); box.classList.toggle('small', small); box.innerHTML = `<div class="plot" style="height:${h}px"><svg viewBox="${A} 0 ${W} 100" preserveAspectRatio="none" aria-hidden="true">${n.map((v, y) => (v ? `<rect x="${y + .11}" width=".78" y="${(100 - Math.max(1.6, 100 * v / top)).toFixed(2)}" height="${Math.max(1.6, 100 * v / top).toFixed(2)}"${any ? (on(y) ? ' class="on"' : ' class="off"') : ''}/>` : '')).join('')}</svg>${small ? '' : `<i class="top">${num(top)}</i>`}</div>${kings ? `<div class="kings" aria-hidden="true">${KINGS.map(([k, , c]) => `<span style="flex:${c}"><em>${k}</em></span>`).join('')}</div>` : ''}<p class="pop" hidden></p>`;
  const plot = box.firstChild, pop = box.lastChild, at = (e) => { const r = plot.getBoundingClientRect(); return Math.max(A, Math.min(Z - 1, A + Math.floor((e.clientX - r.left) / r.width * W))); };
  const show = (e) => { const y = at(e), r = plot.getBoundingClientRect(); pop.innerHTML = label(y); pop.hidden = false; const w = pop.offsetWidth; pop.style.left = Math.max(0, Math.min(r.width - w, (y - A + .5) / W * r.width - w / 2)) + 'px'; };
  box.onpointermove = (e) => { if (e.pointerType === 'mouse' || box.held) show(e); if (box.held && pick) pick(at(e), true); }; box.onpointerleave = () => { if (!box.held) pop.hidden = true; };
  if (pick) { plot.classList.add('pick'); plot.onpointerdown = (e) => { box.held = true; plot.setPointerCapture?.(e.pointerId); show(e); pick(at(e), true); e.preventDefault(); }; plot.onpointerup = plot.onpointercancel = (e) => { if (!box.held) return; box.held = false; pop.hidden = true; pick(at(e), false); }; }
}
// repaint without rebuilding (the clock does this many times a second)
export function light(box, sel) { const r = box.querySelectorAll('rect'); for (const q of r) { const y = Math.floor(+q.getAttribute('x')); q.setAttribute('class', sel < 0 ? '' : y === sel ? 'on' : 'off'); } }
export const fail = (m) => `<div class="sheet narrow"><h1>That didn't load</h1><p>${esc(m)}</p><p><a class="btn" href="">Try again</a></p></div>`;
