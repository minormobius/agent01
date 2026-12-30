import { random, clamp, terrain } from './world.mjs';

let model, seed, driving;
const rings = [];
// On a fast traverse keep the unfiltered survey heights in a circular
// buffer per level. Only the rows and columns entering the grid are new.
function rollingGrid(level, width, step, x0, z0) {
  const grid = (rings[level] ??= { data: new Float32Array(width * width * 4) });
  const { data, left, top } = grid;
  grid.left = x0;
  grid.top = z0;
  const wrap = (v) => (((v / step) % width) + width) % width;
  const detail = {};
  return (x, z, vertex, k) => {
    const slot = 4 * (wrap(x) + width * wrap(z));
    if (!(x >= left && z >= top && x < left + step * width && z < top + step * width)) {
      data[slot] = model.ground(x, z, detail);
      const active = model.ice && detail.weight;
      data[slot + 1] = active ? -1 - detail.damage : 0;
      data[slot + 2] = active ? detail.u : 0;
      data[slot + 3] = active ? detail.v : 0;
    }
    vertex[k + 1] = data[slot];
    vertex[k + 7] = data[slot + 1];
    vertex[k + 8] = data[slot + 2];
    vertex[k + 9] = data[slot + 3];
  };
}
// Index small contiguous tiles in the truck. Bound the finished, stitched
// geometry so even a steep ridge crossing a view edge stays in the draw.
function connect(vertex, levels, side, stride) {
  const width = side + 1,
    per = width * width;
  const tile = driving ? 8 : side;
  const count = (side * side + (levels - 1) * side * side * 0.75) * 6;
  const indices = driving ? new Uint16Array(count) : new Uint32Array(count);
  const tiles = new Float32Array(driving ? levels * (side / tile) ** 2 * 8 : 0);
  let idx = 0,
    cursor = 0;
  for (let level = 0; level < levels; level++) {
    const base = level * per,
      start = base * stride;
    const step = (driving ? 1 : 0.5) * 2 ** level;
    const left = level ? (vertex[start - per * stride] - vertex[start]) / step : 0;
    const top = level ? (vertex[start - per * stride + 2] - vertex[start + 2]) / step : 0;
    for (let row = 0; row < side; row += tile)
      for (let col = 0; col < side; col += tile) {
        const first = idx;
        for (let j = row; j < row + tile; j++)
          for (let i = col; i < col + tile; i++) {
            if (level && i >= left && j >= top && i < left + side / 2 && j < top + side / 2) continue;
            const a = base + j * width + i;
            indices[idx++] = a;
            indices[idx++] = a + width;
            indices[idx++] = a + 1;
            indices[idx++] = a + 1;
            indices[idx++] = a + width;
            indices[idx++] = a + width + 1;
          }
        if (!driving || first === idx) continue;
        let low = Infinity,
          high = -Infinity;
        for (let j = row; j <= row + tile; j++)
          for (let i = col; i <= col + tile; i++) {
            const y = vertex[(base + j * width + i) * stride + 1];
            low = Math.min(low, y);
            high = Math.max(high, y);
          }
        tiles[cursor++] = first;
        tiles[cursor++] = idx;
        tiles[cursor++] = vertex[start] + col * step;
        tiles[cursor++] = low;
        tiles[cursor++] = vertex[start + 2] + row * step;
        tiles[cursor++] = vertex[start] + (col + tile) * step;
        tiles[cursor++] = high;
        tiles[cursor++] = vertex[start + 2] + (row + tile) * step;
      }
  }
  return { indices, tiles: tiles.subarray(0, cursor) };
}
// Nested grids. Inner spacing is 0.5 m on foot, 1 m driving. Every second point
// lies on the next ring, and odd boundary radii are linearly stitched.
// Absolute grid coordinates keep the detail stationary when moving.
function build(cx, cz) {
  const side = driving ? 64 : 120,
    half = side / 2,
    width = side + 1,
    levels = 11;
  const detail = {};
  const stride = 10,
    per = width * width;
  const vertex = new Float32Array(levels * per * stride);
  let lastX, lastZ;
  for (let level = 0; level < levels; level++) {
    const step = (driving ? 1 : 0.5) * 2 ** level;
    const x0 = (2 * Math.round(cx / (2 * step)) - half) * step;
    const z0 = (2 * Math.round(cz / (2 * step)) - half) * step;
    const reuse = driving && rollingGrid(level, width, step, x0, z0);
    const base = level * per,
      off = base * stride;
    const at = (i, j) => off + (j * width + i) * stride;
    const hole = (x, z) =>
      level > 0 && x >= lastX && x < lastX + half * step && z >= lastZ && z < lastZ + half * step;
    for (let j = 0; j <= side; j++) {
      for (let i = 0; i <= side; i++) {
        const x = x0 + i * step,
          z = z0 + j * step;
        if (!driving && hole(x - 2 * step, z - 2 * step) && hole(x + step, z + step)) continue;
        const k = at(i, j);
        vertex[k] = x;
        if (reuse) reuse(x, z, vertex, k);
        else {
          vertex[k + 1] = model.ground(x, z, detail);
          if (model.ice && detail.weight) {
            vertex[k + 7] = -1 - detail.damage;
            vertex[k + 8] = detail.u;
            vertex[k + 9] = detail.v;
          }
        }
        vertex[k + 2] = z;
      }
    }
    const h = (i, j) => vertex[at(i, j) + 1];
    // Suppress sawtooth silhouettes where the width of a fault is less
    // than a cell. Filter only the distant render mesh, never the survey.
    if (step >= 2) {
      const weight = step === 2 ? 0.45 : 1;
      const tmp = new Float32Array(per);
      for (let j = 0; j <= side; j++)
        for (let i = 1; i < side; i++)
          tmp[j * width + i] = (h(i - 1, j) + 2 * h(i, j) + h(i + 1, j)) * 0.25;
      for (let j = 1; j < side; j++)
        for (let i = 1; i < side; i++) {
          const k = j * width + i;
          vertex[at(i, j) + 1] =
            (1 - weight) * h(i, j) + weight * (tmp[k - width] + 2 * tmp[k] + tmp[k + width]) * 0.25;
        }
    }
    for (let j = 0; j <= side; j++)
      for (let i = 0; i <= side; i++) {
        const k = at(i, j);
        const a = h(Math.max(i - 1, 0), j),
          b = h(Math.min(i + 1, side), j);
        const c = h(i, Math.max(j - 1, 0)),
          d = h(i, Math.min(j + 1, side));
        const vx = (a - b) / (step * (i && i < side ? 2 : 1)),
          vz = (c - d) / (step * (j && j < side ? 2 : 1));
        const inv = 1 / Math.sqrt(vx * vx + 1 + vz * vz);
        vertex[k + 3] = vx * inv;
        vertex[k + 4] = inv;
        vertex[k + 5] = vz * inv;
        vertex[k + 6] = clamp(1 - (0.6 * (a + b + c + d - 4 * h(i, j))) / step, 0.32, 1.1);
      }
    // Match heights and normals on both sides of the transition. An
    // odd fine vertex splits an edge of the next coarser triangle.
    if (level) {
      function stitch(i, j) {
        const src = at((lastX - x0) / step + Math.floor(i / 2), (lastZ - z0) / step + Math.floor(j / 2));
        const end = src + stride * ((i % 2) + width * (j % 2)),
          dest = at(i, j) - per * stride;
        for (const k of [1, 3, 4, 5, 6]) vertex[dest + k] = (vertex[src + k] + vertex[end + k]) * 0.5;
      }
      for (let i = 0; i <= side; i++)
        for (const j of [0, side]) {
          stitch(i, j);
          stitch(j, i);
        }
    }
    lastX = x0;
    lastZ = z0;
  }
  // Scattered tabular breccia. A chipped upper face and irregular bevel are
  // separate from the much darker sides. Cluster density follows terrain.
  const shards = [],
    obstacles = [];
  function tri(a, b, c, shade, type) {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    let x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    const d = Math.hypot(x, y, z) || 1;
    for (const p of [a, b, c]) shards.push(...p, x / d, y / d, z / d, shade, type);
  }
  function block(x, z, r, rand, axis) {
    const y = model.ground(x, z) - 0.16 * r;
    const angle = axis == null ? rand() * 6.28 : axis + (rand() - 0.5) * 0.65,
      cs = Math.cos(angle),
      sn = Math.sin(angle);
    const top = 0.39 + rand() * 0.74,
      ratio = 0.36 + rand() * 0.58;
    const tx = (rand() - 0.5) * 0.78,
      tz = (rand() - 0.5) * 0.64;
    const n = 4 + Math.floor(rand() * 4),
      corners = [],
      shade = 0.7 + rand() * 0.3;
    for (let k = 0; k < n; k++) {
      const theta = ((k + 0.5 * rand()) * Math.PI * 2) / n;
      const a = Math.cos(theta) * (0.78 + rand() * 0.4),
        b = Math.sin(theta) * ratio * (0.78 + rand() * 0.4);
      const dx = (a * cs - b * sn) * r,
        dz = (a * sn + b * cs) * r;
      const up = top * r + dx * tx + dz * tz;
      const inset = 0.57 + 0.35 * rand();
      corners.push([
        [x + dx * 1.14, y - r * 0.49, z + dz * 1.14],
        [x + dx, y + up * (0.44 + rand() * 0.43), z + dz],
        [x + dx * inset, y + up + r * 0.05 * rand(), z + dz * inset],
      ]);
    }
    // Retain a small set of collision envelopes around the walker.
    if (r > 0.48 && Math.hypot(x - cx, z - cz) < 42) {
      const peak = Math.max(y + r * (top + 0.08), ...corners.map((c) => c[2][1]));
      obstacles.push(x, z, r, peak);
    }
    for (let i = 0; i < n; i++) {
      const p = corners[i],
        q = corners[(i + 1) % n];
      for (let j = 0; j < 2; j++) {
        tri(p[j], q[j + 1], q[j], shade, 1);
        tri(p[j], p[j + 1], q[j + 1], shade, 1);
      }
      tri(p[2], [x, y + r * (top + 0.08), z], q[2], shade, 2);
    }
  }
  if (!driving)
    for (const [size, reach] of [
      [0.48, 15],
      [1.75, 31],
      [6, 75],
      [21, 200],
      [64, 560],
    ]) {
      for (let i = Math.floor((cx - reach) / size); i <= (cx + reach) / size; i++) {
        for (let j = Math.floor((cz - reach) / size); j <= (cz + reach) / size; j++) {
          let k = Math.round(size * 15431) + seed * 631;
          const rand = () => random(i, j, ++k);
          const x = (i + rand()) * size,
            z = (j + rand()) * size;
          const density =
            0.05 + 0.53 * random(Math.floor(x / (size * 5)), Math.floor(z / (size * 5)), seed + 33) ** 3;
          const ice = model.ice?.(...model.frame.coords(x, z));
          const amount = ice?.weight ? 0.05 + 1.3 * ice.damage ** 2 : model.strength;
          if (rand() > density * amount) continue;
          const fade = clamp(4 * (1 - Math.hypot(cx - x, cz - z) / reach));
          const r = fade * (0.055 + 0.43 * rand() ** 2) * size * Math.min(1, (4 / size) ** 0.4);
          if (r > 0.02) block(x, z, r, rand, ice?.weight ? ice.angle : null);
        }
      }
    }
  return {
    vertex,
    obstacles,
    ...connect(vertex, levels, side, stride),
    pieces: new Float32Array(shards),
    cx,
    cz,
  };
}

self.onmessage = ({ data }) => {
  const { origin, site, x, z, style } = data;
  if (origin) {
    rings.length = 0;
    driving = !!data.driving;
    seed = data.seed;
    model = terrain(origin, site, seed, style, data.plates);
  }
  const result = build(x, z);
  result.reset = !!origin;
  self.postMessage(result, [
    result.vertex.buffer,
    result.indices.buffer,
    result.tiles.buffer,
    result.pieces.buffer,
  ]);
};
