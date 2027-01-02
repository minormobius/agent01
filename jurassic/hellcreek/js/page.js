// The page works without this. It adds: the live country behind it, its clock, drawings that answer, the
// source popover and the bibliography filter.
import { BY_KEY, shortCite, yearOf } from './sources.js';
import { FOSSIL } from './fossils.js';
import { skeletonSVG } from './skeleton.js';
import { countSVG, growSVG, hornSVG, skySVG, arriveSVG, lostSVG } from './figures.js';
import { READ, castText, fossilText, growWords, hornWords, skyWords, arriveWords, esc } from './words.js';
import { secs as seconds, step, along, gaugeWords } from './clock.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const cite = (keys) => keys.map((k) => `<a class="c" href="#s-${k}">${esc(shortCite(k))}</a>`).join(', ');
const press = (g, b) => $$('button', g).forEach((q) => q.setAttribute('aria-pressed', String(q === b)));
root.classList.add('js'); let live = null;

// ---- drawings are redrawn at the width they have, so their lettering stays readable
const wide = (box, draw, max = 900) => { let w = 0; const go = () => { if (w) box.innerHTML = draw(w); }; new ResizeObserver(([e]) => { const n = Math.round(Math.min(max, e.contentRect.width)); if (n && Math.abs(n - w) > 2) { w = n; go(); } }).observe(box); return go; };
for (const b of $$('#countfig .stage')) wide(b, (w) => countSVG(b.dataset.c, w));
wide($('#lostfig .stage'), lostSVG);
/** A slider, its drawing, its words, and buttons that send it somewhere. `to` turns the slider into a value. */
const slide = (fig, id, draw, say, to = (v) => v) => {
  const r = $('#' + id), out = $('#' + id + 'out'), redraw = wide($(fig + ' .stage'), (w) => draw(to(+r.value), w));
  const go = () => { redraw(); out.innerHTML = say(to(+r.value)); $$(fig + ' .pick button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === +r.value))); };
  r.addEventListener('input', go);
  $(fig + ' .pick')?.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { r.value = b.dataset.v; go(); } });
  go(); return go;
};
slide('#growfig', 'yr', growSVG, growWords);
slide('#hornfig', 'cm', hornSVG, hornWords);
slide('#skyfig', 'sec', skySVG, skyWords, (v) => Math.round(600 * Math.pow(36 / 600, v / 100)));
const mark = slide('#arrivefig', 'min', arriveSVG, arriveWords);
{ const st = $('#arrivefig .stage'), to = (e) => { const r = st.getBoundingClientRect(); $('#min').value = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left - 74) / (r.width - 80))) * 100); mark(); };
  st.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) to(e); }); st.addEventListener('pointerdown', to); }

// ---- what is left of them
$('#bonefig').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#bonefig button').forEach((q) => q.setAttribute('aria-pressed', String(q === b))); b.scrollIntoView({ block: 'nearest', inline: 'center' }); const f = FOSSIL[b.dataset.f]; $('#bonefig .stage').innerHTML = skeletonSVG(f.life, { keep: f.keep, unsure: f.unsure, title: 'The bones that survive of ' + f.who }); $('#bonesay').innerHTML = fossilText(f, cite); });

// ---- call somebody up. Only while that part of the page is in view.
let chosen = 'triceratops', called = null; const callUp = (k) => { called = k; if (live) live.call = k; };
{ const c = $('.chips'), b = $('[aria-pressed=true]', c); if (b) c.scrollLeft = b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }
$('.chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press(b.parentNode, b); chosen = b.dataset.k; $('#nsay').innerHTML = castText(chosen, cite); b.scrollIntoView({ block: 'nearest', inline: 'center' }); if (called) callUp(chosen); const r = $('#turn').getBoundingClientRect(); if (live && r.bottom < innerHeight * .3) $('#turn').scrollIntoView({ block: 'start' }); });
new IntersectionObserver(([e]) => callUp(e.isIntersecting ? chosen : null), { rootMargin: '-35% 0px -35% 0px' }).observe($('#neighbours'));
const win = $('#turn'); let drag = null; win.addEventListener('pointerdown', (e) => { drag = [e.pointerId, e.clientX, e.clientY]; if (e.pointerType === 'mouse') win.setPointerCapture(e.pointerId); }); win.addEventListener('pointermove', (e) => { if (!drag || drag[0] !== e.pointerId || !live) return; live.S.look((e.clientX - drag[1]) * .008, e.pointerType === 'mouse' ? (e.clientY - drag[2]) * .005 : 0); drag = [e.pointerId, e.clientX, e.clientY]; }); for (const q of ['pointerup', 'pointercancel']) win.addEventListener(q, () => { drag = null; });

// ---- a source, without losing your place
const pop = document.createElement('div'); pop.id = 'pop'; pop.hidden = true; document.body.append(pop); let hide = 0, popFor = null;
const show = (a) => { clearTimeout(hide); const s = BY_KEY[a.hash.slice(3)]; if (!s) return; popFor = a; const url = s.doi ? 'https://doi.org/' + s.doi.replace(/</g, '%3C').replace(/>/g, '%3E') : s.url; pop.innerHTML = `<p><b>${esc(s.t)}</b></p><p>${esc(s.a)} (${yearOf(s)}). ${esc(s.j)}.</p><p class="note">${esc(s.note)} ${READ[s.read]}</p>${url ? `<a href="${esc(url)}">Open the source</a>` : ''}`; pop.hidden = false; const r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left - 20)) + 'px'; pop.style.top = (r.bottom + h + 14 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px'; };
const away = (ms) => { clearTimeout(hide); hide = setTimeout(() => { pop.hidden = true; popFor = null; }, ms); }, fine = matchMedia('(hover: hover)');
document.addEventListener('pointerover', (e) => { if (!fine.matches) return; const a = e.target.closest('a.c'); if (a) show(a); else if (e.target.closest('#pop')) clearTimeout(hide); else if (popFor) away(180); });
document.addEventListener('click', (e) => { const a = e.target.closest('a.c'); if (a && !fine.matches) { e.preventDefault(); popFor === a ? away(0) : show(a); } else if (!e.target.closest('#pop') && popFor) away(0); if (a && fine.matches) reveal(); });
addEventListener('scroll', () => popFor && away(0), { passive: true }); addEventListener('keydown', (e) => { if (e.key === 'Escape') away(0); });

// ---- the bibliography
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = $('#q'), topic = $('#topic'), oa = $('#oa'), items = $$('#bib li').map((e) => ({ e, s: plain(e.textContent) })); $('#filter').hidden = false;
function sift() { const w = plain(q.value).split(/\s+/).filter(Boolean); let n = 0; for (const { e, s } of items) { const ok = w.every((x) => s.includes(x)) && (!topic.value || e.dataset.t.split(' ').includes(topic.value)) && (!oa.checked || 'oa' in e.dataset); e.hidden = !ok; n += ok; } $('#nshown').textContent = n === items.length ? '' : n ? `${n} of ${items.length}` : 'Nothing matches. Try fewer words.'; }
function reveal() { if (!q.value && !topic.value && !oa.checked) return; q.value = ''; topic.value = ''; oa.checked = false; sift(); } [q, topic, oa].forEach((e) => e.addEventListener('input', sift));

// ---- where you are
const links = new Map($$('#rail a').map((a) => [a.hash.slice(1), a])), secs = $$('section[id]'), where = () => { const y = innerHeight * .4; let c = null; for (const s of secs) if (s.getBoundingClientRect().top < y) c = s; links.forEach((a, k) => (c && k === c.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); $('#rail').classList.toggle('on', !!c); }; let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; where(); }); }, { passive: true }); where();

// ---- the clock in the corner, and the country behind, if this machine can take it.
// A still picture and plain colours do otherwise.
const tell = $('#tell'), gauge = $('#gauge'), dot = $('#here'); let said = '';
const clock = (t, on) => {
  if (t == null) { tell.classList.remove('on'); return; }
  tell.classList.toggle('on', !!on);
  const [n, u] = gaugeWords(t); if (n + u !== said) { said = n + u; gauge.innerHTML = `<b>${n}</b> ${u}`; }
  dot.style.left = (along(t) * 100).toFixed(2) + '%';
};
const Q = new URLSearchParams(location.search), can = root.classList.contains('alive'); // decided in the head, so that the page never jumps
const soon = self.requestIdleCallback || ((f) => setTimeout(f, 300)); if (can) soon(async () => {
  try {
    const { brink } = await import('./brink.js'), stops = $$('[data-t][data-who]');
    for (const e of stops) e.dataset.u = step(seconds(e.dataset.t));
    live = await brink({ canvas: $('#live'), url: 'engine/animals.bin.gz', stops, gaps: $$('.gap'), end: $('#clay'), wash: $('#wash'), tell: clock, rock: $('#mark'), small: matchMedia('(pointer: coarse)').matches || innerWidth < 800, keep: Q.has('keep') });
    callUp(called); live.start(); self.__brink = live;
  } catch (e) { root.classList.remove('alive'); console.info('Staying with the picture:', e.message); if (Q.has('keep')) console.error(e); }
}, { timeout: 1200 });
