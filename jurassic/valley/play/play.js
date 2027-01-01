// The game's shell: input, the loop, the HUD and the screens. What happens is
// decided in engine/sim.js and world.js; how it looks, in engine/stage.js.
import { Stage } from '../engine/stage.js';
import { Sim, World, CAST, HERB, YEAR, DAY } from '../engine/sim.js';
import { KINDS, SUNSET } from '../engine/world.js';
import { ground, heightAt, FLOOD } from '../engine/land.js';
import { clamp, smooth, wrapPi, TAU } from '../engine/maths.js';
import { Sound } from '../engine/sound.js';
import { NOTES, NOTE } from '../js/notes.js';
import { FOSSILS, FOSSIL, fate } from '../js/fossils.js';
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
const LIFE = { herrerasaurus: { short: 'herr', other: 'chiniquodon', alt: 'Call' }, chiniquodon: { short: 'cyn', other: 'herrerasaurus', alt: 'Dig' } }, SEASON = { rains: 'Rains', green: 'Green months', drying: 'Drying out', dry: 'Dry months' };

// ---------------------------------------------------------------- what lasts
const store = { get(k) { try { return JSON.parse(localStorage.getItem('valley.' + k)) || {}; } catch { return {}; } }, set(k, v) { try { localStorage.setItem('valley.' + k, JSON.stringify(v)); } catch { /* private windows */ } } };
const drawer = store.get('drawer'), known = store.get('notes'), best = store.get('best'), set = store.get('set'); let kept = store.get('world');
/** The valley and whoever is alive in it. Both lives share one valley. */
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
let loose = true; // after going below ground the stick has to come home once before it can take you out again
function read() {
  const has = (k) => keys.has(k) || !!held[k]; let x = (has('right') ? 1 : 0) - (has('left') ? 1 : 0) + stick.x, y = (has('down') ? 1 : 0) - (has('up') ? 1 : 0) + stick.y, run = has('run') || stick.run, act = has('act'), sniff = has('sniff'), alt = has('alt');
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (g) { const d = (v) => (Math.abs(v) > .16 ? v : 0), b = (i) => g.buttons[i] && g.buttons[i].pressed; x += d(g.axes[0] || 0); y += d(g.axes[1] || 0); if (d(g.axes[2] || 0) || d(g.axes[3] || 0)) stage.look(d(g.axes[2]) * .045, d(g.axes[3]) * .03); run = run || b(7) || b(6) || b(10); act = act || b(0); sniff = sniff || b(4) || b(5) || b(3); alt = alt || b(1) || b(2); }
  const m = Math.hypot(x, y), yaw = stage.cam.yaw, f = -y; if (m < .15) loose = true; const mag = loose ? Math.min(1, m) : 0, mx = Math.cos(yaw) * f + Math.sin(yaw) * x, mz = -Math.sin(yaw) * f + Math.cos(yaw) * x, cyn = sim.life === 'chiniquodon'; // camera space → the ground
  return { mag, dir: mag ? Math.atan2(-mz, mx) : sim.p.yaw, run: run && mag > 0, act, sniff, dig: cyn && alt, call: !cyn && alt, look: yaw };
}

// ----------------------------------------------------------------------- loop
let mode = 'title', life = 'herrerasaurus', sim, stage, last = 0, acc = 0, taught = {}, hunters = new Map(), now = {}, below = 0, since = 0, hands = null; const sound = new Sound(), back = {}; sound.muted = !!set.mute; const H = 1 / 60;
function loop(t) {
  requestAnimationFrame(loop); const ms = t - last; last = t; if (mode === 'pause' || mode === 'load') return; const dt = Math.min(ms / 1000, .1); stage.tune(ms);
  if (mode === 'title') { idle(dt); stage.frame(dt, { mode: 'orbit', swing: .05, day: life === 'herrerasaurus' ? .13 : .60, zoom: life === 'herrerasaurus' ? 1.1 : 1.25, ...(innerWidth > innerHeight * 1.1 ? { pitch: .07, aside: [.44, .10] } : { pitch: .44, aside: [0, .66] }) }); return; }
  const I = mode === 'end' ? {} : hands ? hands(sim) : read(); below = sim.p.in ? below + dt : 0; const rate = below ? 1 + 4 * smooth(1.4, 2.6, below) : 1; // a night underground goes by in seconds
  acc = Math.min(acc + dt * rate, .2 * rate); while (acc >= H) { sim.step(H, I); acc -= H; } now = I; for (const e of sim.drain()) react(e); stage.frame(dt); listen(dt); paint(dt, I); if (mode === 'play' && (since += dt) > 25) { since = 0; keep(); }
}
/** Behind the title the animals get on by themselves, and take turns. */
function idle(dt) { turnT -= dt; if (turnT < 0) show(LIFE[life].other); const p = sim.p, T = stage.time, w = sim.w.water, a = idleA, ahead = ground(p.x + Math.cos(a) * 4, p.z - Math.sin(a) * 4); if (ahead < w + .12 || sim.flora?.treesNear(p.x + Math.cos(a) * 2.5, p.z - Math.sin(a) * 2.5, 1).length) idleA += dt * 1.6; else idleA += dt * .10 * Math.sin(T * .2); sim.calm = 99; sim.suit = 99; p.food = p.water = .9; p.hp = 1; sim.step(Math.min(dt, .05), { mag: T % 17 < 12 ? .42 : 0, dir: idleA, sniff: Math.abs(T % 17 - 13) < .05 }); for (const e of sim.drain()) if (e.type === 'dirt') stage.see(e); }
let turnT = 1e9, idleA = 0, attract = null; const show = (l, first) => { life = l; if (!back[l]) { attract ||= new World(4); const at = back.at, s = back[l] = new Sim(l, { world: attract, seed: 3, calm: 99, ...(at ? { x: at.x + 1.5, z: at.z, yaw: at.yaw } : {}) }); back.at ||= { x: s.p.x, z: s.p.z, yaw: s.p.yaw }; s.size(s.p, 1); } const turn = sim && sim !== back[l]; if (turn) { back[l].p.x = sim.p.x + .5; back[l].p.z = sim.p.z; } sim = back[l]; idleA = sim.p.yaw; const wait = stage.attach(sim, !!first), c = stage.cam; c.yaw = wrapPi(sim.p.yaw + 2.1); turnT = 15; for (const b of document.querySelectorAll('.life')) b.classList.toggle('on', b.dataset.life === l); return wait; };
function hear(x, z) { const p = sim.p, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), a = wrapPi(Math.atan2(-dz, dx) - stage.cam.yaw); return [1 / (1 + (d / 14) ** 2), clamp(-Math.sin(a) * Math.min(1, d / 5), -.8, .8)]; }
let pulse = 0, callT = 4, near = { d: 99 }, boomT = 9;
function listen(dt) {
  const p = sim.p, w = sim.w, under = !!p.in; sound.place({ water: near.d - (near.w || 0), flow: w.flow, rain: stage.ease.rain, dry: w.dry, flood: w.flood, night: w.night, ash: stage.ease.ash, under, v: p.v, dt }); if (sim.phase !== 'life') return;
  const low = Math.max(clamp(1 - p.hp / .32), hunters.size ? .35 : 0); if (low > 0) { pulse -= dt; if (pulse < 0) { pulse = 1.05 - .5 * low; sound.heart(.4 + .6 * low); } }
  if ((callT -= dt) < 0) { callT = 3 + Math.random() * 7; const L = sim.beasts.filter((b) => b.hp > 0 && !b.in && b.state !== 'stalk' && b.kind !== 'proterochampsa' && Math.hypot(b.x - p.x, b.z - p.z) < 70), b = L[Math.random() * L.length | 0]; if (b) { const [n, q] = hear(b.x, b.z); sound.call(b.kind, b.s, n * .7 * (under ? .5 : 1), q); } }
  if (stage.ease.rain > .6 && (boomT -= dt) < 0) { boomT = 12 + Math.random() * 20; sound.thunder(.25 + .5 * Math.random()); }
}

// ---------------------------------------------------------- lives, begun and ended
const wait = $('#wait'); let found = [];
/** o: { life } carries on as the one you were, or begins; { sim } is somebody's child. */
async function begin(o) {
  if (mode === 'load') return; mode = 'load'; sound.start(); drop(); document.activeElement?.blur?.(); const busy = o.button, was = busy?.innerHTML; stage.progress = (k) => { const t = `Filling the river. ${Math.round(k * 100)}%`; wait.hidden = false; wait.textContent = t; if (busy && o.sim) busy.textContent = t; };
  const fresh = !o.sim && !(kept.me && kept.me[o.life]); if (o.sim) sim = o.sim; else { const w = new World(kept.w ? kept.w.seed : 1 + Math.random() * 1e6 | 0, kept.w || null), me = kept.me && kept.me[o.life]; sim = me ? Sim.load(w, me, { flora: stage.R.F }) : new Sim(o.life, { world: w, seed: Math.random() * 1e9 | 0, gen: (w.line[o.life] || 0) + 1, flora: stage.R.F }); }
  life = sim.life; await new Promise((r) => setTimeout(r)); await stage.attach(sim); if (busy && was) busy.innerHTML = was; wait.hidden = true; acc = 0; boxes = null; shown = ''; hunters.clear(); cards.innerHTML = ''; queue.length = 0; slowT = tagT = 0; below = since = 0; loose = true; if (fresh) { found = []; taught = {}; } if (o.sim) for (const k of ['pair', 'nest', 'due']) delete taught[k];
  $('#title').hidden = $('#end').hidden = $('#paused').hidden = true; hud.hidden = false; $('#veil').style.opacity = 0; red = 0; $('.pad[data-k=alt]').textContent = LIFE[life].alt; mode = 'play'; last = performance.now(); sound.pause(false); count(); canvas.focus({ preventScroll: true }); sim.drain(); keep();
  const g = sim.gen, herr = life === 'herrerasaurus'; say(o.sim ? `You are one of your own young, ${ord(g)} of your line. It is ${SEASON[sim.w.season].toLowerCase()}, year ${sim.w.year + 1}.` : !fresh ? `Year ${sim.w.year + 1}, ${SEASON[sim.w.season].toLowerCase()}. You are where you left off.` : herr ? (g > 1 ? 'A new Herrerasaurus, in a valley where others lived before you.' : 'You are half grown and on your own. The river is full, and the dry months are a long way off.') : g > 1 ? 'A new Chiniquodon, in a valley where others lived before you.' : 'You have just left your mother’s burrow. There is one of your own right here.', 7);
}
const kinLine = () => { const k = sim.kin.length; return k ? ` You have ${word(k)} young.` : ''; };
function pause() { if (mode !== 'play') return; keep(); mode = 'pause'; sound.pause(true); drop(); $('#p-paused').textContent = `${name(sim.life)}, ${ord(sim.gen)} of your line. Year ${sim.w.year + 1}, ${SEASON[sim.w.season].toLowerCase()}.${kinLine()} This valley is saved on this device.`; $('[data-do=other]').textContent = `Be ${an(name(LIFE[sim.life].other))}`; $('#paused').hidden = false; $('#paused .go').focus(); }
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
function note(id) { const n = NOTE[id]; if (!n) return; if (!found.includes(id)) found.push(id); const old = known[id]; known[id] = 1; store.set('notes', known); count(); if (old && !/^(rains|dry|see|kill|hunt)/.test(id) && sim.gen > 1) return; card(`<h3>${n.t}</h3><p>${n.b}</p><div class="by"><span>${n.src.length ? cite(n.src) : ''}</span><span class="tap"></span></div>`, 'note', clamp(n.b.length / 16, 7, 14)); sound.note(); }

const WHY = { starve: 'You starved.', thirst: 'You died of thirst.', drown: 'You drowned.', flood: 'The flood took you.', saurosuchus: 'Saurosuchus killed you.', herrerasaurus: 'Herrerasaurus killed you.', trialestes: 'Trialestes caught you.', hyperodapedon: 'A Hyperodapedon bit back.', exaeretodon: 'An Exaeretodon bit back.', aetosauroides: 'An Aetosauroides bit back.', eoraptor: 'Eoraptor killed you.', chiniquodon: 'Another Chiniquodon killed you.', proterochampsa: 'Something in the water had you.', ischigualastia: 'An Ischigualastia trampled you.' };
const CHASE = (e) => { const cyn = sim.life === 'chiniquodon', n = name(e.kind); if (e.guard) return 'Saurosuchus is not sharing. Back away.'; if (e.kind === 'proterochampsa') return 'Something in the water has seen you. Get away from the edge.'; if (cyn) return `${n} has seen you. Get down your burrow, or into thick green, and freeze.`; return e.kind === 'saurosuchus' ? 'Saurosuchus is coming for you. Run, and keep turning.' : `${n} is coming for you.`; };
let nagT = {}; const once = (k, s) => { const t = performance.now(); if (t - (nagT[k] || -1e9) < s * 1000) return false; nagT[k] = t; return true; };
function react(e) {
  stage.see(e); const p = sim.p, cyn = sim.life === 'chiniquodon', T = taught, K = sim.kin.length, [n, q] = e.x != null ? hear(e.x, e.z) : [1, 0];
  switch (e.type) {
    case 'note': note(e.id); break;
    case 'year': sound.year(); say(`Year ${e.n + 1}. The rains have come.`, 5); keep(); break;
    case 'season': if (e.s !== 'rains') { sound.season(e.s); say({ green: 'The river is full and everything is green.', drying: 'The rain has stopped. From now on the river goes down a little every day.', dry: 'The river has stopped running. Only the deep pools are left, and everybody knows where they are.' }[e.s], 6); } keep(); break;
    case 'dusk': if (cyn ? once('dusk', 400) : once('dusk', 900)) say(cyn ? 'It is getting dark. This is your time.' : 'It is getting dark. Most of them sleep now. You do not have to.', 4); break;
    case 'dawn': if (cyn && !p.in && once('dawn', 300)) say('It is getting light, and you are easy to see.', 4); break;
    case 'warn': if (e.what === 'wind') { if (once('wind', 25)) say('Out of breath.', 2.5); } else if (once(e.what, 40)) alarm(e.what === 'food' ? 'You are hungry.' : 'You are thirsty.', 3); break;
    case 'sip': sound.sip(); T.drink = (T.drink || 0) + 1; break; case 'snap': sound.snap(); T.bite = (T.bite || 0) + 1; break; case 'bite': sound.crunch(); sound.tear(); break;
    case 'clash': if (n > .03) sound.noise({ f: 800, to: 300, Q: 1, a: .002, d: .09, g: .3 * n, pan: q }); break; case 'dies': if (n > .02) sound.thud(clamp(Math.cbrt(e.kg) / 7, .1, 1.3) * n); break;
    case 'eat': { e.meat ? sound.tear() : sound.crunch(); T.eat = (T.eat || 0) + 1; const v = $('#v-food'); v.classList.remove('up'); void v.offsetWidth; v.classList.add('up'); break; }
    case 'kill': say(`You killed ${an(name(e.kind))}.${K && !cyn ? ' Your young will come and eat.' : ''}`, 3.5); T.kill = (T.kill || 0) + 1; break;
    case 'hurt': red = Math.min(1, red + .2 + e.n * 1.6); if (e.n > .05) sound.hurt(); break; case 'bitten': sound.crunch(); alarm(`${name(e.kind)} bit you.`, 2.6); break;
    case 'hunted': hunters.set(e.id, e.kind); if (once('hunted' + e.id, 12)) { sound.dread(); sound.call(e.kind, 1, .8, q); alarm(CHASE(e)); } break;
    case 'lost': if (hunters.delete(e.id) && !hunters.size) { sound.relief(); say('It has lost you.', 2.5); } break;
    case 'warned': if (once('warned', 14)) { sound.call('ischigualastia', 1, .9, q); alarm('Ischigualastia does not want you this close.', 3); } break; case 'thief': if (once('thief', 20)) alarm(`${Cap(an(name(e.kind)))} has come for your meat.`, 3); break;
    case 'grow': sound.year(); say(e.adult ? 'You are fully grown. Somebody may come looking for you.' : cyn ? 'You are getting big.' : e.s < .7 ? 'You are getting big. Hyperodapedon is worth trying now.' : 'Nearly grown.', 5); break;
    case 'suitor': sound.relief(); sound.call(sim.life, 1, .5, q); say('There is another one of your kind, and it is coming your way.', 6); break; case 'ready': break;
    case 'paired': sound.birth(); say(cyn ? 'There are two of you now. Eat well, and be home when the young come.' : 'There are two of you now. Find high ground for a nest.', 6); break;
    case 'laid': sound.birth(); say(`${Cap(word(e.n))} eggs. Your mate sits on them. Keep close, and keep small thieves away.`, 6); keep(); break; case 'egg': alarm(`${Cap(an(name(e.by)))} took an egg. ${e.n ? Cap(word(e.n)) + ' left.' : 'That was the last one.'}`, 4); break; case 'drowned': alarm('The flood has taken the nest.', 5); break;
    case 'hatch': sound.birth(); say(`${Cap(word(e.n))} of them. They follow you, and they eat when you make a kill. If you die, you can carry on as one of them.`, 8); keep(); break;
    case 'due': sound.relief(); if (!p.in) say('They are coming. Get home.', 6); break; case 'birth': sound.birth(); say(`${Cap(word(e.n))} of them, blind and warm.${e.out ? ' Out in the open, too. Get them underground.' : ''} Lie with them to feed them. If you die, you can carry on as one of them.`, 8); keep(); break;
    case 'hungry': if (once('kid', 30)) say(cyn ? 'Your young are hungry. Eat, then go down to them.' : 'Your young are hungry. They need a kill.', 4); break; case 'lostkid': alarm(e.by === 'starve' ? 'One of your young has starved.' : e.by === 'flood' ? 'The flood has drowned one of your young.' : `${name(e.by)} has killed one of your young.`, 5); break;
    case 'leavehome': sound.birth(); say(`One of yours is grown and has gone. That makes ${word(e.n)}.`, 5); keep(); break; case 'widow': alarm('Your mate is dead.', 4); break;
    case 'nodig': say({ wet: 'Too wet to dig here.', steep: 'Too steep to dig here.', near: 'There is a burrow here already.', watched: 'Not while that one is watching.' }[e.why], 2.5); break; case 'dirt': sound.dig(); break; case 'dug': sound.birth(); T.dug = 1; say(e.high ? 'A burrow, and a good one: this ground stays dry in a flood.' : 'A burrow. It is on low ground, though. A big flood would reach it.', 6); keep(); break;
    case 'enter': T.home = (T.home || 0) + 1; loose = false; hunters.clear(); sound.thud(.2); break; case 'leave': sound.thud(.2); break; case 'flood': alarm('Water is coming down the hole. You got out.', 4); break; case 'flooding': alarm('Your burrow is flooding. Get them out.', 6); break;
    case 'call': sound.call('herrerasaurus', p.s, 1, 0); T.call = (T.call || 0) + 1; break; case 'sniff': sound.sniff(); T.sniff = (T.sniff || 0) + 1; if (!e.n) say('Nothing.', 1.5); break;
    case 'memory': say(`These are the bones of the ${ord(e.who)} of your line${e.yr === sim.w.year ? '' : `, who died in year ${e.yr + 1}`}.`, 6); sound.relief(); break; case 'wall': break;
    case 'death': finish(e); break;
  }
}

// -------------------------------------------------------------------- the HUD
let red = 0, shown = '', slowT = 0; const vit = (id, v, low) => { const e = $(id); e.querySelector('i').style.transform = `scaleX(${clamp(v)})`; e.classList.toggle('low', low); };
const ring = (a, b, r) => { const P = (t) => `${(Math.sin(t * TAU) * r).toFixed(2)} ${(-Math.cos(t * TAU) * r).toFixed(2)}`; return `M${P(a)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${P(b)}`; };
$('#dial').innerHTML = `<defs><clipPath id="sky"><circle r="26"/></clipPath></defs><circle r="46" fill="rgba(21,27,38,.62)"/>${[[0, .12, '#69a9c9'], [.12, .36, '#83a65a'], [.36, .66, '#d3b767'], [.66, 1, '#bd6643']].map(([a, b, c]) => `<path d="${ring(a + .008, b - .008, 37)}" fill="none" stroke="${c}" stroke-width="10"/>`).join('')}<g clip-path="url(#sky)"><circle r="26" class="air"/><circle r="8" class="sun" fill="#fff3c0"/><path d="M-30 14Q-12 6 4 12T30 10V30H-30Z" fill="#151b26"/></g><g class="year"><path d="M0 -46V-28" class="hand"/></g>`;
const dial = { air: $('#dial .air'), sun: $('#dial .sun'), year: $('#dial .year') };
function prompt(html, gauge) { const P = $('#prompt'); if (!html) { P.classList.add('off'); shown = ''; return; } if (shown !== html) { boxes = null; P.innerHTML = html + (gauge != null ? '<div class="gauge"><i></i></div>' : ''); shown = html; } P.classList.remove('off'); const g = P.querySelector('.gauge'); if (g) g.firstChild.style.width = clamp(gauge || 0) * 100 + '%'; }
const ACT = { bite: 'Bite', eat: 'Eat', drink: 'Drink', nest: 'Nest', greet: 'Greet', enter: 'Go in', leave: 'Go out' };
function paint(dt, I) {
  deal(dt); const p = sim.p, w = sim.w; red = Math.max(0, red - dt * 1.1); const faint = mode === 'play' ? Math.max(0, .32 - Math.min(p.hp, p.food * 2 + .1, p.water * 2 + .1)) * (1.1 + .4 * Math.sin(stage.time * 5)) : 0; $('#veil').style.opacity = clamp(red * .8 + faint).toFixed(3); if (mode === 'end') return;
  vit('#v-water', p.water, p.water < .25); vit('#v-food', p.food, p.food < .25); vit('#v-health', p.hp, p.hp < .35); vit('#v-wind', p.wind, p.blown); $('#v-wind').classList.toggle('full', p.wind > .985);
  const verb = sim.can?.verb || 'bite', a = $('.pad[data-k=act]'); if (a.textContent !== ACT[verb]) a.textContent = ACT[verb]; a.classList.toggle('hot', verb !== 'bite' || !!sim.can?.b);
  for (const [id] of hunters) { const b = sim.beasts.find((x) => x.id === id); if (!b || b.hp <= 0 || b.hunt !== p) { hunters.delete(id); } }
  if ((slowT -= dt) < 0) {
    slowT = .2; $('#yr').textContent = SEASON[w.season]; $('#sub').textContent = `Year ${w.year + 1}. ${p.in ? 'Underground' : p.hide > .62 ? 'Hidden' : p.s < .78 ? 'Half grown' : !sim.grown ? 'Nearly grown' : 'Grown'}`; const g0 = life === 'chiniquodon' ? .62 : .5; $('#yr').style.setProperty('--g', clamp((p.s - g0) / (.97 - g0)));
    dial.year.setAttribute('transform', `rotate(${(w.y * 360).toFixed(1)})`); const d = w.night ? (w.day - SUNSET) / (1 - SUNSET) : w.day / SUNSET, hgt = Math.sin(d * Math.PI); dial.sun.setAttribute('transform', `translate(${(-19 + 38 * d).toFixed(1)} ${(12 - 24 * hgt).toFixed(1)})`); dial.sun.setAttribute('fill', w.night ? '#dfe4ee' : hgt < .35 ? '#ffd28a' : '#fff3c0'); dial.air.setAttribute('fill', w.night ? '#2b3755' : w.ash > .3 ? '#8d8a88' : hgt < .35 ? '#c98a63' : '#86b3cb'); near = w.waterNear(p.x, p.z);
    const P = $('.pad[data-k=sniff]'), A = $('.pad[data-k=alt]'); P.hidden = A.hidden = !!p.in; P.classList.toggle('hot', !taught.sniff && stageT(1.2)); A.classList.toggle('hot', !p.in && (life === 'herrerasaurus' ? sim.beasts.some((b) => b.role === 'suitor' && b.ready) : false));
  }
  prompt(...advise(I, dt)); tags(dt);
}
const stageT = (s) => (taught.steer || 0) > s;
/** One line of help, only when it is needed. */
function advise(I, dt) {
  const p = sim.p, T = taught, w = sim.w, c = sim.can, v = c?.verb, K = sim.kin; if (I.mag > .3) T.steer = (T.steer || 0) + dt; if (I.run) T.run = (T.run || 0) + dt; if (sim.phase !== 'life') return [''];
  const cyn = life === 'chiniquodon', act = (t) => KEY('Space', t), dist = (q) => Math.hypot(q.x - p.x, q.z - p.z), suit = sim.beasts.find((b) => b.role === 'suitor');
  if (p.in) { if (sim.due > 0) return ['They are on their way. Wait here.', 1 - sim.due / 70]; if (K.some((k) => k.in && k.fed < .7) && p.food > .15) return ['They are feeding.', K.reduce((s, k) => s + k.fed, 0) / K.length]; return [(T.home || 0) < 4 ? `Time goes faster down here. ${touchy ? 'Push the stick' : 'Walk'} to go out.` : '']; }
  if (hunters.size) { const kinds = [...hunters.values()]; if (cyn) { const h = w.holes.filter((q) => dist(q) < 70).sort((a, b) => dist(a) - dist(b))[0]; if (v === 'enter') return [`${act('Go in')}`]; return [h ? 'Run for the burrow.' : p.cover > .5 ? 'Good cover. Stop and stay still.' : 'Run. Get into the green.']; } return [kinds.includes('saurosuchus') ? `Run: ${touchy ? 'push the stick all the way' : 'hold ' + KEY('Shift')}. It cannot keep it up, and it turns badly.` : '']; }
  if (!stageT(1.4)) return [touchy ? 'Push the stick to walk. Push it past the ring to run.' : `${KEY('W')}${KEY('A')}${KEY('S')}${KEY('D')} to walk. Hold ${KEY('Shift')} to run.`];
  if (!T.sniff) return [`${KEY('Q', 'Sniff')} to find out who and what is near.`];
  if (p.swim && p.wind < .6) return ['Get to the bank. Swimming wears you out.'];
  if (suit) { if (cyn) { if (v === 'greet') return [`Hold ${act('Greet')}`, (sim.work || 0) / 1.4]; if (dist(suit) < 40) return ['Go up to it, slowly.']; } else if (suit.ready) return [`${KEY('E', 'Call')} to it.`]; }
  if (v === 'nest') return [`Hold ${act('Nest')}`, (sim.work || 0) / 3.2];
  if (v === 'eat' && p.food < .97 && (T.eat || 0) < 12) return [`Hold ${act('Eat')}`]; if (v === 'drink' && p.water < .9 && (T.drink || 0) < 8) return [`Hold ${act('Drink')}`];
  if (cyn) {
    if (I.dig && sim.work > .1) return ['Digging', sim.work / 5]; if (sim.due === -1) return ['They are coming. Go to your burrow.']; if (v === 'enter' && (T.home || 0) < 3) return [`${act('Go in')} to your burrow.`];
    if (!T.eat) return ['Sniff, then go where the smell of food is.']; if (sim.due > 0) return [T.due > 9 ? '' : (T.due = (T.due || 0) + dt, 'You are carrying young. Eat, drink, and be home in time.')];
    if (!w.night && !(T.home > 0) && T.eat > 1) return ['Daylight is dangerous. Your burrow is the safe place. Sniff for home.'];
    if (T.eat > 5 && !T.dug && sim.hole && heightAt(sim.hole.x, sim.hole.z) < FLOOD + .1 && w.y > .2) return [`Your burrow is on low ground. Find somewhere higher and hold ${KEY('E', 'Dig')}.`];
    if (K.length && K.some((k) => k.in && k.fed < .35)) return ['Your young need you. Go home.'];
  } else {
    const t = c?.b; if (v === 'bite' && t && (T.kill || 0) < 3) return [`${act('Bite')}`]; if (sim.mate && !sim.nest && !K.length && sim.grown) { if (sim.low) return ['Too low. The flood would take it. Higher.']; return ['Find high, open ground with nobody close, and stop.']; }
    if (sim.nest && dist(sim.nest) < 30) return [T.nest > 12 ? '' : (T.nest = (T.nest || 0) + dt, 'The eggs will hatch. Stay near.'), 1 - sim.nest.t / 95]; if (!T.eat) { const g = sim.beasts.some((b) => b.hp > 0 && !b.role && HERB[b.kind] && dist(b) < 32); return [g ? (p.v > 3 ? 'Too soon. Walk up slowly, then run at the last moment.' : 'Slowly. The closer you get before you run, the better.') : 'Look for the herds by the water. The small and the young are the ones to try.']; }
    if (K.length && K.some((k) => k.fed < .4)) return ['They are hungry. Make a kill.'];
  }
  if (p.water < .3) return [v === 'drink' ? `Hold ${act('Drink')}` : w.dry > .6 ? 'Find a pool that is still there.' : 'Go down to the river and drink.']; if (p.food < .25) return ['You need to eat.']; return [''];
}
// ---- labels pinned to the world, or to the edge of the screen
const sc = $('#tags'), tag = {}; let tagT = 0, tagList = []; const SMELL = { danger: 1, mate: 2, home: 3, meat: 4, food: 5, prey: 6, water: 7, other: 8 };
function wanted() {
  const p = sim.p, L = [], d = (q) => Math.hypot(q.x - p.x, q.z - p.z); if (p.in) return L; for (const [id, kind] of hunters) { const b = sim.beasts.find((q) => q.id === id); if (b) L.push({ k: 'b' + id, c: 'threat', t: name(kind), o: b, w: 0 }); }
  const s = sim.beasts.find((b) => b.role === 'suitor'); if (s) L.push({ k: 'mate', c: 'mate', t: 'another of you', o: s, w: 1 }); const kid = sim.kin.filter((k) => !k.in && d(k) > 14).sort((a, b) => d(b) - d(a))[0]; if (kid) L.push({ k: 'kid', c: 'kin', t: 'your young', o: kid, w: 2 }); if (sim.nest && d(sim.nest) > 16) L.push({ k: 'nest', c: 'home', t: 'nest', o: sim.nest, w: 2 });
  const home = life === 'chiniquodon' && (hunters.size || sim.due === -1 || sim.kin.some((k) => k.in)) && sim.w.holes.filter((h) => h.own && d(h) < 400).sort((a, b) => d(a) - d(b))[0]; if (home && d(home) > 3) L.push({ k: 'home', c: 'home', t: 'burrow', o: home, w: 1 }); if (p.water < .3 && near.d < 2000 && near.d > 6) L.push({ k: 'water', c: 'water', t: 'water', o: near, w: 3 });
  if (sim.nose > 0) sim.smells.forEach((q, i) => { const key = q.k === 'water' || q.k === 'mate' ? q.k : q.k === 'home' ? (q.n === 'nest' ? 'nest' : 'home') : 's' + i; if (!L.some((x) => x.k === key) && q.d > 2) L.push({ k: key, c: q.k, t: q.k === 'meat' ? 'meat' : q.k === 'mate' ? 'another of you' : q.k === 'water' || q.k === 'home' || q.k === 'food' ? q.n : name(q.n), o: q, w: SMELL[q.k] + 2 }); }); return L.sort((a, b) => a.w - b.w).slice(0, touchy ? 7 : 11);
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
  from = mode === 'play' ? 'play' : 'pause'; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const w = sim.w, K = [...KINDS].sort((a, b) => w.count(b) - w.count(a)); $('#chart').hidden = false; $('#p-chart').textContent = `Year ${w.year + 1}, ${SEASON[w.season].toLowerCase()}. ${w.count()} animals. ${touchy ? 'Tap' : 'Click'} one to see where they are.`;
  const mark = (d) => `<svg viewBox="-8 -8 16 16" style="width:15px;height:15px;vertical-align:-3px">${d}</svg>`, mine = w.bones.some((b) => b.who), holes = w.holes.some((h) => h.own), k = [mine && `<span>${mark('<path d="M-5 -5L5 5M5 -5L-5 5" stroke="#fff" stroke-width="2.5"/>')} your dead</span>`, holes && `<span>${mark('<path d="M-6 4A6 6 0 0 1 6 4Z" fill="#151b26" stroke="#e6e8e1" stroke-width="1.5"/>')} burrow</span>`, w.nests.length && `<span>${mark('<ellipse rx="6" ry="4" fill="#e6e8e1"/>')} nest</span>`].filter(Boolean).join(' ');
  census.innerHTML = K.map((q) => `<li><button data-kind="${q}" aria-pressed="${q === look}">${shape(q)}<b>${name(q)}</b><i>${w.count(q)}</i></button></li>`).join('') + (k ? `<li class="k">${k}</li>` : ''); await survey(); paper(); $('#chart .go').focus({ preventScroll: true });
}
const paper = () => chart($('#paper'), sim.w, { you: sim.p, show: look, tone: HERB[look] ? '#f3dd8a' : '#ff8d6b' });
census.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; look = look === b.dataset.kind ? '' : b.dataset.kind; for (const q of census.querySelectorAll('button')) q.setAttribute('aria-pressed', String(q.dataset.kind === look)); paper(); });
function fold() { $('#chart').hidden = true; if (from === 'play') resume(); }

// ----------------------------------------------------------------- the end
const REAL = FOSSILS;
function finish(e) {
  mode = 'end'; sound.end(); prompt(''); hunters.clear(); tagList = []; tags(9); drop(); const s = fate(sim, e), L = LIFE[sim.life], me = name(sim.life), dying = sim; drawer[s.id] = (drawer[s.id] || 0) + 1; store.set('drawer', drawer); const b = best[sim.life] || {}; best[sim.life] = { gen: Math.max(b.gen || 0, sim.gen), raised: Math.max(b.raised || 0, sim.raised), years: Math.max(b.years || 0, +e.age.toFixed(1)) }; store.set('best', best); keep();
  setTimeout(() => {
    if (mode !== 'end' || sim !== dying) return; hud.hidden = true; const kin = e.heirs, yrs = e.age, cyn = sim.life === 'chiniquodon', notes = NOTES.filter((n) => n.life === 'both' || n.life === L.short).length;
    $('#endin').innerHTML = `<p class="lead">${WHY[e.cause === 'drown' && e.flood > .05 ? 'flood' : e.cause] || 'You died.'} Mud covered what was left, and 231 million years went by.</p><h2 id="h-end" tabindex="-1">You are ${s.id === 'dropping' ? 'a dropping' : s.id === 'hole' ? 'an empty burrow' : s.no}</h2><p class="role">${s.who}${s.other ? ': ' + s.other : ''}. ${s.where}${s.year ? ', ' + s.year : ''}.</p>${s.keep.length ? `${skeletonSVG(L.short, { keep: s.keep, unsure: s.unsure, title: 'The bones that survive of ' + s.no })}<p class="legend"><span><i></i>found</span>${s.unsure ? '<span><i class="k1"></i>our source does not list every bone</span>' : '<span><i class="k2"></i>lost</span>'}${s.other ? `<span>drawn on ${an(me)}</span>` : ''}</p>` : ''}
    <div class="row first">${kin ? `<button class="go" data-do="heir">Carry on as one of your young</button>` : `<button class="go" data-do="again">Live again in this valley</button>`}<button class="alt" data-do="swap">Be ${an(name(L.other))}</button></div>
    <div class="cols"><div><p>${s.text}</p><p>${s.how}</p><p class="by">${cite(s.src)}. ${s.id === 'hole' || s.id === 'dropping' ? Cap(s.held) : 'Kept at the ' + s.held}.</p><p>Your own bones are in the valley now, where you fell. The next one to live there can find them.</p></div>
    <dl><dt>Your line</dt><dd>${Cap(ord(sim.gen))} life</dd><dt>Lived</dt><dd>${yrs < .95 ? Math.max(1, Math.round(yrs * YEAR / DAY)) + ' days' : yrs.toFixed(1) + ' years'}</dd><dt>Young raised</dt><dd>${sim.raised}</dd><dt>${cyn ? 'Eaten' : 'Killed'}</dt><dd>${cyn ? (sim.ate < 1 ? Math.round(sim.ate * 1000) + ' g' : sim.ate.toFixed(1) + ' kg') : sim.kills}</dd><dt>Walked</dt><dd>${(sim.walked / 1000).toFixed(1)} km</dd><dt>Field notes</dt><dd>${sim.seen.size} of ${notes}</dd></dl></div>
    <div class="row"><button class="alt" data-do="map">Map</button><button class="alt" data-do="notes">Field notes</button><button class="alt" data-do="copy">Copy your result</button><a class="alt" href="../">About this valley</a></div><div class="shelf">${shelf()}</div>`;
    $('#endin').dataset.line = `I lived as ${an(me)} in the Valley of the Moon, ${ord(sim.gen)} of my line, raised ${word(sim.raised)} young, and became ${s.id === 'dropping' ? 'a dropping' : s.id === 'hole' ? 'an empty burrow' : s.no}.`; const E = $('#end'); E.hidden = false; E.scrollTop = 0; $('#h-end').focus({ preventScroll: true });
  }, 3600);
}
function shelf() { const got = REAL.filter((q) => drawer[q.id]).length; if (!got) return ''; return `<div class="sh">Your museum drawer: ${got} of ${REAL.length}</div><ul class="drawer">${REAL.map((s) => `<li class="${drawer[s.id] ? 'got' : ''}">${drawer[s.id] ? s.who : 'Not yet'}<small>${drawer[s.id] ? s.no : s.life === 'herr' ? 'Herrerasaurus' : 'Chiniquodon'}</small></li>`).join('')}</ul>`; }

// ---------------------------------------------------------------- notebook
const TAG = { found: 'Found in the rock', inferred: 'Worked out', ours: 'Made up for the game' };
function book() { from = mode; if (mode === 'play') { mode = 'pause'; sound.pause(true); drop(); } const n = Object.keys(known).filter((k) => NOTE[k]).length; $('#p-book').textContent = n ? `${n} of ${NOTES.length} found, over all your lives in this valley. Each has its source.` : 'None yet. They turn up when things happen to you.'; $('#notes').innerHTML = [...NOTES].sort((a, b) => !!known[b.id] - !!known[a.id]).map((q) => (known[q.id] ? `<li><h3>${q.t}</h3><p>${q.b}</p><div class="by">${TAG[q.tag]}. ${cite(q.src)}</div></li>` : `<li class="shut"><h3>${q.t}</h3></li>`)).join(''); $('#book').hidden = false; $('#book').scrollTop = 0; $('#book .go').focus(); }
function shut() { $('#book').hidden = true; if (from === 'play') resume(); }

/** What the title knows about the valley you left. */
function greet() {
  for (const b of document.querySelectorAll('.life')) { const me = kept.me?.[b.dataset.life]; b.querySelector('em')?.remove(); if (me) b.append(el('em', '', me.over ? `Carry on as one of your young` : `Carry on, ${ord(me.gen)} of your line${me.kin.length ? ', with ' + word(me.kin.length) + ' young' : ''}`)); }
  $('#title').classList.toggle('back', !!kept.w); const g = $('#goon'); g.hidden = !kept.w; $('[data-do=wipe]').hidden = !kept.w; if (kept.w) { const w = kept.w, dead = w.bones.filter((b) => b.who).length, Y = Math.floor(w.t / YEAR) + 1; g.innerHTML = `<p class="mine">Your valley is in year ${Y}. ${dead ? `${Cap(word(dead))} of yours ${dead === 1 ? 'lies' : 'lie'} in it.` : 'Nobody of yours has died in it yet.'}</p>`; }
}
let sure = 0;
const DO = { resume, notes: book, shut, map: unfold, fold, sound: mute, full, reload() { location.reload(); }, other(b) { $('#paused').hidden = true; begin({ life: LIFE[sim.life].other, button: b }); }, again(b) { begin({ life: sim.life, button: b }); }, swap(b) { begin({ life: LIFE[sim.life].other, button: b }); }, heir(b) { begin({ sim: sim.heir(), button: b }); },
  wipe(b) { if (performance.now() - sure > 4000) { sure = performance.now(); b.textContent = 'Everything in it is lost. Tap again.'; b.classList.add('sure'); setTimeout(() => { b.textContent = 'Start a new valley'; b.classList.remove('sure'); }, 4000); return; } sure = 0; kept = {}; store.set('world', kept); greet(); },
  copy(b) { navigator.clipboard?.writeText($('#endin').dataset.line + ' https://jurassic.mino.mobi/valley/play/').then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Could not copy'; }); } };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.(b); });
const fulls = [...document.querySelectorAll('[data-do=full]')], root = document.documentElement; fulls.forEach((b) => { b.hidden = !(touchy && document.fullscreenEnabled && root.requestFullscreen); });
async function full() { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await root.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } } catch { /* some phones allow the first and not the second */ } }
document.addEventListener('fullscreenchange', () => fulls.forEach((b) => { b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }));
// Phones take the graphics memory back from pages left in the background.
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (mode === 'play') pause(); mode = 'pause'; $('#paused').hidden = false; $('#p-paused').textContent = 'This device took its graphics memory back while the game was away. Your valley is saved.'; const b = $('#paused .go'); b.textContent = 'Load again'; b.dataset.do = 'reload'; });
$('#b-pause').onclick = pause; $('#b-notes').onclick = book; $('#b-map').onclick = unfold; $('#b-sound').onclick = mute; label(); $('#drawer').innerHTML = shelf(); greet();
const choices = [...document.querySelectorAll('.life')]; for (const b of choices) { b.onclick = () => begin({ life: b.dataset.life, button: b }); const peek = () => { if (stage && mode === 'title' && life !== b.dataset.life) show(b.dataset.life); }; b.onpointerenter = (e) => { if (e.pointerType === 'mouse') peek(); }; b.onfocus = () => { if (b.matches(':focus-visible')) peek(); }; }

try {
  stage = await Stage.open(canvas, { url: '../engine/animals.bin.gz', small: touchy || Math.min(innerWidth, innerHeight) < 560, keep: Q.has('keep'), progress: (k) => { wait.textContent = `Filling the river. ${Math.round(k * 100)}%`; } });
  stage.on = { step(b, surf, v, d) { if (mode !== 'play') return; const [n, q] = b === sim.p ? [1, 0] : hear(b.x, b.z); sound.step(surf, v, b.kg, n, q); } }; const go = LIFE[Q.get('life')] && Q.get('life'), ready = () => { choices.forEach((b) => { b.disabled = false; }); wait.hidden = true; };
  if (go) { await begin({ life: go }); ready(); for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, () => sound.start(), { once: true }); } // chosen on the page; sound waits for a first touch
  else { await show('herrerasaurus', true); ready(); } last = performance.now(); requestAnimationFrame(loop); setTimeout(survey, 1500);
  self.__valley = { get sim() { return sim; }, get mode() { return mode; }, get input() { return now; }, stage, fate, begin, keep, taught: () => taught, set hands(f) { hands = f; }, /** n sixtieths of a second at once */ spin(n) { while (n-- > 0 && mode === 'play') { sim.step(H, hands ? hands(sim) : {}); for (const e of sim.drain()) react(e); } } }; // for the tests
} catch (err) { console.error(err); wait.innerHTML = /WebGL/.test(err.message) ? 'The game needs WebGL 2, which this browser or device does not offer. <a href="../">The page about this valley</a> works everywhere.' : 'Something failed to load. Reload the page to try again, or read <a href="../">about this valley</a> meanwhile.'; }
