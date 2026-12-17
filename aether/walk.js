// The reading views have fixed lenses. Between them the visitor occupies
// a single continuous 3D space. The guide uses the same collision map as WASD.
import { WebGLRenderer } from './foam/vendor/three.module.min.js';
import { palace } from './palace.js';
import { listen, chime } from './sound.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
import { negatives, roomOf, centers, clear, routeTo, stops, ANNEX } from './floor.js';
const actions = ['archive', 'feed', 'search', 'annex'];
const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s) => document.querySelector(s);
const eye = $('#vista'),
  stick = $('#stick'),
  point = $('#interact');
let p,
  world,
  ready,
  run,
  queued,
  lastRoom,
  animation,
  cb,
  look,
  goal,
  clock = 0,
  travel = 0,
  step = 0,
  axisX = 0,
  axisY = 0,
  joystickId;
let targetYaw = 0,
  targetPitch = 0.25,
  lastDraw = 0,
  quality = 1,
  frames = 0,
  benchmark = 0;
const held = new Set();
export function rehang() {
  if (world && run) world.hang(cb.gallery(), cb.visions?.());
}
export function walking() {
  return Boolean(run);
}
export function readFrame() {
  const post = world.pick(innerWidth / 2, innerHeight / 2);
  if (post?.plate !== undefined) cb.picture(post.plate);
  else if (post && !light) cb.read(post);
}
export function zone() {
  return run ? roomOf(p.x, p.z) : lastRoom;
}
function resize() {
  const q = Math.min(devicePixelRatio, Math.sqrt(1550000 / (innerWidth * innerHeight)));
  world?.resize(innerWidth, innerHeight, q * quality);
  recapture = true;
  if (!run && world && p && document.body.classList.contains('anchored'))
    world.draw(p, 0, reduced.matches ? 0 : clock);
}
addEventListener('resize', resize);
async function build() {
  const context = eye.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  if (!context) return false;
  const renderer = new WebGLRenderer({ canvas: eye, context });
  world = await palace(renderer);
  resize();
}
export function preloadWalk() {
  if (!ready)
    ready = build().catch((e) => {
      console.warn('3D gallery unavailable', e);
      return false;
    });
  return ready;
}
function stopGuide() {
  goal = null;
  $('#journey').hidden = true;
}
function release() {
  held.clear();
  look = null;
  joystickId = null;
  axisX = axisY = 0;
  stick.firstElementChild.style.transform = '';
}
window.addEventListener('blur', release);
let resume, sight, lastIssue, recapture, spot, light;
export function followLight(i, update) {
  release();
  light = update;
  const route = p.x >= 37.8 ? [[38, p.z]] : [...routeTo(p, 2), [38, 0]];
  route.push([38, negatives[i]]);
  goal = { route, yaw: Math.PI / 2, pitch: 0.16 };
  if (reduced.matches) {
    p.x = 38;
    p.z = negatives[i];
    targetYaw = p.yaw = goal.yaw;
    targetPitch = p.pitch = goal.pitch;
    stopGuide();
  }
}
export function dropLight() {
  light = null;
  stopGuide();
  release();
}

const relic = $('#relic');
export function printIssue(paper) {
  lastIssue = paper;
  world?.print(paper);
}
export function sightPlate(target, canvas, update) {
  if (!world || !run) return false;
  stopGuide();
  release();
  sight = { target, canvas, update };
  recapture = true;
  return true;
}
export function endSight() {
  sight = null;
  release();
}
export function aimAtPlate() {
  if (!sight) return;
  targetYaw = sight.target.yaw;
  targetPitch = sight.target.pitch;
}
function photograph() {
  const { canvas, target } = sight;
  // Capture a reference from the actual 3D world through the visitor's lens.
  world.draw(target, 0, 0);
  canvas.width = eye.width;
  canvas.height = eye.height;
  canvas.getContext('2d').drawImage(eye, 0, 0);
  recapture = false;
}

export function leave() {
  queued = null;
  stopGuide();
  if (!run) return;
  cancelAnimationFrame(animation);
  resume = { ...p, room: roomOf(p.x, p.z) };
  release();
  run = false;
  document.body.classList.remove('walking');
}
export async function walk(room, callbacks, destination, then) {
  cb = callbacks;
  if (!run) {
    const key = (queued = {});
    document.body.classList.add('preparing');
    await preloadWalk();
    document.body.classList.remove('preparing');
    if (key !== queued) return false;
    if (key.manual) destination = undefined;
    queued = null;
    if (!world) {
      release();
      cb.fallback();
      then?.();
      return;
    }
    p = { x: stops[room][0], z: room === ANNEX ? -36 : 1.35, yaw: 0, pitch: 0.25 };
    if (resume?.room === room) Object.assign(p, resume);
    targetYaw = p.yaw;
    targetPitch = p.pitch;
    lastRoom = room;
    point.hidden = relic.hidden = true;
    if (lastIssue) world.print(lastIssue);
    world.hang(cb.gallery(), cb.visions?.());
    resize();
    world.draw(p, 0, clock);
    document.body.classList.remove('anchored');
    document.body.classList.add('walking');
    run = true;
    lastDraw = benchmark = performance.now();
    frames = 0;
    cb.room(room);
    animation = requestAnimationFrame(frame);
  }
  if (destination !== undefined) guide(destination, then);
}
export function guide(n, then) {
  const route = routeTo(p, n);
  goal = { route, then };
  $('#journey').hidden = false;
  $('#journey span').textContent = cb.names[n];
}
$('#journey').onclick = stopGuide;
const moveKeys = [
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
  'KeyQ',
  'KeyE',
];
export function keyDown(e) {
  if (run && !sight && !light && e.code === 'KeyR' && !relic.hidden) {
    relic.click();
    e.preventDefault();
    return;
  }
  if (light && e.code === 'KeyF') {
    readFrame();
    e.preventDefault();
    return;
  }
  if (!sight && run && e.code === 'KeyF' && !point.hidden) {
    point.click();
    e.preventDefault();
    return;
  }
  if (!moveKeys.includes(e.code) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!run && (!e.code.startsWith('Key') || ['KeyQ', 'KeyE'].includes(e.code))) return;
  e.preventDefault();
  if (!run && !queued) cb.begin();
  if (queued) queued.manual = true;
  held.add(e.code);
  if (goal) stopGuide();
}
export function configure(cbIn) {
  cb = cbIn;
}
addEventListener('keyup', (e) => held.delete(e.code));
eye.onpointerdown = (e) => {
  if (look) return;
  stopGuide();
  eye.setPointerCapture(e.pointerId);
  look = { x: e.clientX, y: e.clientY, id: e.pointerId, distance: 0 };
};
eye.onpointermove = (e) => {
  if (look?.id !== e.pointerId) return;
  look.distance += Math.hypot(e.clientX - look.x, e.clientY - look.y);
  targetYaw -= ((e.clientX - look.x) * 2.6) / Math.min(innerWidth, 900);
  targetPitch = clamp(targetPitch + ((e.clientY - look.y) * 2) / innerHeight, -1.28, 1.565);
  look.x = e.clientX;
  look.y = e.clientY;
};
eye.onpointerup = (e) => {
  if (!sight && look?.id === e.pointerId && look.distance < 7) {
    if (!light && !relic.hidden && spot && Math.hypot(e.clientX - spot[0], e.clientY - spot[1]) < 36) {
      relic.click();
      return;
    }
    const post = world.pick(e.clientX, e.clientY);
    if (post?.plate !== undefined) cb.picture(post.plate);
    else if (post && !light) cb.read(post);
  }
};
eye.onlostpointercapture = () => (look = null);
function pad(e) {
  if (e.pointerId !== joystickId) return;
  const r = stick.getBoundingClientRect();
  const dx = e.clientX - r.x - r.width / 2,
    dy = e.clientY - r.y - r.height / 2;
  const len = Math.max(32, Math.hypot(dx, dy));
  axisX = dx / len;
  axisY = -dy / len;
  stick.firstElementChild.style.transform = 'translate(' + axisX * 30 + 'px,' + -axisY * 30 + 'px)';
}
stick.onpointerdown = (e) => {
  stopGuide();
  joystickId = e.pointerId;
  stick.setPointerCapture(e.pointerId);
  pad(e);
};
stick.onpointermove = pad;
stick.onlostpointercapture = () => {
  axisX = axisY = 0;
  joystickId = null;
  stick.firstElementChild.style.transform = '';
};
eye.onwheel = (e) => {
  e.preventDefault();
  stopGuide();
  move(Math.sin(p.yaw), -Math.cos(p.yaw), clamp(-e.deltaY * 0.011, -1.3, 1.3));
};
function move(dx, dz, meters) {
  const parts = Math.max(1, Math.ceil(Math.abs(meters) / 0.14));
  const x = p.x,
    z = p.z;
  for (let j = 0; j < parts; j++) {
    const nx = p.x + (dx * meters) / parts,
      nz = p.z + (dz * meters) / parts;
    if (clear(nx, p.z)) p.x = nx;
    if (clear(p.x, nz)) p.z = nz;
  }
  const distance = Math.hypot(x - p.x, z - p.z);
  travel += distance;
  if (travel > step + (goal ? 2.6 : 1.03)) {
    chime('step');
    step = travel;
  }
  return distance;
}
function steer(dt) {
  if (goal) {
    const [x, z] = goal.route[0];
    const dx = x - p.x,
      dz = z - p.z,
      len = Math.hypot(dx, dz);
    const finish = goal.route.length === 1;
    const direction = goal.yaw ?? 0;
    targetPitch = finish && len < 6 ? (goal.pitch ?? 0.25) : 0.035;
    if (len < 0.065) {
      if (!finish) {
        p.x = x;
        p.z = z;
        goal.route.shift();
        return;
      }
      targetYaw = p.yaw + shortest(direction - p.yaw);
      if (Math.abs(targetYaw - p.yaw) < 0.025) {
        const fn = goal.then;
        stopGuide();
        fn?.();
      }
      return;
    }
    const angle = Math.atan2(dx, -dz);
    targetYaw = p.yaw + shortest(angle - p.yaw);
    if (finish && len < 6) targetYaw += shortest(direction - angle) * (1 - len / 6);
    const pace =
      clamp(len * 3.75, 2.7, 12) * clamp(1.25 - Math.abs(shortest(targetYaw - p.yaw)) * 0.7, 0.12, 1);
    if (move(dx / len, dz / len, Math.min(len, pace * dt)) < 0.0001 && dt > 0) stopGuide();
    return;
  }
  const key = (k) => +held.has(k);
  targetYaw += (key('ArrowRight') - key('ArrowLeft')) * dt * 1.95;
  targetPitch = clamp(targetPitch + (key('KeyE') - key('KeyQ')) * dt * 1.1, -1.28, 1.565);
  const f = clamp(key('KeyW') + key('ArrowUp') - key('KeyS') - key('ArrowDown') + axisY, -1, 1);
  const r = key('KeyD') - key('KeyA') + axisX;
  const speed = sight ? 2.75 : key('ShiftLeft') || key('ShiftRight') ? 9.2 : 5.15;
  const sin = Math.sin(p.yaw),
    cos = Math.cos(p.yaw);
  move(f * sin + r * cos, r * sin - f * cos, (speed * dt) / Math.max(1, Math.hypot(f, r)));
}
function interaction() {
  const room = roomOf(p.x, p.z),
    cx = centers[room] ?? 0;
  const lens =
    !goal &&
    room !== ANNEX &&
    p.z > -7.6 &&
    Math.abs(p.x - cx) < 9 &&
    world.project(cx - 3.26, 2.72, -7.8);
  spot = lens;
  relic.hidden =
    !lens || lens[0] < 18 || lens[0] > innerWidth - 18 || lens[1] < 90 || lens[1] > innerHeight - 105;
  if (!relic.hidden) {
    relic.style.left = Math.max(69, Math.min(innerWidth - 69, lens[0])) + 'px';
    relic.style.top = lens[1] + (innerWidth < 650 ? 42 : 55) + 'px';
    relic.querySelector('span').textContent = ['Delvers', 'Glass plate', 'Night Shift'][room];
  }
  if (!goal && (room === ANNEX || p.x > 34.5 || Math.abs(p.x - cx) > 7)) {
    const post = world.pick(innerWidth / 2, innerHeight / 2);
    if (post) {
      point.hidden = false;
      point.style.left = '50%';
      point.style.top = post.plate !== undefined ? '68%' : '76%';
      point.dataset.action = 'exhibit';
      point.querySelector('span').textContent = post.plate !== undefined ? 'Inspect plate' : 'Read post';
      return;
    }
  }
  const canSee = !goal && (room === ANNEX || (p.z > -7.6 && Math.abs(p.x - cx) < 9));
  const xy =
    canSee &&
    world.project(cx, room === ANNEX ? 2.4 : room === 1 ? 3.22 : 4.5, room === ANNEX ? -44 : -8.34);
  point.hidden = !xy || xy[0] < 60 || xy[0] > innerWidth - 60 || xy[1] < 92 || xy[1] > innerHeight - 110;
  if (!point.hidden) {
    point.style.left = xy[0] + 'px';
    point.style.top = xy[1] + 'px';
    point.dataset.action = room === 1 ? 'compose' : actions[room];
    point.querySelector('span').textContent = ['Open manuscript', 'Compose', 'Search', 'Begin visions'][
      room
    ];
  }
}
function frame(now) {
  if (!run) return;
  const paused =
    document.querySelector('#mysteries[open], #popup[open], #viewer[open], #folio.manuscript[open]') ||
    document.hidden;
  const dt = paused ? 0 : clamp((now - lastDraw) / 1000, 0, goal ? 0.44 : 0.16);
  lastDraw = now;
  if (paused) {
    release();
    animation = requestAnimationFrame(frame);
    return;
  }
  const was = travel;
  if (document.querySelector('#folio.visions[open]')) release();
  else steer(dt);
  if (!run) return;
  const k = 1 - Math.exp(-dt * (goal ? 5 : 16));
  p.yaw += shortest(targetYaw - p.yaw) * k;
  p.pitch += (targetPitch - p.pitch) * k;
  const room = roomOf(p.x, p.z);
  if (room !== lastRoom) {
    lastRoom = room;
    cb.room(room);
    chime('room');
  }
  clock += dt;
  const bob = reduced.matches || travel === was || goal ? 0 : 0.027 * Math.sin(travel * 6);
  if (sight && recapture) photograph();
  world.draw(p, sight ? 0 : bob, reduced.matches ? 0 : clock);
  if (sight) sight.update({ ...p }, dt);
  listen(p.x, p.z, p.yaw);
  $('.compass svg').style.transform = 'rotate(' + -p.yaw + 'rad)';
  if (light) light(goal ? undefined : world.pick(innerWidth / 2, innerHeight / 2)?.plate);
  else interaction();
  frames++;
  if (now - benchmark > 1800) {
    // Bound GPU work on mobile and on browsers with software graphics.
    const fps = (1000 * frames) / (now - benchmark);
    const next = fps < 12 ? 0.6 : fps < 30 ? 0.8 : quality;
    if (next < quality) {
      quality = next;
      resize();
    }
    frames = 0;
    benchmark = now;
  }
  animation = requestAnimationFrame(frame);
}
