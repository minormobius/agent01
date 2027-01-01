// The sea and the sky as numbers: the swell, the floor, the rising air. Each is
// written once here for the simulation and once in GLSL for the picture, from
// the same table, so a hull floats where the water is drawn.
import { clamp, smooth, hash2 } from '../../dilophosaurus/engine/math.js';

// [direction x, direction z, wavelength m, height m, phase]
export const WAVES = [[.92, .39, 46, .42, 0], [.72, -.69, 31, .26, 1.3], [.99, -.12, 19, .15, 2.1], [.35, .94, 12.5, .085, 4.0], [-.45, .89, 7.3, .045, .7]].map(([x, z, L, a, p]) => { const k = 2 * Math.PI / L; return { kx: x * k, kz: z * k, w: Math.sqrt(9.81 * k), a, p }; });
/** Height of the sea surface. */
export const swell = (x, z, t) => { let h = 0; for (const w of WAVES) h += w.a * Math.sin(x * w.kx + z * w.kz - w.w * t + w.p); return h; };

// The real floor lay under 150 to 300 m of water (Hattin 1982). Ours is brought
// up to where a breath will reach it. It really was this flat.
export const FLOOR = -62;
export const bed = (x, z) => FLOOR + 1.1 * Math.sin(x * .021 + 1.7 * Math.sin(z * .013)) + .7 * Math.sin(z * .034 + x * .011) + .22 * Math.sin(x * .17) * Math.sin(z * .15);

const F = (n) => (Number.isInteger(n) ? n + '.' : n.toPrecision(7));
export const SEA_GLSL = `
float swell(vec2 p){ float h=0.; ${WAVES.map((w) => `h+=${F(w.a)}*sin(dot(p,vec2(${F(w.kx)},${F(w.kz)}))-${F(w.w)}*uTime+${F(w.p)});`).join(' ')} return h; }
vec2 slope(vec2 p){ vec2 g=vec2(0.); float c; ${WAVES.map((w) => `c=${F(w.a)}*cos(dot(p,vec2(${F(w.kx)},${F(w.kz)}))-${F(w.w)}*uTime+${F(w.p)}); g+=c*vec2(${F(w.kx)},${F(w.kz)});`).join(' ')} return g; }
// the same slope, leaving out any wave finer than the pixel looking at it
vec2 slopeF(vec2 p,vec2 a,vec2 b){ vec2 g=vec2(0.),k; float c,w; ${WAVES.map((w) => `k=vec2(${F(w.kx)},${F(w.kz)}); w=1.-smoothstep(.7,2.3,abs(dot(k,a))+abs(dot(k,b))); c=w*${F(w.a)}*cos(dot(p,k)-${F(w.w)}*uTime+${F(w.p)}); g+=c*k;`).join(' ')} return g; }
float bed(vec2 p){ return ${F(FLOOR)}+1.1*sin(p.x*.021+1.7*sin(p.y*.013))+.7*sin(p.y*.034+p.x*.011)+.22*sin(p.x*.17)*sin(p.y*.15); }
`;

// ---------------------------------------------------------------- rising air
// One thermal to a square, drifting and fading, with a cumulus on top: the cloud
// is how you find it. Strengths are of the size measured under trade-wind cumulus.
export const CELL = 430, BASE = 190;
const TH = new Map();
/** The thermals around a point: { x, z, r, up, age, id }. */
export function thermals(x, z, t, reach = 1) {
  const out = [], ci = Math.floor(x / CELL), cj = Math.floor(z / CELL);
  for (let i = ci - reach; i <= ci + reach; i++) for (let j = cj - reach; j <= cj + reach; j++) {
    const id = i * 73856093 ^ j * 19349663; let c = TH.get(id);
    if (!c) { const r = (q) => hash2(i * 1.37 + q * 7.1, j * 1.91 - q * 3.3); c = { ox: .22 + .56 * r(1), oz: .22 + .56 * r(2), r: 46 + 34 * r(3), up: 2.9 + 1.9 * r(4), per: 260 + 160 * r(5), ph: r(6), s: r(7), id }; if (TH.size > 900) TH.clear(); TH.set(id, c); }
    const a = (t / c.per + c.ph) % 1, life = smooth(0, .14, a) * smooth(1, .80, a); if (life <= .02) continue;
    out.push({ x: (i + c.ox) * CELL + Math.sin(t * .004 + c.s * 9) * 24, z: (j + c.oz) * CELL + Math.cos(t * .005 + c.s * 5) * 24, r: c.r, up: c.up * life, life, s: c.s, id: c.id });
  }
  return out;
}
/** Vertical speed of the air at a point, m/s. */
export function lift(x, y, z, t) {
  let w = -.10; for (const c of thermals(x, z, t)) { const d = Math.hypot(x - c.x, z - c.z) / c.r; if (d > 1.9) continue; w += c.up * Math.exp(-d * d * 1.5) * smooth(2, 26, y) * smooth(BASE + 14, BASE - 22, y) - .35 * Math.exp(-((d - 1.45) ** 2) * 9) * c.life; }
  const s = clamp(y / 5, 0, 1); return w + .22 * Math.exp(-s * 3);                       // a cushion of air over the swell
}
