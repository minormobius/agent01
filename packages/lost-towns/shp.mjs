// Just enough to read polygon shapefiles: outlines and their table. No dependencies.
import fs from 'node:fs';
export function shapes(base) {
  const d = fs.readFileSync(base + '.dbf'), n = d.readUInt32LE(4), head = d.readUInt16LE(8), len = d.readUInt16LE(10), F = []; let o = 1;
  for (let p = 32; d[p] !== 13; p += 32) { const size = d[p + 16]; F.push([d.toString('latin1', p, p + 11).replace(/\0.*$/, ''), o, size]); o += size; }
  const s = fs.readFileSync(base + '.shp'), out = []; let p = 100;
  for (let i = 0; i < n; i++) {
    const size = s.readUInt32BE(p + 4) * 2, q = p + 8, type = s.readInt32LE(q), r = { rings: [] }; p += 8 + size;
    for (const [k, at, w] of F) r[k] = d.toString('utf8', head + i * len + at, head + i * len + at + w).trim();
    if (type % 10 === 5) { const parts = s.readInt32LE(q + 36), pts = s.readInt32LE(q + 40), st = [...Array(parts)].map((_, j) => s.readInt32LE(q + 44 + 4 * j)).concat(pts); for (let j = 0; j < parts; j++) { const ring = []; for (let k = st[j]; k < st[j + 1]; k++) { const a = q + 44 + 4 * parts + 16 * k; ring.push([s.readDoubleLE(a), s.readDoubleLE(a + 8)]); } r.rings.push(ring); }
      const all = r.rings.flat(); r.at = [0, 1].map((z) => (Math.min(...all.map((v) => v[z])) + Math.max(...all.map((v) => v[z]))) / 2); }
    out.push(r);
  }
  return out;
}
