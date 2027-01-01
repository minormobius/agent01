// The page works without this. It adds: the live sea, drawings that answer, the
// source popover and the bibliography filter.
import { BY_KEY, shortCite, yearOf } from './sources.js';
import { FOSSIL } from './fossils.js';
import { NEIGHBOURS } from './neighbours.js';
import { skeletonSVG } from './skeleton.js';
import { sizeSVG, tailSVG, TAILS, webSVG, webWords, burySVG, mmOf } from './figures.js';
import { READ, fossilText, sizeWords, buryWords, esc } from './words.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const cite = (keys) => keys.map((k) => `<a class="c" href="#s-${k}">${esc(shortCite(k))}</a>`).join(', ');
const press = (g, b) => $$('button', g).forEach((q) => q.setAttribute('aria-pressed', String(q === b)));
root.classList.add('js'); let sea = null, grown = 5.4, called = null;

// ---- drawings are redrawn at the width they have, so their lettering stays readable
const wide = (sel, draw) => { const box = $(sel + ' .stage'); let w = 0; const go = () => { if (w) box.innerHTML = draw(w); }; new ResizeObserver(([e]) => { const n = Math.round(Math.min(900, e.contentRect.width)); if (n && Math.abs(n - w) > 2) { w = n; go(); } }).observe(box); return go; };
const grow = $('#grow'), size = wide('#growfig', (w) => sizeSVG(grown, w)); grow.addEventListener('input', () => { grown = +grow.value; const s = sizeWords(grown); $('#growout').innerHTML = `<b>${s.top}.</b> ${s.say}`; size(); if (sea && !called) sea.cast('tylosaurus', grown); }); { const s = sizeWords(grown); $('#growout').innerHTML = `<b>${s.top}.</b> ${s.say}`; }
const mm = $('#mm'), bury = wide('#buryfig', (w) => burySVG(mmOf(+mm.value), w)), tellBury = () => { const v = mmOf(+mm.value); $('#mmout').innerHTML = v ? `<b>About ${buryWords(v).text}.</b>` : '<b>Just landed.</b>'; }; mm.addEventListener('input', () => { bury(); tellBury(); }); tellBury();
$('#tailfig .pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press(b.parentNode, b); const i = +b.dataset.i, t = TAILS[i]; $('#tailfig .stage').innerHTML = tailSVG(i); $('#tailsay').innerHTML = `<h4>${t.h}</h4><p>${t.t} ${cite(t.src)}</p>`; });

// ---- who ate whom
let pick = 'tylosaurus'; const web = wide('#webfig', (w) => webSVG(pick, w)), choose = (g, focus) => { pick = g.dataset.n; web(); $('#websay').innerHTML = webWords(pick, cite); if (focus) $(`#webfig [data-n=${pick}]`).focus({ preventScroll: true }); };
$('#webfig .stage').addEventListener('click', (e) => { const g = e.target.closest('.diner'); if (g) choose(g); }); $('#webfig .stage').addEventListener('keydown', (e) => { const g = e.target.closest('.diner'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(g, true); } });

// ---- what is left of them
$('#bonefig').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#bonefig button').forEach((q) => q.setAttribute('aria-pressed', String(q === b))); b.scrollIntoView({ block: 'nearest', inline: 'center' }); const f = FOSSIL[b.dataset.f]; $('#bonefig .stage').innerHTML = skeletonSVG(f.life, { keep: f.keep, unsure: f.unsure, title: 'The bones that survive of ' + f.no }); $('#bonesay').innerHTML = fossilText(f, cite); });

// ---- call up a neighbour. Only while that part of the page is in view.
let chosen = NEIGHBOURS[0]; const callUp = (n) => { called = n; if (!sea) return; n ? sea.cast(n.k, n.L) : sea.cast('tylosaurus', grown); };
$('.chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press(b.parentNode, b); chosen = NEIGHBOURS.find((n) => n.k === b.dataset.k); $('#nsay').innerHTML = `<h3>${chosen.n} <small>${chosen.what}</small></h3><p>${chosen.t} ${cite(chosen.src)}</p>`; b.scrollIntoView({ block: 'nearest', inline: 'center' }); if (called) callUp(chosen); const r = $('#turn').getBoundingClientRect(); if (sea && r.bottom < innerHeight * .3) $('#turn').scrollIntoView({ block: 'start' }); });
new IntersectionObserver(([e]) => callUp(e.isIntersecting ? chosen : null), { rootMargin: '-35% 0px -35% 0px' }).observe($('#neighbours'));
const win = $('#turn'); let drag = null; win.addEventListener('pointerdown', (e) => { drag = [e.pointerId, e.clientX, e.clientY]; if (e.pointerType === 'mouse') win.setPointerCapture(e.pointerId); }); win.addEventListener('pointermove', (e) => { if (!drag || drag[0] !== e.pointerId || !sea) return; sea.S.look((e.clientX - drag[1]) * .008, e.pointerType === 'mouse' ? (e.clientY - drag[2]) * .005 : 0); drag = [e.pointerId, e.clientX, e.clientY]; }); for (const q of ['pointerup', 'pointercancel']) win.addEventListener(q, () => { drag = null; });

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

// ---- the sea, if this machine can take it. A still picture and plain colours do otherwise.
const Q = new URLSearchParams(location.search), can = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData && !Q.has('still');
if (can) (self.requestIdleCallback || ((f) => setTimeout(f, 400)))(async () => {
  try { const { dive } = await import('./dive.js'); sea = await dive({ canvas: $('#live'), url: 'engine/animals.bin.gz', stops: $$('[data-y]'), gaps: $$('.gap'), end: $('#chalk'), wash: $('#wash'), gauge: $('#gauge'), small: matchMedia('(pointer: coarse)').matches || innerWidth < 800, keep: Q.has('keep') }); called ? callUp(called) : sea.cast('tylosaurus', grown); sea.start(); self.__dive = sea; }
  catch (e) { console.info('Staying with the picture:', e.message); }
}, { timeout: 1500 });
