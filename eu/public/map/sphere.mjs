// Orthographic projection, north up. The observer looks at (lat, lng)
// from infinity. x points east, y points down in CSS pixels.
export const rad = Math.PI / 180;
export const wrap = (x) => x - 360 * Math.floor(x / 360);
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export function sphere({ lat, lng }, cx, cy, r) {
  const s = Math.sin(lat * rad),
    c = Math.cos(lat * rad);
  function project(phi, lambda) {
    const a = phi * rad,
      b = (lambda - lng) * rad;
    const cos = Math.cos(a),
      sin = Math.sin(a),
      front = cos * Math.cos(b);
    const z = s * sin + c * front;
    if (z < -1e-10) return null;
    return { x: cx + r * cos * Math.sin(b), y: cy - r * (c * sin - s * front), z };
  }
  // A reusable result avoids per-pixel allocations in the renderer.
  function pick(u, v, out = {}) {
    const x = (u - cx) / r,
      y = (cy - v) / r;
    const d = 1 - x * x - y * y;
    if (d < -1e-12) return null;
    const z = Math.sqrt(Math.max(0, d));
    out.lat = Math.asin(clamp(y * c + z * s, -1, 1)) / rad;
    out.lng = wrap(lng + Math.atan2(x, z * c - y * s) / rad);
    out.depth = z;
    return out;
  }
  return { lat, lng, cx, cy, r, project, pick };
}
