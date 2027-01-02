// The shell: one page, a handful of addresses, and the map behind the first of them.
import * as S from './store.js'; import { Ground, hands, unit, onMap, calm } from './map.js'; import { esc, num, some, years, light, YEARS, KINGS, kingOf, reign, bc, dated, pnum, go, fail } from './kit.js';
const $ = (s, r = document) => r.querySelector(s), page = $('#page'), map = $('#map'), clock = $('#clock');
const HOME = [43.7, 30.2, 48.6, 34.5], WIDE = [29.6, 26.6, 54.4, 41];
let M, turn = 0; const st = { y: -1, site: -1, play: false, find: null, wide: false, mounds: false, bare: false }; try { st.bare = localStorage.getItem('ur.front') === 'away'; } catch { /* as above */ }

// ------------------------------------------------------------------ addresses
const PAGES = { tablets: () => import('./look.js'), words: () => import('./words-page.js'), sums: () => import('./sums-page.js'), about: () => import('./about.js') };
export function visit(href, swap) { const u = new URL(href, document.baseURI); history[swap ? 'replaceState' : 'pushState'](null, '', u); route(); }
addEventListener('popstate', () => route(true));
document.addEventListener('click', (e) => { const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return; const u = new URL(a.href); if (u.origin !== location.origin || /\.(csv|json|gz|md)$/.test(u.pathname)) return; if (u.pathname === location.pathname && u.search === location.search && u.hash) return; e.preventDefault(); visit(a.href); });
document.addEventListener('submit', (e) => { const f = e.target.closest('form.ask'); if (!f) return; e.preventDefault(); ask(new FormData(f).get('q')); });
export async function ask(q) { q = String(q || '').trim(); const m = /^(?:https?:\/\/\S*?\/)?p?0*(\d{5,6})$/i.exec(q); if (m) return visit(pnum(+m[1])); visit('tablets' + go({ q })); }
const title = (t) => { document.title = t ? `${t} · Ur` : 'Ur: 72,877 texts from one kingdom, to read and search'; };

async function route(back) {
  const me = ++turn, at = location.pathname.split('/').pop(), q = new URLSearchParams(location.search), stay = () => me === turn; stop();
  document.querySelectorAll('#bar nav a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === (/^P\d/.test(at) ? 'tablets' : at)));
  const onmap = at === '' || at === 'index.html' || at === 'finds'; document.body.className = onmap ? 'onmap' + (at === 'finds' ? ' wide' : '') + (st.mounds ? ' likely' : '') + (st.bare ? ' bare' : '') : 'reading'; map.hidden = !onmap; if (M) M.off = !onmap; if (!onmap) clock.hidden = true;
  try {
    if (onmap) { if (q.get('mounds') === '1' && !st.mounds) likely(true); await (at === 'finds' ? finds(q, stay) : home(q, stay)); return; }
    page.innerHTML = '<p class="wait">Fetching…</p>';
    if (/^P\d{1,6}$/i.test(at)) { const t = await import('./tablet.js'); if (stay()) await t.show(page, +at.slice(1), { title, stay, q }); }
    else if (PAGES[at]) { const m = await PAGES[at](); if (stay()) await m.show(page, { title, stay, q, visit, ask }); }
    else { title('Nothing here'); page.innerHTML = '<div class="sheet narrow"><h1>Nothing at this address</h1><p>Tablet addresses look like <a href="P124441">ur.mino.mobi/P124441</a>.</p></div>'; }
  } catch (e) { console.error(e); if (stay()) page.innerHTML = fail(e.message); }
  if (!back && stay()) { const h = location.hash && document.getElementById(location.hash.slice(1)); h ? h.scrollIntoView() : scrollTo(0, 0); }
}

// ------------------------------------------------------------------ the map
async function ground() {
  if (M) { M.off = false; M.size(); return; } M = new Ground($('#ground'), $('#marks')); M.paint = paint; M.sun = calm.matches ? [225, 24] : [-20, 12]; hands(M, $('#marks'), touch); sunDial(); for (const e of ['pointerdown', 'wheel']) $('#marks').addEventListener(e, () => { $('#tip').hidden = true; }, { passive: true }); $('#likely').onclick = () => { likely(!st.mounds); keep(); };
  M.onTick = (dt) => { let move = false; if (D) for (const s of D.ur) { const d = s.want - s.r; if (Math.abs(d) > .03) { s.r += d * (calm.matches ? 1 : 1 - Math.exp(-dt * 9)); move = true; } } if (st.play) { st.t += dt * 4.2; if (st.t >= 1) { st.t = 0; if (st.y >= YEARS - 1) stop(); else setYear(st.y + 1); } } return move; };
  M.load().then(() => M.shine(225, 24)).catch((e) => { console.error(e); M.flat = true; });
}
let D, F; const frame = () => { const n = innerWidth < 760, open = st.site >= 0 || st.find; M.pad = st.wide && !st.find ? (n ? [60, 24, innerHeight * .56 + 16, 24] : [70, 40, 30, 610]) : n ? [open ? 60 : st.mounds ? 190 : st.bare ? 110 : 250, 10, open ? innerHeight * .5 : 130, 10] : [70, open ? 440 : 40, 150, open || st.bare ? 40 : 400]; };
function touch(kind, x, y, slack = 8) {
  const list = st.wide ? F : D?.ur; if (!list) return; let best = null, gap = 1; for (const s of list) { if (!s.u || (!st.wide && !s.want)) continue; const [a, b] = M.put(...s.u), g = Math.hypot(a - x, b - y) / ((st.wide ? 9 : Math.max(5, s.r)) + slack); if (g < gap) { gap = g; best = s; } }
  let other = null; if (!best && !st.wide && M.s > 1500) for (const s of D.all) { const [a, b] = M.put(...s.u); if (Math.hypot(a - x, b - y) < 6 + slack / 2) other = s; }
  const tip = $('#tip'), put = (html) => { tip.hidden = false; tip.innerHTML = html; const w = tip.offsetWidth; tip.style.transform = `translate(${Math.max(6, Math.min(M.w - w - 6, x - w / 2))}px,${y > 90 ? y - tip.offsetHeight - 16 : y + 18}px)`; }, ground = !best && (kind === 'tap' || !other) && x >= 0 && square(x, y); if (ground) { $('#marks').style.cursor = ''; put(ground); return; }
  if (kind === 'over') { const s = best || other; $('#marks').style.cursor = best ? 'pointer' : ''; if (!s || x < 0) { tip.hidden = true; return; } put(st.wide ? `<b>${esc(s.name)}</b> ${esc(s.one)}` : best ? `<b>${esc(s.n)}</b> ${s.now ? some(s.now, 'text') : 'none'}${st.y >= 0 ? ' this year' : ''}` : `<b>${esc(s.n || s.m)}</b> cuneiform found here`); return; }
  tip.hidden = true; if (best) visit(st.wide ? 'finds' + go({ at: best.id }) : './' + go({ site: best.id, year: st.y >= 0 ? st.y : '' })); else if (!st.wide && st.site >= 0) visit('./' + go({ year: st.y >= 0 ? st.y : '' }));
}
function paint(g) {
  const text = (s, x, y, size, w, ink = '#1a110e', halo = 'rgba(214,180,146,.85)') => { g.font = `${w} ${size}px Commissioner, sans-serif`; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = halo; g.fillStyle = ink; g.strokeText(s, x, y); g.fillText(s, x, y); }, boxes = [], room = (b) => b[0] > 0 && b[2] < M.w && !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) && (boxes.push(b), true);
  const disc = (x, y, r, fill, ring, w = 1.5) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (ring) { g.lineWidth = w; g.strokeStyle = ring; g.stroke(); } };
  if (st.mounds && Q) tiles(g);
  if (D) for (const s of D.all) { const [x, y] = M.put(...s.u); if (x < -5 || y < -5 || x > M.w + 5 || y > M.h + 5) continue; disc(x, y, st.wide ? 1.9 : 1.6, 'rgba(26,17,14,.62)'); }
  if (st.wide && F) { for (const s of F) { const [x, y] = M.put(...s.u), on = st.find === s.id; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); const r = on ? 8 : 5.6; g.fillStyle = on ? '#d9482b' : '#1e3a94'; g.fillRect(-r, -r, 2 * r, 2 * r); g.lineWidth = 2; g.strokeStyle = '#f3e9d6'; g.strokeRect(-r, -r, 2 * r, 2 * r); g.restore(); boxes.push([x - 9, y - 9, x + 9, y + 9]); } for (const s of [...F].sort((a, b) => (b.id === st.find) - (a.id === st.find))) { const [x, y] = M.put(...s.u); g.font = '600 13px Commissioner, sans-serif'; const w = g.measureText(s.name).width; for (const [a, b] of [[13, 0], [-w - 13, 0], [-w / 2, 17], [-w / 2, -17]]) if (room([x + a - 2, y + b - 8, x + a + w + 2, y + b + 8])) { text(s.name, x + a, y + b, 13, 600); break; } } return; }
  if (!D) return; const L = D.ur.filter((s) => s.r > .3).sort((a, b) => b.r - a.r);
  for (const s of L) { const [x, y] = M.put(...s.u), on = st.site === s.i; disc(x, y, s.r, on ? 'rgba(207,63,34,.9)' : 'rgba(26,50,138,.84)', '#f3e9d6', on ? 2.4 : 1.5); }
  for (const s of L) { const [x, y] = M.put(...s.u), z = s.r > 15 ? 15 : 13; g.font = `600 ${z}px Commissioner, sans-serif`; const w = g.measureText(s.n).width; if (x < -40 || x > M.w + 40) continue; const big = s.r > 26 && w < s.r * 1.75, inn = big && room([x - w / 2 - 3, y - 9, x + w / 2 + 3, y + 9]); if (inn) { text(s.n, x - w / 2, y, z, 600, '#f8f0e0', 'rgba(20,36,100,.55)'); continue; } const over = (b) => L.some((o) => { if (o === s || o.r < 12) return false; const [a, c] = M.put(...o.u); return b[0] < a + o.r * .8 && b[2] > a - o.r * .8 && b[1] < c + o.r * .8 && b[3] > c - o.r * .8; }); for (const [a, b] of [[s.r + 5, 0], [-s.r - w - 5, 0], [-w / 2, s.r + 11], [-w / 2, -s.r - 11]]) { const q = [x + a - 2, y + b - 8, x + a + w + 2, y + b + 8]; if (!over(q) && room(q)) { text(s.n, x + a, y + b, z, 600); break; } } }
  if (M.s > 1700) { for (const [n, lo, la, r] of [['Tigris', 45.55, 32.72, -.5], ['Euphrates', 44.55, 32.02, .9]]) { const [x, y] = M.put(...unit(lo, la)); g.save(); g.translate(x, y); g.rotate(r + .9); text(n, 0, 0, 12, 400, '#1c3486', 'rgba(214,180,146,.7)'); g.restore(); } }
}
// Ground that looks like a buried town, counted in squares. They split as you zoom: 10 km, 5 km, 2.5 km, and no finer, because looters read maps.
let Q; const INK = ['60,150,132,.34', '24,128,112,.66', '8,94,84,.86', '2,54,52,.96'], STEPS = [[1, 2, 4, 8], [1, 2, 3, 5], [0, 1, 2, 3]], KM = ['10', '5', '2.5'];
const level = () => { const px = (Q.X[1] - Q.X[0]) * M.s; return px >= 16 ? 2 : px >= 7 ? 1 : 0; }, shade = (v, n) => INK[STEPS[v].findLastIndex((m) => m && n >= m)];
async function likely(on) {
  st.mounds = on; const b = $('#likely'), key = $('#key'); b.setAttribute('aria-pressed', on); key.hidden = !on; $('#tip').hidden = true; document.body.classList.toggle('likely', on); if (M) { frame(); M.dirty = true; if (M.home && M.ready && innerWidth < 760) M.look(...M.home); } if (!on || Q) return;
  key.innerHTML = '<p>Fetching…</p>';
  try { const d = await S.mounds(), grid = (split, spots, listed) => ({ split, w: d.w * split, spots, listed }), open = (f) => { let at = 0; const a = new Map(), b = new Map(); f.at.forEach((v, i) => { at += v; a.set(at, f.spots[i]); b.set(at, f.listed[i]); }); return grid(f.split, a, b); }, all = (a) => new Map(a.map((v, i) => [i, v]).filter((x) => x[1] > 0));
    Q = { ...d, X: Array.from({ length: d.w * 4 + 1 }, (_, i) => unit(d.west + i * d.step / 4, d.north)[0]), Y: Array.from({ length: d.h * 4 + 1 }, (_, i) => unit(d.west, d.north - i * d.step / 4)[1]), L: [grid(1, all(d.spots), all(d.listed)), ...d.fine.map(open)], at: -1 }; Q.X1 = Q.X; Q.X = Q.X.filter((_, i) => i % 4 === 0); M.dirty = true; if (M.off || !M.ready) legend(0); } catch (e) { console.error(e); Q = null; key.innerHTML = '<p>The squares did not load. Switch this off and on to try again.</p>'; }
}
function legend(v) { Q.at = v; const s = STEPS[v].map((m, i) => [m, STEPS[v][i + 1], INK[i]]).filter((x) => x[0]); $('#key').innerHTML = `<p>Spots that look like buried towns from space, in squares ${KM[v]} km across.${v < 2 ? ' Zoom in to split them.' : ''}</p><ol>${s.map(([m, n, c]) => `<li><span><i style="background:rgba(${c})"></i></span>${!n ? m + '+' : n - m > 1 ? `${m} to ${n - 1}` : m}</li>`).join('')}</ol><p>About half are real where surveyors have checked. <a href="about#mounds">How this works</a></p>`; }
function tiles(g) {
  const v = level(), { split, w, spots } = Q.L[v], k = 4 / split, X = Q.X1, Y = Q.Y; if (v !== Q.at) { legend(v); $('#tip').hidden = true; }
  const [x0, y0] = M.put(X[0], Y[0]), [x1, y1] = M.put(X[Q.w * 4], Y[Q.h * 4]), gap = Math.min(1.2, (x1 - x0) / w * .07); g.strokeStyle = 'rgba(255,236,190,.5)'; g.lineWidth = 1; g.setLineDash([2, 4]); g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.setLineDash([]);
  for (const [i, n] of spots) { const r = Math.floor(i / w) * k, c = i % w * k, [a, b] = M.put(X[c], Y[r]), [d, e] = M.put(X[c + k], Y[r + k]); if (d < 0 || e < 0 || a > M.w || b > M.h) continue; g.fillStyle = `rgba(${shade(v, n)})`; g.fillRect(a + gap, b + gap, d - a - 2 * gap, e - b - 2 * gap); }
}
function square(px, py) {
  if (!st.mounds || !Q || M.s < 1500) return null; const [x, y] = M.under(px, py), c = Q.X1.findIndex((v) => v > x) - 1, r = Q.Y.findIndex((v) => v > y) - 1; if (c < 0 || r < 0) return null; const up = Math.floor(r / 4) * Q.w + Math.floor(c / 4), { split, w, spots, listed } = Q.L[level()], k = 4 / split, i = Math.floor(r / k) * w + Math.floor(c / k), n = spots.get(i) || 0, on = listed.get(i) || 0;
  if (Q.spots[up] < 0) return 'Too hilly, wet or built-up here to say'; return n ? `<b>${some(n, 'likely mound')}</b> in this square. ${!on ? (Q.surveyed[up] >= 50 ? (n === 1 ? 'It isn’t on the survey list' : 'None is on the survey list') : 'The surveys we have didn’t cover it') : on === n ? (n === 1 ? 'It’s on the survey list' : 'All are on the survey list') : `${on} ${on === 1 ? 'is' : 'are'} on the survey list`}` : 'No likely mounds in this square';
}
async function places() { if (D) return D; const s = await S.sites(), all = s.sites.map((x, i) => ({ ...x, i, u: onMap(x.x, x.y) ? unit(x.x, x.y) : null })), ur = Object.entries(s.ur3).filter(([i]) => +i >= 0).map(([i, c]) => Object.assign(all[i], { all: c.all, by: c.y, r: 0, want: 0, now: 0 })).filter((x) => x.u), by = Array(YEARS).fill(0); for (const c of Object.values(s.ur3)) for (const [y, n] of Object.entries(c.y)) by[y] += n; D = { all: all.filter((x) => x.u), ur, by, list: all, big: Math.max(...ur.map((x) => x.all)), bigYear: Math.max(...ur.flatMap((x) => Object.values(x.by))) }; return D; }
function sizes() { for (const s of D.ur) { s.now = st.y < 0 ? s.all : s.by[st.y] || 0; const k = innerWidth < 760 ? .68 : 1; s.want = st.wide || !s.now ? 0 : (2.6 + 40 * Math.sqrt(s.now / (st.y < 0 ? D.big : D.bigYear))) * k; } if (M) M.dirty = true; }
function sunDial() { const el = $('#sun'), set = (az) => { M.turn = null; M.shine((az + 360) % 360, 24, true); say(); }, say = () => { el.style.setProperty('--a', M.sun[0] + 'deg'); el.setAttribute('aria-valuenow', Math.round((M.sun[0] + 450) % 360)); }; M.onSun = say; say(); const mv = (e) => { const r = el.getBoundingClientRect(); set(Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI); }; el.onpointerdown = (e) => { el.setPointerCapture(e.pointerId); el.onpointermove = mv; mv(e); }; el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; }; el.onkeydown = (e) => { const d = { ArrowLeft: -12, ArrowDown: -12, ArrowRight: 12, ArrowUp: 12 }[e.key]; if (d) { set(M.sun[0] + d); e.preventDefault(); } }; }

// ------------------------------------------------------------------ home
const SAMPLES = [['bear', 'bears'], ['silver', 'silver'], ['ran away', 'runaways'], ['doctor', 'doctors'], ['beer', 'beer'], ['dead', 'the dead']];
async function home(q, stay) {
  title(''); st.wide = false; st.find = null; await ground(); await places(); if (!stay()) return; const id = q.get('site'), y = q.get('year'); const had = st.site; st.site = id ? D.list.findIndex((s) => s.id === id) : -1; const first = !page.querySelector('.front') && !page.querySelector('.card');
  if (y !== null && y !== '') st.y = Math.max(0, Math.min(YEARS - 1, +y || 0)); else if (!first) st.y = st.y; else st.y = -1;
  if (st.site >= 0 && D.list[st.site].all) card(D.list[st.site]); else page.innerHTML = `<button class="unfold" type="button">Search the tablets</button><div class="front"><button class="fold" type="button">Hide</button><h1>What a kingdom wrote down</h1><p>72,877 texts from the kingdom of Ur, 2112 to 2004 BC: receipts, rations, letters, lawsuits. Look up anything in them.</p>${box()}<p class="try">Try ${SAMPLES.map(([s, t]) => `<a href="tablets${go({ q: s })}">${t}</a>`).join(', ')}, or <button class="link" id="any">pull one at random</button>.</p></div>`;
  $('#any')?.addEventListener('click', random); $('.fold', page)?.addEventListener('click', () => fold(true)); $('.unfold', page)?.addEventListener('click', () => fold(false)); frame(); sizes(); clockUp(); if (first || (had >= 0) !== (st.site >= 0)) { const s = D.list[st.site]; if (st.site >= 0) M.go(...s.u, Math.max(M.s, 5200), first); else M.look(HOME, first); }
}
function fold(on) { st.bare = on; try { localStorage.setItem('ur.front', on ? 'away' : ''); } catch { /* private window: it just won't be remembered */ } document.body.classList.toggle('bare', on); $(on ? '.unfold' : '.fold', page)?.focus({ preventScroll: true }); frame(); if (M) { M.dirty = true; if (M.home) M.look(...M.home); } }
export const box = (v = '', auto) => `<form class="ask" role="search"><label class="vh" for="q">Search the tablets</label><input id="q" name="q" type="search" value="${esc(v)}" placeholder="sheep, šum₂, Shulgi, P128700" autocomplete="off" autocapitalize="off" spellcheck="false"${auto ? ' autofocus' : ''}><button>Search</button></form>`;
export async function random() { const r = await S.rows(); for (let i = 0; i < 400; i++) { const k = Math.floor(Math.random() * r.N); if (r.lines[k] > 7 && r.lines[k] < 30 && r.year[k] >= 0 && (r.flag[k] & 3 || i > 60)) return visit(pnum(r.p[k])); } }
function card(s) {
  const by = Array.from({ length: YEARS }, (_, y) => s.by[y] || 0), dt = by.reduce((a, b) => a + b, 0), max = by.indexOf(Math.max(...by)), story = F?.find((f) => f.site_id === s.id);
  page.innerHTML = `<aside class="card"><a class="shut" href="./${go({ year: st.y >= 0 ? st.y : '' })}" aria-label="Close">Close</a><h1>${esc(s.n)}</h1><p class="sub">${esc(s.m && s.m !== s.n ? `Today ${s.m}` : '')}${s.a < 2 && s.a !== '' ? `${s.m ? '. ' : ''}Its exact position is uncertain` : ''}</p><p class="big"><b>${num(s.all)}</b> texts here in the kingdom's records</p><div class="chart"></div><p>${dt ? `${num(dt)} are dated. The busiest year is ${dated(max)}, with ${num(by[max])}.` : 'None carries a date we can place.'}</p><p><a class="btn" href="tablets${go({ site: s.id })}">Read its tablets</a>${story ? ` <a class="btn line" href="finds${go({ at: story.id })}">How it was found</a>` : ''}</p><p class="fine">${s.c ? `<a href="https://cdli.earth/proveniences/${s.c}" target="_blank" rel="noopener">CDLI's page on the site</a>` : ''}${s.pl ? `${s.c ? ' · ' : ''}<a href="https://pleiades.stoa.org/places/${s.pl}" target="_blank" rel="noopener">Pleiades gazetteer</a>` : ''}</p></aside>`;
  years($('.chart', page), by, { h: 78, sel: st.y, pick: (y, held) => { stop(); setYear(y); if (!held) keep(); } }); if (!F) S.finds().then((f) => { F = pins(f); if (F.some((x) => x.site_id === s.id) && st.site === s.i) card(s); });
}
const pins = (f) => f.map((x) => ({ ...x, u: unit(x.lon, x.lat) }));

// ------------------------------------------------------------------ the clock: years were named, not numbered
let NAMES; const named = (y) => { const k = KINGS[kingOf(y)]; return NAMES?.get(k[0] + (y - k[1] + 1)); };
function clockUp() {
  clock.hidden = false; if (!clock.querySelector('.now')) { clock.innerHTML = `<button id="play" aria-label="Play the years"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="a" d="M5 3v14l12-7z"/><path class="b" d="M5 3h3.6v14H5zM11.4 3H15v14h-3.6z"/></svg></button><p class="now" aria-live="polite"></p><button id="whole">All years</button><div id="strip" role="slider" tabindex="0" aria-label="Year" aria-valuemin="0" aria-valuemax="${YEARS - 1}"></div>`; years($('#strip'), D.by, { h: 58, pick: (y, held) => { stop(); setYear(y); if (!held) keep(); } }); $('#play').onclick = () => (st.play ? stop() : play()); $('#whole').onclick = () => { stop(); setYear(-1); keep(); }; $('#strip').onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1, PageUp: 9, PageDown: -9 }[e.key]; if (!d) return; e.preventDefault(); stop(); setYear(Math.max(0, Math.min(YEARS - 1, (st.y < 0 ? 62 : st.y) + d))); keep(); }; S.years().then((n) => { if (!n) return; NAMES = new Map(n.names.map((x) => [x.r + x.y, x])); setYear(st.y); }); }
  setYear(st.y);
}
function play() { st.play = true; st.t = 0; clock.classList.add('on'); $('#play').setAttribute('aria-label', 'Pause'); if (st.y < 0 || st.y >= YEARS - 1) setYear(38); M.dirty = true; }
function stop() { if (!st.play) return; st.play = false; clock.classList.remove('on'); $('#play')?.setAttribute('aria-label', 'Play the years'); }
const keep = () => history.replaceState(null, '', './' + go({ site: st.site >= 0 ? D.list[st.site].id : '', year: st.y >= 0 ? st.y : '', mounds: st.mounds ? 1 : '' }));
function setYear(y) {
  st.y = y; sizes(); light($('#strip'), y); const c = $('.card .chart'); if (c) light(c, y); $('#strip').setAttribute('aria-valuenow', y < 0 ? 62 : y); $('#strip').setAttribute('aria-valuetext', y < 0 ? 'All years' : dated(y)); $('#whole').hidden = y < 0; const n = y >= 0 && named(y);
  $('.now').innerHTML = y < 0 ? `<b>All 108 years</b> <span>Most dated texts fall in the fifty years after Shulgi's reforms. Press play, or touch a year.</span>` : `<b>${esc(reign(y))}</b> <i>${bc(y)} BC · ${some(D.by[y], 'text')}</i> <span>${n ? `The year was named: <q>${esc(n.en)}</q>` : ''}</span>`;
}

// ------------------------------------------------------------------ the great finds
async function finds(q, stay) {
  st.wide = true; st.site = -1; st.y = -1; clock.hidden = true; await ground(); await places(); F ||= pins(await S.finds()); if (!stay()) return; F.sort((a, b) => a.from - b.from); const at = F.find((f) => f.id === q.get('at')), had = st.find; st.find = at?.id || null; title(at ? at.name : 'Great finds');
  const year = (v) => (v < 0 ? `${-v} BC` : `AD ${v}`), A = -3400, Z = 100, pc = (v) => ((v - A) / (Z - A) * 100).toFixed(2), lo = Math.min(...F.map((f) => f.found));
  if (at) { const i = F.indexOf(at), nx = F[(i + 1) % F.length]; page.innerHTML = `<aside class="card tale"><a class="shut" href="finds" aria-label="Close">All finds</a><h1>${esc(at.name)}</h1><p class="sub">${esc(at.where)}</p><dl><div><dt>Written</dt><dd>${year(at.from)} to ${year(at.to)}</dd></div><div><dt>Found</dt><dd>${esc(at.found_text)}</dd></div><div><dt>How many</dt><dd>${esc(at.tablets)}</dd></div></dl>${at.tell.map((p) => `<p>${esc(p)}</p>`).join('')}<p>${D.ur.some((s) => s.id === at.site_id) ? `<a class="btn" href="./${go({ site: at.site_id })}">Its tablets on this site</a> ` : ''}<a class="btn line" href="finds${go({ at: nx.id })}">Next: ${esc(nx.name)}</a></p><details class="refs"><summary>Where this comes from</summary><ul>${at.refs.map((r) => `<li><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)}</a>${r.for ? ` <span>${esc(r.for)}</span>` : ''}</li>`).join('')}</ul></details></aside>`; }
  else page.innerHTML = `<div class="tales"><h1>Great finds</h1><p>Three thousand years of writing on clay, and twenty places where it came back to light.</p><div class="gantt"><div class="axis" aria-hidden="true">${[-3000, -2000, -1000, 0].map((v) => `<span style="left:${pc(v)}%">${v ? -v + ' BC' : 'AD 1'}</span>`).join('')}<i style="left:${pc(-2112)}%;width:${pc(-2004) - pc(-2112)}%"></i></div>${F.map((f) => `<a href="finds${go({ at: f.id })}"><b>${esc(f.name)}</b><span class="bar"><i style="left:${pc(f.from)}%;width:max(5px,${(pc(f.to) - pc(f.from)).toFixed(2)}%)"></i></span><em>${esc(f.when)}</em></a>`).join('')}</div></div>`;
  frame(); sizes(); if (at) M.go(...at.u, 2100, !M.ready); else if (had || !M.home || M.home[0] !== WIDE) M.look(WIDE, !M.ready);
}
addEventListener('resize', () => { if (M && !map.hidden) { frame(); sizes(); if (M.home) M.look(...M.home, true); } });
route();
