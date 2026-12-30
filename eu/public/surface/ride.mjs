import { advance, camera, truck, pulse, limit, mph } from './drive.mjs';
import { clamp, delta } from './world.mjs';
const $ = (id) => document.getElementById(id);
const text = (id, s) => {
  if ($(id).textContent !== s) $(id).textContent = s;
};
const metres = (x) => (x < 1000 ? Math.round(x) + ' m' : (x / 1000).toFixed(2) + ' km');
export function mount(keys, refresh, engage) {
  const look = { yaw: 25, pitch: 0, hood: false, zoom: 1 };
  const held = new Map();
  function clear() {
    held.clear();
    for (const b of document.querySelectorAll('#pedals button')) b.classList.remove('pressed');
    keys.clear();
  }
  let t;
  for (const b of document.querySelectorAll('#pedals button')) {
    b.onpointerdown = (e) => {
      e.preventDefault();
      engage();
      b.setPointerCapture(e.pointerId);
      held.set(e.pointerId, b.dataset.key);
      b.classList.add('pressed');
      refresh();
    };
    b.onlostpointercapture =
      b.onpointerup =
      b.onpointercancel =
        (e) => {
          held.delete(e.pointerId);
          if (![...held.values()].includes(b.dataset.key)) b.classList.remove('pressed');
          refresh();
        };
  }
  addEventListener('blur', clear);
  document.addEventListener('visibilitychange', clear);
  $('camera').onclick = () => {
    look.hood = !look.hood;
    look.yaw = look.pitch = 0;
    $('camera').setAttribute('aria-pressed', String(look.hood));
    refresh();
  };
  $('jump').onclick = () => {
    if (!t) return;
    engage();
    pulse(t);
    refresh();
  };
  function key(e) {
    const button = { Space: 'jump', KeyC: 'camera', KeyR: 'restart' }[e.code];
    if (!button) return false;
    e.preventDefault();
    if (!e.repeat) $(button).click();
    return true;
  }
  const down = (a, b) => Number(keys.has(a) || keys.has(b) || [...held.values()].includes(a));
  function update(model, dt, drag) {
    const gas = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
    const turn = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
    advance(t, model, dt, gas, turn);
    if (!drag && (Math.abs(t.speed) > 1 || turn)) {
      look.yaw = delta(look.yaw) * Math.exp(-dt * 4);
      look.pitch *= Math.exp(-dt * 4);
    }
    text('velocity', String(Math.round(Math.abs(t.speed) / mph)));
    $('rev').firstElementChild.style.transform = 'scaleX(' + Math.abs(t.speed) / limit + ')';
    const landed = t.time - t.landed < 2.6;
    $('rideKeys').hidden = t.distance > 5;
    $('landing').hidden = !landed || t.lastJump < 6;
    if (landed)
      text(
        'landing',
        (t.record ? 'Best jump' : 'Landed') +
          ' · ' +
          metres(t.lastJump) +
          ' · ' +
          t.lastAir.toFixed(1) +
          ' s',
      );
    $('jump').setAttribute('aria-label', t.airborne ? 'Fire return jets' : 'Hop');
    $('jump').setAttribute('aria-pressed', String(t.drop));
    text(
      'terrainStatus',
      t.airborne
        ? 'AIR ' + t.air.toFixed(1) + ' s'
        : landed
          ? 'JUMP ' + metres(t.lastJump)
          : t.speed < 0
            ? 'REVERSE'
            : t.speed >= limit
              ? 'MAX THRUST'
              : 'ON ICE',
    );
    text(
      'distance',
      t.airborne
        ? '↑ ' + metres(t.clearance)
        : landed
          ? 'Peak ' + metres(t.peak)
          : (t.distance / 1000).toFixed(2) + ' km',
    );
    text('jump', t.drop ? 'Jets' : t.airborne ? 'Drop' : 'Hop');
    return !!(
      gas ||
      turn ||
      t.speed ||
      t.airborne ||
      t.vy ||
      landed ||
      t.throttle > 0.001 ||
      Math.abs(t.turn) > 0.005 ||
      t.impact > 0.001
    );
  }
  function orient(dx, dy) {
    look.yaw = delta(look.yaw - dx);
    look.pitch = clamp(look.pitch + (look.hood ? dy : -dy), -15, 43);
  }
  return {
    look,
    key,
    clear,
    update,
    orient,
    zoom(d) {
      look.zoom = clamp(look.zoom + d * 0.012, 0.87, 2.5);
    },
    start(x, z, heading, model) {
      clear();
      t = truck(x, z, heading, model);
      update(model, 0, false);
      return t;
    },
    draw(state, canvas, model, renderer, moving, dt) {
      look.short = canvas.clientHeight < 730;
      const { pos, eye, heading, pitch, fov } = camera(
        t,
        model,
        canvas.clientWidth / canvas.clientHeight,
        look,
      );
      renderer.render({ ...state, heading, pitch, fov, pos, hood: look.hood, rig: t }, eye, moving, dt);
    },
  };
}
