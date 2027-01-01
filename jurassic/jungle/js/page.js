// The page works without this. It adds: the live forest, drawings that answer, the
// source popover and the bibliography filter.
import { BY_KEY, shortCite, yearOf } from './sources.js';
import { FOSSIL } from './fossils.js';
import { skeletonSVG } from './skeleton.js';
import { kindsSVG, sizeSVG, squeezeSVG, heatSVG } from './figures.js';
import { READ, castText, fossilText, kindsWords, sizeWords, squeezeWords, gaugeWords, HALF, esc } from './words.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const cite = (keys) => keys.map((k) => `<a class="c" href="#s-${k}">${esc(shortCite(k))}</a>`).join(', ');
const press = (g, b) => $$('button', g).forEach((q) => q.setAttribute('aria-pressed', String(q === b)));
root.classList.add('js'); let live = null;

// ---- drawings are redrawn at the width they have, so their lettering stays readable
const wide = (box, draw, max = 900) => { let w = 0; const go = () => { if (w) box.innerHTML = draw(w); }; new ResizeObserver(([e]) => { const n = Math.round(Math.min(max, e.contentRect.width)); if (n && Math.abs(n - w) > 2) { w = n; go(); } }).observe(box); return go; };
wide($('#heatfig .stage'), heatSVG);
const my = $('#my'), since = () => my.value / 10, kinds = wide($('#kindfig .stage'), (w) => kindsSVG(since(), w)), pass = () => { kinds(); $('#myout').innerHTML = kindsWords(since()); }; my.addEventListener('input', pass); pass();
const long = $('#long'), size = wide($('#sizefig .stage'), (w) => sizeSVG(long.value / 10, w)), grow = () => { const L = long.value / 10; size(); $('#longout').innerHTML = sizeWords(L); $$('#sizefig .pick button').forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(b.dataset.l - L) < .06))); }; long.addEventListener('input', grow); grow();
$('#sizefig .pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; long.value = Math.round(b.dataset.l * 10); grow(); });

// ---- hold to squeeze
{ const b = $('#squeeze'); let held = 0, on = false, last = 0, top = 0; const bar = wide($('#squeezefig .stage'), (w) => squeezeSVG(held, w)), say = () => { bar(); $('#squeezeout').innerHTML = squeezeWords(on || held >= HALF ? held : held > 0 ? held : 0); };
  const run = (t) => { const dt = Math.min(.6, (t - last) / 1000); last = t; if (on) held = Math.min(HALF, held + dt); else if (top < HALF) held = Math.max(0, held - dt * 4); say(); if (on && held >= HALF) { top = HALF; on = false; b.classList.remove('on'); b.textContent = 'Again'; return; } if (on || held > 0 && top < HALF) requestAnimationFrame(run); };
  const press = () => { if (on) return; if (held >= HALF) { held = 0; } top = 0; on = true; b.textContent = 'Hold to squeeze'; b.classList.add('on'); last = performance.now(); requestAnimationFrame(run); }, loose = () => { if (!on) return; on = false; b.classList.remove('on'); };
  b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); press(); }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(q, loose); b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }); b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); loose(); } }); }

// ---- what is left of them
$('#bonefig').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#bonefig button').forEach((q) => q.setAttribute('aria-pressed', String(q === b))); b.scrollIntoView({ block: 'nearest', inline: 'center' }); const f = FOSSIL[b.dataset.f]; $('#bonefig .stage').innerHTML = skeletonSVG(f.life, { keep: f.keep, unsure: f.unsure, title: 'The bones that survive of ' + f.no }); $('#bonesay').innerHTML = fossilText(f, cite); });

// ---- call somebody up. Only while that part of the page is in view.
let chosen = 'titanoboa', called = null; const callUp = (k) => { called = k; if (live) live.call = k && (k === 'titanoboa' ? 'swim' : k); };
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

// ---- the forest, if this machine can take it. A still picture and plain colours do otherwise.
const Q = new URLSearchParams(location.search), can = root.classList.contains('alive'); // decided in the head, so that the page never jumps
const soon = self.requestIdleCallback || ((f) => setTimeout(f, 300)); if (can) soon(async () => {
  try { const { grove } = await import('./grove.js'); live = await grove({ canvas: $('#live'), url: 'engine/animals.bin.gz', stops: $$('[data-a]'), gaps: $$('.gap'), end: $('#clay'), wash: $('#wash'), gauge: $('#gauge'), small: matchMedia('(pointer: coarse)').matches || innerWidth < 800, keep: Q.has('keep'), words: gaugeWords }); callUp(called); live.start(); self.__grove = live; }
  catch (e) { root.classList.remove('alive'); console.info('Staying with the picture:', e.message); }
}, { timeout: 1200 });
