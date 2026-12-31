// The page works without this. It adds: skeletons you can pick and touch, the
// sliders, the source popover, the bibliography filter and the live animal.
import { SPECIMENS, SPEC } from './specimens.js';
import { BY_KEY, shortCite } from './sources.js';
import { VIEW } from './skeleton.js';
import { crestSVG, crestWords, reachSVG, sizeSVG, bodyOf, tracksSVG, speedWords, treeSVG, TREES } from './figures.js';
import { specimenText, boneText, coverage, esc, READ } from './words.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cite = (keys) => keys.map((k) => `<a class="c" href="#s-${k}">${esc(shortCite(k))}</a>`).join(', ');
document.documentElement.classList.add('js');

// Keep SVG lettering the same size on the screen whatever the drawing's width.
const fit = (svg) => { const w = svg.getBoundingClientRect().width; if (w) svg.style.setProperty('--k', (svg.viewBox.baseVal.width / w).toFixed(4)); };
const ro = new ResizeObserver((l) => l.forEach((e) => { const s = $('svg', e.target); if (s) fit(s); })); $$('.stage').forEach((s) => ro.observe(s));
const draw = (box, html) => { box.innerHTML = html; fit($('svg', box)); };
const press = (group, b) => $$('button', group).forEach((q) => q.setAttribute('aria-pressed', String(q === b)));

// ---- the skeletons
$('#picker').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; press($('#picker'), b); const id = b.dataset.s, fig = $('#specfig'), real = SPECIMENS.filter((s) => !['MNA', 'none'].includes(s.id)), all = id === 'all', n = all && coverage(real); fig.classList.toggle('count', all);
  for (const p of $$('.bone', fig)) { const k = p.dataset.bone, q = k.replace(/[LR]$/, ''); p.setAttribute('class', 'bone' + (/L$/.test(k) ? ' far' : '') + (all ? ' n' + (n[q] || 0) : SPEC[id].has[k] === 1 ? ' full' : SPEC[id].has[k] ? ' part' : ' none')); }
  $('.key', fig).innerHTML = all ? [1, 2, 3, 4, 5].map((i) => `<span><i class="n${i}"></i>${i}</span>`).join('') + '<span>skeletons keep some of it</span>' : '<span><i class="k1"></i>preserved</span><span><i class="k2"></i>partly</span><span><i class="k0"></i>lost</span>';
  $('#specsay').innerHTML = all ? '<h3>All five together</h3><p>Add the five skeletons up and almost every bone is known from somewhere. The braincase, neck and back are known from all or nearly all of them. The wishbone and the breastbones are not preserved in any.</p>' : specimenText(SPEC[id], cite);
});

// ---- bone by bone
const bf = $('#bonefig'), bsvg = $('svg', bf); let cur;
const tell = (id) => { if (cur === id) return; cur = id; const q = id.replace(/[LR]$/, ''); $$('.bone', bf).forEach((p) => p.classList.toggle('hot', p.dataset.bone.replace(/[LR]$/, '') === q)); $('#bonesay').innerHTML = boneText(id, cite); };
bf.addEventListener('click', (e) => { const p = e.target.closest('.bone'); if (p) tell(p.dataset.bone); });
bf.addEventListener('keydown', (e) => { const p = e.target.closest('.bone'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tell(p.dataset.bone); } });
$$('.bone.far', bf).forEach((p) => p.setAttribute('tabindex', '-1')); tell('crest');
const VIEWS = { all: VIEW, skull: [160, -236, 96, 60], arm: [38, -138, 136, 98], hip: [-60, -152, 165, 166] };
$('.views', bf).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press($('.views', bf), b); const v = VIEWS[b.dataset.view], r = VIEW[2] / VIEW[3]; let [x, y, w, h] = v; if (w / h < r) { x -= (h * r - w) / 2; w = h * r; } else { y -= (w / r - h) / 2; h = w / r; } glide(bsvg, [x, y, w, h]); if (b.dataset.view !== 'all') tell({ skull: 'crest', arm: 'handR', hip: 'ilium' }[b.dataset.view]); });
const still = matchMedia('(prefers-reduced-motion: reduce)');
function glide(svg, to) { const from = svg.getAttribute('viewBox').split(' ').map(Number), t0 = performance.now(), D = still.matches ? 1 : 420; const go = (t) => { const u = Math.min(1, (t - t0) / D), e = 1 - (1 - u) ** 3; svg.setAttribute('viewBox', from.map((v, i) => (v + (to[i] - v) * e).toFixed(2)).join(' ')); if (u < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }

// ---- sliders
const slide = (ids, fn) => { const els = ids.map((i) => $('#' + i)), go = () => fn(...els.map((e) => +e.value)); els.forEach((e) => e.addEventListener('input', go)); go(); };
slide(['keratin'], (k) => { draw($('#crestfig .stage'), crestSVG(k)); $('#kerout').textContent = crestWords(k); });
slide(['sho', 'elb'], (a, b) => draw($('#reachfig .stage'), reachSVG(a, b)));
slide(['kg'], (kg) => { draw($('#sizefig .stage'), sizeSVG(kg)); const b = bodyOf(kg); $('#kgout').textContent = `${kg} kg, ${b.length.toFixed(1)} m long, hips at ${b.hip.toFixed(2)} m${kg > 400 ? '. Bigger than any known' : ''}`; });
slide(['foot', 'stride'], (f, s) => { draw($('#trackfig .stage'), tracksSVG(f, s)); $('#speedsay').innerHTML = speedWords(f, s); });
$('#treepick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; press($('#treepick'), b); const i = +b.dataset.t; draw($('#treefig .stage'), treeSVG(i)); $('#treesay').innerHTML = TREES[i].s + ' ' + cite(TREES[i].src); });

// ---- injuries: chart and list point at each other
const af = $('#armfig'), mark = (id) => $$('[data-injury]', af).forEach((e) => e.classList.toggle('on', e.dataset.injury === id));
for (const ev of ['pointerover', 'click', 'focusin']) af.addEventListener(ev, (e) => { const t = e.target.closest('[data-injury]'); if (t) mark(t.dataset.injury); });
af.addEventListener('pointerleave', () => mark(null));

// ---- a source, without losing your place
const pop = document.createElement('div'); pop.id = 'pop'; pop.hidden = true; document.body.append(pop); let hide = 0, popFor = null;
const show = (a) => { clearTimeout(hide); const s = BY_KEY[a.hash.slice(3)]; if (!s) return; popFor = a; const url = s.doi ? 'https://doi.org/' + s.doi.replace(/</g, '%3C').replace(/>/g, '%3E') : s.url; pop.innerHTML = `<p><b>${esc(s.t)}</b></p><p>${esc(s.a)} (${s.y}). ${esc(s.j)}.</p><p class="note">${READ[s.read]}${s.oa ? ' Free to read.' : ''}</p>${url ? `<a href="${esc(url)}">${s.oa ? 'Read it' : 'Find it'}</a>` : ''}`; pop.hidden = false; const r = a.getClientRects()[0], w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left)) + 'px'; pop.style.top = (r.bottom + h + 14 > innerHeight && r.top > h + 14 ? r.top - h - 8 : r.bottom + 8) + 'px'; };
const away = (ms) => { clearTimeout(hide); hide = setTimeout(() => { pop.hidden = true; popFor = null; }, ms); };
const fine = matchMedia('(hover: hover)');
document.addEventListener('pointerover', (e) => { if (!fine.matches) return; const a = e.target.closest('a.c'); if (a) show(a); else if (e.target.closest('#pop')) clearTimeout(hide); else if (popFor) away(180); });
document.addEventListener('click', (e) => { const a = e.target.closest('a.c'); if (a && !fine.matches) { e.preventDefault(); popFor === a ? away(0) : show(a); } else if (!e.target.closest('#pop')) { if (popFor) away(0); } if (a && fine.matches) { reveal(); } });
addEventListener('scroll', () => popFor && away(0), { passive: true }); addEventListener('keydown', (e) => { if (e.key === 'Escape') away(0); });

// ---- the bibliography
const q = $('#q'), topic = $('#topic'), oa = $('#oa'), items = $$('#bib li').map((e) => ({ e, s: e.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') })); $('#filter').hidden = false;
function sift() { const w = q.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean); let n = 0; for (const { e, s } of items) { const ok = w.every((x) => s.includes(x)) && (!topic.value || e.dataset.t.split(' ').includes(topic.value)) && (!oa.checked || 'oa' in e.dataset); e.hidden = !ok; n += ok; } $('#nshown').textContent = n === items.length ? '' : n ? `${n} of ${items.length}` : 'Nothing matches. Try fewer words.'; }
function reveal() { if (!q.value && !topic.value && !oa.checked) return; q.value = ''; topic.value = ''; oa.checked = false; sift(); }
[q, topic, oa].forEach((e) => e.addEventListener('input', sift));

// ---- the column of beds knows where you are
const links = new Map($$('#raill a').map((a) => [a.hash.slice(1), a])), rail = $('#rail'), rb = $('#railb'); const secs = $$('main section');
const where = () => { const y = innerHeight * 0.32; let c = null; for (const s of secs) if (s.getBoundingClientRect().top < y) c = s; links.forEach((a, k) => { const on = c && k === c.id; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); rb.textContent = c ? links.get(c.id).textContent : 'Contents'; }; let tick = 0; addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; where(); }); }, { passive: true }); where();
rb.addEventListener('click', () => { const o = rail.classList.toggle('open'); rb.setAttribute('aria-expanded', String(o)); }); $('#raill').addEventListener('click', () => { rail.classList.remove('open'); rb.setAttribute('aria-expanded', 'false'); });

// ---- the animal at the top, if this machine can take it
const params = new URLSearchParams(location.search), can = !still.matches && matchMedia('(min-width: 900px) and (pointer: fine)').matches && !(navigator.connection && navigator.connection.saveData) && (navigator.hardwareConcurrency || 4) >= 4 && !params.has('still');
if (can) (self.requestIdleCallback || ((f) => setTimeout(f, 600)))(async () => {
  try {
    const [{ Stage }, { Sim }, { riverX }] = await Promise.all([import('../engine/stage.js'), import('../engine/sim.js'), import('../engine/world.js')]), cv = $('#live'), hero = $('#hero');
    const st = await Stage.open(cv, { url: 'engine/animals.bin.gz', keep: params.has('keep') }), sim = new Sim(st.W, 7); Object.assign(sim.p, { mass: 372, x: 18.2, z: -6.4, yaw: -1.9 }); st.attach(sim); st.cam.yaw = -4.3; st.cam.zoom = 0.62; let last = 0, seen = true, bad = 0, dir = 1; const off = sim.p.x - riverX(sim.p.z); new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); requestAnimationFrame(loop); } }, { threshold: 0.02 }).observe(hero);
    const loop = (t) => { if (!seen || document.hidden) { last = t; if (seen) setTimeout(() => requestAnimationFrame(loop), 300); return; } const ms = t - last, dt = Math.min(0.05, ms / 1000); last = t; st.tune(ms); if (st.ms > 45 && ++bad > 200) { hero.classList.remove('live'); return; } // too slow: put the picture back
      const p = sim.p, T = st.time; if (Math.abs(p.z) > 120) dir = -Math.sign(p.z); const hx = riverX(p.z + dir * 7) + off - p.x, h = Math.hypot(hx, 7); sim.step(dt, { mx: hx / h * 0.8, mz: dir * 7 / h * 0.8, display: T % 19 > 16.6 }); sim.energy = 80; sim.health = 100; sim.t = Math.min(sim.t, 12); sim.drain();
      st.frame(dt, { mode: 'orbit', t: 0.42 + 0.16 * Math.sin(T * 0.05), aside: [0.42, 0.16] }); if (T > 0.4) hero.classList.add('live'); requestAnimationFrame(loop); };
    last = performance.now(); requestAnimationFrame(loop); self.__stage = st;
  } catch (e) { console.info('Staying with the picture:', e.message); }
});
