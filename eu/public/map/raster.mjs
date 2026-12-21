import { streams } from './streams.mjs';
import { layers, palette, scale } from './catalog.mjs';
import { coords, local } from '../ice/mechanics.mjs';
import { scenario, select } from '../ice/scene.mjs';
import { jupiter } from './fields.mjs';

export function regional(world) {
  const selection = select([world], new URLSearchParams({ draw: world.id, onset: world.onset }));
  const { plates, motions } = scenario(selection);
  // A nearest-tracer display in the same tangent-plane frame as the walker.
  // Pixel count is only the drawing resolution. There are 139 inputs.
  const w = 320,
    n = w * w;
  const out = Object.fromEntries(
    ['motion', 'turn', 'strain', 'dx', 'dy'].map((k) => [k, new Float32Array(n)]),
  );
  for (let i = 0; i < n; i++) {
    const x = (((i % w) + 0.5) / w - 0.5) * 100,
      y = (0.5 - (Math.floor(i / w) + 0.5) / w) * 100;
    let nearest = Infinity,
      id;
    for (let k = 0; k < plates.length; k++) {
      const d = (plates[k].x - x) ** 2 + (plates[k].y - y) ** 2;
      if (d < nearest) {
        nearest = d;
        id = k;
      }
    }
    const m = motions[id];
    out.motion[i] = m.distance;
    out.turn[i] = m.rotation;
    out.strain[i] = plates[id].shear * 100;
    out.dx[i] = m.dx;
    out.dy[i] = m.dy;
  }
  return { ...out, points: plates.map((p) => coords(p.x, p.y)) };
}
export function skyGrid() {
  return Float32Array.from(
    { length: 720 * 360 },
    (_, k) => jupiter(89.75 - Math.floor(k / 720) * 0.5, (k % 720) * 0.5 - 179.75).altitude,
  );
}
const sw = coords(-50, -50),
  ne = coords(50, 50);
export const regionBounds = [sw, ne];
const vectors = {
  current: ['east', 'north', 1],
  bottom: ['east', 'north', -1],
  spread: ['sx', 'sy', 1],
  motion: ['dx', 'dy', 1],
};
export function createRaster(key, data) {
  const layer = layers[key],
    values = data[key === 'bottom' ? 'current' : key];
  const w = layer.regional ? 320 : Math.sqrt(2 * values.length),
    h = values.length / w;
  const west = layer.regional ? sw[1] : layer.climate ? 0 : -180,
    north = layer.regional ? ne[0] : 90;
  const extent = layer.regional ? ne[1] - west : 360,
    height = layer.regional ? north - sw[0] : 180;
  // A common range keeps changing plate strength from recoloring the reference.
  const limits = scale(key, key === 'flex' ? data.freeboard : values),
    colors = palette(layer.colors);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d'),
    image = ctx.createImageData(w, h);
  for (let i = 0; i < values.length; i++) {
    if (!Number.isFinite(values[i])) continue;
    const color = colors[Math.round(limits.unit(values[i]) * 255)];
    image.data.set(color, i * 4);
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  function sample(lat, lng) {
    if (Math.abs(lat) > 90) return {};
    if (layer.sky) return { value: jupiter(lat, lng).altitude };
    let x = ((((lng - west) % 360) + 360) % 360) / extent,
      y = (north - lat) / height;
    if (layer.regional) {
      const [u, v] = local(lat, lng);
      if (Math.max(Math.abs(u), Math.abs(v)) > 50) return {};
      x = (u + 50) / 100;
      y = (50 - v) / 100;
    }
    const i = Math.min(h - 1, Math.floor(y * h)) * w + Math.min(w - 1, Math.floor(x * w));
    const [ex, ny, sign] = vectors[key] ?? [];
    const east = sign * data[ex]?.[i],
      northward = sign * data[ny]?.[i];
    return {
      value: values[i],
      i,
      east,
      north: northward,
      bearing:
        Math.hypot(east, northward) > 0 ? ((Math.atan2(east, northward) * 180) / Math.PI + 360) % 360 : null,
    };
  }
  return {
    canvas,
    layer,
    flow: layer.flow ? data : null,
    limits,
    west,
    north,
    extent,
    height,
    sample,
    points: data.points,
  };
}

// Draw only the viewport, including wrapped copies. At high zoom keep
// cell edges visible rather than suggesting extra resolution by smoothing.
export function overlay(map, L, globe) {
  const pane = map.createPane('fields');
  pane.style.zIndex = 380;
  pane.style.pointerEvents = 'none';
  const canvas = document.createElement('canvas');
  canvas.id = 'field';
  pane.append(canvas);
  const ctx = canvas.getContext('2d');
  const traces = streams(map, L, pane);
  let grid, queued, depth;
  function paint() {
    queued = false;
    if (!grid || globe.active) return;
    const { x: w, y: h } = map.getSize(),
      dpr = Math.min(devicePixelRatio, 2);
    const origin = map.containerPointToLatLng([0, 0]),
      res = (map.options.crs.scale(map.getZoom()) * 640) / 180;
    L.DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = map.getZoom() < 1.6 && !grid.layer.regional && grid.layer.key !== 'mapped';
    const top = (origin.lat - grid.north) * res,
      dw = grid.extent * res,
      dh = grid.height * res;
    for (let k = Math.floor((origin.lng - grid.west) / 360); ; k++) {
      const left = (grid.west + 360 * k - origin.lng) * res;
      if (left >= w) break;
      if (left + dw <= 0) continue;
      ctx.drawImage(grid.canvas, left, top, dw, dh);
      if (grid.layer.regional) {
        ctx.strokeStyle = '#fffb';
        ctx.lineWidth = 1;
        ctx.strokeRect(left, top, dw, dh);
        if (dw > 160) {
          ctx.fillStyle = '#111b';
          for (const [lat, lon] of grid.points) {
            const x = left + (lon - grid.west) * res,
              y = top + (grid.north - lat) * res;
            if (x < 0 || x > w || y < 0 || y > h) continue;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      }
    }
    traces(grid, { origin, res, w, h, dpr }, depth);
    if (grid.layer.key !== 'motion') return;
    // Arrows are true east/north vectors projected into the cylindrical view.
    const spacing = 43;
    ctx.beginPath();
    const off = (a) => ((a % spacing) + spacing) % spacing;
    for (let y = off(origin.lat * res); y < h; y += spacing)
      for (let x = off(-origin.lng * res); x < w; x += spacing) {
        const lat = origin.lat - y / res,
          lon = origin.lng + x / res;
        const { value, east, north } = grid.sample(lat, lon);
        if (!(value > 0) || Math.abs(lat) >= 89.999) continue;
        const theta = Math.atan2(-north, east / Math.cos((lat * Math.PI) / 180));
        const c = Math.cos(theta),
          s = Math.sin(theta),
          r = 5 + 10 * Math.sqrt(grid.limits.unit(value));
        const u = x + r * c,
          v = y + r * s;
        ctx.moveTo(x - r * c, y - r * s);
        ctx.lineTo(u, v);
        ctx.moveTo(u - 5 * c - 3 * s, v - 5 * s + 3 * c);
        ctx.lineTo(u, v);
        ctx.lineTo(u - 5 * c + 3 * s, v - 5 * s - 3 * c);
      }
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#00132699';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.35;
    ctx.stroke();
  }
  map.on('move resize', () => {
    if (grid && !queued) {
      queued = true;
      requestAnimationFrame(paint);
    }
  });
  return {
    set(data, level) {
      depth = level;
      grid = data;
      globe.layer(grid, level);
      canvas.hidden = !grid || globe.active;
      if (grid && !globe.active) paint();
      else traces(null);
    },
    opacity(value) {
      globe.opacity(value);
      canvas.style.opacity = value;
    },
  };
}
