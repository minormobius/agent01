// The game's shell: input, the loop, the HUD and the screens. What happens is
// decided in engine/sim.js and world.js; how it looks, in engine/stage.js.
import { Stage } from '../engine/stage.js';
import { Sim, World, CAST, KINDS, LIVES, SNAKE, YEAR, DAY, longOf } from '../engine/sim.js';
import { SUNSET } from '../engine/world.js';
import { ground, reaches, coverAt, matAt, LOW, HIGH } from '../engine/land.js';
import { clamp, smooth, wrapPi, TAU } from '../engine/maths.js';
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
const KEY = (k, t) => (touchy ? `<b>${t}</b>` : `<kbd>${k}</kbd>`), name = (k) => CAST[k]?.name || k, N = (n, a, b = a + 's') => n + ' ' + (n === 1 ? a : b), WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], word = (n) => WORD[n] || String(n), Cap = (s) => s[0].toUpperCase() + s.slice(1), ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'], ord = (n) => ORD[n] || n + 'th', an = (s) => (/^[AEIO]/.test(s) ? 'an ' : 'a ') + s;
const LIFE = { titanoboa: { short: 'boa', other: 'cerrejonisuchus', young: 'one of your litter' }, cerrejonisuchus: { short: 'croc', other: 'titanoboa', young: 'one of your young' } }, SEASON = { rising: 'Water rising', high: 'High water', falling: 'Water falling', low: 'Low water' };
const len = (m) => (m < 3 ? m.toFixed(2) : m.toFixed(1)) + ' m';

// ---------------------------------------------------------------- what lasts
const store = { get(k) { try { return JSON.parse(localStorage.getItem('jungle.' + k)) || {}; } catch { return {}; } }, set(k, v) { try { localStorage.setItem('jungle.' + k, JSON.stringify(v)); } catch { /* private windows */ } } };
const drawer = store.get('drawer'), known = store.get('notes'), best = store.get('best'), set = store.get('set'); let kept = store.get('world');
/** The river and whoever is alive on it. Both lives share one river. */
function keep() { if (!sim || mode === 'title') return; const me = { ...(kept.me || {}) }; me[sim.life] = sim.phase === 'life' || sim.kin.length ? sim.save() : null; kept = { w: sim.w.save(), me }; store.set('world', kept); }

// ---------------------------------------------------------------------- input
const keys = new Set(), held = { act: 0, sniff: 0, alt: 0 }, stick = new Stick($('#stick')), pads = [...document.querySelectorAll('.pad')]; let drag = null, boxes = null;
/** Everything let go at once. */
function drop() { keys.clear(); for (const k in held) held[k] = 0; pads.forEach((b) => b.classList.remove('on')); stick.reset(); drag = null; }
const MAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'run', ShiftRight: 'run', Space: 'act', KeyQ: 'sniff', KeyE: 'alt' };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (mode === 'play') { const k = MAP[e.code]; if (k && !(e.code === 'Space' && e.target.matches?.('button:focus-visible'))) { use(false); keys.add(k); e.preventDefault(); return; } if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); return pause(); } if (e.code === 'KeyN') return book(); if (e.code === 'KeyM') return unfold(); }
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
function read() {
  const has = (k) => keys.has(k) || !!held[k]; let x = (has('right') ? 1 : 0) - (has('left') ? 1 : 0) + stick.x, y = (has('down') ? 1 : 0) - (has('up') ? 1 : 0) + stick.y, run = has('run') || stick.run, act = has('act'), sniff = has('sniff'), alt = has('alt');
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (g) { const d = (v) => (Math.abs(v) > .16 ? v : 0), b = (i) => g.buttons[i] && g.buttons[i].pressed; x += d(g.axes[0] || 0); y += d(g.axes[1] || 0); if (d(g.axes[2] || 0) || d(g.axes[3] || 0)) stage.look(d(g.axes[2]) * .045, d(g.axes[3]) * .03); run = run || b(7) || b(6) || b(10); act = act || b(0); sniff = sniff || b(4) || b(5) || b(3); alt = alt || b(1) || b(2); }
  const m = Math.hypot(x, y), yaw = stage.cam.yaw, f = -y; const mag = Math.min(1, m), mx = Math.cos(yaw) * f + Math.sin(yaw) * x, mz = -Math.sin(yaw) * f + Math.cos(yaw) * x; // camera space → the ground
  return { mag, dir: mag ? Math.atan2(-mz, mx) : sim.p.yaw, run: run && mag > 0, act, sniff, alt };
}

// ----------------------------------------------------------------------- loop
let mode = 'title', life = 'titanoboa', sim, stage, last = 0, acc = 0, taught = {}, hunters = new Map(), now = {}, since = 0, hands = null; const sound = new Sound(), back = {}; sound.muted = !!set.mute; const H = 1 / 60;
function loop(t) {
  requestAnimationFrame(loop); const ms = t - last; last = t; if (mode === 'pause' || mode === 'load') return; const dt = Math.min(ms / 1000, .1); stage.tune(ms);
  if (mode === 'title') { idle(dt); const boa = life === 'titanoboa'; stage.frame(dt, { mode: 'orbit', swing: .05, day: boa ? .24 : .40, rain: 0, zoom: boa ? .95 : 1.15, ...(innerWidth > innerHeight * 1.1 ? { pitch: boa ? .30 : .14, aside: [.44, .06] } : { pitch: .46, aside: [0, .62] }) }); return; }
  const I = mode === 'end' ? {} : hands ? hands(sim) : read(), rate = 1 + 5 * (sim.lapse || 0); // lying still and safe, hours go by in seconds
  acc = Math.min(acc + dt * rate, .2 * rate); while (acc >= H) { sim.step(H, I); acc -= H; } now = I; for (const e of sim.drain()) react(e); stage.frame(dt); listen(dt); paint(dt, I); if (mode === 'play' && (since += dt) > 25) { since = 0; keep(); }
}
/** Behind the title the animals get on by themselves, and take turns. */
function idle(dt) {
  turnT -= dt; if (turnT < 0) show(LIFE[life].other); const p = sim.p, T = stage.time, boa = life === 'titanoboa'; idleA += dt * .12 * Math.sin(T * .23); const a = sim._way(p, idleA, boa ? 9 : 4, boa ? .9 : -1); if (a != null) idleA += wrapPi(a - idleA) * Math.min(1, dt * 1.5); else idleA += dt; if (!boa && p.wet) { const q = sim.w.shore({ x: p.x, z: p.z, w: 0 }, 3, 14); if (q && Math.random() < dt) idleA = Math.atan2(-(q.z - p.z), q.x - p.x); }
  Object.assign(sim, { calm: 99, suit: 99, due: 0 }); p.food = .9; p.hp = p.air = 1; sim.step(Math.min(dt, .05), { mag: T % 19 < 14 ? (boa ? .55 : .4) : 0, dir: idleA, sniff: Math.abs(T % 19 - 15) < .05 }); for (const e of sim.drain()) if (e.type === 'sniff') stage.see(e);
}
/** A place for the title: off the bank of the big river, where the sun gets in. */
const bright = () => { let best = null, m = -9; for (const q of reaches(20)) { if (q.old || q.w < 20 || Math.abs(q.z) > 900) continue; for (const s of [-1, 1]) { const x = q.x + s * (q.w - 7), z = q.z, k = (1 - coverAt(x, z)) + .8 * coverAt(x + s * 26, z) - matAt(x, z); if (attract.water - ground(x, z) > 1 && k > m) { m = k; best = { x, z, yaw: Math.PI / 2 }; } } } return best; };
let turnT = 1e9, idleA = 0, attract = null;
const show = (l, first) => {
  life = l; if (!back[l]) { attract ||= new World(4); const s = back[l] = new Sim(l, { world: attract, seed: 3, calm: 99, s: l === 'titanoboa' ? 9 : 1, ...bright() }); void s; }
  const t = back[l], q = sim && sim !== t ? (l === 'titanoboa' ? attract.waterNear(sim.p.x, sim.p.z, 'any', 1.2) : attract.shore(attract.waterNear(sim.p.x, sim.p.z), .5, 6)) : null; if (q) { t.p.x = q.x; t.p.z = q.z; } sim = t; idleA = sim.p.yaw; const wait = stage.attach(sim, !!first), c = stage.cam; c.yaw = wrapPi(sim.p.yaw + 2.3); turnT = 15; for (const b of document.querySelectorAll('.life')) b.classList.toggle('on', b.dataset.life === l); return wait;
};
function hear(x, z) { const p = sim.p, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = wrapPi(Math.atan2(-dz, dx) - stage.cam.yaw); return [1 / (1 + (d / 14) ** 2), clamp(-Math.sin(a) * Math.min(1, d / 5), -.8, .8)]; }
let pulse = 0, callT = 4, near = { d: 99 }, boomT = 9, frogT = 1;
function listen(dt) {
  const p = sim.p, w = sim.w, under = !!stage.cam.sub; sound.place({ water: near.d - (near.w || 0), flow: (1 - (p.still || 0)) * (.45 + .55 * w.full), rain: stage.ease.rain, roof: p.roof, night: w.night, under, v: p.v, dt }); if (sim.phase !== 'life') return;
  const low = Math.max(clamp(1 - p.hp / .32), hunters.size ? .35 : 0); if (low > 0 && !sim.grip) { pulse -= dt; if (pulse < 0) { pulse = 1.05 - .5 * low; sound.heart(.3 + .6 * low); } }
  if ((frogT -= dt) < 0) { frogT = (w.night ? .22 : 1.6) * (.4 + Math.random() * 1.2); const L = sim.beasts.filter((b) => b.kind === 'frog' && !b.hush && b.hp > 0), b = L[Math.random() * L.length | 0]; if (b) { const [n, q] = hear(b.x, b.z); sound.frog(b.hue, n * (under ? .2 : 1), q); } }
  if ((callT -= dt) < 0) { callT = 6 + Math.random() * 12; const L = sim.beasts.filter((b) => b.hp > 0 && /suchus$/.test(b.kind) && !b.hunt && Math.hypot(b.x - p.x, b.z - p.z) < 60), b = L[Math.random() * L.length | 0]; if (b) { const [n, q] = hear(b.x, b.z); b.role === 'kid' ? sound.chirp(n, q) : sound.call(b.kind, b.s, n * .6 * (under ? .5 : 1), q); } }
  if (stage.ease.rain > .6 && (boomT -= dt) < 0) { boomT = 12 + Math.random() * 20; sound.thunder((under ? .12 : .25) + .4 * Math.random()); }
}

// ---------------------------------------------------------- lives, begun and ended
const wait = $('#wait'); let found = [];
/** o: { life } carries on as the one you were, or begins; { sim } is somebody's child. */
async function begin(o) {
  if (mode === 'load') return; mode = 'load'; sound.start(); drop(); document.activeElement?.blur?.(); const busy = o.button, was = busy?.innerHTML; stage.progress = (k) => { const t = `Growing the forest. ${Math.round(k * 100)}%`; wait.hidden = false; wait.textContent = t; if (busy && o.sim) busy.textContent = t; };
  const fresh = !o.sim && !(kept.me && kept.me[o.life]); if (o.sim) sim = o.sim; else { const w = new World(kept.w ? kept.w.seed : 1 + Math.random() * 1e6 | 0, kept.w || null), me = kept.me && kept.me[o.life]; sim = me ? Sim.load(w, me, { flora: stage.R.F }) : new Sim(o.life, { world: w, seed: Math.random() * 1e9 | 0, gen: (w.line[o.life] || 0) + 1, flora: stage.R.F }); }
  life = sim.life; await new Promise((r) => setTimeout(r)); await stage.attach(sim); if (busy && was) busy.innerHTML = was; wait.hidden = true; acc = 0; boxes = null; shown = ''; hunters.clear(); cards.innerHTML = ''; queue.length = 0; slowT = tagT = 0; since = 0; if (fresh) { found = []; taught = {}; }
  $('#title').hidden = $('#end').hidden = $('#paused').hidden = true; hud.hidden = false; $('#veil').style.opacity = 0; red = 0; $('.pad[data-k=sniff]').textContent = TASTE(); mode = 'play'; last = performance.now(); sound.pause(false); count(); canvas.focus({ preventScroll: true }); sim.drain(); keep();
  const g = sim.gen, boa = sim.boa, when = `Year ${sim.w.year + 1}, ${SEASON[sim.w.season].toLowerCase()}`;
  say(o.sim ? (boa ? `You are one of the litter, ${ord(g)} of your line, and ${len(sim.p.s)} long${sim.p.s > 2.4 ? ' already' : ''}. ${when}.` : `You are one of your own young, ${ord(g)} of your line. ${when}.`) : !fresh ? `${when}. You are where you left off.` : boa ? (g > 1 ? 'A new Titanoboa, on a river where others lived before you.' : 'You were born today, two metres long, and nobody is looking after you. Small things live along the edge of the water.') : g > 1 ? 'A new Cerrejonisuchus, on a river where others lived before you.' : 'You are half grown and on your own. Most things in the water are bigger than you. You are better on land than they are.', 8);
}
const TASTE = () => (life === 'titanoboa' ? 'Taste' : 'Smell');
const kinLine = () => { const k = sim.kin.length, b = sim.brood.reduce((s, q) => s + sim.left(q), 0); return k ? ` You have ${word(k)} young.` : b ? ` About ${b} of your young are still out there somewhere.` : ''; };
function pause() { if (mode !== 'play') return; keep(); mode = 'pause'; sound.pause(true); drop(); $('#p-paused').textContent = `${name(sim.life)}, ${len(sim.p.long)}, ${ord(sim.gen)} of your line. Year ${sim.w.year + 1}, ${SEASON[sim.w.season].toLowerCase()}.${kinLine()} This river is saved on this device.`; $('[data-do=other]').textContent = `Be ${an(name(LIFE[sim.life].other))}`; $('[data-do=litter]').hidden = !(sim.boa && sim.heirs); $('#paused').hidden = false; $('#paused .go').focus(); }
function resume() { mode = 'play'; $('#paused').hidden = true; sound.pause(false); last = performance.now(); canvas.focus({ preventScroll: true }); }
function mute() { sound.mute(!sound.muted); set.mute = sound.muted; store.set('set', set); label(); } const label = () => { const b = $('#b-sound'); b.textContent = sound.muted ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(!sound.muted)); $('[data-do=sound]').textContent = sound.muted ? 'Turn sound on' : 'Turn sound off'; };

// ------------------------------------------------------------------ the cards
const cards = $('#cards'), queue = []; let showing = 0; const cite = (src) => src.map(shortCite).join('; ');
function card(html, cls, secs) { queue.push({ html, cls, secs, at: performance.now() }); const w = queue.filter((q) => q.cls === 'note'); if (touchy && w.length > 2) queue.splice(queue.indexOf(w[0]), 1); } // the notebook has them all
const say = (t, s = 4.5) => { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].cls === 'line' && queue.length > 2) queue.splice(i, 1); card(t, 'line', s); }, alarm = (t, s = 4) => { for (const c of cards.children) if (!c.note) c.left = Math.min(c.left, .39); queue.unshift({ html: t, cls: 'hit', secs: s }); showing = Math.min(showing, .2); };
/** On a phone a field note lies over the gauges until it is tapped; news is a strip along the top that leaves by itself, or sooner if tapped. */
function deal(dt) {
  for (let i = queue.length - 1; i >= 0; i--) if (queue[i].cls === 'line' && performance.now() - queue[i].at > 9000) queue.splice(i, 1); // old news is no news
  showing = Math.max(0, showing - dt); const up = [...cards.children]; for (const c of up) { if (!(touchy && c.note) || c.left < .4) c.left -= dt; if (c.left < .4) c.classList.add('out'); if (c.left <= 0) c.remove(); }
  if (!queue.length && !up.length) return; const waiting = queue.some((q) => q.cls === 'note'), news = up.some((c) => !c.note); for (const c of up) if (c.note) { const t = c.querySelector('.tap'), w = waiting ? 'Tap for the next' : 'Tap to close'; if (t.textContent !== w) t.textContent = w; }
  const at = showing > 0 ? -1 : touchy ? queue.findIndex((q) => (q.cls === 'note' ? !up.length : q.cls === 'hit' ? !news : !up.length)) : up.length < (innerHeight < 620 ? 1 : 2) ? 0 : -1; if (at < 0 || !queue.length) return;
  const [q] = queue.splice(at, 1), c = el('div', 'card ' + q.cls, q.html); c.note = q.cls === 'note'; c.left = q.secs + (queue.length > 2 ? -1.5 : 0); c.onclick = () => { if (c.left > .4) { c.left = .39; showing = .45; } }; cards.append(c); showing = touchy && c.note ? 3 : .7;
}
const count = () => { $('#n-notes').textContent = sim ? sim.seen.size : 0; };
function note(id) { const n = NOTE[id]; if (!n) return; if (!found.includes(id)) found.push(id); const old = known[id]; known[id] = 1; store.set('notes', known); count(); if (old && sim.gen > 1) return; card(`<h3>${n.t}</h3><p>${n.b}</p><div class="by"><span><b class="kind ${n.tag}">${TAGS[n.tag]}.</b> ${cite(n.src)}</span><span class="tap"></span></div>`, 'note', clamp(n.b.length / 16, 7, 14)); sound.note(); }

const WHY = { starve: 'You starved.', drown: 'You drowned.', titanoboa: 'A bigger Titanoboa swallowed you.', palaeophiid: 'The other giant snake swallowed you.', anthracosuchus: 'Anthracosuchus killed you.', acherontisuchus: 'Acherontisuchus killed you.', cerrejonisuchus: 'A Cerrejonisuchus bit once too often.' };
const CHASE = (k) => (k === 'titanoboa' ? (sim.boa ? 'A bigger Titanoboa has noticed you. Get away, or get into thick green and stop.' : 'Titanoboa is coming for you. Out of the water and run.') : `${name(k)} is coming for you. Get out of the water, it will not follow.`);
let nagT = {}; const once = (k, s) => { const t = performance.now(); if (t - (nagT[k] || -1e9) < s * 1000) return false; nagT[k] = t; return true; };
const fed = () => { const v = $('#v-food'); v.classList.remove('up'); void v.offsetWidth; v.classList.add('up'); };
function react(e) {
  stage.see(e); const p = sim.p, boa = sim.boa, T = taught, [n, q] = e.x != null ? hear(e.x, e.z) : [1, 0], inc = (k) => { T[k] = (T[k] || 0) + 1; return T[k]; };
  switch (e.type) {
    case 'note': note(e.id); break;
    case 'year': sound.year(); say(`Year ${e.n + 1}.`, 3); keep(); break;
    case 'season': sound.season(e.s); say({ rising: 'The river has started to rise.', high: 'High water. The river is in the forest now, and so is everything that lives in it.', falling: 'The water is going down again.', low: 'Low water. The creeks are shallow, and the banks are bare.' }[e.s], 5); keep(); break;
    case 'dusk': if (once('dusk', 600)) say('It is getting dark, and the frogs are starting.', 4); break; case 'dawn': break;
    case 'warn': if (e.what === 'wind') { if (once('wind', 25)) say('Out of breath.', 2.5); } else if (e.what === 'air') { if (once('air', 8)) alarm('You need air. Come up.', 3); } else if (once('food', 50)) alarm('You are hungry.', 3); break;
    case 'dive': sound.plunge(true); inc('dive'); break; case 'rise': sound.plunge(false); break; case 'gasp': sound.noise({ f: 1200, to: 700, Q: .6, a: .05, d: .5, g: .2 }); break;
    case 'strike': sound.lunge(); if (e.wet) sound.splash(.3 + .07 * p.s); inc('strike'); break; case 'snap': sound.snap(); inc('bite'); break; case 'bite': sound.crunch(); break;
    case 'grab': sound.squeeze(true); inc('grab'); break; case 'heart': sound.heart(.55 + .45 * (1 - e.h)); break; case 'tight': sound.squeeze(!!e.good); if (e.good) inc('good'); break;
    case 'toobig': if (once('big', 12)) say(`${name(e.kind)} is too big for you to hold.`, 3); break; case 'broke': alarm('It was too strong for you, and broke out.', 3); break; case 'loose': say('You let go.', 2); break;
    case 'gulp': sound.gulp(.7); fed(); inc('fed'); break; case 'swallow': sound.gulp(.8); break; case 'spat': say('It came back up. Keep still while you swallow.', 3); break;
    case 'down': { sound.gulp(1); fed(); inc('fed'); const r = Math.round(e.r * 100); if (r >= 15) say(`That was ${r}% of your own weight.${inc('big') < 3 ? ' Lie somewhere quiet and it goes down faster.' : ''}`, 5); keep(); break; }
    case 'eat': sound.tear(); fed(); inc('fed'); break; case 'kill': sound.thud(.3); if (!boa) say(`You killed ${an(name(e.kind))}.${sim.kin.length ? ' Your young eat when you do.' : ''}`, 3.5); inc('kill'); break;
    case 'hurt': red = Math.min(1, red + (e.n > .02 ? .2 : 0) + e.n * 1.6); if (e.n > .05) sound.hurt(); break; case 'bitten': sound.crunch(); alarm(`${name(e.kind)} bit you.`, 2.6); break;
    case 'hunted': hunters.set(e.id, e.kind); if (once('hunted' + e.id, 12)) { sound.dread(); sound.call(e.kind, 1, .8, q); alarm(CHASE(e.kind), 4.5); } break;
    case 'lost': if (hunters.delete(e.id) && !hunters.size && mode === 'play') { sound.relief(); say('It has lost you.', 2.5); } break;
    case 'coiling': sound.call(e.kind, 1, 1, q); alarm('It is drawing back to strike. Move!', 1.6); break; case 'lunge': sound.lunge(); sound.splash(.8, n, q); break; case 'missed': say('Missed you.', 1.8); break;
    case 'seized': sound.splash(1); sound.thud(.8); break; case 'struggle': sound.splash(.35); break; case 'free': hunters.delete(e.id); sound.relief(); say('You are out. Go.', 2.5); inc('free'); break;
    case 'fled': if (n > .05) sound.splash(.25, n, q); if (boa ? once('fled', 40) && inc('fled') < 4 : false) say('It felt you coming. Slower, or from underneath.', 3); break; case 'plop': sound.splash(.1, n, q); break;
    case 'grow': sound.year(); say(boa ? (e.full ? 'Twelve metres eighty. That is as long as the sums say your kind grew.' : e.adult ? 'Four metres eighty. You are old enough to breed now.' : `${e.s} metres.`) : e.adult ? 'You are fully grown, a little over two metres.' : 'You are getting bigger.', 5); break;
    case 'suitor': sound.relief(); say(boa ? 'Two males have picked up your trail. They are much smaller than you. Let them come.' : 'There is another of your kind, and it is coming your way.', 6); break;
    case 'carrying': sound.birth(); say('You are carrying young. They take most of a season. You will need to eat.', 6); keep(); break; case 'paired': sound.birth(); say('There are two of you now. Find ground the flood will not reach.', 6); break;
    case 'due': sound.relief(); say('They are nearly ready. Find quiet, shallow water with cover.', 6); break; case 'birth': sound.birth(); say(`${e.n} of them, alive and swimming. They are already leaving, and you will not see them again.${e.well ? '' : ' Out in the open, too: half of them will not last the day.'} If you die, you can carry on as one of them.`, 9); keep(); break;
    case 'dirt': sound.dig(); break; case 'laid': sound.birth(); say(`${Cap(word(e.n))} eggs under a heap of leaves. Stay near, and run at anything that comes to dig.`, 6); keep(); break; case 'calling': sound.chirp(1, 0); say('They are calling from inside the eggs. Go and open the nest.', 6); break;
    case 'thief': if (once('thief', 15)) alarm('Something has come for your eggs. Run at it.', 3.5); break; case 'egg': alarm(`An egg is gone. ${e.n ? Cap(word(e.n)) + ' left.' : 'That was the last one.'}`, 4); break; case 'chased': say('It has gone.', 2); break; case 'drowned': alarm('The flood has taken the nest.', 5); break;
    case 'hatch': sound.birth(); for (let i = 0; i < 4; i++) setTimeout(() => sound.chirp(.9, Math.random() - .5), 300 + i * 350); say(`${Cap(word(e.n))} of them. They follow you. Walk them along the edge of the water, where they can find small things. If you die, you can carry on as one of them.`, 8); keep(); break;
    case 'lostkid': alarm(e.by === 'starve' ? 'One of your young has starved.' : `${name(e.by)} has taken one of your young.`, 5); break; case 'leavehome': sound.birth(); say(`One of yours is big enough and has gone its own way. That makes ${word(e.n)}.`, 5); keep(); break; case 'widow': alarm('Your mate is dead.', 4); break;
    case 'sniff': boa ? sound.taste() : sound.sniff(); inc('sniff'); if (!e.n) say('Nothing.', 1.5); break;
    case 'death': finish(e); break;
  }
}

// -------------------------------------------------------------------- the HUD
let red = 0, shown = '', slowT = 0; const vit = (id, v, low) => { const e = $(id); e.querySelector('i').style.transform = `scaleX(${clamp(v)})`; e.classList.toggle('low', low); };
const ring = (a, b, r) => { const P = (t) => `${(Math.sin(t * TAU) * r).toFixed(2)} ${(-Math.cos(t * TAU) * r).toFixed(2)}`; return `M${P(a)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${P(b)}`; };
$('#dial').innerHTML = `<defs><clipPath id="sky"><circle r="26"/></clipPath></defs><circle r="46" fill="rgba(15,28,22,.66)"/>${[[0, .28, '#78b3a2'], [.28, .48, '#e09a55'], [.48, .80, '#a3bd62'], [.80, 1, '#d9cc98']].map(([a, b, c]) => `<path d="${ring(a + .008, b - .008, 37)}" fill="none" stroke="${c}" stroke-width="10"/>`).join('')}<g clip-path="url(#sky)"><circle r="26" class="air"/><circle r="7.5" class="sun" fill="#fff3c0"/><path d="M-30 30V6L-24 1L-19 8L-13 2L-7 9L0 3L6 8L13 1L19 7L25 2L30 7V30Z" fill="#16301f"/><path class="lake" d="M-30 0Q-22 -2.5 -15 0T0 0T15 0T30 0V60H-30Z" fill="#a8622a"/></g><g class="year"><path d="M0 -46V-28" class="hand"/></g>`;
const dial = { air: $('#dial .air'), sun: $('#dial .sun'), year: $('#dial .year'), lake: $('#dial .lake') };
function prompt(html, gauge) { const P = $('#prompt'); if (!html) { P.classList.add('off'); shown = ''; return; } const key = html + (gauge != null); if (shown !== key) { boxes = null; P.innerHTML = html + (gauge != null ? '<div class="gauge"><i></i></div>' : ''); shown = key; } P.classList.remove('off'); const g = P.querySelector('.gauge'); if (g) g.firstChild.style.width = clamp(gauge || 0) * 100 + '%'; }
const ACT = { strike: 'Strike', swallow: 'Swallow', greet: 'Greet', birth: 'Give birth', bite: 'Bite', eat: 'Eat', nest: 'Nest', open: 'Open' }, padA = $('.pad[data-k=act]'), padS = $('.pad[data-k=sniff]'), padD = $('.pad[data-k=alt]'), put = (b, t) => { if (b.textContent !== t) b.textContent = t; };
/** What the third button does where you are: under, up, or lie still. */
const deed = () => { const p = sim.p; return p.low ? 'Rise' : p.dives ? 'Dive' : p.lie ? (sim.boa ? 'Uncoil' : 'Get up') : sim.boa ? 'Coil up' : 'Lie down'; };
function paint(dt, I) {
  deal(dt); const p = sim.p, w = sim.w, g = sim.grip; red = Math.max(0, red - dt * 1.1); const faint = mode === 'play' ? Math.max(0, .32 - Math.min(p.hp, p.food * 2 + .1, p.air * 2)) * (1.1 + .4 * Math.sin(stage.time * 5)) : 0; $('#veil').style.opacity = clamp(red * .8 + faint).toFixed(3); if (mode === 'end') return;
  vit('#v-food', p.food, p.food < .22); vit('#v-health', p.hp, p.hp < .35); vit('#v-air', p.air, p.air < .3); $('#v-air').classList.toggle('full', p.air > .985 && !p.low);
  // the heartbeat: a ring that closes on the button
  hud.classList.toggle('gripping', !!g); hud.classList.toggle('fight', !!sim.seized); if (g) { const k = g.beat / g.gap, on = Math.min(g.beat, g.gap - g.beat) < .21; hud.classList.toggle('beaton', on); hud.style.setProperty('--ring', (1 + 1.1 * (1 - k)).toFixed(3)); hud.style.setProperty('--ringo', (.25 + .75 * k).toFixed(2)); } else hud.classList.remove('beaton');
  const verb = sim.can?.verb || (sim.boa ? 'strike' : 'bite'); put(padA, sim.seized ? 'Fight' : sim.gulp ? 'Swallow' : g ? 'Squeeze' : ACT[verb]); padA.classList.toggle('hot', !!(sim.seized || g || sim.can && (sim.can.b || sim.can.hold))); put(padD, deed());
  for (const [id] of hunters) { const b = sim.beasts.find((x) => x.id === id); if (!b || b.hp <= 0 || b.hunt !== p) hunters.delete(id); }
  if ((slowT -= dt) < 0) {
    slowT = .2; $('#yr').textContent = len(p.long); $('#sub').textContent = `Year ${w.year + 1}. ${SEASON[w.season]}`; const L = LIVES[life]; $('#yr').style.setProperty('--g', sim.boa ? clamp(Math.pow(p.s / L.full, .7)) : clamp((p.s - .3) / (1 - .3)));
    dial.year.setAttribute('transform', `rotate(${(w.y * 360).toFixed(1)})`); const d = w.night ? (w.day - SUNSET) / (1 - SUNSET) : w.day / SUNSET, hgt = Math.sin(d * Math.PI); dial.sun.setAttribute('transform', `translate(${(-19 + 38 * d).toFixed(1)} ${(4 - 20 * hgt).toFixed(1)})`); dial.sun.setAttribute('fill', w.night ? '#dfe8e4' : hgt < .35 ? '#ffd28a' : '#fff3c0'); dial.air.setAttribute('fill', w.night ? '#223a42' : w.rain > .1 ? '#8b9c98' : hgt < .35 ? '#c98a63' : '#8fbcb8'); dial.lake.setAttribute('transform', `translate(0 ${(19 - 20 * (w.water - LOW) / (HIGH - LOW)).toFixed(1)})`); near = w.waterNear(p.x, p.z);
    padS.classList.toggle('hot', !taught.sniff && stageT(1.2)); hud.classList.toggle('hidden', p.hide > .72);
  }
  prompt(...advise(I, dt)); tags(dt);
}
const stageT = (s) => (taught.steer || 0) > s;
/** One line of help, only when it is needed. */
function advise(I, dt) {
  const p = sim.p, T = taught, w = sim.w, c = sim.can, v = c?.verb, K = sim.kin, boa = sim.boa, g = sim.grip; if (I.mag > .3) T.steer = (T.steer || 0) + dt; if (sim.phase !== 'life') return [''];
  const act = (t) => KEY('Space', t), dist = (q) => Math.hypot(q.x - p.x, q.z - p.z), suit = sim.beasts.find((b) => b.role === 'suitor'), tick = (k) => { T[k] = (T[k] || 0) + dt; return T[k]; };
  if (sim.seized) return [`${touchy ? `Tap ${act('Fight')}` : `Press ${act('Fight')}`} again and again!`, sim.seized.slip];
  if (sim.gulp) return ['Swallowing. Keep still.', sim.gulp.k];
  if (g) return [(T.good || 0) < 5 ? `<span class="beat"></span>${touchy ? 'Tap' : 'Press'} ${act('Squeeze')} each time the ring closes.` : '<span class="beat"></span>Its heart', g.life];
  if (p.cock > 0) return [(T.strike || 0) < 5 ? `Let go to strike.` : '', (T.strike || 0) < 5 ? p.cock : null];
  if (p.air < .3 && p.low) return [`${KEY('E', 'Rise')} to breathe.`];
  if (hunters.size) { const ks = [...hunters.values()], swim = ks.some((k) => k !== 'titanoboa'); if (p.hide > .72) return ['It cannot see you here. Do not move.']; if (swim && p.wet) return ['Get out of the water.']; if (boa) return [touchy ? 'Push the stick all the way, or hide in thick green.' : `Hold ${KEY('Shift')} to get away, or hide in thick green.`]; return [p.wet ? 'Get out of the water and keep going.' : touchy ? 'Run: push the stick all the way.' : `Run: hold ${KEY('Shift')}.`]; }
  if (v === 'greet') return [`Hold ${act('Greet')}`, sim.work / 1.6]; if (v === 'birth') return [`Hold ${act('Give birth')}`, sim.work / 2.4]; if (v === 'nest') return [`Hold ${act('Nest')} to heap up leaves and lay.`, sim.work / 3.4]; if (v === 'open') return [`Hold ${act('Open')}`, sim.work / 1.3];
  if (v === 'swallow' && (T.fed || 0) < 8) return [`Hold ${act('Swallow')}. It goes down head first.`]; if (v === 'eat' && p.food < .97 && (T.fed || 0) < 14) return [`Hold ${act('Eat')}`];
  if (!stageT(1.4)) return [touchy ? 'Push the stick to move. Push it past the ring to hurry.' : `${KEY('W')}${KEY('A')}${KEY('S')}${KEY('D')} to move. Hold ${KEY('Shift')} to hurry.`];
  if (!T.sniff) return [`${KEY('Q', TASTE())} to find out who and what is near.`];
  if (suit && dist(suit) < 40) return [boa ? 'Keep still and let one reach you.' : 'Let it come to you.'];
  if (boa) {
    if (v === 'strike' && c.b && (T.grab || 0) + (T.fed || 0) < 4) return [`Hold ${act('Strike')} to draw back, then let go.`];
    if (sim.due > 0 && sim.due < 38) return [sim.cradle(p) ? (p.v > .9 ? 'This will do. Stop here.' : 'This will do.') : 'Find quiet, shallow water with leaves over it.', 1 - sim.due / 38];
    if (sim.due > 0 && tick('due') < 8) return ['You are carrying young. Eat, and look for quiet water.'];
    if (!T.fed) return [sim.nose > 0 ? 'Go where the food is. Slow down when you get close.' : `${KEY('Q', 'Taste')} again to see where the food is.`];
    if (sim._load() > .18 && !p.lie && !sim.can?.b && tick('load') < 14) return [p.wet && p.dives ? 'You are full, and slow. Find a bank and lie still.' : `You are full, and slow. ${KEY('E', 'Coil up')} and time goes faster.`];
    if (!T.dive && T.fed > 1 && p.dives && tick('deep') < 9) return [`${KEY('E', 'Dive')} to come at them from underneath.`];
  } else {
    if (v === 'bite' && c.b && (T.bite || 0) < 4) return [`${act('Bite')}`];
    if (sim.mate && !sim.nest && !K.length && sim.grown) return [p.wet ? 'Go up onto the bank.' : sim.dry(p) ? 'High enough. Stop here.' : 'Too low. The flood would reach it. Go higher.'];
    if (sim.nest && dist(sim.nest) < 30) return [tick('nest') > 12 ? '' : 'The eggs need time. Stay near.', T.nest > 12 ? null : sim.nest.t / sim.nest.T];
    if (!T.fed) return [sim.nose > 0 ? 'Go where the food is. Walk until you are close.' : `${KEY('Q', 'Smell')} again to see where the food is.`];
    if (K.length && K.some((k) => k.fed < .35)) return ['They are hungry. Take them along the water’s edge, slowly.'];
  }
  if (p.lie && sim.lapse > .5 && tick('lapse') < 10) return ['Time goes faster while you lie still.'];
  if (p.food < .22) return ['You need to eat.']; if (p.hp < .4 && !p.lie && tick('heal') < 20) return ['Lie still somewhere green and you will heal.']; return [''];
}
// ---- labels pinned to the world, or to the edge of the screen
const sc = $('#tags'), tag = {}; let tagT = 0, tagList = []; const SMELL = { danger: 1, home: 3, meat: 4, prey: 6, water: 7 };
function wanted() {
  const p = sim.p, L = [], d = (q) => Math.hypot(q.x - p.x, q.z - p.z); if (sim.grip || sim.seized || sim.gulp) return L; for (const [id, kind] of hunters) { const b = sim.beasts.find((q) => q.id === id); if (b) L.push({ k: 'b' + id, c: 'threat', t: name(kind), o: b, w: 0 }); }
  const s = sim.beasts.filter((b) => b.role === 'suitor').sort((a, b) => d(a) - d(b))[0]; if (s) L.push({ k: 'mate', c: 'mate', t: 'another of you', o: s, w: 1 }); const kid = sim.kin.filter((k) => d(k) > 9).sort((a, b) => d(b) - d(a))[0]; if (kid) L.push({ k: 'kid', c: 'kin', t: 'your young', o: kid, w: 2 }); if (sim.nest && d(sim.nest) > 9) L.push({ k: 'nest', c: 'home', t: 'nest', o: sim.nest, w: 2 });
  const th = sim.beasts.find((b) => b.role === 'thief'); if (th) L.push({ k: 'thief', c: 'threat', t: 'egg thief', o: th, w: 1 }); if (sim.due > 0 && sim.due < 38 && !sim.cradle(p)) { const q = sim.w.waterNear(p.x, p.z, 'quiet', .3); L.push({ k: 'quiet', c: 'home', t: 'quiet water', o: q, w: 1 }); }
  if (sim.nose > 0) sim.smells.forEach((q, i) => { const key = q.k === 'water' ? 'water' : q.k === 'home' ? 'nest' : 's' + i; if (q.o.gone || q.k === 'prey' && q.o.hp <= 0 || L.some((x) => x.k === key || x.o === q.o)) return; if (q.d > 2) L.push({ k: key, c: q.k, t: q.k === 'meat' ? 'meat' : q.k === 'water' ? 'water' : q.k === 'home' ? 'nest' : name(q.n), o: q, w: SMELL[q.k] + 2 }); }); return L.sort((a, b) => a.w - b.w).slice(0, touchy ? 6 : 10);
}
const clearOf = (x, y, w, W, Hh) => {
  if (!touchy) { if (x < 336 && y > Hh - 190) x = 336; if (x + w > W - 360 && y < 320 && cards.childElementCount) x = W - 360 - w; if (y < 158 && shown && Math.abs(x + w / 2 - W / 2) < 290 + w / 2) y = 158; return [x, y]; }
  if (!boxes) { const r = (q) => $(q).getBoundingClientRect(), up = W <= Hh, top = Math.max(r(up ? '#top' : '#b-pause').bottom, ...[...cards.children].map((c) => c.getBoundingClientRect().bottom)) + 8, foot = Math.min(r('#prompt').top, Hh - 24) - 34; boxes = !up ? [Math.max(r('#stick').right, r('#column').right) + 8, top, Math.min(...pads.filter((b) => !b.hidden).map((b) => b.getBoundingClientRect().left), r('#b-map').left + 60) - 8, foot] : [8, Math.max(top, r('#column').bottom + 6), W - 8, Math.min(foot, Math.min(...pads.filter((b) => !b.hidden).map((b) => b.getBoundingClientRect().top)) - 40)]; }
  return [clamp(x, boxes[0], Math.max(boxes[0], boxes[2] - w)), clamp(y, boxes[1], Math.max(boxes[1], boxes[3]))];
};
function tags(dt) {
  if ((tagT -= dt) < 0) { tagT = .3; boxes = null; tagList = wanted(); } const W = innerWidth, Hh = innerHeight, live = new Set(), put = [], p = sim.p, gy = Math.max(ground(p.x, p.z), sim.w.water);
  for (const s of tagList) {
    live.add(s.k); let t = tag[s.k]; if (!t) { t = tag[s.k] = el('div', 'tag ' + s.c, '<svg viewBox="-10 -10 20 20"><path d="M9 0L-6 7L-2 0L-6 -7Z" fill="currentColor"/></svg><span></span><small></small>'); sc.append(t); } if (t.className !== 'tag ' + s.c) t.className = 'tag ' + s.c; if (t.children[1].textContent !== s.t) t.children[1].textContent = s.t;
    const o = s.o, d = Math.hypot(o.x - p.x, o.z - p.z), y = d > 90 ? gy : Math.max(ground(o.x, o.z), sim.w.water), q = stage.project([o.x, y + .35, o.z]), m = Math.round(d) + ' m'; if (t.children[2].textContent !== m) t.children[2].textContent = m;
    const w = t.offsetWidth; let px = q.x, py = q.y - 22, a = 90; if (!q.front || px < 14 || px > W - 14 || py < 56 || py > Hh - 40) { const e = wrapPi(Math.atan2(-(o.z - p.z), o.x - p.x) - stage.cam.yaw), sx = -Math.sin(e), sy = -Math.cos(e), k = Math.min((W / 2 - 90) / Math.abs(sx || 1e-3), (Hh / 2 - 90) / Math.abs(sy || 1e-3)); px = W / 2 + sx * k; py = Hh / 2 + sy * k; a = Math.atan2(sy, sx) * 57.3; }
    t.firstChild.style.transform = `rotate(${a}deg)`; [px, py] = clearOf(clamp(px - w / 2, 10, W - w - 10), clamp(py - 12, 64, Hh - 44), w, W, Hh); const hit = () => put.some((r) => px < r[0] + r[2] + 6 && px + w + 6 > r[0] && Math.abs(py - r[1]) < 30), y0 = py, foot = boxes ? boxes[3] : Hh - 44; let way = 1; for (let i = 0; i < 12 && hit(); i++) { py += 31 * way; if (py > foot) { py = y0; way = -1; } } put.push([px, py, w]); t.style.transform = `translate(${px}px,${py}px)`;
  }
  for (const k in tag) if (!live.has(k)) { tag[k].remove(); delete tag[k]; }
}

// -------------------------------------------------------------------- the map
let from = 'play', look = ''; const census = $('#census'), BIG = { titanoboa: 1, palaeophiid: 1, anthracosuchus: 1, acherontisuchus: 1 };
const shape = (k) => { if (SNAKE[k]) return '<svg viewBox="0 0 66 16" aria-hidden="true"><path d="M2 11C9 3 15 3 21 8S34 14 41 8S54 3 63 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>'; const q = OUTLINES[k === 'minnow' ? 'bonytongue' : k], b = q.box; return `<svg viewBox="${b.join(' ')}" aria-hidden="true" preserveAspectRatio="xMinYMid meet"><path d="${q.path}"/></svg>`; };
async function unfold() {
  from = mode === 'play' ? 'play' : 'pause'; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const w = sim.w, K = [...KINDS].sort((a, b) => w.count(b) - w.count(a)); $('#chart').hidden = false; $('#p-chart').textContent = `Year ${w.year + 1}, ${SEASON[w.season].toLowerCase()}. ${touchy ? 'Tap' : 'Click'} an animal to see where they are.`;
  const mark = (d) => `<svg viewBox="-8 -8 16 16" style="width:15px;height:15px;vertical-align:-3px">${d}</svg>`, k = [w.graves.length && `<span>${mark('<path d="M-5 -5L5 5M5 -5L-5 5" stroke="#fff" stroke-width="2.5"/>')} where you died</span>`, sim.nest && `<span>${mark('<ellipse rx="6" ry="4" fill="#f0e9d3"/>')} nest</span>`].filter(Boolean).join(' ');
  census.innerHTML = K.map((q) => `<li><button data-kind="${q}" aria-pressed="${q === look}">${shape(q)}<b>${name(q)}</b><i>${w.count(q)}</i></button></li>`).join('') + (k ? `<li class="k">${k}</li>` : ''); await survey(); paper(); $('#chart .go').focus({ preventScroll: true });
}
const paper = () => chart($('#paper'), sim.w, { you: sim.p, show: look, nest: sim.nest, tone: BIG[look] ? '#ff9d7c' : '#f6c453' });
census.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; look = look === b.dataset.kind ? '' : b.dataset.kind; for (const q of census.querySelectorAll('button')) q.setAttribute('aria-pressed', String(q.dataset.kind === look)); paper(); });
function fold() { $('#chart').hidden = true; if (from === 'play') resume(); }

// ----------------------------------------------------------------- the end
const title = (s) => s.as || s.no;
function finish(e) {
  mode = 'end'; sound.end(); prompt(''); hunters.clear(); tagList = []; tags(9); hud.classList.remove('gripping', 'fight', 'beaton'); drop(); const s = fate(sim, e), L = LIFE[sim.life], me = name(sim.life), dying = sim; drawer[s.id] = (drawer[s.id] || 0) + 1; store.set('drawer', drawer); const b = best[sim.life] || {}; best[sim.life] = { gen: Math.max(b.gen || 0, sim.gen), raised: Math.max(b.raised || 0, sim.raised), years: Math.max(b.years || 0, +e.age.toFixed(1)), long: Math.max(b.long || 0, +sim.p.long.toFixed(2)) }; store.set('best', best); keep();
  setTimeout(() => {
    if (mode !== 'end' || sim !== dying) return; hud.hidden = true; const yrs = e.age, boa = sim.boa, w = sim.w;
    $('#endin').innerHTML = `<p class="lead">${!sim.boa && e.cause === 'titanoboa' ? 'A Titanoboa swallowed you.' : WHY[e.cause] || 'You died.'} ${s.no === 'none' ? '' : /^(titanoboa|palaeophiid)$/.test(e.cause) ? 'Fifty-eight million years went by.' : 'Mud covered what was left, and fifty-eight million years went by.'}</p><h2 id="h-end" tabindex="-1">You are ${title(s)}</h2><p class="role">${s.who}${s.other ? ': ' + s.other : ''}. ${s.where}${s.year ? ', ' + s.year : ''}.</p>${s.keep.length ? `${skeletonSVG(L.short, { keep: s.keep, unsure: s.unsure, title: 'The bones that survive of ' + s.no })}<p class="legend"><span><i></i>found</span>${s.unsure ? '<span><i class="k1"></i>our source does not list every bone</span>' : '<span><i class="k2"></i>lost</span>'}${s.other ? `<span>drawn on ${an(me)}</span>` : ''}</p>` : ''}
    <div class="row first">${e.heirs ? `<button class="go" data-do="heir">Carry on as ${L.young}</button>` : `<button class="go" data-do="again">Live again on this river</button>`}<button class="alt" data-do="swap">Be ${an(name(L.other))}</button></div>
    <div class="cols"><div><p>${s.text}</p><p>${s.how}</p><p class="by">${cite(s.src)}.${s.held && s.held !== 'nowhere' ? ` Kept at ${/^(Senckenberg|Florida|University)/.test(s.held) ? 'the ' : ''}${s.held}.` : ''}</p></div>
    <dl><dt>Your line</dt><dd>${Cap(ord(sim.gen))} life</dd><dt>Lived</dt><dd>${yrs < .95 ? N(Math.max(1, Math.round(yrs * YEAR / DAY)), 'day') : yrs.toFixed(1) + ' years'}</dd><dt>Length</dt><dd>${len(sim.p.long)}</dd><dt>${boa ? 'Young born' : 'Young raised'}</dt><dd>${sim.raised}</dd><dt>Eaten</dt><dd>${sim.ate < 1 ? Math.round(sim.ate * 1000) + ' g' : sim.ate < 1000 ? Math.round(sim.ate) + ' kg' : (sim.ate / 1000).toFixed(1) + ' tonnes'}</dd><dt>Travelled</dt><dd>${(sim.moved / 1000).toFixed(1)} km</dd><dt>Field notes</dt><dd>${sim.seen.size} of ${mine(sim.life).length}</dd></dl></div>
    <div class="row"><button class="alt" data-do="map">Map</button><button class="alt" data-do="notes">Field notes</button><button class="alt" data-do="copy">Copy your result</button><a class="alt" href="../">About this forest</a></div><div class="shelf">${shelf()}</div>`;
    $('#endin').dataset.line = `I lived as ${an(me)} in the first rainforest, reached ${len(sim.p.long)}, ${boa ? 'had' : 'raised'} ${word(sim.raised)} young, and became ${title(s)}.`; void w; const E = $('#end'); E.hidden = false; E.scrollTop = 0; $('#h-end').focus({ preventScroll: true });
  }, 3600);
}
function shelf() { const got = FOSSILS.filter((q) => drawer[q.id]).length; if (!got) return ''; return `<div class="sh">Your museum drawer: ${got} of ${FOSSILS.length}</div><ul class="drawer">${FOSSILS.map((s) => `<li class="${drawer[s.id] ? 'got' : ''}">${drawer[s.id] ? s.who : 'Not yet'}<small>${drawer[s.id] ? (s.no === 'none' ? 'no fossil' : s.no) : s.life === 'boa' ? 'Titanoboa' : 'Cerrejonisuchus'}</small></li>`).join('')}</ul>`; }

// ---------------------------------------------------------------- notebook
function book() { from = mode; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const n = Object.keys(known).filter((k) => NOTE[k]).length; $('#p-book').textContent = n ? `${n} of ${NOTES.length} found, over all your lives on this river. Each has its source.` : 'None yet. They turn up when things happen to you.'; $('#notes').innerHTML = [...NOTES].sort((a, b) => !!known[b.id] - !!known[a.id]).map((q) => (known[q.id] ? `<li><h3>${q.t}</h3><p>${q.b}</p><div class="by">${TAGS[q.tag]}. ${cite(q.src)}</div></li>` : `<li class="shut"><h3>${q.t}</h3></li>`)).join(''); $('#book').hidden = false; $('#book').scrollTop = 0; $('#book .go').focus(); }
function shut() { $('#book').hidden = true; if (from === 'play') resume(); }

/** What the title knows about the river you left. */
function greet() {
  for (const b of document.querySelectorAll('.life')) { const me = kept.me?.[b.dataset.life]; b.querySelector('em')?.remove(); if (me) b.append(el('em', '', me.over ? `Carry on as ${LIFE[b.dataset.life].young}` : `Carry on at ${len(longOf(b.dataset.life, me.s))}${me.gen > 1 ? ', ' + ord(me.gen) + ' of your line' : ''}${me.kin.length ? ', with ' + word(me.kin.length) + ' young' : ''}`)); }
  $('#title').classList.toggle('back', !!kept.w); const g = $('#goon'); g.hidden = !kept.w; $('[data-do=wipe]').hidden = !kept.w; if (kept.w) { const w = kept.w, dead = w.graves.length; g.innerHTML = `<p class="mine">Your river is in year ${Math.floor(w.t / YEAR) + 1}. ${dead ? `${Cap(word(dead))} of yours ${dead === 1 ? 'has' : 'have'} died on it.` : 'Nobody of yours has died on it yet.'}</p>`; }
}
let sure = 0;
const DO = { resume, notes: book, shut, map: unfold, fold, sound: mute, full, reload() { location.reload(); }, other(b) { $('#paused').hidden = true; begin({ life: LIFE[sim.life].other, button: b }); }, again(b) { begin({ life: sim.life, button: b }); }, swap(b) { begin({ life: LIFE[sim.life].other, button: b }); }, heir(b) { begin({ sim: sim.heir(), button: b }); }, litter(b) { $('#paused').hidden = true; begin({ sim: sim.heir(), button: b }); },
  wipe(b) { if (performance.now() - sure > 4000) { sure = performance.now(); b.textContent = 'Everything on it is lost. Tap again.'; b.classList.add('sure'); setTimeout(() => { b.textContent = 'Start a new river'; b.classList.remove('sure'); }, 4000); return; } sure = 0; kept = {}; store.set('world', kept); greet(); },
  copy(b) { navigator.clipboard?.writeText($('#endin').dataset.line + ' https://jurassic.mino.mobi/jungle/play/').then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); } };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.(b); });
const fulls = [...document.querySelectorAll('[data-do=full]')], root = document.documentElement; fulls.forEach((b) => { b.hidden = !(touchy && document.fullscreenEnabled && root.requestFullscreen); });
async function full() { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } } catch { /* some phones allow the first and not the second */ } }
document.addEventListener('fullscreenchange', () => fulls.forEach((b) => { b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }));
// Phones take the graphics memory back from pages left in the background.
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (mode === 'play') pause(); mode = 'pause'; $('#paused').hidden = false; $('#p-paused').textContent = 'This device took its graphics memory back while the game was away. Your river is saved.'; const b = $('#paused .go'); b.textContent = 'Load again'; b.dataset.do = 'reload'; });
$('#b-pause').onclick = pause; $('#b-notes').onclick = book; $('#b-map').onclick = unfold; $('#b-sound').onclick = mute; label(); $('#drawer').innerHTML = shelf(); greet();
const choices = [...document.querySelectorAll('.life')]; for (const b of choices) { b.onclick = () => begin({ life: b.dataset.life, button: b }); const peek = () => { if (stage && mode === 'title' && life !== b.dataset.life) show(b.dataset.life); }; b.onpointerenter = (e) => { if (e.pointerType === 'mouse') peek(); }; b.onfocus = () => { if (b.matches(':focus-visible')) peek(); }; }

try {
  stage = await Stage.open(canvas, { url: '../engine/animals.bin.gz', small: touchy || Math.min(innerWidth, innerHeight) < 560, keep: Q.has('keep'), progress: (k) => { wait.textContent = `Growing the forest. ${Math.round(k * 100)}%`; } });
  stage.on = { step(b, surf, v, d) { if (mode !== 'play') return; const [n, q] = b === sim.p ? [1, 0] : hear(b.x, b.z); void d; surf === 'water' ? sound.splash(.08, n * .7, q) : sound.step(surf === 'mud' ? 'mud' : 'green', v, b.kg, n, q); }, cross(sub) { if (mode !== 'play') return; const w = $('#wash'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); void sub; } };
  const go = LIFE[Q.get('life')] && Q.get('life'), ready = () => { choices.forEach((b) => { b.disabled = false; }); wait.hidden = true; };
  if (go) { await begin({ life: go }); ready(); for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => sound.start(), { once: true }); } // chosen on the page; sound waits for a first touch
  else { await show('titanoboa', true); ready(); } last = performance.now(); requestAnimationFrame(loop); setTimeout(survey, 1500);
  self.__jungle = { get sim() { return sim; }, get mode() { return mode; }, get input() { return now; }, stage, fate, begin, keep, taught: () => taught, set hands(f) { hands = f; }, /** n sixtieths of a second at once */ spin(n) { while (n-- > 0 && mode === 'play') { sim.step(H, hands ? hands(sim) : {}); for (const e of sim.drain()) react(e); } } }; // for the tests
} catch (err) { console.error(err); wait.innerHTML = /WebGL/.test(err.message) ? 'The game needs WebGL 2, which this browser or device does not offer. <a href="../">The page about this forest</a> works everywhere.' : 'Something failed to load. Reload the page to try again, or read <a href="../">about this forest</a> meanwhile.'; }
