// The game's shell: input, the loop, the HUD and the screens. What happens is
// decided in engine/sim.js; how it looks, in engine/stage.js.
import { Stage } from '../engine/stage.js';
import { Sim, CAST, SHOALS, GROWN, MOST, ADULT, FLEDGED, BORN } from '../engine/sim.js';
import { swell, thermals, FLOOR, BASE } from '../engine/sea.js';
import { clamp, wrapPi } from '../engine/maths.js';
import { Sound } from '../engine/sound.js';
import { NOTES, NOTE } from '../js/notes.js';
import { FOSSILS, FOSSIL, fate } from '../js/fossils.js';
import { shortCite } from '../js/sources.js';
import { skeletonSVG } from '../js/skeleton.js';
import { Stick } from './stick.js';

const $ = (s, r = document) => r.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }, Q = new URLSearchParams(location.search);
const hud = $('#hud'), canvas = $('#view'), body = document.body; let touchy = matchMedia('(pointer: coarse)').matches || Q.has('touch'); body.classList.toggle('touch', touchy);
/** Whatever was used last decides which controls are on screen: tablets have keyboards, laptops have touchscreens. */
const use = (touch) => { if (touchy === touch) return; touchy = touch; body.classList.toggle('touch', touch); boxes = null; };
addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') use(true); }, true);
const KEY = (k, t) => (touchy ? `<b>${t}</b>` : `<kbd>${k}</kbd>`), name = (k) => CAST[k]?.name || SHOALS[k]?.name || k, m1 = (n) => n.toFixed(1), N = (n, a, b = a + 's') => n + ' ' + (n === 1 ? a : b), ORD = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];

// ---------------------------------------------------------------- what lasts
const store = { get(k) { try { return JSON.parse(localStorage.getItem('kansas.' + k)) || {}; } catch { return {}; } }, set(k, v) { try { localStorage.setItem('kansas.' + k, JSON.stringify(v)); } catch { /* private windows */ } } };
const drawer = store.get('drawer'), known = store.get('notes'), best = store.get('best'), set = store.get('set');

// ---------------------------------------------------------------------- input
const keys = new Set(), held = { act: 0, burst: 0, stoop: 0 }, stick = new Stick($('#stick')), pads = [...document.querySelectorAll('.pad')]; let letGo = 0, drag = null, boxes = null;
/** Everything let go at once. */
function drop() { keys.clear(); for (const k in held) held[k] = 0; letGo = 0; pads.forEach((b) => b.classList.remove('on')); stick.reset(); drag = null; }
const MAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'burst', ShiftRight: 'burst', Space: 'act', KeyE: 'stoop', KeyQ: 'stoop' };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (mode === 'play') { const k = MAP[e.code]; if (k && !(e.code === 'Space' && e.target.matches?.('button:focus-visible'))) { use(false); keys.add(k); e.preventDefault(); return; } if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); return pause(); } if (e.code === 'KeyN') return book(); if (e.code === 'KeyM') return mute(); }
  else if (e.code === 'Escape' && mode === 'pause') { $('#book').hidden ? resume() : shut(); }
});
addEventListener('keyup', (e) => { const k = MAP[e.code]; if (k) keys.delete(k); });
addEventListener('blur', () => { drop(); if (mode === 'play') pause(); });
addEventListener('resize', () => { stick.reset(); drag = null; boxes = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });
const hold = (e, t) => { try { t.setPointerCapture(e.pointerId); } catch { /* already lifted */ } };
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.pointerType !== 'mouse' && stick.wants(e.clientX, e.clientY)) { stick.down(e.pointerId, e.clientX, e.clientY); hold(e, canvas); } else if (!drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; hold(e, canvas); }
});
canvas.addEventListener('pointermove', (e) => { if (stick.move(e.pointerId, e.clientX, e.clientY)) return; if (drag && e.pointerId === drag.id) { stage.look((e.clientX - drag.x) * .0052, (e.clientY - drag.y) * .004); drag.x = e.clientX; drag.y = e.clientY; } });
const lift = (e) => { stick.up(e.pointerId); if (drag && e.pointerId === drag.id) drag = null; };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, lift);
for (const b of pads) {
  const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { e.preventDefault(); hold(e, b); held[k] = 1; b.classList.add('on'); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { if (held[k] && k === 'burst') letGo = .28; held[k] = 0; b.classList.remove('on'); }); // one thumb works both pads: speed outlasts the hop from Fast to Bite
}
// No magnifier, no long-press menu, no page zoom under two thumbs.
for (const t of [canvas, ...pads]) { t.addEventListener('contextmenu', (e) => e.preventDefault()); t.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); }
// A browser sends no "click" for a second finger, so with a thumb on the stick nothing else could be tapped. Send it ourselves.
const second = new Map(); let sent = -1e9;
addEventListener('pointerdown', (e) => { const b = !e.isPrimary && e.pointerType !== 'mouse' && e.target.closest?.('button:not(.pad), a, .card'); if (b) second.set(e.pointerId, b); }, true);
addEventListener('pointerup', (e) => { const b = second.get(e.pointerId); second.delete(e.pointerId); if (b && b.contains(document.elementFromPoint(e.clientX, e.clientY))) { b.click(); sent = performance.now(); } }, true);
addEventListener('pointercancel', (e) => second.delete(e.pointerId), true);
addEventListener('click', (e) => { if (e.isTrusted && performance.now() - sent < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('gesturestart', (e) => { if (mode === 'play') e.preventDefault(); });
function read(dt) {
  letGo = Math.max(0, letGo - dt); const has = (k) => keys.has(k) || !!held[k]; let x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0) + stick.x, y = (keys.has('up') ? 1 : 0) - (keys.has('down') ? 1 : 0) - stick.y;
  const I = { act: has('act'), burst: has('burst') || letGo > 0, stoop: has('stoop') }, g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (g) { const d = (v) => (Math.abs(v) > .16 ? v : 0), b = (i) => g.buttons[i] && g.buttons[i].pressed; x += d(g.axes[0] || 0); y -= d(g.axes[1] || 0); if (d(g.axes[2] || 0) || d(g.axes[3] || 0)) stage.look(d(g.axes[2]) * .045, d(g.axes[3]) * .03); I.act = I.act || b(0); I.burst = I.burst || b(7) || b(6) || b(5); I.stoop = I.stoop || b(1) || b(2); }
  I.turn = clamp(x, -1, 1); I.climb = clamp(set.flip ? -y : y, -1, 1); return I;
}

// ----------------------------------------------------------------------- loop
let mode = 'title', life = 'ptera', sim, stage, last = 0, acc = 0, taught = {}, hunters = new Set(), now = {}; const sound = new Sound(), back = {}; sound.muted = !!set.mute; const H = 1 / 60;
function loop(t) {
  requestAnimationFrame(loop); const ms = t - last; last = t; if (mode === 'pause') return; const dt = Math.min(ms / 1000, .1); stage.tune(ms);
  if (mode === 'title') { idle(dt); stage.frame(dt, { mode: 'orbit', swing: .07, day: life === 'ptera' ? .30 : .42, zoom: life === 'ptera' ? 1 : 1.05, aside: innerWidth > innerHeight * 1.1 ? [.36, life === 'ptera' ? -.20 : -.12] : [0, -.50] }); return; }
  let I = read(dt); if (mode === 'end') I = { turn: 0, climb: 0 }; acc = Math.min(acc + dt, .2); while (acc >= H) { sim.step(H, I); acc -= H; } now = I;
  for (const e of sim.drain()) react(e); stage.frame(dt); listen(dt); paint(dt, I);
}
/** Behind the title the animals get on by themselves, and take turns. */
function idle(dt) {
  const p = sim.p, T = stage.time, w = life === 'ptera'; turnT -= dt; if (turnT < 0) show(w ? 'tylo' : 'ptera');
  sim.step(Math.min(dt, .05), w ? { turn: .22 + .18 * Math.sin(T * .3), climb: clamp((13 - p.p[1]) * .05, -.3, .5), burst: p.p[1] < 12 || T % 7 < 1.6 } : { turn: .3 * Math.sin(T * .24), climb: clamp((-10 - p.p[1]) * .08, -.5, .5), burst: T % 11 < 1.5 }); p.belly = .8; p.hp = 1; p.wind = 1; p.air = 1; sim.calm = 9; sim.mate = null; sim.wait = 9; for (const e of sim.drain()) if (e.type === 'splash' || e.type === 'eat') stage.see(e);
}
let turnT = 1e9; const show = (l) => { life = l; if (!back[l]) { const s = back[l] = new Sim(l, { seed: 11, sex: 'm', day: .3 }); s.p.L = l === 'tylo' ? 10.5 : 5.7; s.p.s = l === 'tylo' ? s.p.L / 12 : s.p.L / 4.9; s.beasts = []; s.shoals = []; s._populate(true); for (let i = 0; i < 90; i++) s.step(1 / 30, { turn: .1, climb: 0, burst: 1 }); s.p.p[1] = l === 'tylo' ? -9 : 14; } if (sim !== back[l]) { sim = back[l]; stage.attach(sim); wash(); } turnT = 16; for (const b of document.querySelectorAll('.life')) b.classList.toggle('on', b.dataset.life === l); };
function hear(x, z) { const p = sim.p.p, dx = x - p[0], dz = z - p[2], d = Math.hypot(dx, dz), a = wrapPi(Math.atan2(-dz, dx) - stage.cam.yaw); return [1 / (1 + (d / 16) ** 2), clamp(-Math.sin(a) * Math.min(1, d / 5), -.8, .8)]; }
let pulse = 0, ternT = 2;
function listen(dt) {
  const p = sim.p, under = stage.cam.side < 0, w = sim.life === 'ptera'; sound.sea(under, p.p[1], p.v, p.effort || p.flap || 0, w && p.state === 'air'); if (sim.phase !== 'life') return;
  const low = w ? 0 : clamp(1 - p.air / .3); if (low > 0) { pulse -= dt; if (pulse < 0) { pulse = 1.05 - .5 * low; sound.heart(.5 + .5 * low); } }
  ternT -= dt; if (w && ternT < 0) { ternT = 1 + Math.random() * 3; const k = sim.mark; if (k && sim.markD < 150) { const [n, q] = hear(k.p[0], k.p[2]); sound.tern(.25 + n, q); } }
}

// ---------------------------------------------------------- lives, begun and ended
function begin(l, heir) {
  const fresh = !heir; life = l; sim = heir || new Sim(l, { seed: Math.random() * 1e9 | 0 }); stage.attach(sim); mode = 'play'; acc = 0; drop(); boxes = null; shown = ''; hunters.clear(); cards.innerHTML = ''; queue.length = 0; if (fresh) { found = []; taught = {}; }
  $('#title').hidden = true; $('#end').hidden = true; hud.hidden = false; $('#veil').style.opacity = 0; red = 0; body.classList.toggle('ptera', l === 'ptera'); body.classList.toggle('tylo', l === 'tylo'); $('#v-a span').textContent = l === 'tylo' ? 'Breath' : 'Strength'; const P = { tylo: { act: 'Bite', burst: 'Fast' }, ptera: { act: 'Dip', burst: 'Flap', stoop: 'Dive' } }[l]; for (const b of pads) { b.hidden = !P[b.dataset.k]; b.textContent = P[b.dataset.k] || ''; } $('#depth').style.setProperty('--line', line(l) * 100 + '%');
  sound.start(); sound.pause(false); count(); canvas.focus({ preventScroll: true });
  say(heir ? (l === 'tylo' ? 'You are one of your own young. Two metres long, and on your own again.' : 'You are your own young, old enough to come out to sea.') : l === 'tylo' ? 'You were born a minute ago. You are two metres long and nobody is looking after you.' : 'You are young, not two metres across, and this is your first time out over the open sea.', 7);
}
function pause() { if (mode !== 'play') return; mode = 'pause'; sound.pause(true); drop(); $('#p-paused').textContent = `${sim.life === 'tylo' ? 'Tylosaurus' : 'Pteranodon'}, ${m1(sim.p.L)} metres ${sim.life === 'tylo' ? 'long' : 'across'}. ${stageOf()}, day ${sim.days + 1}.`; const o = $('[data-do=other]'); o.textContent = sim.life === 'tylo' ? 'Be a Pteranodon' : 'Be a Tylosaurus'; $('#paused').hidden = false; $('#paused .go').focus(); }
function resume() { mode = 'play'; $('#paused').hidden = true; sound.pause(false); last = performance.now(); canvas.focus({ preventScroll: true }); }
function mute() { sound.mute(!sound.muted); set.mute = sound.muted; store.set('set', set); label(); } const label = () => { const b = $('#b-sound'); b.textContent = sound.muted ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(!sound.muted)); $('[data-do=sound]').textContent = sound.muted ? 'Turn sound on' : 'Turn sound off'; $('[data-do=flip]').textContent = set.flip ? 'Push up to go up' : 'Push up to go down'; };

// ------------------------------------------------------------------ the cards
const cards = $('#cards'), queue = []; let showing = 0, found = []; const cite = (src) => src.map(shortCite).join('; ');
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
const count = () => { $('#n-notes').textContent = found.length; };
function note(id) { const n = NOTE[id]; if (!n) return; found.push(id); known[id] = 1; store.set('notes', known); count(); card(`<h3>${n.t}</h3><p>${n.b}</p><div class="by"><span>${n.src.length ? cite(n.src) : ''}</span><span class="tap"></span></div>`, 'note', clamp(n.b.length / 16, 7, 14)); sound.note(); }

const WHY = { drown: 'You ran out of breath.', starve: 'You starved.', crash: 'You hit the water too hard.', cretoxyrhina: 'Cretoxyrhina got you.', squalicorax: 'The crow sharks got you.', xiphactinus: 'A fish got you. A very big fish.', tylosaurus: 'A bigger Tylosaurus killed you.', platecarpus: 'Another mosasaur got you.' };
const GREW = { 3: 'Three metres across. You can manage bigger fish now.', 4: 'Four metres. Big fish will leave you alone, and sharks will think about it.', 6: 'Six metres. You could take a plesiosaur.' };
function react(e) {
  stage.see(e); const p = sim.p, tylo = sim.life === 'tylo';
  switch (e.type) {
    case 'note': note(e.id); break;
    case 'dawn': sound.year(); say(`Day ${e.day}.`, 3); break;
    case 'splash': { const [n] = hear(e.x, e.z); sound.fall(clamp(e.n * (.4 + n), .05, 1)); break; } case 'plunge': sound.fall(.5 + e.n * .5); sound.bubbles(12); break; case 'launch': sound.fall(.4); sound.wing(p.s * 1.3); break;
    case 'breath': sound.breath(p.s); taught.air = 1; break; case 'blow': { const [n, q] = hear(e.x, e.z); if (n > .05) sound.breath(e.L / 12, n * .8, q); break; }
    case 'snap': sound.jaws(); taught.bite = (taught.bite || 0) + 1; break; case 'bite': sound.chew(); break; case 'wing': sound.wing(p.s); break; case 'dip': sound.noise({ f: 700, to: 2200, a: .05, d: .2, g: .07 }); break; case 'rill': sound.noise({ f: 2600, to: 1200, Q: .4, a: .02, d: .4, g: .13 }); break;
    case 'eat': { sound.gulp(clamp(Math.cbrt(e.kg) / 4)); taught.eat = (taught.eat || 0) + 1; const v = $('#v-food'); v.classList.remove('up'); void v.offsetWidth; v.classList.add('up'); break; }
    case 'kill': if (e.L > 2.5) say(`You killed a ${name(e.kind)}, ${m1(e.L)} metres long.${e.L > p.L * .36 ? ' Too big to swallow. Keep biting.' : ''}`, 4); break;
    case 'grow': { sound.year(); if (GREW[e.L]) say(GREW[e.L], 5); else say(tylo ? 'You are old enough to have young of your own.' : p.sex === 'm' ? 'You are fully grown: a big male, with a crest as long as your jaws.' : 'You are fully grown: a female, smaller than the males and far more common.', 6); break; }
    case 'hunted': hunters.add(e.id); sound.dread(); alarm(tylo ? `${name(e.kind)}, ${m1(e.L)} metres, and it has seen you. ${e.L < p.L * .9 ? 'Turn and bite, or get away.' : 'Get away from it.'}` : `${name(e.kind)} below you. Get off the water.`); break;
    case 'lost': if (hunters.delete(e.id) && !hunters.size) { sound.relief(); say('It has lost interest.', 2.5); } break;
    case 'bitten': sound.chew(); alarm(tylo ? `${name(e.kind)} bit you.` : `${name(e.kind)} has you. Flap.`, 3); break;
    case 'hurt': red = Math.min(1, red + .25 + e.n * 1.4); sound.hurt(); if (e.cause === 'crash') alarm('Too hard. Level out before you land.', 3.5); break;
    case 'warn': ({ air: () => say('You need to breathe soon.', 3), belly: () => say('You are getting hungry.', 3), wind: () => say('You are worn out. Glide.', 3), launch: () => say('Too tired to take off. Sit for a moment.', 3) })[e.what]?.(); break;
    case 'suitor': sound.relief(); say(tylo ? 'Another Tylosaurus is coming, and it does not mean you harm.' : `${p.sex === 'm' ? 'A female is' : 'A crested male is'} gliding your way.`, 6); break;
    case 'paired': sound.birth(); say('You are carrying young. You will be hungrier until they come.', 6); break;
    case 'due': sound.relief(); say('They are ready. Go up to the surface.', 6); break;
    case 'birth': sound.birth(); say(`${['', 'One', 'Two', 'Three', 'Four', 'Five'][e.n]} of them, tail first and swimming. If you die, you can go on as one of them.`, 7); break;
    case 'leave': say('Your young have gone off on their own.', 5); break;
    case 'nest': sound.birth(); say('Somewhere inland there will be eggs. If you die, you can go on as what hatches.', 7); break;
    case 'death': finish(e); break;
  }
}

// -------------------------------------------------------------------- the HUD
const line = (l) => (l === 'tylo' ? .13 : .78), SKY = { tylo: 14, ptera: BASE + 24 }; let red = 0, shown = '', slowT = 0;
const stageOf = () => { const L = sim.p.L, s = sim.p.sex; return sim.life === 'tylo' ? (L < 3 ? 'Newborn' : L < 5 ? 'Young' : L < GROWN ? 'Half grown' : L < 11 ? 'Grown' : 'Giant') : L < 2.6 ? 'Young' : L < ADULT[s] - .01 ? 'Half grown' : s === 'm' ? 'Grown male' : 'Grown female'; };
const vit = (id, v, low) => { const e = $(id); e.querySelector('i').style.transform = `scaleX(${clamp(v)})`; e.classList.toggle('low', low); };
function prompt(html, gauge) { const P = $('#prompt'); if (!html) { P.classList.add('off'); shown = ''; return; } if (shown !== html) { boxes = null; P.innerHTML = html + (gauge != null ? '<div class="gauge"><i></i></div>' : ''); shown = html; } P.classList.remove('off'); const g = P.querySelector('.gauge'); if (g) g.firstChild.style.width = clamp(gauge || 0) * 100 + '%'; }
function paint(dt, I) {
  deal(dt); const p = sim.p, tylo = sim.life === 'tylo'; red = Math.max(0, red - dt * 1.1); const faint = mode === 'play' ? Math.max(p.hp < .3 ? .3 - p.hp : 0, tylo && p.air < .2 ? (.2 - p.air) * 2 : 0) * (.9 + .3 * Math.sin(stage.time * 5)) : 0; $('#veil').style.opacity = clamp(red * .8 + faint).toFixed(3); if (mode === 'end') return;
  const a = tylo ? p.air : p.wind; vit('#v-a', a, tylo ? a < .28 : a < .2 || !!p.spent); vit('#v-food', p.belly, p.belly < .25); vit('#v-health', p.hp, p.hp < .35);
  const y = p.p[1] - swell(p.p[0], p.p[2], sim.t), l = line(sim.life); $('#depth i').style.top = (y >= 0 ? l * (1 - clamp(y / SKY[sim.life])) : l + (1 - l) * clamp(y / FLOOR)) * 100 + '%';
  if ((slowT -= dt) < 0) { slowT = .2; $('#yr').textContent = `${m1(p.L)} m`; const g = tylo ? clamp((p.L - BORN) / (GROWN - BORN)) : clamp((p.L - FLEDGED) / (ADULT[p.sex] - FLEDGED)); $('#yr').style.setProperty('--g', g); const h = Math.round(Math.abs(y)); $('#sub').textContent = `${stageOf()}, day ${sim.days + 1}. ${tylo ? (y > -.15 * p.L - .6 ? 'At the surface' : h + ' m down') : p.state === 'sea' ? 'Afloat' : p.state === 'under' ? 'Under' : h + ' m up'}`;
    const reach = tylo ? sim.target && sim.target.d < (.55 + .085 * p.L) * 2.2 : sim.canDip || p.state === 'sea' && sim.markD < 7; $('.pad[data-k=act]').classList.toggle('hot', !!reach); $('.pad[data-k=burst]').classList.toggle('hot', hunters.size > 0 || !tylo && p.state === 'sea' && p.wind > .5); }
  prompt(...advise(I, dt)); tags(dt);
}
/** One line of help, only when it is needed. */
function advise(I, dt) {
  const p = sim.p, T = taught, tick = (k) => { T[k] = (T[k] || 0) + dt; }; if (Math.hypot(I.turn, I.climb) > .3) tick('steer'); if (I.burst) tick('burst'); if (sim.phase !== 'life') return [''];
  if (sim.life === 'tylo') {
    if (p.air < .3) return ['Out of air. Go up.']; if (sim.carry >= 1) return ['Go up to the surface to give birth.'];
    if (hunters.size) return [`Hold ${KEY('Shift', 'Fast')} to get away. You tire, so turn hard as well.`];
    if (!(T.steer > 1.6)) return [touchy ? 'Push the stick to steer: across to turn, up and down to climb and dive.' : `${KEY('A')}${KEY('D')} to turn, ${KEY('W')}${KEY('S')} to go up and down. You never stop swimming.`];
    if (!T.eat) return [sim.target ? `${KEY('Space', 'Bite')}` : T.bite > 1 || T.steer > 9 ? `Chase them: hold ${KEY('Shift', 'Fast')}, then ${KEY('Space', 'Bite')} when they are at your jaws.` : `Swim at the small fish and ${KEY('Space', 'Bite')}.`];
    if (sim.mate) return ['Swim close beside it.', sim.court]; if (!T.air && p.air < .62) return ['You breathe air. Touch the surface now and then.']; if (T.eat < 3) return ['Eat. Everything you eat makes you longer.']; if (p.belly < .2) return ['You need to eat.']; if (p.spent) return ['Worn out. Swim easy for a moment.']; return [''];
  }
  if (p.state === 'sea') return [hunters.size || p.sea > 7 && p.wind > .4 ? `Take off: hold ${KEY('Shift', 'Flap')}.` : `You are resting, and so is your dinner. ${KEY('Space', 'Dip')} for fish, hold ${KEY('Shift', 'Flap')} to take off.`];
  if (p.state === 'under') return ['']; if (!(T.steer > 1.6)) return [touchy ? 'Push the stick to steer: across to bank, up and down to climb and drop.' : `${KEY('A')}${KEY('D')} to bank, ${KEY('W')}${KEY('S')} to climb and drop.`];
  if (!(T.burst > 1)) return [`Hold ${KEY('Shift', 'Flap')} to climb. It wears you out.`]; if (sim.mate && sim.court > .02 || sim.mate && Math.hypot(sim.mate.p[0] - p.p[0], sim.mate.p[2] - p.p[2]) < 130) return ['Fly close beside it.', sim.court];
  if (sim.canDip && (T.eat || 0) < 4) return [`Fish under you. ${KEY('Space', 'Dip')}`]; if (!T.eat && sim.markD < 90) return ['Down to the water, where the white birds are. Skim low over the fish.']; if (sim.air > 1.2 && !(T.air > 5)) { tick('air'); return ['Rising air. Keep circling in it and it will lift you for nothing.']; } if (!T.eat) return ['Follow the marker to the fish. Gliding costs nothing.'];
  if ((p.wind < .35 || p.spent) && p.p[1] < 60) return ['Tired. Find rising air under a cloud, or sit on the water for a bit.']; if (p.belly < .2) return ['You need to eat.']; if (!(T.air > 2) && p.p[1] < 50 && p.wind < .8) return ['The flat-bottomed clouds sit on rising air. Circle under one.']; return [''];
}
// ---- labels pinned to the world, or to the edge of the screen
const sc = $('#tags'), tag = {}; let tagT = 0, tagList = [];
function wanted() {
  const p = sim.p, L = [], d = (q) => Math.hypot(q[0] - p.p[0], q[1] - p.p[1], q[2] - p.p[2]); for (const b of sim.beasts) if (hunters.has(b.id)) L.push({ k: 'h' + b.id, c: 'threat', t: name(b.kind), o: b }); if (sim.mate) L.push({ k: 'mate', c: 'mate', t: 'mate', o: sim.mate });
  if (sim.life === 'tylo') { if (p.belly < .6 || (taught.eat || 0) < 3) { let best = null, bd = 130; for (const h of sim.shoals) if (h.f.length && SHOALS[h.kind].L < p.L * .55 && h.kind !== 'ammonite') { const q = d(h.p); if (q < bd) { bd = q; best = h; } } if (best && bd > 8) L.push({ k: 'food', c: 'food', t: name(best.kind), o: best }); } }
  else { if (sim.mark && p.state !== 'under') L.push({ k: 'food', c: 'food', t: 'fish', o: sim.mark }); if (p.state === 'air' && sim.air < 1 && (p.wind < .7 || p.p[1] < 45)) { const c = thermals(p.p[0], p.p[2], sim.t).filter((q) => q.life > .45).map((q) => [Math.hypot(q.x - p.p[0], q.z - p.p[2]), q]).sort((a, b) => a[0] - b[0])[0]; if (c) L.push({ k: 'air', c: 'air', t: 'rising air', o: { p: [c[1].x, Math.max(40, p.p[1] + 12), c[1].z] } }); } }
  return L;
}
const clearOf = (x, y, w, W, Hh) => {
  if (!touchy) { if (x < 262 && y > Hh - 250) x = 262; if (x + w > W - 360 && y < 320 && cards.childElementCount) x = W - 360 - w; if (y < 158 && shown && Math.abs(x + w / 2 - W / 2) < 290 + w / 2) y = 158; return [x, y]; }
  if (!boxes) { const r = (q) => $(q).getBoundingClientRect(), top = Math.max(r('#top').bottom, ...[...cards.children].map((c) => c.getBoundingClientRect().bottom)) + 8, foot = Math.min(r('#prompt').top, Hh - 24) - 34; boxes = W > Hh ? [Math.max(r('#stick').right, r('#column').right) + 8, top, Math.min(...pads.filter((b) => !b.hidden).map((b) => b.getBoundingClientRect().left)) - 8, foot] : [8, Math.max(top, r('#column').bottom + 6), W - 8, Math.min(foot, Math.min(...pads.filter((b) => !b.hidden).map((b) => b.getBoundingClientRect().top)) - 40)]; }
  return [clamp(x, boxes[0], Math.max(boxes[0], boxes[2] - w)), clamp(y, boxes[1], Math.max(boxes[1], boxes[3]))];
};
function tags(dt) {
  if ((tagT -= dt) < 0) { tagT = .3; boxes = null; tagList = wanted(); } const W = innerWidth, Hh = innerHeight, live = new Set(), put = [], p = sim.p.p;
  for (const s of tagList) {
    live.add(s.k); let t = tag[s.k]; if (!t) { t = tag[s.k] = el('div', 'tag ' + s.c, '<svg viewBox="-10 -10 20 20"><path d="M9 0L-6 7L-2 0L-6 -7Z" fill="currentColor"/></svg><span></span><small></small>'); sc.append(t); } if (t.children[1].textContent !== s.t) t.children[1].textContent = s.t;
    const o = s.o.p, d = Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]), q = stage.project([o[0], o[1] + (s.o.L ? s.o.L * .16 : 1.2), o[2]]); t.children[2].textContent = Math.round(d) + ' m';
    const w = t.offsetWidth; let px = q.x, py = q.y - 20, a = 90; if (!q.front || px < 14 || px > W - 14 || py < 56 || py > Hh - 40) { const e = wrapPi(Math.atan2(-(o[2] - p[2]), o[0] - p[0]) - stage.cam.yaw - (stage.cam.side3 || 0)), sx = -Math.sin(e), sy = -Math.cos(e) * .7 + clamp((p[1] - o[1]) / (d + 1), -1, 1) * .7, k = Math.min((W / 2 - 90) / Math.abs(sx || 1e-3), (Hh / 2 - 90) / Math.abs(sy || 1e-3)); px = W / 2 + sx * k; py = Hh / 2 + sy * k; a = Math.atan2(sy, sx) * 57.3; }
    t.firstChild.style.transform = `rotate(${a}deg)`; [px, py] = clearOf(clamp(px - w / 2, 10, W - w - 10), clamp(py - 12, 64, Hh - 44), w, W, Hh); for (let i = 0; i < 6 && put.some((r) => px < r[0] + r[2] + 6 && px + w + 6 > r[0] && Math.abs(py - r[1]) < 30); i++) py += 31; put.push([px, py, w]); t.style.transform = `translate(${px}px,${py}px)`;
  }
  for (const k in tag) if (!live.has(k)) { tag[k].remove(); delete tag[k]; }
}
/** The camera never sits in the surface: it jumps through, and this hides the join. */
function wash(side) { const w = $('#wash'); w.classList.remove('go', 'down'); void w.offsetWidth; w.classList.add('go'); if (side < 0) w.classList.add('down'); }

// ----------------------------------------------------------------- the end
function finish(e) {
  mode = 'end'; sound.end(); prompt(''); hunters.clear(); tagList = []; tags(9); const id = fate(sim, e.cause), s = FOSSIL[id], real = id !== 'none', tylo = sim.life === 'tylo', L = sim.p.L; drawer[id] = (drawer[id] || 0) + 1; store.set('drawer', drawer); const b = best[sim.life] || {}; best[sim.life] = { gen: Math.max(b.gen || 0, sim.gen), L: Math.max(b.L || 0, +L.toFixed(1)), days: Math.max(b.days || 0, sim.days + 1) }; store.set('best', best);
  const dying = sim; setTimeout(() => {
    if (mode !== 'end' || sim !== dying) return; hud.hidden = true; const T = sim.tally, kin = e.heir, who = tylo ? 'Tylosaurus' : 'Pteranodon', other = tylo ? 'ptera' : 'tylo', lives = sim.gen > 1 ? `, the ${ORD[sim.gen]?.toLowerCase() || sim.gen + 'th'} of my family` : '';
    $('#endin').innerHTML = `<p class="lead">${WHY[e.cause] || 'You died.'} ${real ? 'You sank into soft white mud, and about 84 million years went by.' : 'You sank, and the sharks came, and that was the last of you.'}</p><h2 id="h-end" tabindex="-1">${real ? 'You are ' + s.no : s.no}</h2><p class="role">${s.who}.${real ? ' ' + s.where + (s.year ? ', ' + s.year : '') + '.' : ''}</p>${skeletonSVG(sim.life, { keep: s.keep, unsure: s.unsure, title: real ? 'The bones that survive of ' + s.no : 'Nothing survives' })}<p class="legend">${s.unsure ? '<span><i class="k1"></i>our source does not list every bone</span>' : '<span><i></i>found</span><span><i class="k2"></i>lost</span>'}</p>
    <div class="row first">${kin ? `<button class="go" data-do="heir">Carry on as your ${tylo ? 'young' : 'chick'}</button>` : `<button class="go" data-do="again">Live again</button>`}<button class="alt" data-do="swap">${other === 'tylo' ? 'Be a Tylosaurus' : 'Be a Pteranodon'}</button></div>
    <div class="cols"><div><p>${s.text}</p><p>${s.how}</p><p class="by">${cite(s.src)}.${s.held ? ' Kept at the ' + s.held.replace(/^The /, '') + '.' : ''}</p></div>
    <dl><dt>${tylo ? 'Length' : 'Wingspan'}</dt><dd>${m1(L)} m</dd><dt>Family</dt><dd>${ORD[sim.gen] || sim.gen + 'th'} life, day ${sim.days + 1}</dd><dt>Fish eaten</dt><dd>${T.fish}</dd>${tylo ? `<dt>Biggest kill</dt><dd>${T.big ? m1(T.big) + ' m' : 'none'}</dd><dt>Deepest</dt><dd>${Math.round(T.deep)} m</dd>` : `<dt>Highest</dt><dd>${Math.round(T.high)} m</dd>`}<dt>Distance</dt><dd>${(T.far / 1000).toFixed(1)} km</dd><dt>Field notes</dt><dd>${found.length} of ${NOTES.filter((n) => n.life === sim.life).length}</dd></dl></div>
    <div class="row">${kin ? '<button class="alt" data-do="again">Start a new family</button>' : ''}<button class="alt" data-do="notes">Field notes</button><button class="alt" data-do="copy">Copy your result</button><a class="alt" href="../">About this sea</a></div><div class="shelf">${shelf()}</div>`;
    $('#endin').dataset.line = `I lived as a ${who} in the Kansas sea${lives}, grew to ${m1(L)} metres, and ${real ? 'became ' + s.no : 'was never found'}.`; const E = $('#end'); E.hidden = false; E.scrollTop = 0; $('#h-end').focus({ preventScroll: true });
  }, 3600);
}
const REAL = FOSSILS.filter((f) => f.id !== 'none');
function shelf() { const got = REAL.filter((q) => drawer[q.id]).length; if (!got) return ''; return `<div class="sh">Your museum drawer: ${got} of ${REAL.length}</div><ul class="drawer">${REAL.map((s) => `<li class="${drawer[s.id] ? 'got' : ''}">${drawer[s.id] ? s.no : 'Not yet'}<small>${s.who}</small></li>`).join('')}</ul>`; }

// ---------------------------------------------------------------- notebook
let from = 'play';
function book() { from = mode; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const n = Object.keys(known).filter((k) => NOTE[k]).length; $('#p-book').textContent = n ? `${n} of ${NOTES.length} found, over all your lives in and above this sea. Each has its source.` : 'None yet. They turn up when things happen to you.'; $('#notes').innerHTML = [...NOTES].sort((a, b) => !!known[b.id] - !!known[a.id]).map((q) => (known[q.id] ? `<li><h3>${q.t}</h3><p>${q.b}</p><div class="by">${cite(q.src)}</div></li>` : `<li class="shut"><h3>${q.t}</h3></li>`)).join(''); $('#book').hidden = false; $('#book').scrollTop = 0; $('#book .go').focus(); }
function shut() { $('#book').hidden = true; if (from === 'play') resume(); }

const DO = { resume, notes: book, shut, sound: mute, full, flip() { set.flip = !set.flip; store.set('set', set); label(); }, reload() { location.reload(); }, restart() { $('#paused').hidden = true; begin(sim.life); }, other() { $('#paused').hidden = true; begin(sim.life === 'tylo' ? 'ptera' : 'tylo'); }, again() { begin(sim.life); }, swap() { begin(sim.life === 'tylo' ? 'ptera' : 'tylo'); }, heir() { begin(sim.life, sim.heir()); },
  copy(b) { navigator.clipboard?.writeText($('#endin').dataset.line + ' https://jurassic.mino.mobi/kansas/play/').then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); } };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.(b); });
const fulls = [...document.querySelectorAll('[data-do=full]')], root = document.documentElement; fulls.forEach((b) => { b.hidden = !(touchy && document.fullscreenEnabled && root.requestFullscreen); });
async function full() { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } } catch { /* some phones allow the first and not the second */ } }
document.addEventListener('fullscreenchange', () => fulls.forEach((b) => { b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }));
// Phones take the graphics memory back from pages left in the background.
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (mode === 'play') pause(); mode = 'pause'; $('#paused').hidden = false; $('#p-paused').textContent = 'This device took its graphics memory back while the game was away. That life is lost, but your museum drawer and field notes are safe.'; const b = $('#paused .go'); b.textContent = 'Load again'; b.dataset.do = 'reload'; });
$('#b-pause').onclick = pause; $('#b-notes').onclick = book; $('#b-sound').onclick = mute; label(); $('#drawer').innerHTML = shelf();
const choices = [...document.querySelectorAll('.life')]; for (const b of choices) { b.onclick = () => begin(b.dataset.life); const peek = () => { if (stage && mode === 'title') show(b.dataset.life); }; b.onpointerenter = (e) => { if (e.pointerType === 'mouse') peek(); }; b.onfocus = () => { if (b.matches(':focus-visible')) peek(); }; }

try {
  stage = await Stage.open(canvas, { url: '../engine/animals.bin.gz', small: touchy || Math.min(innerWidth, innerHeight) < 560, keep: Q.has('keep') }); stage.on.cross = (side) => { wash(side); if (mode !== 'title') sound.cross(side < 0); };
  show('ptera'); last = performance.now(); requestAnimationFrame(loop); choices.forEach((b) => { b.disabled = false; }); $('#wait').hidden = true;
  if (['tylo', 'ptera'].includes(Q.get('life'))) { begin(Q.get('life')); for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => sound.start(), { once: true }); } // chosen on the page; sound waits for a first touch
  self.__kansas = { get sim() { return sim; }, get mode() { return mode; }, get input() { return now; }, stage, fate, begin }; // for the tests
} catch (err) { console.error(err); $('#wait').innerHTML = /WebGL/.test(err.message) ? 'The game needs WebGL 2, which this browser or device does not offer. <a href="../">The page about this sea</a> works everywhere.' : 'Something failed to load. Reload the page to try again, or read <a href="../">about this sea</a> meanwhile.'; }
