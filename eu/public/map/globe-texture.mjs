// Use the same 640px east-positive USGS tiles as Leaflet. Request only
// visible tiles. Keep level zero for immediate feedback during rotation.
import { clamp, rad } from './sphere.mjs';
const size = 640;
function pixels(
  source,
  w = source.width,
  h = source.height,
  x = 0,
  y = 0,
  sw = source.width,
  sh = source.height,
) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(source, x, y, sw, sh, 0, 0, w, h);
  const a = ctx.getImageData(0, 0, w, h).data;
  canvas.width = canvas.height = 0;
  return a;
}
function image(url) {
  const img = new Image();
  img.src = url;
  return img.decode().then(() => img);
}
export function textures(images, redraw, warning) {
  const tiles = new Map(),
    details = new Map();
  let raster,
    spectrum,
    failed = false;
  const base = [];
  function warn() {
    if (!failed) warning('Some imagery could not load. Reload to retry.');
    failed = true;
  }
  function load(level, k) {
    const cols = 2 << level;
    const id = level + '-' + (k % cols) + '-' + Math.floor(k / cols);
    if (tiles.has(id)) return tiles.get(id);
    tiles.set(id, null);
    image('/tiles/' + id + '.webp')
      .then((img) => {
        if (!tiles.has(id)) return;
        const data = pixels(img);
        tiles.set(id, data);
        if (!level) base[k] = data;
        redraw();
      })
      .catch(warn);
    return null;
  }
  function photos(view, canvas, enabled) {
    const result = [];
    const { r, lat, lng, cx, cy } = view;
    const res = r * rad;
    const keep = new Set();
    if (enabled && r >= 2200) {
      // Crop each high-resolution sequence to the visible patch before reading
      // pixels. Never read a full multi-megapixel CCD mosaic on a phone.
      const margin =
        Math.asin(
          Math.min(1, Math.hypot(Math.max(cx, canvas.width - cx), Math.max(cy, canvas.height - cy)) / r),
        ) / rad;
      for (const im of images) {
        const [[s, w], [n, e]] = im.box;
        const near = lng + 360 * Math.round(((w + e) / 2 - lng) / 360);
        const reach = margin / Math.cos(Math.max(Math.abs(s), Math.abs(n)) * rad);
        const l = Math.max(w, near - reach),
          right = Math.min(e, near + reach);
        const top = Math.min(n, lat + margin),
          b = Math.max(s, lat - margin);
        if (l >= right || b >= top) continue;
        keep.add(im);
        if (!details.has(im)) {
          details.set(im, null);
          image('/data/' + im.id + '.webp')
            .then((img) => {
              if (details.has(im)) {
                details.set(im, img);
                redraw();
              }
            })
            .catch(warn);
        }
        const img = details.get(im);
        if (!img) continue;
        const dx = img.width / (e - w),
          dy = img.height / (n - s);
        const width = Math.ceil((right - l) * Math.min(dx, res, 1600 / (right - l)));
        const height = Math.ceil((top - b) * Math.min(dy, res, 1600 / (top - b)));
        result.push({
          west: l,
          north: top,
          extent: right - l,
          height: top - b,
          w: width,
          h: height,
          data: pixels(img, width, height, (l - w) * dx, (n - top) * dy, (right - l) * dx, (top - b) * dy),
          alpha: 1,
        });
      }
    }
    for (const im of details.keys()) if (!keep.has(im)) details.delete(im);
    return result;
  }

  function surface(ctx, view, grid, opacity, site, detail, moving) {
    const { width, height } = ctx.canvas;
    const { r, cx, cy, pick } = view;
    const x0 = Math.max(0, Math.floor(cx - r)),
      y0 = Math.max(0, Math.floor(cy - r));
    const w = Math.min(width, Math.ceil(cx + r)) - x0,
      h = Math.min(height, Math.ceil(cy + r)) - y0;
    const frame = ctx.createImageData(w, h),
      out = frame.data;
    const level = clamp(Math.round(Math.log2((Math.PI * r) / size)), 0, 4);
    const rows = 1 << level,
      cols = rows * 2,
      scale = rows / 180;
    const visible = new Array(rows * cols);
    if (!tiles.size) {
      load(0, 0);
      load(0, 1);
    }
    if (!moving && level) {
      // Sample a coarse mesh to queue tiles before entering the hot loop.
      const wanted = new Set();
      for (let j = 0; j <= h; j += 32)
        for (let i = 0; i <= w; i += 32) {
          const p = pick(x0 + i, y0 + j);
          if (p)
            wanted.add(
              Math.min(rows - 1, Math.floor((90 - p.lat) * scale)) * cols + Math.floor(p.lng * scale),
            );
        }
      for (const [id] of tiles)
        if (!id.startsWith('0-') && tiles.size > 34) {
          const [z, i, j] = id.split('-').map(Number);
          if (z !== level || !wanted.has(j * cols + i)) tiles.delete(id);
        }
      for (const k of wanted) visible[k] = load(level, k);
    }
    // Match the flat view: smooth coarse global fields at overview scale,
    // keeping categorical coverage, individual block cells and zoomed grids crisp.
    const smooth = grid && !grid.layer.regional && grid.layer.key !== 'mapped' && r < 620;
    if (grid !== raster || (grid && spectrum.smooth !== smooth)) {
      raster = grid;
      if (grid) {
        const { canvas, west, north, extent, height } = grid;
        const factor = smooth ? Math.min(6, Math.ceil(1400 / canvas.width)) : 1;
        const w = canvas.width * factor,
          h = canvas.height * factor;
        spectrum = { west, north, extent, height, smooth, w, h, data: pixels(canvas, w, h) };
      } else spectrum = null;
    }
    const layers = moving ? [] : photos(view, ctx.canvas, detail);
    if (site) layers.push(site);
    if (spectrum) {
      spectrum.alpha = opacity;
      layers.push(spectrum);
    }
    const p = {};
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        if (!pick(x0 + i + 0.5, y0 + j + 0.5, p)) continue;
        const u = p.lng * scale,
          v = Math.min(rows - 1e-9, (90 - p.lat) * scale);
        const tx = u | 0,
          ty = v | 0;
        const tile = visible[ty * cols + tx];
        const data = tile || base[+(p.lng >= 180)];
        const a = tile ? (u - tx) * size : ((p.lng % 180) * size) / 180;
        const b = tile ? (v - ty) * size : Math.min(639, ((90 - p.lat) * size) / 180);
        const off = ((b | 0) * size + (a | 0)) * 4;
        // A gentle limb falloff helps read curvature. It applies to imagery
        // only. An opaque scientific layer retains its exact palette.
        const light = 0.44 + 0.56 * p.depth;
        const gray = data ? clamp((data[off] - 116) * 1.23 + 130, 7, 255) : 40;
        let red = gray * light * 1.04,
          green = gray * light,
          blue = gray * light * 0.96 + 4;
        for (let f = 0; f < layers.length; f++) {
          const l = layers[f];
          let dx = p.lng - l.west;
          if (dx >= 360) dx -= 360;
          const dy = l.north - p.lat;
          if (dx < 0 || dx >= l.extent || dy < 0 || dy > l.height) continue;
          const x = (dx * l.w) / l.extent,
            y = Math.min(l.h - 1e-8, (dy * l.h) / l.height);
          const index = ((y | 0) * l.w + (x | 0)) * 4;
          const color = l.data;
          const t = (l.alpha * color[index + 3]) / 255;
          red += t * (color[index] - red);
          green += t * (color[index + 1] - green);
          blue += t * (color[index + 2] - blue);
        }
        const k = 4 * (j * w + i);
        out[k] = red;
        out[k + 1] = green;
        out[k + 2] = blue;
        out[k + 3] = Math.min(255, 128 + 127.5 * r * p.depth * p.depth);
      }
    ctx.putImageData(frame, x0, y0);
  }
  return surface;
}
