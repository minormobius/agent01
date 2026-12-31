// Three programs: the sheet, ribbons that lie on it (water, the ant's track), and nothing else. Each triangle is one instance: it grows out of its first corner.
const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform mat4 uView; uniform vec3 uEye; uniform vec4 uCut; uniform float uSlab; uniform float uFog; uniform vec3 uSky; uniform vec2 uDeep;                 // fog for the ant; how far the ball begins and ends for the eye outside`;

export const SHEET_V = COMMON + `
layout(location=0) in vec3 aM; layout(location=1) in vec3 aA; layout(location=2) in vec3 aB; layout(location=3) in uvec3 aShade; layout(location=4) in uvec4 aInfo; layout(location=5) in float aFlow;
uniform float uGrow;                                   // layers so far, with a fraction while one grows
out vec3 vP; out vec3 vW; out vec2 vAir; flat out vec3 vN; flat out vec3 vCorner; flat out float vRing; flat out float vFlow; flat out uint vRim; flat out float vHome;
float corner(float ring, bool closed) {                // 0 closed, 1 not decided yet, 2 left behind; more for a moment after it was
  float t = uGrow - ring - 1.0; if (t < -0.25) return 1.0; if (closed) return 0.0; return 2.0 + exp(-3.0 * max(t + 0.25, 0.0)); }
void main() {
  float ring = float(aInfo.x), born = ring + float(aInfo.z) / 255.0 * 0.62, t = clamp((uGrow - born) / 0.38, 0.0, 1.0); t = 1.0 - (1.0 - t) * (1.0 - t) * (1.0 - t);
  int k = gl_VertexID; vec3 p = k == 0 ? aM : mix(aM, k == 1 ? aA : aB, t); vP = p; vW = vec3(k == 0, k == 1, k == 2); vN = normalize(cross(aA - aM, aB - aM));
  uint s = aShade[k]; vAir = vec2(float(s & 15u), float(s >> 4)) / 15.0; vRing = ring; vFlow = aFlow; vRim = aInfo.y >> 4; vHome = gl_InstanceID == 0 ? 1.0 : 0.0; uint f = aInfo.y;
  vCorner = vec3(corner(ring, true), corner(ring + float(f & 1u), (f & 2u) != 0u), corner(ring + float((f >> 2) & 1u), (f & 8u) != 0u));
  gl_Position = t <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : uView * vec4(p, 1.0);
}`;

export const SHEET_F = COMMON + `
in vec3 vP; in vec3 vW; in vec2 vAir; flat in vec3 vN; flat in vec3 vCorner; flat in float vRing; flat in float vFlow; flat in uint vRim; flat in float vHome; out vec4 o;
uniform int uLook;                                     // 0 rings, 1 water, 2 only the left behind
uniform float uAnt, uDots, uRadius; uniform vec3 uKey;
vec3 ringColour(float r) {
  if (r < 7.0) return mix(vec3(0.16, 0.42, 0.52), vec3(0.36, 0.74, 0.78), r / 6.0);                                             // the seven whole layers
  float t = clamp((r - 7.0) / 12.0, 0.0, 1.0); return t < 0.5 ? mix(vec3(0.60, 0.34, 0.52), vec3(0.86, 0.52, 0.38), t * 2.0)   : mix(vec3(0.86, 0.52, 0.38), vec3(0.97, 0.88, 0.68), t * 2.0 - 1.0); }
void main() {
  float d = dot(uCut.xyz, vP) - uCut.w, px = fwidth(d); if (d > 0.0 || d < -uSlab) discard;
  vec3 e = uEye - vP; float far = length(e); e /= far; bool above = dot(vN, e) > 0.0; vec3 n = above ? vN : -vN; float air = above ? vAir.x : vAir.y; air = mix(air, 1.0, 0.12);
  vec3 base = uLook == 1 ? mix(vec3(0.10, 0.12, 0.17), vec3(0.16, 0.24, 0.33), vFlow) : ringColour(vRing); if (uLook == 1 && uAnt > 0.5) base = ringColour(vRing) * 0.42 + vec3(0.0, 0.02, 0.05); if (!above) base = mix(base * 0.78, vec3(dot(base, vec3(0.33))), 0.25);
  if (vHome > 0.5) base = vec3(1.0, 0.86, 0.42);
  // lines along the sides, thicker and brighter where the sheet ends
  vec3 h = vW * 0.8660254, wide = fwidth(h); vec3 side = vec3(h.z, h.x, h.y), sw = vec3(wide.z, wide.x, wide.y); float fine = 1.0 - smoothstep(0.10, 0.35, max(wide.x, max(wide.y, wide.z)));
  float line = 0.0, rim = 0.0; for (int k = 0; k < 3; k++) { bool edge = ((vRim >> uint(k)) & 1u) != 0u; float w = max(edge ? 0.016 : 0.007, sw[k] * 0.9), l = 1.0 - smoothstep(w * 0.6, w * 1.3, side[k]); if (edge) rim = max(rim, l); else line = max(line, l); }
  base *= 1.0 - 0.5 * line * fine; if (uAnt > 0.5) base = mix(base, vec3(1.0, 0.93, 0.80), rim * 0.75);
  if (uAnt > 0.5) for (int k = 0; k < 2; k++) { float m = k == 0 ? 4.0 : 16.0; vec3 g = vW * m, fw = fwidth(g); g = abs(fract(g + 0.5) - 0.5); vec3 l = 1.0 - smoothstep(vec3(0.0), max(fw * 1.4, vec3(k == 0 ? 0.018 : 0.03)), g); float thin = 1.0 - smoothstep(0.12, 0.45, max(fw.x, max(fw.y, fw.z))); base *= 1.0 - (k == 0 ? 0.16 : 0.09) * thin * max(l.x, max(l.y, l.z)); }   // a lattice on the ground, to see how far one has come
  // a spot at every corner that was left behind
  float hit = 0.0, glow = 0.0; vec3 spot = vec3(0.0); for (int k = 0; k < 3; k++) { float a = vW[(k + 1) % 3], b = vW[(k + 2) % 3], q = sqrt(a * a + b * b + a * b), c = vCorner[k]; if (c < 0.5) continue; bool left = c > 1.5; float r = left ? (uLook == 2 ? 0.17 : 0.10) + 0.16 * (c - 2.0) : 0.05, s = 1.0 - smoothstep(r - max(fwidth(q), 0.004), r, q); if (!left && uLook == 2) continue; if (s > hit) { hit = s; spot = left ? vec3(0.93, 0.13, 0.27) : vec3(0.95); glow = left ? 0.30 + 0.9 * (c - 2.0) : 0.35; } }
  if (uLook == 2) { if (hit < 0.5) discard; } hit *= uDots; base = mix(base, spot, hit);
  vec3 c; if (uAnt > 0.5) {
    float lamp = max(dot(n, e), 0.0) * 0.75 + 0.25, near = 1.0 / (1.0 + far * far * 1.1), sun = smoothstep(uRadius - 4.5, uRadius + 0.5, length(vP)); sun *= 0.35 + 0.65 * max(dot(n, uKey), 0.0);
    c = base * (air * (0.16 + 1.0 * sun) + lamp * near * (0.35 + 0.65 * air)); c = mix(uSky * (0.4 + 0.6 * air), c, exp(-far * uFog));
  } else { float key = max(dot(n, uKey), 0.0), fill = max(dot(n, e), 0.0); c = base * air * (0.50 + 0.68 * key + 0.34 * fill); float back = clamp((far - uDeep.x) / uDeep.y, 0.0, 1.0); c = mix(c, uSky, back * (uLook == 2 ? 0.92 : 0.35)); }
  c += spot * hit * glow; if (vHome > 0.5) c += vec3(0.30, 0.22, 0.05);
  if (uCut.w < 90.0) c = mix(c, uLook == 1 ? vec3(0.45, 0.55, 0.65) : min(ringColour(vRing) * 1.25 + 0.16, 1.0), 1.0 - smoothstep(0.5 * px, 1.4 * px, -d));    // the cut itself
  o = vec4(pow(c, vec3(0.88)), 1.0);
}`;

export const RIBBON_V = COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aQ; layout(location=2) in vec3 aN; layout(location=3) in vec4 aS;
uniform float uWide, uLift; uniform vec2 uPixel; out vec4 vS; out float vAcross; out vec3 vP;
void main() {
  float end = float(gl_VertexID & 1), side = gl_VertexID > 1 ? 1.0 : -1.0; vec3 d = aQ - aP; float l = length(d); d /= l; vec3 p = mix(aP, aQ, end); vec3 across = cross(aN, d);
  float w = max(uWide, uPixel.x * distance(uEye, p)); vAcross = side; p += across * side * w * 0.5 + aN * (dot(aN, uEye - p) > 0.0 ? uLift : -uLift); vP = p; vS = vec4(aS.x + end * l, aS.yzw); gl_Position = uView * vec4(p, 1.0);
}`;

export const RIBBON_F = COMMON + `
in vec4 vS; in float vAcross; in vec3 vP; out vec4 o; uniform float uTime, uAnt; uniform vec3 uPlain;
void main() {
  float cut = dot(uCut.xyz, vP) - uCut.w; if (cut > 0.0 || cut < -uSlab) discard; float edge = 1.0 - vAcross * vAcross, far = distance(uEye, vP);
  if (uPlain.x >= 0.0) { o = vec4(uPlain * edge, 0.0); return; }
  bool home = vS.w > 1.5; float str = home ? vS.w - 2.0 : vS.w, gap = home ? 7.0 : 2.4, ends = smoothstep(0.0, 0.9, vS.x) * smoothstep(0.0, 0.9, vS.y - vS.x), u = fract(((home ? 2.6 : 1.0) * uTime - vS.x) / gap + vS.z), comet = exp(-5.0 * u) * smoothstep(0.0, 0.02, u);
  vec3 slow = uAnt > 0.5 ? vec3(0.14, 0.50, 0.95) : vec3(0.10, 0.30, 0.80), mid = vec3(0.16, 0.74, 0.88), fast = vec3(0.9, 0.98, 0.95), c = str < 0.5 ? mix(slow, mid, str * 2.0) : mix(mid, fast, str * 2.0 - 1.0);
  if (home) c = mix(vec3(0.85, 0.38, 0.10), vec3(1.0, 0.80, 0.42), str) * 1.2; float seen = uAnt > 0.5 ? exp(-far * uFog) : 1.0 - 0.85 * clamp((far - uDeep.x) / uDeep.y, 0.0, 1.0);
  o = vec4(c * edge * ends * seen * (home ? 0.015 + 0.62 * comet : uAnt > 0.5 ? 0.20 + 1.25 * comet : 0.12 + 1.0 * comet), 0.0);
}`;
