import { advect, metersPerCell } from '../ocean/advection.mjs';
import { rad } from './sphere.mjs';

// Seed on the visible disk, then advect in geographic coordinates with the
// same 2° velocity field, depth convention and clock as the flat map.
export function globeStreams(canvas) {
  const ctx = canvas.getContext('2d'),
    next = new Float64Array(2);
  let field,
    level,
    view,
    particles,
    raf,
    last = 0,
    ink;
  function spawn(p) {
    const { cx, cy, r } = view;
    const left = Math.max(0, cx - r),
      top = Math.max(0, cy - r);
    const w = Math.min(canvas.width, cx + r) - left,
      h = Math.min(canvas.height, cy + r) - top;
    let start;
    do {
      p.u = left + w * Math.random();
      p.v = top + h * Math.random();
      start = view.pick(p.u, p.v);
    } while (!start);
    p.x = (start.lng + 180) / 2;
    p.y = Math.min(89.999, (90 - start.lat) / 2);
    p.age = 0.6 + 2.9 * Math.random();
  }
  function draw(dt) {
    const { width, height } = canvas;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,' + (1 - Math.exp(-dt * 1.75)) + ')';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    const t =
      (((level === 'bed' ? -1 : 1) * dt * 31557600) / (1000 * metersPerCell)) *
      Math.min(1, 10 / (2 * rad * view.r));
    for (const p of particles) {
      advect(field, p.x, p.y, t, next);
      p.age -= dt;
      const q = view.project(90 - next[1] * 2, next[0] * 2 - 180);
      if (
        !q ||
        p.age < 0 ||
        next[1] < 0.01 ||
        next[1] > 89.99 ||
        q.x < 0 ||
        q.x > width ||
        q.y < 0 ||
        q.y > height ||
        (q.x - p.u) ** 2 + (q.y - p.v) ** 2 > 42 ** 2
      ) {
        spawn(p);
        continue;
      }
      ctx.moveTo(p.u, p.v);
      ctx.lineTo(q.x, q.y);
      p.x = next[0];
      p.y = next[1];
      p.u = q.x;
      p.v = q.y;
    }
    ctx.strokeStyle = 'rgba(222,255,255,' + ink + ')';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  function tick(now) {
    if (now - last >= 31) {
      draw(Math.min(0.05, (now - last) / 1000));
      last = now;
    }
    raf = requestAnimationFrame(tick);
  }
  return (camera, grid, depth, w, h) => {
    if (!depth || !grid?.flow?.wet) {
      canvas.hidden = true;
      cancelAnimationFrame(raf);
      field = null;
      return;
    }
    if (
      grid.flow === field &&
      level === depth &&
      canvas.width === w &&
      canvas.height === h &&
      ['r', 'cx', 'cy', 'lat', 'lng'].every((k) => view[k] === camera[k])
    )
      return;
    view = camera;
    level = depth;
    field = grid.flow;
    canvas.width = w;
    canvas.height = h;
    canvas.hidden = false;
    ink = ['current', 'bottom'].includes(grid.layer.key) ? 0.8 : 0.55;
    const n = Math.min(6500, Math.ceil(Math.min(w * h, Math.PI * view.r ** 2) / 83));
    particles = Array.from({ length: n }, () => {
      const p = {};
      spawn(p);
      p.age *= Math.random();
      return p;
    });
    for (let i = 0; i < 7; i++) draw(0.04);
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  };
}
