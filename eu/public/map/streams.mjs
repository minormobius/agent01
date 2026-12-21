import { advect, metersPerCell } from '../ocean/advection.mjs';
import { H } from '../ocean/model.mjs';

// Seed in screen space, integrate in the solver's 2° cells. Particle age and
// tracer time are display controls. Neither changes the transport history.
export function streams(map, L, pane) {
  const canvas = document.createElement('canvas');
  canvas.id = 'streamlines';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  pane.append(canvas);
  const ctx = canvas.getContext('2d');
  const next = new Float64Array(2);
  let view,
    field,
    mode,
    ink,
    raf,
    last = 0,
    seed = 41;
  let px, py, age;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function spawn(k) {
    px[k] = view.x0 + random() * view.width;
    py[k] = view.top + random() * (view.bottom - view.top);
    age[k] = 0.6 + 2.9 * random();
  }
  function draw(dt) {
    const { x0, y0, top, bottom, width, scale, w, h } = view;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,' + (1 - Math.exp(-dt * 1.75)) + ')';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(222,255,255,' + ink + ')';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    // Atlas vectors are in mm/s, with upper-layer signs. Slow the clock on
    // close zooms to keep a single integration step short on the screen.
    const t =
      (((mode === 'bed' ? -1 : 1) * dt * 31557600) / (1000 * metersPerCell)) * Math.min(1, 10 / scale);
    for (let i = 0; i < age.length; i++) {
      const x = px[i],
        y = py[i];
      advect(field, x, y, t, next);
      const X = next[0],
        Y = next[1];
      age[i] -= dt;
      if (Y < top || Y > bottom || X < x0 || X > x0 + width || age[i] < 0 || Math.abs(X - x) * scale > 42) {
        spawn(i);
        continue;
      }
      ctx.moveTo((x - x0) * scale, (y - y0) * scale);
      ctx.lineTo((X - x0) * scale, (Y - y0) * scale);
      px[i] = X;
      py[i] = Y;
    }
    ctx.stroke();
  }
  function tick(time) {
    if (!field || document.hidden) {
      raf = 0;
      return;
    }
    if (time - last >= 31) {
      draw(Math.min(0.05, (time - last) / 1000));
      last = time;
    }
    raf = requestAnimationFrame(tick);
  }
  function show(grid, transform, depth) {
    if (!depth || !grid?.flow?.wet) {
      cancelAnimationFrame(raf);
      raf = 0;
      field = null;
      canvas.hidden = true;
      return;
    }
    const { origin, res, w, h, dpr } = transform;
    const scale = res * 2,
      x0 = (origin.lng + 180) / 2,
      y0 = (90 - origin.lat) / 2;
    const top = Math.max(0.25, y0),
      bottom = Math.min(H - 0.25, y0 + h / scale);
    if (top >= bottom) return show(null);
    const prev = view;
    view = { x0, y0, top, bottom, width: w / scale, scale, w, h, dpr };
    ink = ['current', 'bottom'].includes(grid.layer.key) ? 0.65 : 0.42;
    L.DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]));
    // Preserve trails and particle ages while panning. Only newly exposed
    // areas need fresh particles, and none of the map coordinates change.
    if (
      field === grid.flow &&
      depth === mode &&
      prev.scale === scale &&
      prev.w === w &&
      prev.h === h &&
      prev.dpr === dpr
    ) {
      const dx = (prev.x0 - x0) * scale,
        dy = (prev.y0 - y0) * scale;
      if (!dx && !dy) return;
      if (Math.abs(dx) < w && Math.abs(dy) < h) {
        ctx.globalCompositeOperation = 'copy';
        ctx.drawImage(canvas, dx, dy, w, h);
        ctx.globalCompositeOperation = 'source-over';
        // Wrap positions into the new view. The velocity field itself
        // remains in geographic coordinates on both sides of the seam.
        for (let i = 0; i < age.length; i++) {
          if (px[i] < x0) px[i] += view.width;
          else if (px[i] > x0 + view.width) px[i] -= view.width;
          if (py[i] < top || py[i] > bottom) spawn(i);
        }
        return;
      }
    }
    mode = depth;
    field = grid.flow;
    canvas.hidden = false;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);
    const n = Math.min(9500, Math.ceil((w * (bottom - top) * scale) / 132));
    px = new Float64Array(n);
    py = new Float64Array(n);
    age = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      spawn(i);
      age[i] *= random();
    }
    for (let i = 0; i < 9; i++) draw(0.04);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && field && !raf) raf = requestAnimationFrame(tick);
  });
  return show;
}
