// The game's shell: input, the loop, the HUD and the screens. What happens is
// decided in engine/sim.js and world.js; how it looks, in engine/stage.js.
import { Stage } from '../engine/stage.js';
import { Sim, World, CAST, HERB, LIVES, YEAR, DAY, yearsOf } from '../engine/sim.js';
import { KINDS, SUNSET } from '../engine/world.js';
import { ground, heightAt, slopeAt, FLOOD } from '../engine/land.js';
import { SETS, asteroid } from '../engine/sky.js';
import { clamp, damp, smooth, wrapPi, TAU } from '../engine/maths.js';
import { Sound } from '../engine/sound.js';
import { NOTES, NOTE, TAGS, mine } from '../js/notes.js';
import { FOSSILS, fate } from '../js/fossils.js';
import { shortCite } from '../js/sources.js';
import { skeletonSVG } from '../js/skeleton.js';
import { OUTLINES } from '../js/outlines.js';
import { chart, survey } from '../js/chart.js';
import { Stick } from './stick.js';

const $ = (s, r = document) => r.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }, Q = new URLSearchParams(location.search);
const hud = $('#hud'), canvas = $('#view'), body = document.body; let touchy = matchMedia('(pointer: coarse)').matches || Q.has('touch'); body.classList.toggle('touch', touchy);
/** Whatever was used last decides which controls are on screen: tablets have keyboards, laptops have touchscreens. */
const use = (touch) => { if (touchy === touch) return; touchy = touch; body.classList.toggle('touch', touch); boxes = null; };
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') use(true); }, true);
const KEY = (k, t) => (touchy ? `<b>${t}</b>` : `<kbd>${k}</kbd>`), N = (n, a, b = a + 's') => n + ' ' + (n === 1 ? a : b), WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], word = (n) => WORD[n] || String(n), Cap = (s) => s[0].toUpperCase() + s.slice(1), ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'], ord = (n) => ORD[n] || n + 'th';
const PLAIN = { croc: 'crocodilian', mosasaur: 'mosasaur', azhdarchid: 'giant pterosaur', digger: 'digger' };
/** Who: as a label, with "a" in front, and at the start of a sentence. */
const name = (k) => PLAIN[k] || CAST[k]?.name || k, an = (k) => { const s = name(k); return (/^[AEIO]/i.test(s) ? 'an ' : 'a ') + s; }, The = (k) => (PLAIN[k] ? 'The ' + PLAIN[k] : name(k));
const LIFE = { tyrannosaurus: { short: 'tyr', alt: 'Call' }, triceratops: { short: 'tri', alt: 'Call' }, digger: { short: 'dig', alt: 'Dig' } }, ORDER = Object.keys(LIFE), others = (l) => ORDER.filter((q) => q !== l), SEASON = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter', last: 'The last day', dark: 'The dark' };
const many = (y) => (y >= 1e5 ? [, 'a', 'two', 'three', 'four', 'five'][Math.round(y / 1e5)] + ' hundred thousand' : y >= 1000 ? (y < 2000 ? 'a thousand' : Math.round(y / 1000) + ' thousand') : word(Math.floor(y)));
/** The date, for people. Before the last day, years are counted from when this valley was new; after it, from then. */
const date = (w) => (w.T == null ? (w.coming ? 'The last spring' : `Year ${w.year + 1}, ${SEASON[w.season].toLowerCase()}`) : !w.since ? 'The last day' : w.since < 3 ? (w.since < .08 ? 'The first days after' : w.since < 1 ? `Month ${Math.ceil(w.since * 12)} of the dark` : `Year ${Math.floor(w.since) + 1} of the dark`) : `${Cap(many(w.since))} years after, ${SEASON[w.season].toLowerCase()}`);
const mass = (kg) => (kg < 1 ? Math.round(kg * 1000) + ' g' : kg < 10 ? kg.toFixed(1) + ' kg' : kg < 1000 ? Math.round(kg) + ' kg' : (kg / 1000).toFixed(1) + ' tonnes');
/** The same minute in the Chicxulub explorer, seen from about here. */
const STUDIO = (T) => `https://studio.mino.mobi/chicxulub/?t=${Math.round(clamp(T, -60, 10800))}&view=surface&lat=47&lon=-89`;

// ---------------------------------------------------------------- what lasts
const store = { get(k) { try { return JSON.parse(localStorage.getItem('hellcreek.' + k)) || {}; } catch { return {}; } }, set(k, v) { try { localStorage.setItem('hellcreek.' + k, JSON.stringify(v)); } catch { /* private windows */ } } };
const drawer = store.get('drawer'), known = store.get('notes'), set = store.get('set'); let kept = store.get('world');
const ending = (w) => w.T != null || w.coming;
/**
 * One valley that all three share and that goes on for as long as you like: { w, me: { life: who you are } }.
 * The last spring is played in a copy of it, one for each life: { last: { life: { w, me } } }. So it can always be gone back from.
 */
function keep() { if (!sim || mode === 'title') return; const me = sim.phase === 'life' || sim.goes ? sim.save() : null, l = sim.life; kept = ending(sim.w) ? { ...kept, last: { ...kept.last, [l]: { w: sim.w.save(), me } } } : { ...kept, w: sim.w.save(), me: { ...kept.me, [l]: me } }; store.set('world', kept); }

// ---------------------------------------------------------------------- input
const keys = new Set(), held = { act: 0, sniff: 0, alt: 0 }, stick = new Stick($('#stick')), pads = [...document.querySelectorAll('.pad')]; let drag = null, boxes = null;
/** Everything let go at once. */
function drop() { keys.clear(); for (const k in held) held[k] = 0; pads.forEach((b) => b.classList.remove('on')); stick.reset(); drag = null; }
const MAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'run', ShiftRight: 'run', Space: 'act', KeyQ: 'sniff', KeyE: 'alt' };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (mode === 'play') { const k = MAP[e.code]; if (k && !(e.code === 'Space' && e.target.matches?.('button:focus-visible'))) { use(false); keys.add(k); e.preventDefault(); return; } if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); return pause(); } if (e.code === 'KeyN') return book(); if (e.code === 'KeyM') return unfold(); if (e.code === 'KeyL') return gaze(); }
  else if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyM' && !$('#chart').hidden)) { !$('#chart').hidden ? fold() : !$('#book').hidden ? shut() : resume(); }
});
addEventListener('keyup', (e) => { const k = MAP[e.code]; if (k) keys.delete(k); });
addEventListener('blur', () => { drop(); if (mode === 'play') pause(); });
addEventListener('resize', () => { stick.reset(); drag = null; boxes = null; if (!$('#chart').hidden) requestAnimationFrame(paper); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') pause(); else if (mode === 'end') keep(); } });
const hold = (e, t) => { try { t.setPointerCapture(e.pointerId); } catch { /* already lifted */ } };
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.pointerType !== 'mouse' && stick.wants(e.clientX, e.clientY)) { stick.down(e.pointerId, e.clientX, e.clientY); hold(e, canvas); } else if (!drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; hold(e, canvas); }
});
canvas.addEventListener('pointermove', (e) => { if (stick.move(e.pointerId, e.clientX, e.clientY)) return; if (drag && e.pointerId === drag.id) { stage.look((e.clientX - drag.x) * .0056, (e.clientY - drag.y) * .004); drag.x = e.clientX; drag.y = e.clientY; } });
const lift = (e) => { stick.up(e.pointerId); if (drag && e.pointerId === drag.id) drag = null; };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, lift);
for (const b of pads) { const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { e.preventDefault(); hold(e, b); held[k] = 1; b.classList.add('on'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { held[k] = 0; b.classList.remove('on'); }); }
// No magnifier, no long-press menu, no page zoom under two thumbs.
for (const t of [canvas, ...pads]) { t.addEventListener('contextmenu', (e) => e.preventDefault()); t.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); }
// A browser sends no "click" for a second finger, so with a thumb on the stick nothing else could be tapped. Send it ourselves.
const second = new Map(); let sent = -1e9;
addEventListener('pointerdown', (e) => { const b = !e.isPrimary && e.pointerType !== 'mouse' && e.target.closest?.('button:not(.pad), a, .card'); if (b) second.set(e.pointerId, b); }, true);
addEventListener('pointerup', (e) => { const b = second.get(e.pointerId); second.delete(e.pointerId); if (b && b.contains(document.elementFromPoint(e.clientX, e.clientY))) { b.click(); sent = performance.now(); } }, true);
addEventListener('pointercancel', (e) => second.delete(e.pointerId), true);
addEventListener('click', (e) => { if (e.isTrusted && performance.now() - sent < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('gesturestart', (e) => { if (mode === 'play') e.preventDefault(); });
let loose = true; // after going below ground the stick has to come home once before it can take you out again
function read() {
  const has = (k) => keys.has(k) || !!held[k]; let x = (has('right') ? 1 : 0) - (has('left') ? 1 : 0) + stick.x, y = (has('down') ? 1 : 0) - (has('up') ? 1 : 0) + stick.y, run = has('run') || stick.run, act = has('act'), sniff = has('sniff'), alt = has('alt');
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (g) { const d = (v) => (Math.abs(v) > .16 ? v : 0), b = (i) => g.buttons[i] && g.buttons[i].pressed; x += d(g.axes[0] || 0); y += d(g.axes[1] || 0); if (d(g.axes[2] || 0) || d(g.axes[3] || 0)) stage.look(d(g.axes[2]) * .045, d(g.axes[3]) * .03); run = run || b(7) || b(6) || b(10); act = act || b(0); sniff = sniff || b(4) || b(5) || b(3); alt = alt || b(1) || b(2); }
  const m = Math.hypot(x, y), yaw = stage.cam.yaw, f = -y; if (m < .15) loose = true; const mag = loose ? Math.min(1, m) : 0, mx = Math.cos(yaw) * f + Math.sin(yaw) * x, mz = -Math.sin(yaw) * f + Math.cos(yaw) * x, dig = sim.digs; // camera space → the ground
  return { mag, dir: mag ? Math.atan2(-mz, mx) : sim.p.yaw, run: run && mag > 0, act, sniff, dig: dig && alt, call: !dig && alt, look: yaw };
}

// ----------------------------------------------------------------------- loop
let mode = 'title', life = 'tyrannosaurus', lastly = Q.has('last'), sim, stage, last = 0, acc = 0, taught = {}, hunters = new Map(), now = {}, below = 0, since = 0, hands = null; const sound = new Sound(), back = {}; sound.muted = !!set.mute; const H = 1 / 60;
const TITLE = { tyrannosaurus: { day: .50, year: .30, zoom: 1.02, pitch: .05 }, triceratops: { day: .46, year: .62, zoom: 1.12, pitch: .08 }, digger: { day: .52, year: .16, zoom: 1.25, pitch: .12 } };
function loop(t) {
  requestAnimationFrame(loop); const ms = t - last; last = t; if (mode === 'pause' || mode === 'load') return; const dt = Math.min(ms / 1000, .1); stage.tune(ms);
  if (mode === 'title') {
    idle(dt); const v = TITLE[life], wide = innerWidth > innerHeight * 1.1, c = stage.cam; if (lastly) { const A = asteroid(-120).dir, a = Math.atan2(-A[2], A[0]); c.yaw = wrapPi(c.yaw + wrapPi(a + (wide ? .22 : 0) - c.yaw) * Math.min(1, dt * 1.6)); }
    stage.frame(dt, { mode: 'orbit', swing: lastly ? 0 : .05, rain: 0, ...(lastly ? { T: -120 } : { day: v.day }), year: v.year, zoom: v.zoom, ...(wide ? { pitch: lastly ? .02 : v.pitch, aside: [.44, .08] } : { pitch: lastly ? .10 : .42, aside: [0, .64] }) }); return;
  }
  const I = mode === 'end' ? {} : hands ? hands(sim) : read(), w = sim.w; below = sim.p.in ? below + dt : 0; const rate = below && (w.T == null || w.since >= 3) ? 1 + 4 * smooth(1.4, 2.6, below) : 1; // a night underground goes by in seconds; on the last day the world sets its own pace
  acc = Math.min(acc + dt * rate, .2 * rate); while (acc >= H) { sim.step(H, I); acc -= H; } now = I; for (const e of sim.drain()) react(e); stage.frame(dt); listen(dt); paint(dt, I); if (mode === 'play' && (since += dt) > 25) { since = 0; keep(); }
}
/** Behind the title the animals get on by themselves, and take turns. */
function idle(dt) { turnT -= dt; if (turnT < 0) show(ORDER[(ORDER.indexOf(life) + 1) % 3]); const p = sim.p, T = stage.time, w = attract.water, a = idleA, far = sim.digs ? 1.2 : 8, ahead = ground(p.x + Math.cos(a) * far, p.z - Math.sin(a) * far); if (ahead < w + .12 || sim.flora?.treesNear(p.x + Math.cos(a) * far * .7, p.z - Math.sin(a) * far * .7, far * .3).length) idleA += dt * 1.6; else idleA += dt * .10 * Math.sin(T * .2); Object.assign(sim, { calm: 99, suit: 99, duel: 99, due: 0 }); p.food = p.water = .9; p.hp = 1; sim.step(Math.min(dt, .05), { mag: T % 17 < 12 ? .42 : 0, dir: idleA, sniff: Math.abs(T % 17 - 13) < .05 }); sim.drain(); }
let turnT = 1e9, idleA = 0, attract = null;
const show = (l, first) => { life = l; if (!back[l]) { attract ||= new World(4); const at = back.at, s = back[l] = new Sim(l, { world: attract, seed: 3, calm: 99, alone: true, s: 1, ...(at ? { x: at.x, z: at.z, yaw: at.yaw } : {}) }); back.at ||= { x: s.p.x, z: s.p.z, yaw: s.p.yaw }; } const turn = sim && sim !== back[l]; if (turn) { back[l].p.x = sim.p.x; back[l].p.z = sim.p.z; } sim = back[l]; idleA = sim.p.yaw; const wait = stage.attach(sim, !!first), c = stage.cam; if (!lastly) c.yaw = wrapPi(sim.p.yaw + 2.1); turnT = 15; for (const b of document.querySelectorAll('.life')) b.classList.toggle('on', b.dataset.life === l); return wait; };
function hear(x, z) { const p = sim.p, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = wrapPi(Math.atan2(-dz, dx) - stage.cam.yaw), r = sim.digs ? 14 : 24; return [1 / (1 + (d / r) ** 2), clamp(-Math.sin(a) * Math.min(1, d / 5), -.8, .8)]; }
let pulse = 0, callT = 4, near = { d: 99 }, boomT = 9;
function listen(dt) {
  const p = sim.p, w = sim.w, under = !!p.in, T = w.since ? null : w.T, front = T != null && w.b[1] > .5 ? w.b[1] / 9 * clamp(1 - Math.abs(w.b[0] - p.x) / 700) : 0, env = stage.env || {};
  sound.place({ water: near.d - (near.w || 0), flood: w.flood, rain: stage.ease.rain, night: w.night, summer: smooth(.1, .35, w.y) * smooth(.7, .5, w.y), quake: sim.quake || 0, glass: env.glass || 0, heat: sim.heat || 0, bore: front, fire: T != null ? smooth(1380, 1700, T) * smooth(3900, 2600, T) : 0, dark: w.dark, quiet: T != null && T > SETS - 6 || w.since > 0 && w.since < 3, under, v: p.v, dt }); if (sim.phase !== 'life') return;
  const low = Math.max(clamp(1 - p.hp / .32), hunters.size ? .35 : 0); if (low > 0) { pulse -= dt; if (pulse < 0) { pulse = 1.05 - .5 * low; sound.heart(.4 + .6 * low); } }
  if ((callT -= dt) < 0) { callT = 4 + Math.random() * 9; const L = sim.beasts.filter((b) => b.hp > 0 && !b.in && b.state !== 'stalk' && b.kind !== 'croc' && b.kind !== 'mosasaur' && Math.hypot(b.x - p.x, b.z - p.z) < 110), b = L[Math.random() * L.length | 0]; if (b) { const [n, q] = hear(b.x, b.z); b.role === 'kid' ? sound.chirp(n, q) : sound.call(b.kind, b.s, n * .7 * (under ? .5 : 1), q); } }
  if (stage.ease.rain > .6 && (boomT -= dt) < 0) { boomT = 12 + Math.random() * 20; sound.thunder(.25 + .5 * Math.random()); }
}
/** The asteroid is a few hundredths of a degree across. This is the way to see it. */
const canLook = () => mode === 'play' && sim.w.T != null && sim.w.T < SETS - 2 && sim.phase === 'life' && !sim.p.in;
function gaze() { if (!canLook()) return; stage.gaze = !stage.gaze; taught.gaze = 1; lookBtn(); }
function lookBtn() { const b = $('#b-look'), on = canLook(); if (b.hidden === on) { b.hidden = !on; boxes = null; } if (on) b.textContent = stage.gaze ? 'Look back' : 'Look up'; }

// ---------------------------------------------------------- lives, begun and ended
const wait = $('#wait'), copy = (o) => JSON.parse(JSON.stringify(o)); let found = [];
/** o: { life } carries on as the one you were, or begins; { life, last } the same, in the last spring; { sim } is somebody's child. */
async function begin(o) {
  if (mode === 'load') return; mode = 'load'; sound.start(); drop(); document.activeElement?.blur?.(); const busy = o.button, was = busy?.innerHTML; stage.progress = (k) => { const t = `Growing the trees. ${Math.round(k * 100)}%`; wait.hidden = false; wait.textContent = t; if (busy && o.sim) busy.textContent = t; };
  let fresh = false, called = false; const F = stage.R.F, l = o.life, start = (w, x = {}) => { fresh = true; return new Sim(l, { world: w, seed: Math.random() * 1e9 | 0, gen: (w.line[l] || 0) + 1, flora: F, ...x }); };
  if (o.sim) sim = o.sim; else if (o.last) {
    const L = kept.last?.[l]; if (L && (L.me || L.w.since >= 3)) { const w = new World(L.w.seed, copy(L.w)); sim = L.me ? Sim.load(w, L.me, { flora: F }) : start(w, { s: LIVES[l].start * w.big }); }
    else { const w = new World(kept.w ? kept.w.seed : 1 + Math.random() * 1e6 | 0, kept.w ? copy(kept.w) : null), me = kept.me?.[l]; sim = me ? Sim.load(w, copy(me), { flora: F }) : start(w, { s: 1, alone: false }); sim.spring(); called = true; }
  } else { const w = new World(kept.w ? kept.w.seed : 1 + Math.random() * 1e6 | 0, kept.w || null), me = kept.me?.[l]; sim = me ? Sim.load(w, me, { flora: F }) : start(w); }
  sim.w.news.length = 0; life = sim.life; await new Promise((r) => setTimeout(r)); await stage.attach(sim); if (busy && was) busy.innerHTML = was; wait.hidden = true; acc = 0; boxes = null; shown = ''; hunters.clear(); cards.innerHTML = ''; queue.length = 0; slowT = tagT = 0; below = since = 0; loose = true; rise = null; if (fresh) { found = []; if (!called) taught = {}; } if (o.sim) for (const k of ['pair', 'nest', 'due']) delete taught[k];
  $('#title').hidden = $('#end').hidden = $('#paused').hidden = true; hud.hidden = false; $('#veil').style.opacity = 0; red = 0; $('.pad[data-k=alt]').textContent = LIFE[life].alt; mode = 'play'; last = performance.now(); sound.pause(false); count(); canvas.focus({ preventScroll: true }); sim.drain(); keep(); lookBtn();
  const g = sim.gen, w = sim.w, who = life; say(called ? `${w.year > 1 ? 'The years have gone by, and this' : 'This'} is the last spring. It is an afternoon like any other.${sim.digs ? ' Stay near your hole.' : ''}` : o.sim ? `You are one of your own young, ${ord(g)} of your line. ${date(w)}.` : !fresh ? `${date(w)}. You are where you left off.` : w.since >= 3 ? `A new digger, in the world that came after. ${date(w)}.` : g > 1 ? `A new ${name(who)}, in a valley where others lived before you.` : who === 'tyrannosaurus' ? 'You are half as long as you will be, and nobody hunts for you any more. Start with something small, or something dead.' : who === 'triceratops' ? 'You are young, and so are the three with you. Stay together. Eat.' : 'You have just left your mother’s burrow, with a hole of your own. Everything here is bigger than you are.', 8);
}
const kinLine = () => { const k = sim.kin.length; return k ? ` You have ${word(k)} young.` : ''; };
/** How far a line that came through may jump, and what to call it. */
const LEAPS = [[1000, 'a thousand years'], [1e5, 'a hundred thousand years'], [3e5, 'three hundred thousand years']], leaps = () => (sim.digs && sim.w.since >= 3 ? LEAPS.filter(([y]) => y > sim.w.since * 1.2) : []);
function pause() {
  if (mode !== 'play') return; keep(); mode = 'pause'; stage.gaze = false; sound.pause(true); drop(); const w = sim.w, end = ending(w), [x, y] = others(sim.life), jump = sim.goes && leaps()[0]; $('#p-paused').textContent = `${Cap(name(sim.life))}, ${mass(sim.p.kg)}, ${ord(sim.gen)} of your line. ${date(w)}.${kinLine()} ${end ? 'Your valley as it was is safe, and you can go back to it.' : 'This valley is saved on this device.'}`;
  document.querySelectorAll('#paused [data-do=be]').forEach((b, i) => { b.dataset.life = [x, y][i]; b.textContent = `Be ${an([x, y][i])}`; b.hidden = end; }); const L = $('#paused [data-do=last]'); L.hidden = end; L.textContent = 'Bring on the last spring'; L.classList.remove('sure'); $('#paused [data-do=back]').hidden = !end; const J = $('#paused [data-do=leap]'); J.hidden = !jump; if (jump) { J.dataset.years = jump[0]; J.textContent = `Let ${jump[1]} go by`; } const S = $('#p-studio'); S.hidden = !(w.T != null && !w.since); S.href = STUDIO(w.T || 0); $('#paused').hidden = false; $('#paused .go').focus();
}
function resume() { mode = 'play'; $('#paused').hidden = true; sound.pause(false); last = performance.now(); canvas.focus({ preventScroll: true }); }
function mute() { sound.mute(!sound.muted); set.mute = sound.muted; store.set('set', set); label(); } const label = () => { const b = $('#b-sound'); b.textContent = sound.muted ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(!sound.muted)); $('[data-do=sound]').textContent = sound.muted ? 'Turn sound on' : 'Turn sound off'; };

// ------------------------------------------------------------------ the cards
const cards = $('#cards'), queue = []; let showing = 0; const cite = (src) => src.map(shortCite).join('; ');
function card(html, cls, secs) { queue.push({ html, cls, secs, at: performance.now() }); const w = queue.filter((q) => q.cls === 'note'); if (touchy && w.length > 2) queue.splice(queue.indexOf(w[0]), 1); } // the notebook has them all
const say = (t, s = 4.5) => { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].cls === 'line' && queue.length > 2) queue.splice(i, 1); card(t, 'line', s); }, alarm = (t, s = 4) => { for (const c of cards.children) if (!c.note) c.left = Math.min(c.left, .39); queue.unshift({ html: t, cls: 'hit', secs: s, at: performance.now() }); showing = Math.min(showing, .2); };
/** On a phone a field note lies over the gauges until it is tapped; news is a strip along the top that leaves by itself, or sooner if tapped. */
function deal(dt) {
  for (let i = queue.length - 1; i >= 0; i--) if (queue[i].cls !== 'note' && performance.now() - queue[i].at > 9000) queue.splice(i, 1); // old news is no news
  showing = Math.max(0, showing - dt); const up = [...cards.children]; for (const c of up) { if (!(touchy && c.note) || c.left < .4) c.left -= dt; if (c.left < .4) c.classList.add('out'); if (c.left <= 0) c.remove(); }
  if (!queue.length && !up.length) return; const waiting = queue.some((q) => q.cls === 'note'), news = up.some((c) => !c.note); for (const c of up) if (c.note) { const t = c.querySelector('.tap'), w = waiting ? 'Tap for the next' : 'Tap to close'; if (t.textContent !== w) t.textContent = w; }
  const at = showing > 0 ? -1 : touchy ? queue.findIndex((q) => (q.cls === 'note' ? !up.length : q.cls === 'hit' ? !news : !up.length)) : up.length < (innerHeight < 620 ? 1 : 2) ? 0 : -1; if (at < 0 || !queue.length) return;
  const [q] = queue.splice(at, 1), c = el('div', 'card ' + q.cls, q.html); c.note = q.cls === 'note'; c.left = q.secs + (queue.length > 2 ? -1.5 : 0); c.onclick = () => { if (c.left > .4) { c.left = .39; showing = .45; } }; cards.append(c); showing = touchy && c.note ? 3 : .7;
}
const count = () => { $('#n-notes').textContent = sim ? sim.seen.size : 0; };
function note(id) { const n = NOTE[id]; if (!n) return; if (!found.includes(id)) found.push(id); const old = known[id]; known[id] = 1; store.set('notes', known); count(); if (old && !/^(see|kill|gored|hunt|asteroid|quake|glass|surge|fire|dark|ferns|tanis)/.test(id) && sim.gen > 1) return; card(`<h3>${n.t}</h3><p>${n.b}</p><div class="by"><span>${TAGS[n.tag]}. ${cite(n.src)}</span><span class="tap"></span></div>`, 'note', clamp(n.b.length / 16, 7, 14)); sound.note(); }

const WHY = { starve: 'You starved.', thirst: 'You died of thirst.', drown: 'You drowned.', rival: 'You lost to one of your own.', wave: 'The wave took you.', heat: 'The heat of the sky killed you.', dark: 'There was nothing left to eat.', tyrannosaurus: 'Tyrannosaurus killed you.', nanotyrannus: 'Nanotyrannus killed you.', triceratops: 'A Triceratops killed you.', ankylosaurus: 'An Ankylosaurus broke you with its tail.', edmontosaurus: 'You were trampled.', anzu: 'An Anzu killed you.', azhdarchid: 'The giant pterosaur picked you up.', didelphodon: 'A Didelphodon killed you.', croc: 'Something in the river had you.', mosasaur: 'The mosasaur had you.', pachycephalosaurus: 'A Pachycephalosaurus hit back.', thescelosaurus: 'A Thescelosaurus hit back.', digger: 'Another digger killed you.' };
const CHASE = (e) => { const n = name(e.kind); if (e.guard) return `${The(e.kind)} is not sharing. Back away.`; if (e.kind === 'croc' || e.kind === 'mosasaur') return 'Something in the river has seen you. Get away from the edge.'; if (sim.digs) return `${The(e.kind)} has seen you. Get down your hole, or into thick green, and freeze.`; if (sim.life === 'triceratops' && sim.p.s > .5) return `${n} is coming for you. Turn and face it.`; return `${The(e.kind)} is coming for you. Run, and keep turning.`; };
/** The last day, as it reaches somebody who does not know what it is. */
const DOOM = {
  light: () => [`There is something in the sky, in the south-east. ${KEY('L', 'Look up')} to see it better.`, 9], contact: () => ['It has come down, in Mexico, 2,800 kilometres away. Here nothing happens at all.', 8],
  quake: () => [sim.digs ? 'The ground is moving. Get up out of the valley and dig.' : 'The ground is moving, and it does not stop. Get up out of the valley.', 7, 1], bigquake: () => ['Stronger. The river is standing up in its bed.', 5, 1],
  glass: () => [sim.digs ? 'It is raining glass. Get under the ground.' : 'It is raining glass, hot from the sky. Get under the trees, high up.', 6, 1], surge: () => ['Water. It is coming up the river, from the sea.', 6, 1], fire: () => ['The dead leaves are burning. Keep away from the trees.', 6, 1], surge2: () => ['Here it comes again.', 4, 1], cooling: () => ['The sky is going from red to brown. It is not so hot now.', 6], dark: () => ['It is dark, and it is not evening.', 6],
  after: () => [sim.digs ? 'Day after day it stays dark. Nothing grows. There are still worms, and things in the dead leaves.' : 'Day after day it stays dark. You are still here. There is nothing to eat.', 8],
};
let nagT = {}; const once = (k, s) => { const t = performance.now(); if (t - (nagT[k] || -1e9) < s * 1000) return false; nagT[k] = t; return true; };
function react(e) {
  stage.see(e); const p = sim.p, dig = sim.digs, tri = sim.life === 'triceratops', T = taught, K = sim.kin.length, [n, q] = e.x != null ? hear(e.x, e.z) : [1, 0];
  switch (e.type) {
    case 'note': note(e.id); break;
    case 'year': sound.year(); say(sim.w.since ? `Spring again. ${Cap(many(sim.w.since))} years after.` : `Year ${e.n + 1}. It is spring.`, 5); keep(); break;
    case 'season': if (['summer', 'autumn', 'winter'].includes(e.s)) { sound.season(e.s); say({ summer: 'Summer. The river is low and everything is green.', autumn: 'Autumn. The leaves are coming down, and the river is coming up.', winter: 'Winter. The trees are bare. There is less to eat, and less to hide in.' }[e.s], 6); } keep(); break;
    case 'last': { const d = DOOM[e.what]; if (e.what === 'light') sound.omen(); else if (e.what === 'quake' || e.what === 'bigquake') sound.dread(); else if (e.what.startsWith('surge')) sound.dread(); if (d) { const [t, s, hot] = d(); (hot ? alarm : say)(t, s); } if (e.what === 'light') slowT = 0; if (e.what === 'after') keep(); break; }
    case 'through': sound.morning(); say('The sun is back. Nearly three years have gone by, and there are ferns. You came through.', 9); keep(); break; case 'spring': break;
    case 'dusk': if (once('dusk', dig ? 400 : 900)) say(dig ? 'It is getting dark. This is your time.' : 'It is getting dark. Others can see better in it than you.', 4); break;
    case 'dawn': if (dig && !p.in && once('dawn', 300)) say('It is getting light, and you are easy to see.', 4); break;
    case 'warn': if (e.what === 'wind') { if (once('wind', 25)) say('Out of breath.', 2.5); } else if (once(e.what, 40)) alarm(e.what === 'food' ? 'You are hungry.' : 'You are thirsty.', 3); break;
    case 'sip': sound.sip(); T.drink = (T.drink || 0) + 1; break; case 'snap': sound.snap(); T.bite = (T.bite || 0) + 1; break; case 'bite': if (e.horns) sound.horn(1, q); else { sound.crunch(); sound.tear(); } break;
    case 'clash': if (n > .03) sound.horn(.8 * n, q); break; case 'dies': if (n > .02) sound.thud(clamp(Math.cbrt(e.kg) / 7, .1, 1.5) * n); break; case 'takeoff': if (n > .05) sound.splash(.3, n, q); break;
    case 'eat': { e.meat ? sound.tear() : e.k === 'green' ? sound.munch() : sound.crunch(); T.eat = (T.eat || 0) + 1; const v = $('#v-food'); v.classList.remove('up'); void v.offsetWidth; v.classList.add('up'); break; }
    case 'kill': say(tri ? `You killed ${an(e.kind)}.` : `You killed ${an(e.kind)}.${K && !dig ? ' Your young will come and eat.' : ''}`, 3.5); T.kill = (T.kill || 0) + 1; break;
    case 'hurt': red = Math.min(1, red + .2 + e.n * 1.6); if (e.n > .05) sound.hurt(); break; case 'bitten': sound.crunch(); alarm(e.kind === sim.life ? 'It hit you.' : HERB[e.kind] ? `${The(e.kind)} hit you.` : `${The(e.kind)} bit you.`, 2.6); break; case 'blocked': sound.horn(1, 0); say('You took that on the frill.', 2.5); break;
    case 'hunted': hunters.set(e.id, e.kind); if (once('hunted' + e.id, 12)) { sound.dread(); sound.call(e.kind, 1, .8, q); alarm(CHASE(e)); } break; case 'lost': if (hunters.delete(e.id) && !hunters.size) { sound.relief(); say('It has lost you.', 2.5); } break;
    case 'faced': sound.relief(); say(`${The(e.kind)} has thought better of it.`, 4); break; case 'warned': if (once('warned', 14)) { sound.call(e.kind || 'triceratops', 1, .9, q); alarm(`${e.kind ? Cap(an(e.kind)) : 'Somebody'} does not want you this close.`, 3); } break; case 'thief': if (once('thief', 20)) alarm(`${Cap(an(e.kind))} has come for your meat.`, 3); break; case 'reek': say('There is something dead on the wind. Sniff for it.', 5); break;
    case 'rival': sound.call(e.kind, 1, .9, q); alarm(tri ? 'Another Triceratops, and it means you. Lower your head and go in.' : 'Another Tyrannosaurus, and it wants your ground. Stand up to it, or go.', 5); break; case 'won': sound.year(); say('It has had enough. You won.', 4); break; case 'leftoff': sound.relief(); say('It has let you go.', 3); break;
    case 'grow': sound.year(); say(e.full ? 'You are as big as they get.' : e.adult ? 'You are old enough for a family. Somebody may come looking for you.' : dig ? 'You are nearly full grown.' : tri ? 'Your horns are longer, and they have begun to turn.' : 'You are heavier. Bigger things are worth trying now.', 5); break;
    case 'suitor': sound.relief(); sound.call(sim.life, 1, .5, q); say('There is another one of your kind, and it is coming your way.', 6); break; case 'ready': break;
    case 'paired': sound.birth(); say(dig ? 'There are two of you now. Eat well, and be home when the young come.' : 'There are two of you now. Find high, level ground for a nest.', 6); break;
    case 'laid': sound.birth(); say(`${Cap(word(e.n))} eggs. Your mate stays with them. Keep close, and keep small thieves away.`, 6); keep(); break; case 'egg': alarm(`${Cap(an(e.by))} took an egg. ${e.n ? Cap(word(e.n)) + ' left.' : 'That was the last one.'}`, 4); break; case 'drowned': alarm('The flood has taken the nest.', 5); break;
    case 'hatch': sound.birth(); say(`${Cap(word(e.n))} of them. They follow you${tri ? '' : ', and they eat when you make a kill'}. If you die, you can carry on as one of them.`, 8); keep(); break;
    case 'due': sound.relief(); if (!p.in) say('They are coming. Get home.', 6); break; case 'birth': sound.birth(); say(`${Cap(word(e.n))} of them, blind and warm.${e.out ? ' Out in the open, too. Get them underground.' : ''} Lie with them to feed them. If you die, you can carry on as one of them.`, 8); keep(); break;
    case 'hungry': if (once('kid', 30)) say(dig ? 'Your young are hungry. Eat, then go down to them.' : tri ? 'Your young are hungry. Take them where it is green.' : 'Your young are hungry. They need a kill.', 4); break; case 'lostkid': alarm({ starve: 'One of your young has starved.', dark: 'One of your young has starved.', flood: 'The flood has drowned one of your young.', wave: 'The wave has taken one of your young.', heat: 'The heat has killed one of your young.' }[e.by] || `${The(e.by)} has killed one of your young.`, 5); break; case 'lostpal': alarm('One of your friends is dead.', 5); break; case 'parted': say('The others have gone their own way. You are big enough to be alone.', 6); break;
    case 'leavehome': sound.birth(); say(`One of yours is big enough and has gone. That makes ${word(e.n)}.`, 5); keep(); break; case 'widow': alarm('Your mate is dead.', 4); break;
    case 'nodig': if (e.why === 'low') { if (sim.w.b[1] < .1) alarm('The wave will fill a hole down here. Go higher first.', 4); } else say({ wet: 'Too wet to dig here.', steep: 'Too steep to dig here.', near: 'There is a hole here already.', watched: 'Not while that one is watching.' }[e.why], 2.5); break; case 'dirt': sound.dig(); break;
    case 'dug': sound.birth(); T.dug = 1; say(e.high ? 'A hole, high and dry.' : heightAt(p.x, p.z) > FLOOD + .1 ? 'A hole of your own, above the spring floods.' : 'A hole. It is on low ground, though. The spring flood would reach it.', 6); keep(); break;
    case 'enter': T.home = (T.home || 0) + 1; loose = false; hunters.clear(); stage.gaze = false; sound.thud(.2); break; case 'leave': sound.thud(.2); break; case 'flood': alarm('Water is coming down the hole. You got out.', 4); break; case 'flooding': alarm('Your hole is flooding. Get them out.', 6); break;
    case 'call': sound.call(sim.life, p.s, 1, 0); T.call = (T.call || 0) + 1; break; case 'sniff': sound.sniff(); T.sniff = (T.sniff || 0) + 1; if (!e.n) say('Nothing.', 1.5); break; case 'swept': sound.splash(1.6, 1, 0); break;
    case 'memory': say(`These are the bones of the ${ord(e.who)} of your line${e.yr === sim.w.year ? '' : `, who died in year ${e.yr + 1}`}.`, 6); sound.relief(); break; case 'edge': if (once('edge', 60)) say(e.sea ? 'This is the sea. There is nothing for you out there.' : 'The hills go on, but there is nothing for you out there.', 4); break;
    case 'death': finish(e); break;
  }
}

// -------------------------------------------------------------------- the HUD
let red = 0, shown = '', slowT = 0; const vit = (id, v, low) => { const e = $(id); e.querySelector('i').style.transform = `scaleX(${clamp(v)})`; e.classList.toggle('low', low); };
const ring = (a, b, r) => { const P = (t) => `${(Math.sin(t * TAU) * r).toFixed(2)} ${(-Math.cos(t * TAU) * r).toFixed(2)}`; return `M${P(a)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${P(b)}`; };
$('#dial').innerHTML = `<defs><clipPath id="sky"><circle r="26"/></clipPath></defs><circle r="46" fill="rgba(26,23,32,.62)"/>${[[0, .25, '#9fc46a'], [.25, .52, '#4f8a4a'], [.52, .76, '#d98f3d'], [.76, 1, '#9aa6b8']].map(([a, b, c]) => `<path d="${ring(a + .008, b - .008, 37)}" fill="none" stroke="${c}" stroke-width="10"/>`).join('')}<g clip-path="url(#sky)"><circle r="26" class="air"/><circle r="8" class="sun" fill="#fff3c0"/><path d="M-30 15L-8 12L4 15L30 11V30H-30Z" fill="#1a1720"/></g><g class="year"><path d="M0 -46V-28" class="hand"/></g>`;
const dial = { air: $('#dial .air'), sun: $('#dial .sun'), year: $('#dial .year') };
function prompt(html, gauge) { const P = $('#prompt'); if (!html) { P.classList.add('off'); shown = ''; return; } if (shown !== html) { boxes = null; P.innerHTML = html + (gauge != null ? '<div class="gauge"><i></i></div>' : ''); shown = html; } P.classList.remove('off'); const g = P.querySelector('.gauge'); if (g) g.firstChild.style.width = clamp(gauge || 0) * 100 + '%'; }
const ACT = { bite: 'Bite', horns: 'Horns', eat: 'Eat', graze: 'Eat', drink: 'Drink', nest: 'Nest', greet: 'Greet', enter: 'Go in', leave: 'Go out' };
const AGE = (p) => (sim.life === 'tyrannosaurus' ? `About ${Math.round(yearsOf(p.s))} years old` : p.s < .7 * sim.max ? 'Half grown' : !sim.grown ? 'Nearly grown' : 'Grown');
const MINUTES = (T) => (T < 0 ? 'Something is coming' : T < 60 ? 'It has landed' : T < 5400 ? `${Math.floor(T / 60)} min after` : `${(T / 3600).toFixed(1)} hours after`);
function paint(dt, I) {
  deal(dt); const p = sim.p, w = sim.w, T = w.since ? null : w.T; red = Math.max(0, red - dt * 1.1); const faint = mode === 'play' ? Math.max(0, .32 - Math.min(p.hp, p.food * 2 + .1, p.water * 2 + .1)) * (1.1 + .4 * Math.sin(stage.time * 5)) : 0; $('#veil').style.opacity = clamp(red * .8 + faint).toFixed(3); if (mode === 'end') return;
  vit('#v-water', p.water, p.water < .25); vit('#v-food', p.food, p.food < .25); vit('#v-health', p.hp, p.hp < .35); vit('#v-wind', p.wind, p.blown); $('#v-wind').classList.toggle('full', p.wind > .985); lookBtn();
  const verb = sim.can?.verb || 'bite', a = $('.pad[data-k=act]'); if (a.textContent !== ACT[verb]) a.textContent = ACT[verb]; a.classList.toggle('hot', !/bite|horns/.test(verb) || !!sim.can?.b);
  for (const [id] of hunters) { const b = sim.beasts.find((x) => x.id === id); if (!b || b.hp <= 0 || b.hunt !== p) { hunters.delete(id); } }
  if ((slowT -= dt) < 0) {
    slowT = .2; const L = LIVES[life], where = p.in ? 'Underground' : p.hide > .62 ? 'Hidden' : AGE(p); $('#yr').textContent = T != null ? 'The last day' : w.coming ? 'The last spring' : w.since && w.since < 3 ? date(w).replace(/ of the dark$/, '') : SEASON[w.season]; $('#sub').textContent = T != null ? MINUTES(T) : w.since ? (w.since < 3 ? 'In the dark. ' : `${Cap(many(w.since))} years after. `) + where : w.coming ? where : `Year ${w.year + 1}. ${where}`; $('#yr').style.setProperty('--g', clamp((p.s / sim.max - L.start) / (1 - L.start)));
    dial.year.setAttribute('transform', `rotate(${(w.y * 360).toFixed(1)})`); const d = w.night ? (w.day - SUNSET) / (1 - SUNSET) : w.day / SUNSET, hgt = Math.sin(d * Math.PI), gone = w.dark > .5; dial.sun.setAttribute('transform', `translate(${(-19 + 38 * d).toFixed(1)} ${(12 - 24 * hgt).toFixed(1)})`); dial.sun.setAttribute('fill', gone ? '#4a4038' : w.night ? '#dfe4ee' : hgt < .35 ? '#ffd28a' : '#fff3c0'); dial.air.setAttribute('fill', gone ? '#2c2622' : sim.heat > .1 ? '#a8431f' : w.night ? '#2b3755' : hgt < .35 ? '#c98a63' : '#86b3cb'); near = w.waterNear(p.x, p.z);
    const P = $('.pad[data-k=sniff]'), A = $('.pad[data-k=alt]'); P.hidden = A.hidden = !!p.in; P.classList.toggle('hot', !taught.sniff && stageT(1.2)); A.classList.toggle('hot', !p.in && (sim.digs ? T > 360 && ground(p.x, p.z) > 10 && !sim.can?.hole : sim.beasts.some((b) => b.role === 'suitor' && b.ready) || life === 'triceratops' && hunters.size > 0 && sim.stand <= 0 && sim.pals.length > 0)); climb();
  }
  prompt(...advise(I, dt)); tags(dt);
}
const stageT = (s) => (taught.steer || 0) > s;
/** On the last day the nearest way out of the river's valley gets a label. */
let rise = null; const HIGH = 10.4;
function climb() { const w = sim.w, p = sim.p; if (w.T == null || w.since || w.T < 360 || w.T > 2700 || p.in) { rise = null; return; } if (rise && Math.hypot(rise.x - p.x, rise.z - p.z) < 200) return; rise = null; for (let i = 0; i < 260; i++) { const a = i * 2.4, r = 6 + i * 2.4, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (Math.abs(x) < 1560 && Math.abs(z) < 1440 && ground(x, z) > HIGH + .3 && slopeAt(x, z) < .2) { rise = { x, z }; return; } } }
/** One line of help, only when it is needed. */
function advise(I, dt) {
  const p = sim.p, T = taught, w = sim.w, c = sim.can, v = c?.verb, K = sim.kin; if (I.mag > .3) T.steer = (T.steer || 0) + dt; if (I.run) T.run = (T.run || 0) + dt; if (sim.phase !== 'life') return [''];
  const dig = sim.digs, tri = life === 'triceratops', act = (t) => KEY('Space', t), dist = (q) => Math.hypot(q.x - p.x, q.z - p.z), suit = sim.beasts.find((b) => b.role === 'suitor'), day = w.T != null && !w.since, dark = w.since > 0 && w.since < 3, gy = ground(p.x, p.z), inn = Math.min(p.food, p.water);
  if (p.in) {
    if (day) return [w.T < 360 ? '' : gy < HIGH - .5 && w.T < 2400 ? (K.length ? 'Too low. Take them out, and up.' : 'Too low. The wave will come in here. Get out and go up.') : w.T < 900 ? 'Stay down.' : 'Stay down. It is cooler in here than out there.']; if (dark) return [inn < .3 ? `You have to eat. ${touchy ? 'Push the stick' : 'Walk'} to go out.` : 'You can wait down here. Time goes faster.'];
    if (sim.due > 0) return ['They are on their way. Wait here.', 1 - sim.due / 70]; if (K.some((k) => k.in && k.fed < .7) && p.food > .15) return ['They are feeding.', K.reduce((s, k) => s + k.fed, 0) / K.length]; return [(T.home || 0) < 4 ? `Time goes faster down here. ${touchy ? 'Push the stick' : 'Walk'} to go out.` : ''];
  }
  if (day && w.T > 360 && w.T < 3600) {
    const left = dig && w.T < 950 && K.find((k) => k.in && ground(k.in.x, k.in.z) < HIGH - .5); if (left && dist(left.in) < 250) return [v === 'enter' ? `${act('Go in')}, and they will come out with you.` : 'Your young are down a hole that the wave will reach. Fetch them.'];
    if (dig) { if (v === 'enter' && gy > HIGH - .5) return [act('Go in')]; if (I.dig && sim.work > .1) return ['Digging', sim.work / 4]; if (gy > HIGH) return [`Hold ${KEY('E', 'Dig')}. Now.`]; return ['Up, away from the river. Then dig.']; }
    if (w.b[1] > 1 && sim.p.afloat) return ['Swim for the side.']; if (gy < HIGH && w.T < 2500) return ['Up, away from the river.']; if (sim.hot > .25) return [w.T < 1440 ? 'Under the trees. The leaves keep some of it off.' : 'Away from the trees. Stand in water if you can find some up here.']; return [''];
  }
  if (day) return [w.T < SETS - 4 && !T.gaze ? `${KEY('L', 'Look up')} to see it better.` : ''];
  if (dark && !dig) return ['There is nothing green, and nobody is coming. Nobody knows how long any of them lasted.'];
  if (hunters.size) { if (dig) { const h = w.holes.filter((q) => dist(q) < 60).sort((a, b) => dist(a) - dist(b))[0]; if (v === 'enter') return [act('Go in')]; return [h ? 'Run for the hole.' : p.cover > .5 ? 'Good cover. Stop and stay still.' : 'Run. Get into the green.']; } if (tri && p.s > .5) return [sim.stand <= 0 && sim.pals.length && (T.call || 0) < 3 ? `${KEY('E', 'Call')} your friends to stand with you.` : v === 'horns' && c.b ? act('Horns') : 'Face it. Let it come to the horns.']; return [(T.run || 0) < 6 ? `Run: ${touchy ? 'push the stick all the way' : 'hold ' + KEY('Shift')}.` : '']; }
  if (!stageT(1.4)) return [touchy ? 'Push the stick to walk. Push it past the ring to run.' : `${KEY('W')}${KEY('A')}${KEY('S')}${KEY('D')} to walk. Hold ${KEY('Shift')} to run.`];
  if (!T.sniff) return [`${KEY('Q', 'Sniff')} to find out who and what is near.`];
  if (p.afloat && p.wind < .6) return ['Get to the bank. Swimming wears you out.'];
  if (suit) { if (v === 'greet') return [`Hold ${act('Greet')}`, (sim.work || 0) / 1.4]; if (!dig && suit.ready && dist(suit) > 12) return [`${KEY('E', 'Call')} to it, or go up to it.`]; if (dist(suit) < 40) return ['Go up to it, slowly.']; }
  if (v === 'nest') return [`Hold ${act('Nest')}`, (sim.work || 0) / 3.2]; if (v === 'eat' && p.food < .97 && (T.eat || 0) < 12 || v === 'graze' && p.food < .9 && (T.eat || 0) < 8) return [`Hold ${act('Eat')}`]; if (v === 'drink' && p.water < .9 && (T.drink || 0) < 8) return [`Hold ${act('Drink')}`];
  if (dig) {
    if (I.dig && sim.work > .1) return ['Digging', sim.work / 4]; if (sim.due === -1) return ['They are coming. Go to your hole.']; if (v === 'enter' && (T.home || 0) < 3) return [`${act('Go in')} to your hole.`];
    if (!T.eat) return ['Sniff, then go where the smell of food is.']; if (sim.due > 0) return [T.due > 9 ? '' : (T.due = (T.due || 0) + dt, 'You are carrying young. Eat, drink, and be home in time.')]; if (dark) return [inn < .35 ? (p.food < p.water ? 'Worms, seeds, anything.' : 'The river is still there. Drink.') : 'Eat what you can find, then go back down and wait.'];
    if (w.since >= 3 && sim.goes && leaps().length && !T.leap) return [T.leapT > 12 ? '' : (T.leapT = (T.leapT || 0) + dt, 'Your line goes on. Under Pause you can let a thousand years go by.')]; if (!w.night && !(T.home > 0) && T.eat > 1) return ['Daylight is dangerous. Your hole is the safe place. Sniff for home.'];
    if (T.eat > 5 && !T.dug && sim.hole && heightAt(sim.hole.x, sim.hole.z) < FLOOD + .1) return [`Your hole is on low ground. Find somewhere higher and hold ${KEY('E', 'Dig')}.`]; if (K.length && K.some((k) => k.in && k.fed < .35)) return ['Your young need you. Go home.'];
  } else {
    if (sim.mate && !sim.nest && !K.length && sim.grown && !w.coming) return [sim.low ? 'Too low. The spring flood would take it. Higher.' : 'Find high, level ground with nobody close, and stop.']; if (sim.nest && dist(sim.nest) < 40) return [T.nest > 12 ? '' : (T.nest = (T.nest || 0) + dt, 'The eggs will hatch. Stay near.'), 1 - sim.nest.t / 90];
    if (tri) { if (v === 'horns' && c.b && !T.bite && !c.b.role) return ['']; if (!T.eat) return ['Find thick green on the ground, and eat.']; if (p.food < .5 && v !== 'graze') return ['Look for deep ferns and bushes. Bare ground has nothing in it.']; }
    else { const t = c?.b; if (v === 'bite' && t && (T.kill || 0) < 3) return [act('Bite')]; if (!T.eat) { const g = sim.beasts.some((b) => b.hp > 0 && !b.role && b.kg < p.kg * 1.2 && HERB[b.kind] && dist(b) < 45); return [g ? (p.v > 4 ? 'Too soon. Walk up slowly, then run at the last moment.' : 'Slowly. The closer you get before you run, the better.') : 'Sniff for something small, or something dead.']; } if (K.length && K.some((k) => k.fed < .4)) return ['They are hungry. Make a kill.']; }
  }
  if (p.water < .3) return [v === 'drink' ? `Hold ${act('Drink')}` : 'Go down to the water and drink.']; if (p.food < .25) return ['You need to eat.']; return [''];
}
// ---- labels pinned to the world, or to the edge of the screen
const sc = $('#tags'), tag = {}; let tagT = 0, tagList = []; const SMELL = { danger: 1, mate: 2, home: 3, meat: 4, food: 5, prey: 6, water: 7, other: 8 };
function wanted() {
  const p = sim.p, L = [], d = (q) => Math.hypot(q.x - p.x, q.z - p.z); if (p.in) return L; for (const [id, kind] of hunters) { const b = sim.beasts.find((q) => q.id === id); if (b) L.push({ k: 'b' + id, c: 'threat', t: name(kind), o: b, w: 0 }); } const foe = sim.beasts.find((b) => b.role === 'rival' && b.hp > 0); if (foe) L.push({ k: 'foe', c: 'threat', t: 'rival', o: foe, w: 0 });
  const s = sim.beasts.find((b) => b.role === 'suitor'); if (s) L.push({ k: 'mate', c: 'mate', t: 'another of you', o: s, w: 1 }); const kid = sim.kin.filter((k) => !k.in && d(k) > 14).sort((a, b) => d(b) - d(a))[0]; if (kid) L.push({ k: 'kid', c: 'kin', t: 'your young', o: kid, w: 2 }); if (sim.nest && d(sim.nest) > 16) L.push({ k: 'nest', c: 'home', t: 'nest', o: sim.nest, w: 2 });
  const day = sim.w.T != null && !sim.w.since && sim.w.T > 360, home = sim.digs && (hunters.size || sim.due === -1 || sim.w.since > 0 && sim.w.since < 3 || day || sim.kin.some((k) => k.in)) && sim.w.holes.filter((h) => h.own && d(h) < 400 && (!day || ground(h.x, h.z) > HIGH - .5)).sort((a, b) => d(a) - d(b))[0]; if (home && d(home) > 3) L.push({ k: 'home', c: 'home', t: 'your hole', o: home, w: 1 }); if (rise && ground(p.x, p.z) < HIGH && !(home && d(home) < 60)) L.push({ k: 'high', c: 'home', t: 'high ground', o: rise, w: 0 }); if (p.water < .3 && near.d < 2000 && near.d > 6) L.push({ k: 'water', c: 'water', t: 'water', o: near, w: 3 });
  if (sim.nose > 0) sim.smells.forEach((q, i) => { const key = q.k === 'water' || q.k === 'mate' ? q.k : q.k === 'home' ? (q.n === 'nest' ? 'nest' : 'home') : 's' + i; if (!L.some((x) => x.k === key) && q.d > 2) L.push({ k: key, c: q.k, t: q.k === 'meat' ? 'dead ' + name(q.n) : q.k === 'mate' ? 'another of you' : q.k === 'water' || q.k === 'home' || q.k === 'food' ? q.n : name(q.n), o: q, w: SMELL[q.k] + 2 }); }); return L.sort((a, b) => a.w - b.w).slice(0, touchy ? 7 : 11);
}
const clearOf = (x, y, w, W, Hh) => {
  if (!touchy) { if (x < 336 && y > Hh - 190) x = 336; if (x + w > W - 360 && y < 320 && cards.childElementCount) x = W - 360 - w; if (y < 158 && shown && Math.abs(x + w / 2 - W / 2) < 290 + w / 2) y = 158; return [x, y]; }
  if (!boxes) { const r = (q) => $(q).getBoundingClientRect(), up = W <= Hh, top = Math.max(r(up ? '#top' : '#b-pause').bottom, ...[...cards.children].map((c) => c.getBoundingClientRect().bottom)) + 8, foot = Math.min(r('#prompt').top, Hh - 24) - 34; boxes = !up ? [Math.max(r('#stick').right, r('#column').right) + 8, top, Math.min(...pads.filter((b) => !b.hidden).map((b) => b.getBoundingClientRect().left), r('#b-map').left + 60) - 8, foot] : [8, Math.max(top, r('#column').bottom + 6), W - 8, Math.min(foot, Math.min(...pads.filter((b) => !b.hidden).map((b) => b.getBoundingClientRect().top)) - 40)]; }
  return [clamp(x, boxes[0], Math.max(boxes[0], boxes[2] - w)), clamp(y, boxes[1], Math.max(boxes[1], boxes[3]))];
};
function tags(dt) {
  if ((tagT -= dt) < 0) { tagT = .3; boxes = null; tagList = wanted(); } const W = innerWidth, Hh = innerHeight, live = new Set(), put = [], p = sim.p, gy = ground(p.x, p.z);
  for (const s of tagList) {
    live.add(s.k); let t = tag[s.k]; if (!t) { t = tag[s.k] = el('div', 'tag ' + s.c, '<svg viewBox="-10 -10 20 20"><path d="M9 0L-6 7L-2 0L-6 -7Z" fill="currentColor"/></svg><span></span><small></small>'); sc.append(t); } if (t.className !== 'tag ' + s.c) t.className = 'tag ' + s.c; if (t.children[1].textContent !== s.t) t.children[1].textContent = s.t;
    const o = s.o, d = Math.hypot(o.x - p.x, o.z - p.z), y = d > 120 ? gy : ground(o.x, o.z), q = stage.project([o.x, y + (o.kg ? .5 * Math.cbrt(o.kg / 60) + .5 : .5), o.z]); const m = d < 950 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'; if (t.children[2].textContent !== m) t.children[2].textContent = m;
    const w = t.offsetWidth; let px = q.x, py = q.y - 22, a = 90; if (!q.front || px < 14 || px > W - 14 || py < 56 || py > Hh - 40) { const e = wrapPi(Math.atan2(-(o.z - p.z), o.x - p.x) - stage.cam.yaw), sx = -Math.sin(e), sy = -Math.cos(e), k = Math.min((W / 2 - 90) / Math.abs(sx || 1e-3), (Hh / 2 - 90) / Math.abs(sy || 1e-3)); px = W / 2 + sx * k; py = Hh / 2 + sy * k; a = Math.atan2(sy, sx) * 57.3; }
    t.firstChild.style.transform = `rotate(${a}deg)`; [px, py] = clearOf(clamp(px - w / 2, 10, W - w - 10), clamp(py - 12, 64, Hh - 44), w, W, Hh); const hit = () => put.some((r) => px < r[0] + r[2] + 6 && px + w + 6 > r[0] && Math.abs(py - r[1]) < 30), y0 = py, foot = boxes ? boxes[3] : Hh - 44; let way = 1; for (let i = 0; i < 12 && hit(); i++) { py += 31 * way; if (py > foot) { py = y0; way = -1; } } put.push([px, py, w]); t.style.transform = `translate(${px}px,${py}px)`;
  }
  for (const k in tag) if (!live.has(k)) { tag[k].remove(); delete tag[k]; }
}

// -------------------------------------------------------------------- the map
let from = 'play', look = ''; const census = $('#census');
const shape = (k) => { const b = OUTLINES[k].box; return `<svg viewBox="${b.join(' ')}" aria-hidden="true" preserveAspectRatio="xMinYMax meet"><path d="${OUTLINES[k].path}"/></svg>`; };
async function unfold() {
  from = mode === 'play' ? 'play' : 'pause'; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const w = sim.w, K = (w.since ? KINDS.filter((k) => w.count(k)) : [...KINDS]).sort((a, b) => w.count(b) - w.count(a)); $('#chart').hidden = false; $('#p-chart').textContent = `${date(w)}. ${w.count()} animals. ${touchy ? 'Tap' : 'Click'} one to see where they are.`;
  const mark = (d) => `<svg viewBox="-8 -8 16 16" style="width:15px;height:15px;vertical-align:-3px">${d}</svg>`, mine = w.bones.some((b) => b.who), holes = w.holes.some((h) => h.own), k = [mine && `<span>${mark('<path d="M-5 -5L5 5M5 -5L-5 5" stroke="#fff" stroke-width="2.5"/>')} your dead</span>`, holes && `<span>${mark('<path d="M-6 4A6 6 0 0 1 6 4Z" fill="#1a1720" stroke="#eae7ec" stroke-width="1.5"/>')} your hole</span>`, w.nests.length && `<span>${mark('<ellipse rx="6" ry="4" fill="#eae7ec"/>')} nest</span>`].filter(Boolean).join(' ');
  census.innerHTML = K.map((q) => `<li><button data-kind="${q}" aria-pressed="${q === look}">${shape(q)}<b>${Cap(name(q))}</b><i>${w.count(q)}</i></button></li>`).join('') + (k ? `<li class="k">${k}</li>` : ''); $('#chart .paper').classList.add('busy'); await survey(30); $('#chart .paper').classList.remove('busy'); paper(); $('#chart .go').focus({ preventScroll: true });
}
const paper = () => chart($('#paper'), sim.w, { you: sim.p, show: look, tone: HERB[look] ? '#ffe08a' : '#ff9c78' });
census.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; look = look === b.dataset.kind ? '' : b.dataset.kind; for (const q of census.querySelectorAll('button')) q.setAttribute('aria-pressed', String(q.dataset.kind === look)); paper(); });
function fold() { $('#chart').hidden = true; if (from === 'play') resume(); }

// ----------------------------------------------------------------- the end
const title = (s) => s.as || s.no;
function finish(e) {
  mode = 'end'; stage.gaze = false; lookBtn(); sound.end(); prompt(''); hunters.clear(); tagList = []; tags(9); drop(); const s = fate(sim, e), L = LIFE[sim.life], me = name(sim.life), dying = sim; drawer[s.id] = (drawer[s.id] || 0) + 1; store.set('drawer', drawer); keep();
  setTimeout(() => {
    if (mode !== 'end' || sim !== dying) return; hud.hidden = true; const w = sim.w, kin = sim.goes, yrs = e.age, dig = sim.digs, onDay = e.last != null, came = w.since >= 3, notes = mine(L.short).length, [x, y] = others(sim.life), jumps = kin ? leaps() : [], T0 = Math.min(e.last ?? 0, 10800);
    const row = !onDay ? `${kin ? '<button class="go" data-do="heir">Carry on as one of your young</button>' : '<button class="go" data-do="again">Live again in this valley</button>'}${[x, y].map((l) => `<button class="alt" data-do="be" data-life="${l}">Be ${an(l)}</button>`).join('')}`
      : dig ? `${kin ? '<button class="go" data-do="heir">Carry on as one of your young</button>' : `<button class="go" data-do="againlast">${came ? 'Live again in this world' : 'Try that day again'}</button>`}${jumps.map(([n, t]) => `<button class="alt" data-do="heir" data-years="${n}">${Cap(t)} on</button>`).join('')}<button class="alt" data-do="back">Go back to the valley as it was</button>`
        : `<button class="go" data-do="bethen" data-life="digger">Live that day as the digger</button><button class="alt" data-do="bethen" data-life="${x === 'digger' ? y : x}">As ${an(x === 'digger' ? y : x)}</button><button class="alt" data-do="back">Go back to the valley as it was</button>`;
    $('#endin').innerHTML = `<p class="lead">${WHY[e.cause === 'drown' && e.flood > .05 ? 'flood' : e.cause] || 'You died.'} ${s.keep.length || s.id === 'dropping' ? 'Mud covered what was left, and sixty-six million years went by.' : 'Sixty-six million years went by.'}</p><h2 id="h-end" tabindex="-1">${s.head || 'You are ' + title(s)}</h2><p class="role">${s.who}${s.other ? ': ' + s.other : ''}. ${Cap(s.where)}${s.year ? ', ' + s.year : ''}.</p>${s.keep.length ? `${skeletonSVG(s.on || L.short, { keep: s.keep, unsure: s.unsure, title: 'The bones that survive of ' + title(s) })}<p class="legend"><span><i></i>found</span>${s.unsure ? '<span><i class="k1"></i>our source does not list every bone</span>' : '<span><i class="k2"></i>lost</span>'}${s.other && !s.on ? `<span>drawn on ${an(sim.life)}</span>` : ''}</p>` : ''}
    <div class="row first">${row}</div>
    <div class="cols"><div><p>${s.text}</p><p>${s.how}</p>${onDay && !dig ? '<p>Your line ends here, and so does everybody else’s, except for some of the birds.</p>' : ''}<p class="by">${cite(s.src)}.${/^(nowhere|the rock itself|)$/.test(s.held) ? '' : ` Kept ${/^a private/.test(s.held) ? 'by' : /^(Naturalis|Saur)/.test(s.held) ? 'at' : 'at the'} ${s.held}.`}</p>${onDay && !w.since ? `<p><a href="${STUDIO(T0)}">The same minute in the Chicxulub explorer</a>, seen from about here.</p>` : '<p>Your own bones are in the valley now, where you fell. The next one to live there can find them.</p>'}</div>
    <dl><dt>Your line</dt><dd>${Cap(ord(sim.gen))} life</dd><dt>Lived</dt><dd>${yrs < .95 ? N(Math.max(1, Math.round(yrs * YEAR / DAY)), 'day') : yrs.toFixed(1) + ' years'}</dd>${onDay ? `<dt>When</dt><dd>${w.since ? date(w) : e.last < 0 ? 'Before it landed' : MINUTES(e.last)}</dd>` : ''}<dt>Weighed</dt><dd>${mass(sim.p.kg)}</dd><dt>Young raised</dt><dd>${sim.raised}</dd><dt>${dig ? 'Eaten' : 'Killed'}</dt><dd>${dig ? mass(sim.ate) : sim.kills}</dd><dt>Walked</dt><dd>${(sim.walked / 1000).toFixed(1)} km</dd><dt>Field notes</dt><dd>${sim.seen.size} of ${notes}</dd></dl></div>
    <div class="row"><button class="alt" data-do="map">Map</button><button class="alt" data-do="notes">Field notes</button><button class="alt" data-do="copy">Copy your result</button><a class="alt" href="../">About this valley</a></div><div class="shelf">${shelf()}</div>`;
    $('#endin').dataset.line = `I lived as ${an(sim.life)} at Hell Creek, ${ord(sim.gen)} of my line, weighed ${mass(sim.p.kg)}, raised ${word(sim.raised)} young${came ? ', came through the end of the Cretaceous' : onDay ? ', saw the last day' : ''}, and ${s.head ? 'have not been found' : 'became ' + title(s)}.`; const E = $('#end'); E.hidden = false; E.scrollTop = 0; $('#h-end').focus({ preventScroll: true });
  }, 3600);
}
function shelf() { const got = FOSSILS.filter((q) => drawer[q.id]).length; if (!got) return ''; return `<div class="sh">Your museum drawer: ${got} of ${FOSSILS.length}</div><ul class="drawer">${FOSSILS.map((s) => `<li class="${drawer[s.id] ? 'got' : ''}">${drawer[s.id] ? s.who : 'Not yet'}<small>${drawer[s.id] ? s.no : s.life === 'tyr' ? 'Tyrannosaurus' : s.life === 'tri' ? 'Triceratops' : 'The digger'}</small></li>`).join('')}</ul>`; }

// ---------------------------------------------------------------- notebook
function book() { from = mode; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const n = Object.keys(known).filter((k) => NOTE[k]).length; $('#p-book').textContent = n ? `${n} of ${NOTES.length} found, over all your lives in this valley. Each has its source.` : 'None yet. They turn up when things happen to you.'; $('#notes').innerHTML = [...NOTES].sort((a, b) => !!known[b.id] - !!known[a.id]).map((q) => (known[q.id] ? `<li><h3>${q.t}</h3><p>${q.b}</p><div class="by">${TAGS[q.tag]}. ${cite(q.src)}</div></li>` : `<li class="shut"><h3>${q.t}</h3></li>`)).join(''); $('#book').hidden = false; $('#book').scrollTop = 0; $('#book .go').focus(); }
function shut() { $('#book').hidden = true; if (from === 'play') resume(); }

/** What the title knows about the valley you left. */
function greet() {
  const D = kept.last || {}; for (const b of document.querySelectorAll('.life')) { const l = b.dataset.life, me = lastly ? D[l]?.me : kept.me?.[l], after = lastly && D[l]?.w.since >= 3; b.querySelector('em')?.remove(); const t = me ? (me.over ? 'Carry on as one of your young' : lastly ? `Carry on${after ? `, ${many(D[l].w.since)} years after` : D[l].w.T != null ? ', on the last day' : ', in the last spring'}` : `Carry on, ${ord(me.gen)} of your line${me.kin.length ? ', with ' + word(me.kin.length) + ' young' : ''}`) : after ? `Live again, ${many(D[l].w.since)} years after` : ''; if (t) b.append(el('em', '', t)); }
  for (const b of document.querySelectorAll('[name=when]')) b.checked = (b.value === 'last') === lastly; $('#title').classList.toggle('back', !!kept.w); $('#title').classList.toggle('lastly', lastly); $('#p-when').textContent = lastly ? 'A copy of your valley, years from now, on the afternoon the asteroid comes. You can always go back.' : 'One valley, which all three share. It remembers everybody who lived in it, and nothing ends it but you.';
  const g = $('#goon'); g.hidden = lastly || !kept.w; const W = $('#title [data-do=wipe]'); W.hidden = lastly ? !Object.keys(D).length : !kept.w; W.textContent = WIPE(); W.classList.remove('sure'); if (kept.w) { const w = kept.w, dead = w.bones.filter((b) => b.who).length, Y = Math.floor(w.t / YEAR) + 1; g.innerHTML = `<p class="mine">Your valley is in year ${Y}. ${dead ? `${Cap(word(dead))} of yours ${dead === 1 ? 'lies' : 'lie'} in it.` : 'Nobody of yours has died in it yet.'}</p>`; }
}
const WIPE = () => (lastly ? 'Forget how those days went' : 'Start a new valley');
let sure = 0; /** True the second time it is tapped, and not too late. */
const twice = (b, ask, was) => { if (performance.now() - sure < 5000 && b.classList.contains('sure')) { sure = 0; b.classList.remove('sure'); return true; } sure = performance.now(); b.textContent = ask; b.classList.add('sure'); setTimeout(() => { if (b.classList.contains('sure')) { b.textContent = was; b.classList.remove('sure'); } }, 5000); return false; };
const DO = { resume, notes: book, shut, map: unfold, fold, sound: mute, full, gaze, reload() { location.reload(); },
  be(b) { lastly = false; begin({ life: b.dataset.life, button: b }); }, bethen(b) { lastly = true; begin({ life: b.dataset.life, last: true, button: b }); }, again(b) { begin({ life: sim.life, button: b }); }, againlast(b) { begin({ life: sim.life, last: true, button: b }); }, back(b) { lastly = false; begin({ life: sim.life, button: b }); },
  heir(b) { const s = sim.heir(+b.dataset.years || 0); if (s) begin({ sim: s, button: b }); }, leap(b) { taught.leap = 1; const s = sim.heir(+b.dataset.years); if (s) { $('#paused').hidden = true; begin({ sim: s, button: b }); } },
  last(b) { if (twice(b, 'The asteroid comes this spring. Tap again.', 'Bring on the last spring')) { if (kept.last) delete kept.last[sim.life]; lastly = true; begin({ life: sim.life, last: true, button: b }); } },
  wipe(b) { if (!twice(b, lastly ? 'Everybody in them is lost. Tap again.' : 'Everything in it is lost. Tap again.', WIPE())) return; kept = lastly ? { ...kept, last: {} } : { last: kept.last }; store.set('world', kept); greet(); },
  copy(b) { navigator.clipboard?.writeText($('#endin').dataset.line + ' https://jurassic.mino.mobi/hellcreek/play/').then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); } };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.(b); });
for (const b of document.querySelectorAll('[name=when]')) b.addEventListener('change', () => { lastly = b.value === 'last'; greet(); if (lastly) turnT = Math.max(turnT, 20); });
const fulls = [...document.querySelectorAll('[data-do=full]')], root = document.documentElement; fulls.forEach((b) => { b.hidden = !(touchy && document.fullscreenEnabled && root.requestFullscreen); });
async function full() { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } } catch { /* some phones allow the first and not the second */ } }
document.addEventListener('fullscreenchange', () => fulls.forEach((b) => { b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }));
// Phones take the graphics memory back from pages left in the background.
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (mode === 'play') pause(); mode = 'pause'; $('#paused').hidden = false; $('#p-paused').textContent = 'This device took its graphics memory back while the game was away. Your valley is saved.'; const b = $('#paused .go'); b.textContent = 'Load again'; b.dataset.do = 'reload'; });
$('#b-pause').onclick = pause; $('#b-notes').onclick = book; $('#b-map').onclick = unfold; $('#b-look').onclick = gaze; $('#b-sound').onclick = mute; label(); $('#drawer').innerHTML = shelf(); greet();
const choices = [...document.querySelectorAll('.life')]; for (const b of choices) { b.onclick = () => begin({ life: b.dataset.life, last: lastly, button: b }); const peek = () => { if (stage && mode === 'title' && life !== b.dataset.life) show(b.dataset.life); }; b.onpointerenter = (e) => { if (e.pointerType === 'mouse') peek(); }; b.onfocus = () => { if (b.matches(':focus-visible')) peek(); }; }

try {
  stage = await Stage.open(canvas, { url: '../engine/animals.bin.gz', small: touchy || Math.min(innerWidth, innerHeight) < 560, keep: Q.has('keep'), progress: (k) => { wait.textContent = `Growing the trees. ${Math.round(k * 100)}%`; } });
  stage.on = { step(b, surf, v, d) { if (mode !== 'play') return; const [n, q] = b === sim.p ? [1, 0] : hear(b.x, b.z); sound.step(surf, v, b.kg, n, q); } }; const go = LIFE[Q.get('life')] && Q.get('life'), ready = () => { choices.forEach((b) => { b.disabled = false; }); wait.hidden = true; };
  if (go) { await begin({ life: go, last: lastly }); ready(); for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => sound.start(), { once: true }); } // chosen on the page; sound waits for a first touch
  else { await show('tyrannosaurus', true); ready(); } last = performance.now(); requestAnimationFrame(loop); setTimeout(survey, 1500);
  self.__hell = { get sim() { return sim; }, get mode() { return mode; }, get input() { return now; }, get kept() { return kept; }, stage, fate, begin, keep, taught: () => taught, set hands(f) { hands = f; }, /** n sixtieths of a second at once */ spin(n) { while (n-- > 0 && mode === 'play') { sim.step(H, hands ? hands(sim) : {}); for (const e of sim.drain()) react(e); } } }; // for the tests
} catch (err) { console.error(err); wait.innerHTML = /WebGL/.test(err.message) ? 'The game needs WebGL 2, which this browser or device does not offer. <a href="../">The page about this valley</a> works everywhere.' : 'Something failed to load. Reload the page to try again, or read <a href="../">about this valley</a> meanwhile.'; }
