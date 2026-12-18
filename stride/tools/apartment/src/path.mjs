// A disc on a 2 cm grid. Each chosen segment is also checked at <= 1 cm.
export const stops = {
  Kitchen: [1.36, 1.64],
  Window: [6.1, 1.46],
  Sofa: [3.58, 1.24],
  Dining: [3.52, 1.98],
  Entry: [2.56, 0.72],
};
const W = 6.76,
  H = 3.26,
  nx = 339,
  ny = 164,
  N = nx * ny;
const xy = (i) => [(i % nx) / 50, Math.floor(i / nx) / 50];
const key = ([x, y]) => Math.round(x * 50) + nx * Math.round(y * 50);
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function obstacles(obj, shift) {
  const items = obj
    .filter((o) => o.c[2] - o.d[2] / 2 < 1.35)
    .map((o) => [
      o.c[0],
      o.c[1] + (o.id === 16 ? shift : 0),
      o.d[0] / 2,
      o.d[1] / 2,
      (o.angle * Math.PI) / 180,
    ]);
  items.push(
    [1.36, 0.96, 0.27, 0.155, 0],
    [0.905, 0.413, 0.905, 0.413, 0],
    [2.085, 0.433, 0.48, 0.043, -0.82],
    [2.97, 0.072, 0.61, 0.072, 0],
    [6.59, 0.221, 0.136, 0.149, 0],
  );
  return items.map(([x, y, h, v, a]) => ({ x, y, h, v, c: Math.cos(a), s: Math.sin(a) }));
}
export function space(obs) {
  function radius(x, y) {
    let r = Math.min(x, y, W - x, H - y),
      d = r * r;
    for (const a of obs) {
      const dx = x - a.x,
        dy = y - a.y;
      const p = Math.max(0, Math.abs(dx * a.c + dy * a.s) - a.h);
      const q = Math.max(0, Math.abs(dy * a.c - dx * a.s) - a.v);
      d = Math.min(d, p * p + q * q);
    }
    return r < 0 ? 0 : Math.sqrt(d);
  }
  const field = new Float32Array(N),
    list = new Int32Array(N),
    prev = new Int32Array(N);
  for (let i = 0; i < N; i++) field[i] = radius(...xy(i));
  function plan(a, b) {
    const start = key(a),
      end = key(b);
    if (a.concat(b).some((v, i) => v <= 0 || v >= [W, H][i % 2]) || start === end) return null;
    function trace(cm) {
      // 10 mm reserve at grid points covers the middle of each orthogonal edge.
      const r = cm / 200 + 0.01001;
      if (field[start] < r || field[end] < r) return false;
      list[0] = start;
      prev.fill(-1);
      prev[start] = start;
      let i = 0,
        count = 1;
      while (i < count) {
        const id = list[i++];
        if (id === end) return true;
        for (let k = 0; k < 4; k++) {
          const j = id + (k === 0 ? 1 : k === 1 ? -1 : k === 2 ? nx : -nx);
          if (prev[j] === -1 && field[j] >= r) {
            list[count++] = j;
            prev[j] = id;
          }
        }
      }
      return false;
    }
    let lo = 0,
      hi = Math.floor(200 * Math.min(field[start], field[end])) + 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (trace(mid)) lo = mid;
      else hi = mid;
    }
    if (!lo || !trace(lo)) return null;
    const raw = [xy(end)];
    for (let i = prev[end]; i !== start; i = prev[i]) raw.push(xy(i));
    raw.push(xy(start));
    raw.reverse();
    const line = (a, b) => {
      let best = 1e9,
        pos;
      let n = Math.ceil(distance(a, b) * 100);
      for (let j = 0; j <= n; j++) {
        let x = a[0] + ((b[0] - a[0]) * j) / n,
          y = a[1] + ((b[1] - a[1]) * j) / n;
        const c = radius(x, y);
        if (c < lo / 200 + 0.005) return null;
        if (c < best) {
          best = c;
          pos = [x, y];
        }
      }
      return { best, pos };
    };
    let i = 0,
      pinch,
      clear = 1e9,
      length = 0;
    const points = [raw[0]],
      along = [0];
    while (i < raw.length - 1) {
      let j = raw.length - 1,
        res;
      while (j > i && !(res = line(raw[i], raw[j]))) j--;
      if (j <= i) throw Error("Invalid segment");
      if (res.best < clear) {
        clear = res.best;
        pinch = res.pos;
      }
      length += distance(raw[i], raw[j]);
      points.push(raw[j]);
      along.push(length);
      i = j;
    }
    return { points, along, length, limit: lo, pinch, clear };
  }
  return { plan, radius };
}
