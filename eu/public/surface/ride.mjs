import { advance, camera, truck, pulse, limit, mph } from './drive.mjs';
import { clamp, delta } from './world.mjs';
const $ = (id) => document.getElementById(id);
const text = (id, s) => {
  if ($(id).textContent !== s) $(id).textContent = s;
};
const metres = (x) => (x < 1000 ? Math.round(x) + ' m' : (x / 1000).toFixed(2) + ' km');
export function mount(keys, refresh, engage) {
  // Keep browser gestures off the driving surface. Leave controls' normal
  // clicks intact so two quick taps can still fire Hop and Drop.
  for (const type of ['selectstart', 'dragstart', 'contextmenu', 'dblclick']) {
    document.body.addEventListener(type, (e) => {
      if (!e.target.closest?.('.panel')) e.preventDefault();
    });
  }
  // Safari can interpret a second release as smart zoom. These regions
  // already handle taps and pinches entirely through pointer events.
  function finishTouch(e) {
    if (e.cancelable) e.preventDefault();
  }
  for (const id of ['scene', 'pedals']) {
    $(id).addEventListener('touchend', finishTouch, { passive: false });
  }
  const look = { yaw: 25, pitch: 0, hood: false, zoom: 1 };
  let t,
    turn = 0,
    power = 0,
    cruise = false;
  const stick = $('steer'),
    lever = $('throttle');
  function steer(x, y = 0) {
    // A small centre detent and progressive throw for steering at speed.
    const travel = clamp(x, -1, 1);
    const k = clamp((Math.abs(travel) - 0.08) / 0.92);
    turn = Math.sign(travel) * k * (0.4 + 0.6 * k);
    const lift = Math.sqrt(1 - travel * travel);
    stick.lastElementChild.style.transform =
      'translate(' + travel * 70 + '%, ' + clamp(y, -lift, lift) * 70 + '%)';
    stick.setAttribute('aria-valuenow', Math.round(turn * 100));
  }
  function throttle(input) {
    cruise = true;
    power = Math.round(clamp(input, -1, 1) * 100) / 100;
    const percent = Math.round(power * 100);
    const position = power > 0 ? 66 * (1 - power) : power < 0 ? 78 - 22 * power : 72;
    lever.style.setProperty('--throw', position + '%');
    lever.setAttribute('aria-valuenow', percent);
    lever.setAttribute(
      'aria-valuetext',
      percent < 0 ? 'Reverse ' + -percent + '%' : percent ? percent + '% thrust' : 'Stop',
    );
    text('power', percent < 0 ? 'REV' : percent + '%');
  }
  // Each thumb owns one pointer, even when it slides outside its pad.
  function pad(el, area, move, release, grip) {
    let id, rect, grab;
    function track(e) {
      if (e.pointerId !== id) return;
      move((e.clientX - rect.left) / rect.width, (e.clientY - rect.top - grab) / rect.height);
      refresh();
    }
    function end(cancel) {
      if (id == null) return;
      const pointer = id;
      id = null;
      if (el.hasPointerCapture(pointer)) el.releasePointerCapture(pointer);
      el.classList.remove('pressed');
      release(cancel);
      refresh();
    }
    el.onpointerdown = (e) => {
      if (id != null || e.button !== 0) return;
      e.preventDefault();
      engage();
      rect = area.getBoundingClientRect();
      // Re-grabbing either edge of the lever must not change the setting.
      grab = 0;
      if (grip?.contains(e.target)) {
        const handle = grip.getBoundingClientRect();
        grab = e.clientY - handle.top - handle.height / 2;
      }
      id = e.pointerId;
      el.setPointerCapture(id);
      el.classList.add('pressed');
      track(e);
    };
    el.onpointermove = track;
    el.onpointerup =
      el.onpointercancel =
      el.onlostpointercapture =
        (e) => {
          if (id === e.pointerId) end(e.type !== 'pointerup');
        };
    return () => end(true);
  }
  const resetStick = pad(
    stick,
    stick,
    (x, y) => steer((x - 0.5) * 3, (y - 0.5) * 3),
    () => steer(0),
  );
  const resetLever = pad(
    lever,
    $('rail'),
    (_, y) => {
      // Reserve a generous neutral notch between forward and reverse.
      const d = 0.72 - y;
      throttle(d > 0.06 ? (d - 0.06) / 0.66 : d < -0.06 ? (d + 0.06) / 0.22 : 0);
    },
    (cancel) => {
      if (cancel || power < 0) throttle(0);
    },
    $('rail').lastElementChild,
  );
  function clear() {
    resetStick();
    resetLever();
    steer(0);
    throttle(0);
    keys.clear();
  }
  stick.onkeydown = (e) => {
    if (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    steer(e.code === 'ArrowLeft' ? -1 : 1);
    refresh();
  };
  stick.onkeyup = stick.onblur = () => {
    steer(0);
    refresh();
  };
  lever.onkeydown = (e) => {
    const target = { ArrowUp: power + 0.05, ArrowDown: power - 0.05, Home: 0, End: 1 }[e.code];
    if (target == null) return;
    e.preventDefault();
    e.stopPropagation();
    throttle(target);
    refresh();
  };
  lever.onkeyup = lever.onblur = () => {
    if (power < 0) throttle(0);
  };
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
    if (['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      resetLever();
      throttle(0);
      cruise = false; // Keyboard release coasts as before.
    }
    const button = { Space: 'jump', KeyC: 'camera', KeyR: 'restart' }[e.code];
    if (!button) return false;
    e.preventDefault();
    if (!e.repeat) $(button).click();
    return true;
  }
  let airborne, dropping;
  const down = (a, b) => Number(keys.has(a) || keys.has(b));
  function update(model, dt, drag) {
    const gas = cruise ? power : down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
    const steering = turn || down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
    advance(t, model, dt, gas, steering, cruise && !power);
    if (!drag && (Math.abs(t.speed) > 1 || steering)) {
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
    if (airborne !== t.airborne || dropping !== t.drop) {
      airborne = t.airborne;
      dropping = t.drop;
      $('jump').setAttribute('aria-label', airborne ? 'Fire return jets' : 'Hop');
      $('jump').setAttribute('aria-pressed', String(dropping));
    }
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
      steering ||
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
