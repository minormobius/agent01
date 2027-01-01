// The game's shell: input, the loop, the HUD and the screens. What happens is
// decided in engine/sim.js; how it looks, in engine/stage.js.

import { Stage } from '../engine/stage.js';
import { Sim, INJURIES, YEARS, ending, isDrought } from '../engine/sim.js';
import { trackSpeed } from '../engine/rig.js';
import { riverW, across } from '../engine/world.js';
import { clamp, wrapPi } from '../engine/math.js';
import { Sound } from '../engine/audio.js';
import { NOTES, NOTE, INJURY } from '../js/notes.js';
import { SPECIMENS, SPEC } from '../js/specimens.js';
import { shortCite } from '../js/sources.js';
import { skeletonSVG } from '../js/skeleton.js';
import { armsSVG } from '../js/arms.js';
import { Stick } from './stick.js';

const $ = (s, r = document) => r.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const hud = $('#hud'), canvas = $('#view'); let touchy = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
document.body.classList.toggle('touch', touchy);
/** Whatever was used last decides which controls are on screen: tablets have keyboards, laptops have touchscreens. */
const use = (touch) => { if (touchy === touch) return; touchy = touch; document.body.classList.toggle('touch', touch); boxes = null; };
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') use(true); }, true);
const NAME = { scutellosaurus: 'Scutellosaurus', syntarsus: '“Syntarsus”', sarahsaurus: 'Sarahsaurus', kayentatherium: 'Kayentatherium', dilophosaurus: 'Dilophosaurus', carrion: 'something dead', fish: 'fish' };
const KEY = (k, t) => (touchy ? `<b>${t}</b>` : `<kbd>${k}</kbd>`);

// ---------------------------------------------------------------- what lasts
const store = { get(k) { try { return JSON.parse(localStorage.getItem('dilophosaurus.' + k)) || {}; } catch { return {}; } }, set(k, v) { try { localStorage.setItem('dilophosaurus.' + k, JSON.stringify(v)); } catch { /* private window: nothing to keep */ } } };
const drawer = store.get('drawer'), known = store.get('notes');

// ---------------------------------------------------------------------- input
const keys = new Set(), held = { bite: 0, clutch: 0, display: 0, rest: 0, scent: 0 }, stick = new Stick($('#stick')), pads = [...document.querySelectorAll('.pad')];
/** Everything let go at once. */
function drop() { keys.clear(); for (const k in held) held[k] = 0; pads.forEach((b) => b.classList.remove('on')); stick.reset(); drag = null; }
const MAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'run', ShiftRight: 'run', Space: 'bite', KeyE: 'clutch', KeyQ: 'display', KeyR: 'rest', KeyF: 'scent' };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (mode === 'play') { const k = MAP[e.code]; if (k && !(e.target.closest && e.target.closest('button') && e.code === 'Space' && e.target.matches(':focus-visible'))) { use(false); keys.add(k); e.preventDefault(); return; } if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); return pause(); } if (e.code === 'KeyN') return book(); if (e.code === 'KeyM') return mute(); }
  else if (e.code === 'Escape' && mode === 'pause') { $('#book').hidden ? resume() : shut(); }
});
addEventListener('keyup', (e) => { const k = MAP[e.code]; if (k) keys.delete(k); });
addEventListener('blur', () => { drop(); if (mode === 'play') pause(); });
addEventListener('resize', () => { stick.reset(); drag = null; boxes = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });
let drag = null, boxes = null;
const hold = (e, t) => { try { t.setPointerCapture(e.pointerId); } catch { /* already lifted */ } };
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.pointerType !== 'mouse' && stick.wants(e.clientX, e.clientY)) { stick.down(e.pointerId, e.clientX, e.clientY); hold(e, canvas); }
  else if (!drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; hold(e, canvas); }
});
canvas.addEventListener('pointermove', (e) => {
  if (stick.move(e.pointerId, e.clientX, e.clientY)) return;
  if (drag && e.pointerId === drag.id) { stage.look((e.clientX - drag.x) * 0.0052, (e.clientY - drag.y) * 0.004); drag.x = e.clientX; drag.y = e.clientY; }
});
const lift = (e) => { stick.up(e.pointerId); if (drag && e.pointerId === drag.id) drag = null; };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, lift);
for (const b of pads) {
  const k = b.dataset.k, off = () => { if (k !== 'scent') held[k] = 0; b.classList.toggle('on', !!held[k]); };
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); hold(e, b); held[k] = k === 'scent' ? !held[k] : 1; b.classList.toggle('on', !!held[k]); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, off);
}
// No magnifier, no long-press menu, no page zoom under two thumbs.
for (const t of [canvas, ...pads]) { t.addEventListener('contextmenu', (e) => e.preventDefault()); t.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); }
// A browser sends no "click" for a second finger, so with a thumb on the stick nothing else could be tapped. Send it ourselves.
const second = new Map(); let sent = -1e9;
addEventListener('pointerdown', (e) => { const b = !e.isPrimary && e.pointerType !== 'mouse' && e.target.closest?.('button:not(.pad), a, .card'); if (b) second.set(e.pointerId, b); }, true);
addEventListener('pointerup', (e) => { const b = second.get(e.pointerId); second.delete(e.pointerId); if (b && b.contains(document.elementFromPoint(e.clientX, e.clientY))) { b.click(); sent = performance.now(); } }, true);
addEventListener('pointercancel', (e) => second.delete(e.pointerId), true);
addEventListener('click', (e) => { if (e.isTrusted && performance.now() - sent < 350) { e.stopPropagation(); e.preventDefault(); } }, true); // in case one sends it after all
document.addEventListener('gesturestart', (e) => { if (mode === 'play') e.preventDefault(); });
let tapBite = 0; const pad = { a: 0 };
function read() {
  let x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0) + stick.x, y = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0) + stick.y, run = keys.has('run') || stick.run;
  const has = (k) => keys.has(k) || !!held[k], I = { bite: has('bite'), clutch: has('clutch'), display: has('display'), rest: has('rest'), scent: has('scent') };
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (g) { const d = (v) => (Math.abs(v) > 0.16 ? v : 0), b = (i) => g.buttons[i] && g.buttons[i].pressed; x += d(g.axes[0] || 0); y += d(g.axes[1] || 0); if (d(g.axes[2] || 0) || d(g.axes[3] || 0)) stage.look(d(g.axes[2]) * 0.045, d(g.axes[3]) * 0.03); run = run || b(7) || b(6) || b(10); I.bite = I.bite || b(0); I.clutch = I.clutch || b(2); I.display = I.display || b(3); I.rest = I.rest || b(1); I.scent = I.scent || b(4) || b(5); }
  const m = Math.hypot(x, y), q = m > 1 ? 1 / m : 1; x *= q; y *= q; const yaw = stage.cam.yaw, f = -y; // camera space → the ground
  I.mx = Math.cos(yaw) * f + Math.sin(yaw) * x; I.mz = -Math.sin(yaw) * f + Math.cos(yaw) * x; I.run = run; return I;
}

// ----------------------------------------------------------------------- loop
let mode = 'title', sim, stage, last = 0, acc = 0, slow = 1, taught = {}, lastBite = false; const sound = new Sound(); sound.muted = !!store.get('set').mute;
const H = 1 / 60, FOOT = 0.33; // metres of footprint in an adult; trackers take hip height as four times that
function loop(now) {
  requestAnimationFrame(loop); const ms = now - last; last = now; if (mode === 'pause') return; const dt = Math.min(ms / 1000, 0.1); stage.tune(ms);
  if (mode === 'title') { idle(dt); stage.frame(dt, { mode: 'orbit', t: 0.40 + 0.18 * Math.sin(stage.time * 0.05), aside: innerWidth > innerHeight * 1.1 ? [0.40, 0.20] : [0, 0.42] }); return; }
  let I = read(); if (mode === 'end') I = {}; acc = Math.min(acc + dt, 0.2); while (acc >= H) { sim.step(H, I); acc -= H; }
  for (const e of sim.drain()) react(e); stage.frame(dt); listen(dt); paint(dt, I);
}
/** Behind the title the animal wanders by itself. */
function idle(dt) { const p = sim.p, T = stage.time, a = Math.sin(T * 0.11) * 1.4 + Math.PI * 0.5; const near = stage.W.depth(p.x + Math.cos(p.yaw) * 6, p.z - Math.sin(p.yaw) * 6) > 0.3; sim.step(Math.min(dt, 0.05), { mx: Math.cos(a) * 0.8 + (near ? 1 : 0), mz: -Math.sin(a) * 0.8, display: T % 19 > 16.6 }); sim.energy = 80; sim.health = 100; sim.t = Math.min(sim.t, 12); sim.drain(); }
function hear(x, z) { const p = sim.p, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = wrapPi(Math.atan2(-dz, dx) - stage.cam.yaw); return [1 / (1 + (d / 14) ** 2), clamp(-Math.sin(a) * Math.min(1, d / 5), -0.8, 0.8)]; }
function listen() { const p = sim.p; sound.ambient(sim.phase === 'life' ? sim.season : 0.95, Math.abs(across(p.x, p.z)) - riverW(p.z), clamp((p.x - 130) / 60), p.v, sim.ash > 0); }

function live(seed) {
  sim = new Sim(stage.W, seed ?? (Math.random() * 1e9 | 0)); stage.attach(sim); stage.on.step = (b, surf, v, x, z) => { if (mode === 'title') return; const [n, q] = b.player ? [1, 0] : hear(x, z); sound.step(surf, v, b.mass, n, q); };
}
function begin() {
  live(); mode = 'play'; taught = {}; found = []; acc = 0; drop(); boxes = null; shown = ''; cards.innerHTML = ''; queue.length = 0; $('#title').hidden = true; $('#end').hidden = true; hud.hidden = false; sound.start(); sound.pause(false);
  beds(); chart(); count(); canvas.focus({ preventScroll: true }); say('You are about a year old and weigh ' + Math.round(sim.p.mass) + ' kg. Nobody is looking after you.', 6);
}
function pause() { if (mode !== 'play') return; mode = 'pause'; sound.pause(true); drop(); $('#p-paused').textContent = `Year ${Math.min(sim.year, YEARS)} of ${YEARS}. ${Math.round(sim.p.mass)} kg. ${sim.injuryCount ? sim.injuryCount + (sim.injuryCount > 1 ? ' bad bones.' : ' bad bone.') : 'Nothing broken yet.'}`; $('#paused').hidden = false; $('#paused .go').focus(); }
function resume() { mode = 'play'; $('#paused').hidden = true; sound.pause(false); last = performance.now(); canvas.focus({ preventScroll: true }); }
function mute() { sound.mute(!sound.muted); store.set('set', { mute: sound.muted }); label(); } const label = () => { const b = $('#b-sound'); b.textContent = sound.muted ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(!sound.muted)); $('[data-do=sound]').textContent = sound.muted ? 'Turn sound on' : 'Turn sound off'; };

// ------------------------------------------------------------------ the cards
const cards = $('#cards'), queue = []; let showing = 0, found = [];
const cite = (src) => src.map(shortCite).join('; ');
function card(html, cls, secs) { queue.push({ html, cls, secs }); const w = queue.filter((q) => q.cls === 'note'); if (touchy && w.length > 2) queue.splice(queue.indexOf(w[0]), 1); } // the notebook has them all
const say = (t, s = 4.5) => card(t, 'line', s);
/** On a phone a field note lies over the gauges until it is tapped; short news is a strip along the top that leaves by itself, or sooner if tapped. */
function deal(dt) {
  showing = Math.max(0, showing - dt); const up = [...cards.children];
  for (const c of up) { if (!(touchy && c.note) || c.left < 0.4) c.left -= dt; if (c.left < 0.4) c.classList.add('out'); if (c.left <= 0) c.remove(); }
  if (!queue.length && !up.length) return; const waiting = queue.some((q) => q.cls === 'note'), news = up.some((c) => !c.note);
  for (const c of up) if (c.note) { const t = c.querySelector('.tap'), w = waiting ? 'Tap for the next' : 'Tap to close'; if (t.textContent !== w) t.textContent = w; }
  const at = showing > 0 ? -1 : touchy ? queue.findIndex((q) => (q.cls === 'note' ? !up.length : !news)) : up.length < (innerHeight < 620 ? 1 : 2) ? 0 : -1; if (at < 0 || !queue.length) return;
  const [q] = queue.splice(at, 1), c = el('div', 'card ' + q.cls, q.html); c.note = q.cls === 'note'; c.left = q.secs + (queue.length > 2 ? -1.5 : 0);
  c.onclick = () => { if (c.left > 0.4) { c.left = 0.39; showing = 0.45; } }; cards.append(c); showing = touchy && c.note ? 3 : 0.7;
}
function count() { $('#n-notes').textContent = found.length; }

const WHY = { starved: 'You starved.', tree: 'You ran into a tree, and that was that.', kicked: 'You took a kick you did not get up from.', clawed: 'Sarahsaurus claws finished it.', croc: 'Something in the river bit you once too often.', rival: 'Another Dilophosaurus killed you.', age: 'You lay down and did not get up.' };
function react(e) {
  stage.see(e); const p = sim.p;
  switch (e.type) {
    case 'note': { const n = NOTE[e.id]; if (!n) break; found.push(e.id); known[e.id] = 1; store.set('notes', known); count(); card(`<h3>${n.t}</h3><p>${n.b}</p><div class="by"><span>${cite(n.src)}</span><span class="tap"></span></div>`, 'note', clamp(n.b.length / 17, 7, 13)); sound.note(); break; }
    case 'injury': { const j = INJURY[e.id]; queue.unshift({ html: `<h3>${j.bone}</h3><p>${j.what}. UCMP 37302 had one too.</p>`, cls: 'hit', secs: 6 }); chart(true); beds(); sound.hurt(); break; }
    case 'year': sound.year(); beds(); say(`Year ${e.year}. The rains are back. You weigh ${Math.round(e.mass)} kg${e.grew > 1 ? `, up ${Math.round(e.grew)}` : ', no more than last year'}.${isDrought(e.year) ? ' It looks like being a dry one.' : ''}`, 6); break;
    case 'last': beds(); break;
    case 'ash': say('Ash is falling. Somewhere to the west a volcano has gone up.', 6); break;
    case 'flood': say('The river is coming up fast. Get clear of the channel.', 6); break;
    case 'wanderer': say('Another crested animal has come into the valley. This one is not squaring up to you.', 7); break;
    case 'hungry': say('You are starving. Anything will do.', 5); break;
    case 'edge': say(e.dune ? 'Only sand that way, for days.' : 'More floodplain, much the same as this one.', 4); break;
    case 'hurt': veil(e.n); sound.hurt(); break;
    case 'boom': { const [n, q] = e.other ? hear(e.x, e.z) : [1, 0]; sound.boom(e.s, Math.max(n, 0.15), q); break; }
    case 'snap': sound.snap(); break; case 'crunch': sound.crunch(); break; case 'splash': sound.splash(); break; case 'clack': sound.clack(); break; case 'crash': sound.crash(); break; case 'swipe': sound.swipe(); break;
    case 'alarm': { const [n, q] = hear(e.x, e.z); if (n > .04) sound.chirp(e.kind, n * 2, q); break; }
    case 'eat': { const v = $('#v-food'); v.classList.remove('up'); void v.offsetWidth; v.classList.add('up'); break; }
    case 'catch': sound.crunch(); break;
    case 'shaken': say(e.kind === 'sarahsaurus' ? 'It threw you off.' : 'It got away.', 3); break;
    case 'escaped': say('It tore loose. You are not big enough for that one yet.', 5); break;
    case 'bare': say('Nothing left on this one but bone.', 3); break;
    case 'won': say('It has seen enough of you. It is leaving.', 4); break;
    case 'lost': say('It is not impressed. It is coming.', 4); break;
    case 'pair': say('It has decided to stay near you.', 5); break;
    case 'end': finish(e); break;
  }
}
let red = 0; const veil = (n) => { red = Math.min(1, red + n / 26); };

// -------------------------------------------------------------------- the HUD
function beds() { const B = $('#beds'); if (!B.children.length) for (let i = 0; i < YEARS; i++) B.append(el('i', '', '<b></b>')); [...B.children].forEach((b, i) => { b.querySelectorAll('s').forEach((s) => s.remove()); for (const k of INJURIES) if (sim.injuries[k] === i + 1) { const s = el('s'); s.style.setProperty('--at', clamp(at[k] ?? (at[k] = sim.season), 0, 0.88)); b.append(s); } if (i + 1 < sim.year || sim.phase !== 'life') b.firstChild.style.setProperty('--f', 1); else if (i + 1 > sim.year) b.firstChild.style.setProperty('--f', 0); }); }
let at = {};
function chart(fresh) { const c = $('#chart'); c.innerHTML = armsSVG(Object.keys(sim.injuries), { title: 'Your arms' }); if (fresh) { c.classList.remove('new'); void c.offsetWidth; c.classList.add('new'); } else at = {}; }
const vit = (id, v, low) => { const e = $(id); e.querySelector('i').style.transform = `scaleX(${clamp(v)})`; e.classList.toggle('low', low); };
const SEASON = (t) => (t < 0.10 ? 'the rains break' : t < 0.32 ? 'high water' : t < 0.55 ? 'the river is falling' : t < 0.8 ? 'the dry' : 'the end of the dry');
let shown = '', slowT = 0;
function prompt(html, gauge) { const P = $('#prompt'); if (!html) { P.classList.add('off'); shown = ''; return; } if (shown !== html) { P.innerHTML = html + (gauge ? '<div class="gauge"><i></i></div>' : ''); shown = html; } P.classList.remove('off'); if (gauge) { const g = P.querySelector('.gauge'), i = g.firstChild; g.className = 'gauge' + (gauge.duel ? ' duel' : '') + (gauge.v < (gauge.duel ? 0 : 0.3) ? ' bad' : ''); if (gauge.duel) { i.style.left = gauge.v < 0 ? 50 + gauge.v * 50 + '%' : '50%'; i.style.width = Math.abs(gauge.v) * 50 + '%'; } else i.style.width = clamp(gauge.v) * 100 + '%'; } }
function paint(dt, I) {
  deal(dt); red = Math.max(0, red - dt * 1.3); $('#veil').style.opacity = (red * 0.8 + (sim.health < 30 && mode === 'play' ? (0.30 - sim.health / 100) * (0.8 + 0.3 * Math.sin(stage.time * 5)) : 0)).toFixed(3);
  if (mode === 'end') return; const p = sim.p, old = sim.phase === 'last', b = $('#beds').children[Math.min(sim.year, YEARS) - 1]; if (!old) b.firstChild.style.setProperty('--f', sim.season.toFixed(3));
  vit('#v-food', sim.energy / 100, sim.energy < 25); vit('#v-health', sim.health / 100, sim.health < 35); vit('#v-breath', sim.stamina, sim.winded);
  if ((slowT -= dt) < 0) { slowT = 0.2; $('#yr').textContent = old ? 'Old' : 'Year ' + sim.year; $('#sub').textContent = Math.round(p.mass) + ' kg, ' + SEASON(old ? 0.95 : sim.season);
    const sp = $('#speed'); if (p.v > 3.2 && stage.W.depth(p.x, p.z) < 0.1) { sp.style.opacity = 1; sp.firstChild.textContent = p.v.toFixed(1) + ' m/s'; sp.lastChild.textContent = 'your tracks would say ' + trackSpeed(stage.lastStride || 1, 4 * FOOT * p.s).toFixed(1); } else sp.style.opacity = 0; }
  scents(I.scent); prompt(...advise(I));
}
const near = (f, R) => sim.beasts.filter((b) => !b.gone && f(b)).map((b) => [Math.hypot(b.x - sim.p.x, b.z - sim.p.z), b]).filter((q) => q[0] < R).sort((a, b) => a[0] - b[0])[0];
function advise(I) {
  const p = sim.p, W = stage.W, G = sim.grapple; if (Math.hypot(I.mx, I.mz) > 0.3) taught.move = (taught.move || 0) + 1 / 60; if (I.scent) taught.scent = 1; if (I.run && p.v > 5) taught.run = 1; if (sim.eaten.scutellosaurus || Object.keys(sim.eaten).length) taught.eat = 1;
  if (sim.phase === 'last') return [`Your last walk. Where you lie down decides what is found. ${KEY('R', 'Rest')} to lie down.<br>${Math.ceil(sim.lastT)} seconds.`];
  if (G) return [I.clutch ? 'Hold on.' : `Hold ${KEY('E', 'Hold')} to pull it in against your chest. ${KEY('Space', 'Bite')} to bite down.`, { v: G.hold }];
  if (sim.duel) { const w = sim.duel.b.wanderer; return [w ? `Hold ${KEY('Q', 'Crest')} and face it. Gently.` : p.display > 0.4 ? 'Keep facing it.' : `It is showing you its crest. Hold ${KEY('Q', 'Crest')} to show yours, or walk away.`, w ? { v: sim.duel.score } : { v: sim.duel.score, duel: true }]; }
  if (!taught.move || taught.move < 1.2) return [touchy ? 'Push the stick to walk.' : `${KEY('W')}${KEY('A')}${KEY('S')}${KEY('D')} to walk. Drag to look around.`];
  if (!taught.scent) return [`You can smell something small. ${KEY('F', 'Smell')}`];
  const food = near((b) => b.dead && b.meat > 0, 3.6); if (food && sim.energy < 92) return [`${KEY('Space', 'Bite')} to eat.`];
  if (!taught.eat) { const s = near((b) => b.alive && b.kind === 'scutellosaurus', 60); return [s && s[0] < 26 ? `Run it down: ${touchy ? 'push the stick past the dashed ring' : KEY('Shift')}. Bite when your jaws reach it: ${KEY('Space', 'Bite')}` : 'Walk toward the Scutellosaurus. Slowly: they hear you coming.']; }
  const [mx, mz] = sim.mouth(); if (W.depth(p.x, p.z) > 0.08 && !sim.eaten.fish) { const h = sim.shoals.find((q) => q.n > 0 && Math.hypot(q.x - mx, q.z - mz) < 3.4); if (h) return [p.v > 2.4 ? 'Slower. You are frightening the fish.' : `Fish under your nose. ${KEY('Space', 'Bite')}`]; }
  if (sim.energy < 25) return ['You need to eat.'];
  if (sim.winded) return ['Out of breath. Walk for a bit.'];
  if (sim.health < 45 && sim.energy > 30 && p.rest < 0.5) return [`${KEY('R', 'Rest')} to lie down and mend.`];
  return [''];
}
// ---- smells: labels pinned to the world, or to the edge of the screen
const sc = $('#scents'), tags = {}; let scT = 0, scList = [];
/** Dangers first, then the nearest: if there is no room, the far and harmless go unlabelled. */
const threat = (s) => (s.k === 'dilophosaurus' ? !(s.b && s.b.wanderer) : s.k === 'sarahsaurus' && sim.p.s < 0.85) ? 1 : 0;
/** Keep a label off the instruments. */
const clear = (x, y, w, W, H) => {
  if (!touchy) { if (x < 270 && y > H - 340) x = 270; if (x + w > W - 200 && y > H - 210) x = W - 200 - w; if (x + w > W - 350 && y < 300 && cards.childElementCount) x = W - 350 - w; return [x, y]; }
  // on a phone they get the part of the screen that no thumb or gauge is using
  if (!boxes) { const r = (q) => $(q).getBoundingClientRect(), top = Math.max(r('#chart').bottom, ...[...cards.children].map((c) => c.offsetTop + cards.offsetTop + hud.offsetTop + c.offsetHeight)) + 8, foot = Math.min(r('#prompt').top, H - 24) - 32; boxes = W > H ? [Math.max(r('#stick').right, r('#column').right) + 8, top, Math.min(r('.pad[data-k=clutch]').left, r('.pad[data-k=scent]').left) - 8, foot] : [8, top, W - 8, Math.min(foot, r('.pad[data-k=scent]').top - 34)]; }
  x = clamp(x, boxes[0], Math.max(boxes[0], boxes[2] - w)); y = clamp(y, boxes[1], Math.max(boxes[1], boxes[3]));
  return [x, y];
};
function scents(on) {
  if (!on) { if (scList.length || sc.childElementCount) { sc.innerHTML = ''; for (const k in tags) delete tags[k]; scList = []; } scT = 0; return; }
  if ((scT -= 1 / 60) < 0) { scT = 0.4; boxes = null; scList = sim.scent().sort((a, b) => threat(b) - threat(a) || a.d - b.d); } const W = innerWidth, Hh = innerHeight, live = new Set(), put = [];
  for (const s of scList) {
    live.add(s.k); let t = tags[s.k]; if (!t) { t = tags[s.k] = el('div', 'scent ' + (s.k === 'dilophosaurus' ? (s.b.wanderer ? 'food' : 'threat') : s.k === 'sarahsaurus' && sim.p.s < 0.85 ? 'threat' : s.k === 'carrion' ? 'meat' : 'food'), '<svg viewBox="-10 -10 20 20"><path d="M9 0L-6 7L-2 0L-6 -7Z" fill="currentColor"/></svg><span></span><small></small>'); t.children[1].textContent = NAME[s.k]; sc.append(t); }
    const x = s.b ? s.b.x : s.x, z = s.b ? s.b.z : s.z, d = Math.hypot(x - sim.p.x, z - sim.p.z), q = stage.project(x, stage.W.height(x, z) + (s.b ? 1.7 * s.b.s : 0.4), z); t.children[2].textContent = Math.round(d) + ' m';
    const w = t.offsetWidth, m = 14; let px = q.x, py = q.y, a = 90; if (!q.front || px < m || px > W - m || py < 60 || py > Hh - 40) { const e = wrapPi(Math.atan2(-(z - sim.p.z), x - sim.p.x) - stage.cam.yaw), sx = -Math.sin(e), sy = -Math.cos(e), k = Math.min((W / 2 - 90) / Math.abs(sx || 1e-3), (Hh / 2 - 90) / Math.abs(sy || 1e-3)); px = W / 2 + sx * k; py = Hh / 2 + sy * k; a = Math.atan2(sy, sx) * 57.3; }
    t.firstChild.style.transform = `rotate(${a}deg)`; [px, py] = clear(clamp(px - w / 2, 10, W - w - 10), clamp(py - 12, 64, Hh - 44), w, W, Hh); { // the nearest free row, above or below
      const lo = touchy && boxes ? boxes[1] : 64, hi = touchy && boxes ? Math.max(lo, boxes[3]) : Hh - 44, hit = (y) => put.some((r) => px < r[0] + r[2] + 6 && px + w + 6 > r[0] && Math.abs(y - r[1]) < 30), y0 = py;
      for (let i = 0; i < 20 && hit(py); i++) { const y = y0 + (i & 1 ? -1 : 1) * ((i >> 1) + 1) * 31; if (y >= lo && y <= hi && !hit(y)) py = y; }
      if (hit(py)) { t.style.visibility = 'hidden'; continue; } t.style.visibility = ''; } put.push([px, py, w]); t.style.transform = `translate(${px}px,${py}px)`;
  }
  for (const k in tags) if (!live.has(k)) { tags[k].remove(); delete tags[k]; }
}

// ----------------------------------------------------------------- the end
const N = (n, a, b = a + 's') => n + ' ' + (n === 1 ? a : b);
function finish(e) {
  mode = 'end'; sound.end(); prompt(''); scents(false); const s = SPEC[e.ending], age = sim.age.toFixed(1), kg = Math.round(sim.p.mass), bad = sim.injuryCount; drawer[e.ending] = (drawer[e.ending] || 0) + 1; store.set('drawer', drawer); const got = SPECIMENS.filter((q) => drawer[q.id]).length;
  setTimeout(() => {
    if (mode !== 'end') return; hud.hidden = true; let i = 0; const real = e.ending !== 'none'; const meals = Object.values(sim.eaten).reduce((a, b) => a + b, 0);
    const line = `I lived ${age} years as a Dilophosaurus, reached ${kg} kg with ${N(bad, 'bad bone')}, and ${real ? 'became ' + s.no : 'was never found'}.`;
    $('#endin').innerHTML = `<p class="lead">${WHY[e.cause] || WHY.age} ${real ? 'Mud covered you. About 184 million years went by.' : 'The wind covered you, and uncovered you, and wore you away.'}</p><h2 id="h-end" tabindex="-1">${real ? 'You are ' + s.no : 'Nobody finds you'}</h2><p class="role">${s.role}. ${real ? s.where + ', ' + s.year + '.' : ''}</p>${skeletonSVG({ has: s.has, title: 'The bones that survive of ' + s.no }).replace(/class="bone/g, () => `style="--i:${i++}" class="bone`)}<div class="legend"><span><i style="background:var(--bone)"></i>preserved</span><span><i style="background:#b795a4"></i>partly</span><span><i style="box-shadow:inset 0 0 0 1px rgba(253,249,246,.5)"></i>lost</span></div>
    <div class="cols"><div><p>${s.text}</p><p>${s.how}</p><p style="font:600 15px/1.4 var(--sans);color:var(--celadon)">${cite(s.src)}. ${real ? 'Held by the ' + s.held.replace(/^The /, '') + ', in trust for the Navajo Nation.' : ''}</p></div>
    <dl><dt>Age</dt><dd>${age} years</dd><dt>Weight</dt><dd>${kg} kg</dd><dt>Bad bones</dt><dd>${bad} of 8</dd><dt>Meals</dt><dd>${meals}</dd><dt>Fastest</dt><dd>${sim.fastest.toFixed(1)} m/s</dd><dt>Field notes</dt><dd>${found.length} of ${NOTES.length}</dd></dl></div>
    <div class="row"><button class="go" data-do="again">Live again</button><button class="alt" data-do="notes">Field notes</button><button class="alt" data-do="copy">Copy your result</button><a class="alt" href="../#specimens">About the real fossils</a></div><div style="margin-top:20px">${drawerHTML(got)}</div>`;
    $('#endin').dataset.line = line; const E = $('#end'); E.hidden = false; E.scrollTop = 0; $('#h-end').focus({ preventScroll: true });
  }, 4200);
}
function drawerHTML(got) { if (!got) return ''; return `<div style="font-weight:700">Your museum drawer: ${got} of ${SPECIMENS.length}</div><ul class="drawer">${SPECIMENS.map((s) => `<li class="${drawer[s.id] ? 'got' : ''}">${drawer[s.id] ? s.no : 'Not yet'}<small>${s.short}</small></li>`).join('')}</ul>`; }

// ---------------------------------------------------------------- notebook
let from = 'play';
function book() { from = mode; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const n = Object.keys(known).filter((k) => NOTE[k]).length; $('#p-book').textContent = n ? `${n} of ${NOTES.length} found, over all your lives. Each one is a published finding, with its source.` : 'None yet. They turn up when things happen to you.'; $('#notes').innerHTML = [...NOTES].sort((a, b) => !!known[b.id] - !!known[a.id]).map((q) => (known[q.id] ? `<li><h3>${q.t}</h3><p>${q.b}</p><div class="by">${cite(q.src)}</div></li>` : `<li class="shut"><h3>${q.t}</h3></li>`)).join(''); $('#book').hidden = false; $('#book').scrollTop = 0; $('#book .go').focus(); }
function shut() { $('#book').hidden = true; if (from === 'play') resume(); }

document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b) return; const d = b.dataset.do; if (d === 'resume') resume(); else if (d === 'notes') book(); else if (d === 'shut') shut(); else if (d === 'sound') mute(); else if (d === 'full') full(); else if (d === 'reload') location.reload(); else if (d === 'restart') { $('#paused').hidden = true; begin(); } else if (d === 'again') begin(); else if (d === 'copy') { const t = $('#endin').dataset.line + ' https://jurassic.mino.mobi/dilophosaurus/play/'; navigator.clipboard?.writeText(t).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); } });
const fulls = [...document.querySelectorAll('[data-do=full]')], root = document.documentElement;
fulls.forEach((b) => { b.hidden = !(touchy && document.fullscreenEnabled && root.requestFullscreen); });
async function full() { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } } catch { /* some phones allow the first and not the second */ } }
document.addEventListener('fullscreenchange', () => fulls.forEach((b) => { b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }));
// Phones take the graphics memory back from pages left in the background.
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (mode === 'play') pause(); mode = 'pause'; $('#paused').hidden = false; $('#p-paused').textContent = 'This device took its graphics memory back while the game was away. That life is lost, but your museum drawer and field notes are safe.'; const b = $('#paused .go'); b.textContent = 'Load again'; b.dataset.do = 'reload'; });
$('#b-go').onclick = begin; $('#b-pause').onclick = pause; $('#b-notes').onclick = book; $('#b-sound').onclick = mute; label();
$('#drawer').innerHTML = drawerHTML(SPECIMENS.filter((q) => drawer[q.id]).length);

try {
  stage = await Stage.open(canvas, { url: '../engine/animals.bin.gz', small: touchy || Math.min(innerWidth, innerHeight) < 560, keep: new URLSearchParams(location.search).has('keep') });
  live(7); sim.p.mass = 300; stage.attach(sim); last = performance.now(); requestAnimationFrame(loop); $('#b-go').disabled = false; $('#b-go').textContent = 'Start your life'; if (!touchy) $('#b-go').focus({ preventScroll: true });
  // for the tests: read the life, never steer it from the page
  self.__dilo = { get sim() { return sim; }, get mode() { return mode; }, stage, INJURIES, ending };
} catch (err) { console.error(err); $('#b-go').textContent = 'Cannot start here'; $('.lede').innerHTML = /WebGL/.test(err.message) ? 'The game needs WebGL 2, which this browser or device does not offer. <a href="../">The page about the animal</a> works everywhere.' : 'Something failed to load. Reload the page to try again, or read <a href="../">everything known about the animal</a> meanwhile.'; }
