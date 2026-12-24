import * as T from '../../../lib/three.mjs';
import { bed, radius } from './rock.mjs';
const { sin, cos, abs, sqrt, min, max, hypot, atan2, PI } = Math,
  clamp = (x, a, b) => min(b, max(a, x));
const wrap = (a) => atan2(sin(a), cos(a));
export function diver(camera, canvas, stick, onChange) {
  const p = camera.position,
    keys = new Set();
  let yaw = -1,
    pitch = -0.18,
    sites,
    focus,
    macro = false,
    cruise = false,
    held = null,
    joy = null,
    panX = 0,
    panY = 0,
    up = 0,
    route = [],
    leg = 0;
  let restore,
    parked = false;
  const bearing = (x, z) => atan2(x, -z);
  function draw() {
    camera.rotation.set(pitch, -yaw, 0, 'YXZ');
    const f = macro ? 42 : 65;
    if (camera.fov !== f) {
      camera.fov = f;
      camera.updateProjectionMatrix();
    }
  }
  function aim(x, y, z) {
    yaw = bearing(x - p.x, z - p.z);
    pitch = atan2(y - p.y, hypot(x - p.x, z - p.z));
    draw();
  }
  function floor(x, z) {
    let bottom = bed(x, z) + 0.38;
    for (const s of sites) {
      const d = (x - s.x) ** 2 + (z - s.z) ** 2;
      if (d > 3.5) continue;
      const r = radius(s);
      const f = clamp(1 - (sqrt(d) - 0.08) / (r * 3.45), 0, 1);
      if (f > 0)
        bottom = max(bottom, s.y + (0.29 + 0.77 * f) * s.height + 0.21 + (s.collar?.h || 0) * 0.001 * f);
    }
    return bottom;
  }
  function place(i) {
    macro = false;
    cruise = false;
    const a = sites[i];
    focus = a;
    parked = true;
    const h = a.y + a.height,
      dist = clamp(a.height * 0.64 + 1.28, 1.8, 5);
    let best = Infinity;
    for (let j = 0; j < 16; j++) {
      const angle = 0.5 + ((j % 2 ? 1 : -1) * Math.ceil(j / 2) * PI) / 8,
        x = a.x + cos(angle) * dist,
        z = a.z + sin(angle) * dist;
      const y = max(h + 0.21 + dist * 0.055, floor(x, z) + 0.11, floor((x + a.x) / 2, (z + a.z) / 2) + 0.1);
      const cost = y - h + 0.11 * j;
      if (cost < best) {
        best = cost;
        p.set(x, y, z);
      }
    }
    aim(a.x, h - min(0.5, a.height * 0.21), a.z);
    onChange();
  }
  function closeUp(i) {
    const a = sites[i];
    if (!a.anchors?.length || !a.tube) return;
    if (macro) {
      leave();
      return;
    }
    restore = { p: p.clone(), yaw, pitch };
    cruise = false;
    macro = true;
    focus = a;
    pitch = a.collar ? -0.54 : -0.42;
    yaw = a.collar?.tree ? -0.6 : -PI / 2;
    orbit();
    onChange();
  }
  function orbit() {
    const [x, y, z] = focus.anchors[0],
      d = focus.collar
        ? max(
            focus.tube.reach
              ? (0.00305 * focus.tube.reach + 0.028) / max(0.28, min(1, camera.aspect))
              : focus.collar.tree
                ? 0.49 / max(0.52, min(1, camera.aspect))
                : 0.148,
            focus.tube.mm * 0.00215 + 0.042,
          )
        : clamp(focus.tube.mm * 0.0017 + 0.047, 0.075, 0.24);
    p.set(
      x - d * cos(pitch) * sin(yaw),
      y + focus.tube.mm * 0.00048 - d * sin(pitch),
      z + d * cos(pitch) * cos(yaw),
    );
    draw();
  }
  function leave() {
    if (!macro) return;
    macro = false;
    p.copy(restore.p);
    yaw = restore.yaw;
    pitch = restore.pitch;
    draw();
    onChange();
  }
  function steer(dx, dy) {
    if (!macro) parked = false;
    if (cruise) {
      cruise = false;
      onChange();
    }
    yaw += dx;
    pitch = clamp(pitch + dy, -1.46, macro ? -0.15 : 1.46);
    if (macro) orbit();
    else draw();
  }
  function tour(closest) {
    leave();
    parked = false;
    cruise = !cruise;
    if (cruise) {
      const side = +(closest.i >= 48),
        group = sites.filter((s) => +(s.i >= 48) === side && s.i % 16 < 6);
      const idx = group.indexOf(group.reduce((a, b) => (a.distance < b.distance ? a : b)));
      let ids = group.map((_, i) => (idx + i) % group.length);
      if (!side) ids = [...ids.slice(0, 1), ...ids.slice(1).reverse()];
      route = ids.map((i) => {
        const a = group[i],
          b = group[(i + 1) % group.length];
        const bearing = atan2(b.z - a.z, b.x - a.x);
        const x = a.x - 1.62 * sin(bearing),
          z = a.z + 1.62 * cos(bearing);
        return { a, x, z };
      });
      leg = 0;
    }
    onChange();
  }
  function tick(dt) {
    const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
    const f = axis('KeyW', 'KeyS') - panY,
      l = axis('KeyD', 'KeyA') + panX;
    const v = axis('KeyE', 'KeyQ') + axis('ArrowUp', 'ArrowDown') + up;
    const turn = axis('ArrowRight', 'ArrowLeft');
    if (turn) steer(turn * dt * 1.45, 0);
    if (macro) return;
    if (cruise) {
      const q = route[leg],
        dx = q.x - p.x,
        dz = q.z - p.z,
        d = hypot(dx, dz);
      if (d < 0.58) {
        leg = (leg + 1) % route.length;
        return;
      }
      const speed = min(d, dt * min(4, 0.86 + 0.06 * d));
      const X = p.x + (dx * speed) / d,
        Z = p.z + (dz * speed) / d;
      const want = max(q.a.y + q.a.height + 0.55, floor(X + (dx / d) * 0.72, Z + (dz / d) * 0.72) + 0.3);
      p.set(X, max(floor(X, Z), p.y + (want - p.y) * (1 - Math.exp(-dt * 1.9))), Z);
      const next = route[(leg + 1) % route.length].a,
        w = clamp((3.8 - d) / 3.5, 0, 0.82);
      const x = q.a.x * (1 - w) + next.x * w - p.x,
        z = q.a.z * (1 - w) + next.z * w - p.z;
      yaw += wrap(bearing(x, z) - yaw) * min(1, dt * 1.95);
      pitch +=
        (clamp(atan2(q.a.y + q.a.height - 0.27 - p.y, hypot(x, z)), -1.05, 0.34) - pitch) *
        min(1, dt * 1.4);
      draw();
      return;
    }
    if (!f && !l && !v) return;
    const t = (dt * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 7 : 1.85)) / max(1, hypot(f, l, v));
    const x = clamp(p.x + t * (cos(pitch) * sin(yaw) * f + cos(yaw) * l), -299, 299);
    const z = clamp(p.z + t * (-cos(pitch) * cos(yaw) * f + sin(yaw) * l), -99, 99);
    const y = p.y + t * (v + sin(pitch) * f);
    // Slide around the solid core rather than teleporting to a chimney top.
    for (const s of sites)
      if ((x - s.x) ** 2 + (z - s.z) ** 2 < (radius(s) * 1.43 + 0.09) ** 2 && y < s.y + s.height + 0.09) {
        p.y = clamp(y, floor(p.x, p.z), 29);
        return;
      }
    p.set(x, clamp(y, floor(x, z), 29), z);
  }
  function manual() {
    parked = false;
    if (cruise) {
      cruise = false;
      onChange();
    }
    leave();
  }
  function reset() {
    held = null;
    joy = null;
    keys.clear();
    panX = panY = up = 0;
    stick.firstElementChild.style.transform = '';
  }
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  window.addEventListener('keydown', (e) => {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.matches('input,select,textarea') ||
      document.querySelector('dialog[open]')
    )
      return;
    if (/^Key[WASDEQ]$|^Arrow|^Shift/.test(e.code)) {
      e.preventDefault();
      if (!e.code.startsWith('ArrowL') && !e.code.startsWith('ArrowR')) manual();
      keys.add(e.code);
    }
    if (e.code === 'Escape') manual();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.onpointerdown = (e) => {
    if (held) return;
    canvas.setPointerCapture(e.pointerId);
    held = e;
  };
  canvas.onpointermove = (e) => {
    if (!held || e.pointerId !== held.pointerId) return;
    const k = 3.1 / max(440, Math.min(canvas.clientWidth, canvas.clientHeight));
    steer((held.clientX - e.clientX) * k, (e.clientY - held.clientY) * k);
    held = e;
  };
  canvas.onlostpointercapture = () => (held = null);
  stick.onpointerdown = (e) => {
    manual();
    joy = e.pointerId;
    stick.setPointerCapture(joy);
    stick.onpointermove(e);
  };
  stick.onpointermove = (e) => {
    if (joy !== e.pointerId) return;
    const b = stick.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2,
      r = b.width * 0.36,
      m = max(r, hypot(x, y));
    panX = x / m;
    panY = y / m;
    stick.firstElementChild.style.transform = 'translate(' + panX * r + 'px,' + panY * r + 'px)';
  };
  stick.onlostpointercapture = () => {
    panX = panY = 0;
    joy = null;
    stick.firstElementChild.style.transform = '';
  };
  for (const el of document.querySelectorAll('[data-up]')) {
    el.onpointerdown = (e) => {
      manual();
      el.setPointerCapture(e.pointerId);
      up = +el.dataset.up;
    };
    el.onlostpointercapture = () => {
      up = 0;
    };
  }
  return {
    tick,
    place,
    tour,
    closeUp,
    reset,
    connect(a) {
      sites = a;
    },
    get yaw() {
      return yaw;
    },
    get macro() {
      return macro;
    },
    get cruise() {
      return cruise;
    },
    get target() {
      return focus;
    },
    get parked() {
      return parked;
    },
  };
}
