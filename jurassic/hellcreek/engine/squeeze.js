// The meshes are two fifths smaller on the wire if like is stored beside like. A packed
// file (kansas/tools/clay.mjs, pack) is interleaved, which the graphics card wants and
// gzip does not: here every byte of the vertex gets its own run, written as the
// difference from the vertex before, and triangles as the step from the last index.
const zig = (v) => (v << 1) ^ (v >> 31), zag = (v) => (v >>> 1) ^ -(v & 1);
const meshes = (buf) => { const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), n = dv.getUint32(4, true); return { base: 8 + n, head: JSON.parse(new TextDecoder().decode(buf.subarray(8, 8 + n))) }; };
const walk = (buf, go) => { const { base, head } = meshes(buf), out = new Uint8Array(buf.length); out.set(buf.subarray(0, base)); out[3] = buf[3] === 89 ? 83 : 89; for (const m of Object.values(head)) go(m, base, out); return out; };

/** packed (CLAY) → squeezed (CLAS), the same length, and much better fed to gzip. */
export const squeeze = (buf) => walk(buf, (m, base, out) => {
  const s = new DataView(buf.buffer, buf.byteOffset), n = m.verts, v = base + m.v, t = base + m.i; let o = v;
  for (let c = 0; c < 6; c += 2) { let p = 0; for (let i = 0; i < n; i++) { const q = s.getInt16(v + i * 24 + c, true), z = zig(((q - p) << 16) >> 16) & 65535; p = q; out[o + i] = z >> 8; out[o + n + i] = z & 255; } o += 2 * n; }
  for (let c = 6; c < 24; c++) { let p = 0; for (let i = 0; i < n; i++) { const q = buf[v + i * 24 + c]; out[o + i] = c < 11 || c > 19 ? zig(((q - p) << 24) >> 24) & 255 : q; p = q; } o += n; }
  const k = m.tris * 3, w = m.big ? 4 : 2; let p = 0; for (let i = 0; i < k; i++) { const q = m.big ? s.getUint32(t + i * 4, true) : s.getUint16(t + i * 2, true), z = m.big ? zig(q - p) : zig(((q - p) << 16) >> 16) & 65535; p = q; for (let b = 0; b < w; b++) out[t + k * b + i] = (z >>> (8 * (w - 1 - b))) & 255; }
});
/** squeezed → packed, byte for byte. */
export const unsqueeze = (buf) => walk(buf, (m, base, out) => {
  const d = new DataView(out.buffer), n = m.verts, v = base + m.v, t = base + m.i; let o = v;
  for (let c = 0; c < 6; c += 2) { let p = 0; for (let i = 0; i < n; i++) { p = ((p + zag((buf[o + i] << 8) | buf[o + n + i])) << 16) >> 16; d.setInt16(v + i * 24 + c, p, true); } o += 2 * n; }
  for (let c = 6; c < 24; c++) { let p = 0; for (let i = 0; i < n; i++) { const q = buf[o + i]; out[v + i * 24 + c] = p = c < 11 || c > 19 ? (p + zag(q)) & 255 : q; } o += n; }
  const k = m.tris * 3, w = m.big ? 4 : 2; let p = 0; for (let i = 0; i < k; i++) { let z = 0; for (let b = 0; b < w; b++) z = (z << 8) | buf[t + k * b + i]; p = m.big ? p + zag(z) : (p + zag(z)) & 65535; m.big ? d.setUint32(t + i * 4, p, true) : d.setUint16(t + i * 2, p, true); }
});
