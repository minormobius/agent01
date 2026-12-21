import { rad, wrap, clamp, sphere } from './sphere.mjs';
import { textures } from './globe-texture.mjs';
import { globeStreams } from './globe-streams.mjs';

const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lonDelta = (a, b) => wrap(a - b + 180) - 180;

export function globeView({ images, sites, places, mobile, state, hover, changed, select, visit, warning }) {
  const root = $('globe'),
    canvas = $('sphere'),
    marks = $('globeMarks'),
    labels = $('globeLabels');
  const surface = textures(images, invalidate, warning);
  const flow = globeStreams($('globeFlow'));
  const ctx = marks.getContext('2d');
  const sorted = places.slice().sort((a, b) => b.size - a.size);
  const center = { lat: 0, lng: 100 };
  let zoom = 0,
    grid,
    level,
    opacity = 0.86,
    frame,
    timer,
    animation,
    moving = false;
  let geom, w, h;
  function geometry() {
    w = root.clientWidth;
    h = root.clientHeight;
    const compact = mobile.matches;
    const left =
      !compact && w > 930 && (!$('key').hidden || !$('widget').hidden || !$('distance').hidden) ? 284 : 0;
    const safeBottom = compact ? 30 : 155;
    const cx = (w + left) / 2,
      cy = (h - safeBottom) / 2 + 4;
    const fit = Math.max(32, Math.min(w - left - 24, h - safeBottom - 32) / 2);
    geom = sphere(center, cx, cy, fit * 2 ** zoom);
    return fit;
  }
  function invalidate() {
    if (root.hidden || frame) return;
    frame = requestAnimationFrame(render);
  }
  function render() {
    frame = 0;
    if (root.hidden || !root.clientWidth || !root.clientHeight) return;
    geometry();
    const { cx, cy, r } = geom;
    const { site, pin, points, path, measuring, picking } = state();
    const density = Math.min(devicePixelRatio, 2);
    const ratio = Math.min(density, Math.sqrt((moving ? 135000 : 1700000) / Math.min(4 * r * r, w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const layer = site?.color && { ...site.color, alpha: +$('opacity').querySelector('input').value / 100 };
    surface(
      canvas.getContext('2d'),
      sphere(center, cx * ratio, cy * ratio, r * ratio),
      grid,
      opacity,
      layer,
      $('detail').checked,
      moving,
    );
    flow(geom, grid, moving ? null : level, w, h);
    marks.width = w * density;
    marks.height = h * density;
    ctx.scale(density, density);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#c5e8ff55';
    ctx.lineWidth = 1;
    ctx.stroke();
    if ($('grid').checked) graticule();
    if (grid?.layer.regional) blocks();
    if (path.length) line(path, 2.8, '#ff794d');
    for (const p of points) dot(p, 5);
    if (pin) dot(pin, 7);
    labels.hidden = measuring || picking;
    if (!labels.hidden) names(site, pin);
    root.classList.toggle('aiming', measuring || picking);
    changed(center, geom.r);
  }
  function point(p) {
    return geom.project(p.lat, p.lng);
  }
  function dot(p, r) {
    const q = point(p);
    if (!q) return;
    ctx.beginPath();
    ctx.arc(q.x, q.y, r, 0, 2 * Math.PI);
    ctx.fillStyle = '#ff784c';
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  function line(path, width, color) {
    ctx.beginPath();
    let pen = false;
    for (const p of path) {
      const q = point(p);
      if (q) {
        if (pen) ctx.lineTo(q.x, q.y);
        else ctx.moveTo(q.x, q.y);
      }
      pen = !!q;
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function graticule() {
    const spacing =
      [30, 15, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05, 0.025].find((d) => d * rad * geom.r < 220) || 0.025;
    const step = Math.min(2, spacing);
    const range = Math.asin(Math.min(1, Math.hypot(w, h) / geom.r)) / rad;
    const low = Math.max(-90, center.lat - range),
      high = Math.min(90, center.lat + range);
    const width = Math.min(180, range / Math.max(0.00001, Math.cos(Math.max(-low, high) * rad)));
    const west = center.lng - width,
      east = center.lng + width;
    ctx.setLineDash([3, 5]);
    for (let lat = Math.ceil(low / spacing) * spacing; lat <= high; lat += spacing) {
      const arc = [];
      const count = Math.ceil((2 * width) / step);
      for (let k = 0; k <= count; k++) arc.push({ lat, lng: west + (2 * width * k) / count });
      line(arc, 1, '#fff6');
    }
    const lonStep = spacing * Math.ceil((2 * width) / spacing / 96);
    for (let lng = Math.ceil(west / lonStep) * lonStep; lng < east; lng += lonStep) {
      const arc = [];
      for (let lat = low; lat <= high; lat += step) arc.push({ lat, lng });
      arc.push({ lat: high, lng });
      line(arc, 1, '#fff6');
    }
    ctx.setLineDash([]);
  }
  function blocks() {
    if (geom.r * grid.extent * rad < 115) return;
    for (const [lat, lon] of grid.points) {
      const p = geom.project(lat, lon);
      if (!p) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#111c';
      ctx.fill();
      ctx.strokeStyle = '#fffb';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (grid.layer.key !== 'motion') continue;
      const v = grid.sample(lat, lon);
      if (!v.value) continue;
      const end = geom.project(
        lat + (0.01 * v.north) / v.value,
        lon + (0.01 * v.east) / v.value / Math.cos(lat * rad),
      );
      if (!end) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(end.y - p.y, end.x - p.x));
      const len = 4 + 10 * Math.sqrt(grid.limits.unit(v.value));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, 0);
      ctx.lineTo(len - 4, -3);
      ctx.moveTo(len, 0);
      ctx.lineTo(len - 4, 3);
      ctx.strokeStyle = '#00132699';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }
  function names(site, pin) {
    labels.replaceChildren();
    const used = [];
    const tools = document.querySelector('.zoom').getBoundingClientRect();
    const bounds = root.getBoundingClientRect();
    if (pin && point(pin)) used.push({ ...point(pin), width: 24 });
    function mark(p, title, cls, fn) {
      const q = point(p);
      if (!q || q.z < 0.26) return;
      const width = title.length * 7 + (cls === 'place' ? 0 : 33);
      let x = q.x - (cls === 'place' ? 0 : 12),
        y = q.y;
      if (
        y < 15 ||
        y > h - 36 ||
        x < 3 ||
        x + width > w - 6 ||
        used.some((u) => Math.abs(y - u.y) < 35 && u.x < x + width + 6 && x < u.x + u.width + 6)
      )
        return;
      if (y + 15 >= tools.top - bounds.top && x + width > tools.left - bounds.left - 6) return;
      const b = document.createElement('button');
      b.className = cls;
      if (cls === 'overhead') {
        const i = document.createElement('i');
        i.className = 'planet';
        b.append(i);
      }
      const caption = document.createElement('span');
      caption.textContent = title;
      b.append(caption);
      b.style.left = x + 'px';
      b.style.top = y + 'px';
      b.onclick = (e) => {
        if (!e.detail) fn();
      };
      labels.append(b);
      used.push({ x, y, width });
    }
    if ($('jovian').checked)
      mark({ lat: 0, lng: 0 }, 'Jupiter overhead', 'overhead', () => select({ lat: 0, lng: 0 }));
    if (grid?.layer.regional) return;
    if ($('markers').checked)
      for (const s of sites) {
        if (s === site || (s.id === 'inset' && zoom < 5) || (geom.r < 115 && s.id !== 'conamara')) continue;
        const [[a, b], [c, d]] = s.box;
        const p = { lat: (a + c) / 2, lng: (b + d) / 2 };
        mark(p, s.name, 'spot', () => (grid ? select(p) : visit(s)));
      }
    if ($('names').checked)
      for (const f of sorted) {
        if (geom.r < 115 || f.size * 2 ** zoom < (grid ? 640 : 350)) continue;
        const p = { lat: f.lat, lng: f.lon };
        mark(p, f.name, 'place', () => select(p, f));
      }
  }
  function stop() {
    cancelAnimationFrame(animation);
    clearTimeout(timer);
    moving = false;
  }
  function position(lat, lng, z) {
    center.lat = clamp(lat, -90, 90);
    center.lng = wrap(lng);
    zoom = clamp(z, -0.5, 11);
    geometry();
    invalidate();
  }
  function look(p, z = zoom) {
    stop();
    position(p.lat, p.lng, z);
  }
  function focus(box) {
    const [[s, w], [n, e]] = box;
    const lat = (s + n) / 2;
    const span = Math.max(n - s, (e - w) * Math.cos(lat * rad));
    look({ lat, lng: (w + e) / 2 }, Math.log2(1.55 / (span * rad)));
  }
  function spin(dx, dy) {
    const { r } = geom;
    position(
      center.lat + dy / (r * rad),
      center.lng - dx / (r * rad * Math.max(0.25, Math.cos(center.lat * rad))),
      zoom,
    );
  }
  function magnify(step, x = geom.cx, y = geom.cy) {
    const before = geom.pick(x, y);
    position(center.lat, center.lng, zoom + step);
    const after = geom.pick(x, y);
    if (before && after)
      position(center.lat + before.lat - after.lat, center.lng + lonDelta(before.lng, after.lng), zoom);
  }
  function settle() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      moving = false;
      invalidate();
    }, 100);
  }
  const drag = new Map();
  const distance = () => {
    const [a, b] = drag.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  let anchor, slid, vx, vy, time;
  function pointer(e) {
    const box = root.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }
  root.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || drag.size >= 2) return;
    stop();
    invalidate();
    root.focus({ preventScroll: true });
    root.setPointerCapture(e.pointerId);
    // Capture label drags as well as the disk. Only a stationary tap
    // activates the label, the same way keyboard activation does.
    anchor = pointer(e);
    anchor.label = e.target.closest('button');
    drag.set(e.pointerId, anchor);
    slid = drag.size > 1;
    vx = vy = 0;
    time = e.timeStamp;
  });
  root.addEventListener('pointermove', (e) => {
    const p = pointer(e),
      prev = drag.get(e.pointerId);
    if (!prev) {
      if (!drag.size && e.pointerType === 'mouse') hover(geom.pick(p.x, p.y) || center);
      return;
    }
    if (!slid && Math.hypot(p.x - anchor.x, p.y - anchor.y) < 4) return;
    slid = moving = true;
    const d = drag.size === 2 ? distance() : 0;
    drag.set(e.pointerId, p);
    if (d > 0) {
      const [a, b] = drag.values();
      magnify(Math.log2(Math.max(1, distance()) / d), (a.x + b.x) / 2, (a.y + b.y) / 2);
      vx = vy = 0;
    } else {
      const dt = Math.max(8, e.timeStamp - time);
      const dx = p.x - prev.x,
        dy = p.y - prev.y;
      vx = 0.5 * vx + (0.5 * dx) / dt;
      vy = 0.5 * vy + (0.5 * dy) / dt;
      spin(dx, dy);
    }
    time = e.timeStamp;
  });
  function up(e) {
    if (!drag.delete(e.pointerId) || drag.size) return;
    moving = false;
    invalidate();
    if (e.type !== 'pointerup') return;
    if (!slid) {
      if (anchor.label) return anchor.label.click();
      const p = geom.pick(anchor.x, anchor.y);
      if (p) select(p);
    } else if (!reduced.matches && e.timeStamp - time < 75) {
      let last = performance.now();
      const coast = (now) => {
        const dt = clamp(now - last, 0, 36);
        const decay = Math.exp(-dt / 185);
        last = now;
        vx *= decay;
        vy *= decay;
        moving = Math.hypot(vx, vy) > 0.03;
        spin(vx * dt, vy * dt);
        if (moving) animation = requestAnimationFrame(coast);
      };
      animation = requestAnimationFrame(coast);
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up);
  root.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      stop();
      moving = true;
      const { x, y } = pointer(e);
      magnify(clamp(-e.deltaY * (e.deltaMode ? 0.03 : 0.0025), -0.8, 0.8), x, y);
      settle();
    },
    { passive: false },
  );
  root.addEventListener('keydown', (e) => {
    if (e.target !== root) return;
    const step = (geom.r * 0.2) / 2 ** Math.max(zoom, 0);
    const keys = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    stop();
    if (Object.hasOwn(keys, e.key)) spin(...keys[e.key]);
    else if (['+', '=', '-'].includes(e.key)) magnify(e.key === '-' ? -0.5 : 0.5);
    else if (e.key === 'Home') look({ lat: 8, lng: 98 }, 0);
    else return;
    e.preventDefault();
  });
  root.addEventListener('pointerleave', () => hover(center));
  new ResizeObserver(invalidate).observe(root);
  return {
    get active() {
      return !root.hidden;
    },
    get center() {
      return center;
    },
    get zoom() {
      return zoom;
    },
    get flatZoom() {
      return Math.log2((geom.r * Math.PI) / 640);
    },
    open(p, z, fromMap = false) {
      root.hidden = false;
      const fit = geometry();
      // A phone's initial cylindrical view can be wider than the screen.
      // Start at whole-disk scale there. Preserve scale on closer views.
      if (fromMap) z = z <= 1.2 ? 0 : Math.max(0, z - Math.log2((fit * Math.PI) / 640));
      look(p, z);
    },
    hide() {
      root.hidden = true;
      stop();
      drag.clear();
      flow(null);
    },
    layer(data, depth) {
      grid = data;
      level = depth;
      invalidate();
    },
    opacity(value) {
      opacity = value;
      invalidate();
    },
    zoomBy(v) {
      stop();
      magnify(v);
    },
    look,
    focus,
    invalidate,
  };
}
