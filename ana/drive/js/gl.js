// DRIVE's renderer: WebGL2, one sun with a shadow map, the sky, the ground (the city's paving computed per pixel from
// its districts' grids, the land round it from fly.js), and the sliced buildings and cars (scene.js meshes). Every
// position arrives as (x, y, h) in the slicing plane and is bent onto the planet here, in `world` (scene.js's twin).
import { STRIDE } from './scene.js';

const COMMON = `
uniform float uR0, uK;
vec3 worldOf(vec3 a) { vec3 d = normalize(vec3(a.x / uR0, uK, a.y / uR0)); return d * (uR0 + a.z); }
`;
const LIGHT = `
uniform vec3 uSun, uSunCol, uSky, uHaze, uCamUp, uCamDir;
uniform float uNight, uFogK;
uniform highp sampler2DShadow uShadow;
in vec4 vL;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n21(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float shade() {
  vec3 p = vL.xyz / vL.w * 0.5 + 0.5;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. || p.z > 1.) return 1.;
  vec2 tx = 1. / vec2(textureSize(uShadow, 0)); float s = 0.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) s += texture(uShadow, vec3(p.xy + vec2(i, j) * tx * 1.2, p.z - 0.0009));
  return s / 9.;
}
vec3 skyAt(vec3 d) {
  float e = dot(d, uCamUp), sd = max(dot(d, uSun), 0.);
  vec3 c = mix(uHaze, uSky, smoothstep(-0.02, 0.45, e));
  c += uSunCol * (pow(sd, 6.) * 0.18 + pow(sd, 60.) * 0.25) * (1. - uNight);
  return c;
}
vec3 light(vec3 alb, vec3 n, vec3 up, float sh, float ao) {
  float dif = max(dot(n, uSun), 0.) * sh;
  vec3 amb = mix(uHaze * 0.7, mix(uSky, uHaze, 0.45) * 1.05, dot(n, up) * 0.5 + 0.5) * ao;
  return alb * (uSunCol * dif * 1.05 + amb * (0.45 + 0.55 * (1. - uNight)));
}
vec3 fog(vec3 c, vec3 rel) { float d = length(rel); return mix(skyAt(normalize(rel)), c, exp(-d * uFogK)); }
`;

const GEO_VS = `#version 300 es
in vec3 aPos; in vec3 aNrm; in vec2 aUV; in vec4 aMat;
uniform mat4 uVP, uLVP; uniform vec3 uCam; uniform float uBase;
${COMMON}
out vec3 vRel, vN, vUp; out vec2 vUV; out vec4 vMat; out vec4 vL; out float vNz;
void main() {
  vec3 w = worldOf(aPos + vec3(0., 0., uBase)); vec3 rel = w - uCam; vec3 up = normalize(w);
  vec3 tx = normalize(vec3(1, 0, 0) - up.x * up), tz = normalize(vec3(0, 0, 1) - up.z * up);
  vN = normalize(aNrm.x * tx + aNrm.y * tz + aNrm.z * up); vUp = up; vNz = aNrm.z;
  vRel = rel; vUV = aUV; vMat = aMat; vL = uLVP * vec4(rel + vN * 0.12, 1.);
  gl_Position = uVP * vec4(rel, 1.);
}`;
const GEO_FS = `#version 300 es
precision highp float;
in vec3 vRel, vN, vUp; in vec2 vUV; in vec4 vMat; in float vNz;
${LIGHT}
uniform vec3 uPaint[12];
out vec4 o;
// each style's materials, varied building to building by its seed (CORE⁴'s paint: a style is an era and a way of
// building, so it is a family of colours, not one)
vec3 styleCol(float s, float seed) {
  float k = fract(seed * 7.13);
  if (s < 8.5) return mix(mix(vec3(0.86, 0.74, 0.54), vec3(0.88, 0.66, 0.56), step(0.5, k)), vec3(0.9, 0.84, 0.68), step(0.8, k));   // village: ochre, pink, cream renders
  if (s < 9.5) return mix(vec3(0.7, 0.64, 0.53), vec3(0.6, 0.58, 0.55), k);                                                            // medieval: buff to grey stone
  if (s < 10.5) return k < 0.45 ? vec3(0.58, 0.27, 0.2) : k < 0.8 ? vec3(0.46, 0.27, 0.2) : vec3(0.78, 0.66, 0.44);                    // georgian: red, brown, yellow stock brick
  if (s < 11.5) return mix(vec3(0.88, 0.82, 0.68), vec3(0.84, 0.78, 0.66), k);                                                          // haussmann: cream ashlar
  if (s < 12.5) return mix(vec3(0.95, 0.93, 0.88), vec3(0.9, 0.86, 0.78), k);                                                           // villa: white render
  if (s < 13.5) return mix(vec3(0.68, 0.67, 0.64), vec3(0.56, 0.55, 0.53), k);                                                          // modern: concrete
  if (s < 14.5) return k < 0.4 ? vec3(0.42, 0.56, 0.64) : k < 0.7 ? vec3(0.4, 0.55, 0.5) : k < 0.88 ? vec3(0.5, 0.44, 0.36) : vec3(0.5, 0.52, 0.55);   // glass: blue, green, bronze, grey
  return mix(vec3(0.93, 0.91, 0.86), vec3(0.86, 0.84, 0.8), k);                                                                       // civic: pale ashlar, marble
}
vec3 roofCol(float s, vec2 p, float seed) {
  if (s < 9.5 || (s > 11.5 && s < 12.5)) return vec3(0.6, 0.3, 0.21) * (0.85 + 0.2 * n21(p * vec2(1.5, 6.)));     // clay tiles
  if (s < 10.5) return vec3(0.27, 0.29, 0.32) * (0.85 + 0.2 * n21(p * vec2(1.2, 5.)));                              // slate
  if (s < 11.5) return vec3(0.46, 0.52, 0.56) * (0.85 + 0.15 * n21(p * vec2(0.5, 4.)));                             // zinc
  return vec3(0.42, 0.41, 0.4) * (0.8 + 0.3 * n21(p * 0.8));                                                      // gravel, lead
}
void main() {
  vec3 n = normalize(vN), up = normalize(vUp), V = normalize(-vRel);
  float kind = vMat.w, sh = shade();
  vec3 col; float spec = 0.; vec3 emit = vec3(0); float refl = 0.;
  if (kind < 0.5) {
    float s = vMat.x, seed = vMat.y; int look = int(vMat.z + 0.5);
    bool ribbon = (look & 1) == 1, front = (look & 2) == 2; float age = float(look >> 2) / 63.;   // 0–315 years
    bool glass = s > 13.5 && s < 14.5, civic = s > 18.5;
    vec3 base = styleCol(s, seed) * (0.9 + 0.2 * seed);
    if (vNz > 0.5) {
      vec2 p = vUV; col = roofCol(s, p, seed);
      if (s > 12.5 && h21(floor(p / 6.) + seed) > 0.85) col = vec3(0.55, 0.57, 0.58);   // plant on the flat roofs
      col *= 1. - 0.25 * age * n21(p * 0.3);
      o = vec4(fog(light(col, n, up, sh, 1.), vRel), 1.); return;
    }
    // facades: storeys of 3.6 m, bays by style
    float st = 3.6, fl = floor(vUV.y / st), fy = vUV.y - fl * st;
    float bw = glass ? 1.6 : civic ? 4.2 : s > 12.5 ? 2.2 : s > 11.5 ? 4.6 : s > 10.5 ? 3.2 : s > 9.5 ? 3.0 : 3.4;
    float bx = floor(vUV.x / bw), fx = vUV.x - bx * bw;
    bool shop = front && fl < 0.5 && !glass && !civic && !(s > 11.5 && s < 12.5);
    bool win = false;
    if (shop) win = fx > 0.18 && fx < bw - 0.18 && fy > 0.2 && fy < 2.65;                     // a shop's window
    else if (glass) win = fx > 0.06 && fy > 0.35;
    else if (civic) win = fx > 1.3 && fx < 2.9 && fy > 0.7 && fy < 3.0 - 0.5 * pow(abs(fx - 2.1) / 0.8, 2.);   // tall, round-headed
    else if (s > 12.5) win = ribbon ? (fy > 0.95 && fy < 3.0 && fx > 0.05) : (fx > 0.35 && fx < bw - 0.35 && fy > 0.9 && fy < 2.9);
    else if (s > 11.5) win = fx > 1.4 && fx < 3.2 && fy > 0.9 && fy < 2.5;
    else if (fl < 0.5 && s > 10.5) win = fx > 0.3 && fx < bw - 0.3 && fy > 0.25 && fy < 3.1;
    else if (s > 10.5) win = fx > 1.0 && fx < 2.2 && fy > 0.7 && fy < 3.0;
    else if (s > 9.5) win = fx > 1.0 && fx < 2.0 && fy > 0.9 && fy < 2.7;
    else win = fx > 1.2 && fx < 2.2 && fy > 1.0 && fy < 2.3;
    float ao = 0.62 + 0.38 * smoothstep(0., 2.8, vUV.y);
    // far off, a bay is under a pixel or two: draw the facade's average instead of aliasing its grid
    float foot = length(vec2(fwidth(vUV.x), fwidth(vUV.y))), far = smoothstep(0.15 * bw, 0.45 * bw, foot);
    float share = glass ? 0.8 : shop ? 0.5 : 0.3;
    vec3 avg = mix(light(base * (1. - 0.21 * age) * (1. - 0.3 * age * exp(-vUV.y / 2.2)), n, up, sh, ao),
                   mix(vec3(0.06, 0.07, 0.09), skyAt(reflect(-V, n)), 0.35) * (0.35 + 0.65 * sh) + vec3(1., 0.78, 0.45) * 0.34 * uNight, share);
    if (far > 0.999) { o = vec4(fog(avg, vRel), 1.); return; }
    if (win) {
      float lit = step(0.55, h21(vec2(bx, fl) + seed * 17.)) * uNight;
      float fres = 0.15 + 0.85 * pow(1. - max(dot(n, V), 0.), 4.);
      vec3 inside = vec3(0.05, 0.06, 0.08) + 0.04 * h21(vec2(bx * 3., fl));
      if (shop) { inside = vec3(0.32, 0.27, 0.2) * (0.6 + 0.6 * h21(vec2(bx, seed))); lit = 1.; }     // shops are lit, and you see in
      col = mix(inside, skyAt(reflect(-V, n)), fres * (glass ? 0.9 : shop ? 0.35 : 0.6));
      spec = s > 12.5 ? 0.8 : 0.4;
      emit = lit * vec3(1., 0.78, 0.45) * (0.5 + 0.5 * h21(vec2(fl, bx))) * (shop ? 0.4 + 0.9 * uNight : 1.);
      vec3 c = col * (0.35 + 0.65 * sh) + emit;
      vec3 hl = reflect(-uSun, n); c += uSunCol * pow(max(dot(hl, V), 0.), 80.) * spec * sh;
      o = vec4(fog(mix(c, avg, far), vRel), 1.); return;
    }
    col = base * (0.94 + 0.12 * n21(vUV * vec2(0.7, 2.)));
    if (glass) col = mix(col, vec3(0.75, 0.78, 0.8), 0.6);                                    // mullions
    if (fy < 0.25 && s > 10.5 && s < 11.5) col *= 0.85;                                      // the stone's string course
    if (civic) { if (fx < 0.5 || fx > bw - 0.5) col *= 1.06; if (vUV.y < 1.0) col *= 0.82; }   // pilasters and a plinth
    if (shop && fy > 2.7 && fy < 3.4) {                                                       // the fascia: the shop's colour and name
      float c2 = fract(seed * 13.7 + bx * 0.37);
      col = c2 < 0.25 ? vec3(0.1, 0.25, 0.18) : c2 < 0.5 ? vec3(0.38, 0.08, 0.1) : c2 < 0.75 ? vec3(0.08, 0.12, 0.26) : vec3(0.06);
      if (fy > 2.9 && fy < 3.2 && fx > 0.6 && fx < bw - 0.6 && h21(vec2(floor(vUV.x * 3.), seed)) > 0.35) { col = vec3(0.85, 0.75, 0.45); emit = vec3(0.9, 0.75, 0.4) * uNight; }
    }
    // weathering: soot streaks down from the sills and grime at street level, both with age
    col *= 1. - 0.28 * age * (0.5 + 0.5 * n21(vUV * vec2(1.7, 0.06)));
    col *= 1. - 0.3 * age * exp(-vUV.y / 2.2);
    o = vec4(fog(mix(light(col, n, up, sh, ao) + emit, avg, far), vRel), 1.); return;
  }
  if (kind < 1.5) {          // paint (the one you drive: gold)
    col = vMat.y > 0.5 ? vec3(0.98, 0.74, 0.2) : uPaint[int(vMat.x + 0.5)];
    float fres = 0.04 + 0.96 * pow(1. - max(dot(n, V), 0.), 5.);
    vec3 c = light(col, n, up, sh, 1.) + skyAt(reflect(-V, n)) * fres * 0.5;
    vec3 hl = reflect(-uSun, n); c += uSunCol * pow(max(dot(hl, V), 0.), 60.) * 0.6 * sh;
    o = vec4(fog(c, vRel), 1.); return;
  }
  if (kind < 2.5) {          // glass
    float fres = 0.2 + 0.8 * pow(1. - max(dot(n, V), 0.), 3.);
    vec3 c = mix(vec3(0.03, 0.04, 0.05), skyAt(reflect(-V, n)), fres * 0.8);
    o = vec4(fog(c * (0.5 + 0.5 * sh), vRel), 1.); return;
  }
  if (kind < 3.5) { o = vec4(fog(light(vec3(0.06), n, up, sh, 1.), vRel), 1.); return; }
  if (kind < 4.5) { o = vec4(fog(vMat.xyz, vRel), 1.); return; }              // a lamp: its own colour
  if (kind < 5.5) { o = vec4(fog(light(vec3(0.2, 0.21, 0.22), n, up, sh, 1.), vRel), 1.); return; }
  // 6, 7: a car's front (headlamps) or back (tail lamps): paint, with a lamp at each end of a band across the
  // face (vUV.x runs 0 → vMat.z, the face's width)
  col = vMat.y > 0.5 ? vec3(0.98, 0.74, 0.2) : uPaint[int(vMat.x + 0.5)];
  vec3 c = light(col, n, up, sh, 1.);
  if (vUV.y > 0.6 && vUV.y < 0.84 && (vUV.x < 0.5 || vUV.x > vMat.z - 0.5))
    c = kind < 6.5 ? mix(vec3(0.9, 0.92, 0.95), vec3(2.2, 2.1, 1.8), uNight) : mix(vec3(0.5, 0.05, 0.04), vec3(1.8, 0.12, 0.08), 0.3 + 0.7 * uNight);
  o = vec4(fog(c, vRel), 1.);
}`;

const GROUND_VS = `#version 300 es
in vec3 aPos; in float aMat;
uniform mat4 uVP, uLVP; uniform vec3 uCam;
${COMMON}
out vec3 vRel, vUp; out vec2 vXY; out vec4 vL; out float vMat, vH;
void main() {
  vec3 w = worldOf(aPos); vec3 rel = w - uCam;
  vRel = rel; vUp = normalize(w); vXY = aPos.xy; vMat = aMat; vH = aPos.z; vL = uLVP * vec4(rel + vUp * 0.12, 1.);
  gl_Position = uVP * vec4(rel, 1.);
}`;
const GROUND_FS = `#version 300 es
precision highp float;
in vec3 vRel, vUp; in vec2 vXY; in float vMat, vH;
${LIGHT}
uniform vec3 uA, uF, uR; uniform float uDa;
uniform vec3 uSeed[16]; uniform mat3 uRot[16]; uniform float uPitch[16]; uniform vec4 uSq[16]; uniform int uN;
uniform float uRadius, uStreet, uBase, uSea;
uniform vec3 uMatCol[8];
uniform sampler2D uRoads; uniform int uRoadS; uniform float uCut;   // the grown weight of each road line (CORE⁴)
uniform vec3 uAvA[32], uAvB[32]; uniform int uAvN;                    // the avenues, as segments
uniform vec3 uHeadPos, uHeadDir;
out vec4 o;
void main() {
  vec3 up = normalize(vUp), n = up;
  vec3 p = uDa * uA + vXY.x * uF + vXY.y * uR;
  float r = length(p), sh = shade();
  vec3 col; float wet = 0.; float glow = 0.;
  if (r < uRadius + 2. && abs(vH - uBase) < 0.05) {
    float h = uStreet * 0.5;
    int sq = -1; bool road = false;
    for (int k = 0; k < 16; k++) { if (k >= uN) break; if (length(p - uSq[k].xyz) < uSq[k].w) { sq = k; break; } }
    if (sq >= 0) {
      // a square: rings of setts round its centre, a kerb of darker stone at its edge, a basin at the middle
      vec3 rp = p - uSq[sq].xyz; float rr = length(rp), R = uSq[sq].w;
      vec2 t = vec2(dot(rp, uF), dot(rp, uR)); float ang = atan(t.y, t.x);
      float ring = fract(rr / 2.4);
      col = vec3(0.66, 0.63, 0.58) * (0.9 + 0.1 * h21(vec2(floor(rr / 2.4), floor(ang * rr / 2.) + float(sq) * 7.)));
      if (ring < 0.04) col *= 0.75;
      if (abs(rr - R + 0.6) < 0.5) col = vec3(0.5, 0.48, 0.45);
      if (rr < 3.2) { col = rr < 2.7 ? vec3(0.16, 0.3, 0.36) : vec3(0.55, 0.53, 0.5); wet = rr < 2.7 ? 0.8 : 0.; }
    } else {
      int i1 = 0, i2 = 0; float d1 = 1e9, d2 = 1e9;
      for (int k = 0; k < 16; k++) { if (k >= uN) break; vec3 dd = p - uSeed[k]; float d = dot(dd, dd); if (d < d1) { d2 = d1; i2 = i1; d1 = d; i1 = k; } else if (d < d2) { d2 = d; i2 = k; } }
      float sep = length(uSeed[i1] - uSeed[i2]);
      bool border = (d2 - d1) / (2. * sep) < h;
      vec3 q = (p - uSeed[i1]) * uRot[i1]; float P = uPitch[i1];
      vec3 f = mod(q - h, P), dd = min(f, P - f);           // distance to each of the three sheets' middles
      bvec3 inS = lessThan(dd, vec3(h));
      int cnt = int(inS.x) + int(inS.y) + int(inS.z);
      if (border && cnt < 2) {
        vec2 t = vec2(dot(p, uF), dot(p, uR));
        col = vec3(0.6, 0.57, 0.52) * (0.92 + 0.08 * h21(floor(t / 1.2)));
      } else if (cnt >= 2) {
        road = true;
        // asphalt: the core where two sheets cross. Markings: the centre line (dashed), the edges, the stop lines.
        col = vec3(0.15, 0.155, 0.17) * (0.85 + 0.25 * n21(vXY * 3.1)) ;
        if (cnt == 2) {
          int ax = inS.x ? (inS.y ? 2 : 1) : 0;
          vec2 cr = ax == 0 ? dd.yz : ax == 1 ? dd.xz : dd.xy;
          float along = ax == 0 ? q.x : ax == 1 ? q.y : q.z, ga = ax == 0 ? f.x : ax == 1 ? f.y : f.z;
          float tn = min(ga, P - ga), rho = length(cr), m = max(cr.x, cr.y);
          // how busy this road is: its line's grown weight (the line: district, axis, its two cross indices)
          int a1 = (ax + 1) % 3, a2 = (ax + 2) % 3, S = uRoadS;
          int n1 = int(floor((q[a1] - h) / P + 0.5)) + S, n2 = int(floor((q[a2] - h) / P + 0.5)) + S;
          float wgt = (n1 >= 0 && n2 >= 0 && n1 <= 2 * S && n2 <= 2 * S) ? texelFetch(uRoads, ivec2(n1 * (2 * S + 1) + n2, i1 * 3 + ax), 0).r : 0.;
          bool high = wgt >= uCut, inPl = abs(dot(uRot[i1][ax], uA)) < 0.5;   // markings only on a road lying along the slice
          if (high) col = vec3(0.12, 0.12, 0.13) * (0.9 + 0.15 * n21(vXY * 3.1));     // the high street: newer, darker asphalt
          col *= 1. - 0.18 * smoothstep(0.9, 0.2, abs(rho - 1.8)) * smoothstep(0.35, 0.,  abs(abs(cr.x - cr.y) - 0.0));
          if (high) { if (inPl && abs(rho - 0.22) < 0.09 && tn > 6.) col = vec3(0.9, 0.72, 0.2); }     // a double centre line
          else if (rho < 0.14 && mod(along, 7.) < 4. && tn > 6.) col = vec3(0.86, 0.68, 0.2);
          if (high && inPl && m > 3.7 && m < 4.5 && tn > 5.5) col = vec3(0.42, 0.16, 0.13) * (0.9 + 0.1 * n21(vXY * 2.));   // the bus lane's red edge
          if (m > 4.55 && m < 4.72 && tn > 5.5) col = vec3(0.82);
          if (tn > 5.2 && tn < 5.65) col = vec3(0.86);
          // street lamps at night: pools of light along the road, closer and brighter on a high street
          glow = high ? uNight * exp(-pow(mod(along, 14.) - 7., 2.) / 16.) * 0.8 : uNight * exp(-pow(mod(along, 24.) - 12., 2.) / 26.) * 0.55;
        }
        wet = 0.1;
      } else if (cnt == 1) {
        // a street sheet: square slabs in the sheet's own two directions
        vec2 t = inS.x ? q.yz : inS.y ? q.xz : q.xy;
        vec2 g = floor(t / 1.5), fr = fract(t / 1.5);
        col = vec3(0.62, 0.6, 0.56) * (0.88 + 0.12 * h21(g));
        if (min(fr.x, fr.y) < 0.04) col *= 0.82;
      } else {
        col = vec3(0.28, 0.42, 0.2) * (0.75 + 0.4 * n21(vXY * 0.7)) * (0.9 + 0.1 * n21(vXY * 7.));     // lawn
      }
    }
    // the avenues: asphalt along each, with a dashed centre and white edges, a verge of setts and a row of trees
    float avd = 1e9, avt = 0.;
    for (int k = 0; k < 32; k++) {
      if (k >= uAvN) break;
      vec3 ab = uAvB[k] - uAvA[k]; float L = length(ab), tt = clamp(dot(p - uAvA[k], ab) / (L * L), 0., 1.);
      float dk = length(p - uAvA[k] - ab * tt); if (dk < avd) { avd = dk; avt = tt * L; }
    }
    if (avd < 4.3 && sq < 0) {
      col = vec3(0.14, 0.14, 0.15) * (0.88 + 0.2 * n21(vXY * 3.1)); wet = 0.1;
      if (avd < 0.14 && mod(avt, 9.) < 5.) col = vec3(0.88);
      if (avd > 3.85 && avd < 4.0) col = vec3(0.82);
      glow = uNight * exp(-pow(mod(avt, 16.) - 8., 2.) / 18.) * 0.9;
    } else if (avd < 6.5 && sq < 0 && !road) {        // the verge and its trees stop at a crossing road
      col = vec3(0.55, 0.52, 0.47) * (0.9 + 0.1 * h21(floor(vXY / 0.7)));
      if (avd > 5.) { float tr = mod(avt, 9.) - 4.5; if (tr * tr + pow(avd - 5.7, 2.) < 1.1) col = vec3(0.16, 0.28, 0.12) * (0.8 + 0.4 * n21(vXY * 4.)); }   // the trees' crowns, from above
    }
  } else {
    int m = int(vMat + 0.5);
    col = uMatCol[m < 8 ? m : 3] * (0.85 + 0.3 * n21(vXY * 0.15)) * (0.9 + 0.15 * n21(vXY * 1.3));
    if (m <= 1) { wet = 1.; }
  }
  vec3 V = normalize(-vRel);
  vec3 c = light(col, n, up, sh, 1.);
  if (wet > 0.) { float fres = 0.02 + 0.98 * pow(1. - max(dot(n, V), 0.), 5.); c = mix(c, skyAt(reflect(-V, n)), fres * wet); }
  c += col * vec3(1., 0.8, 0.55) * glow * 1.6;
  // your headlights at night
  vec3 hp = vRel - uHeadPos; float hd = length(hp);
  if (uNight > 0. && hd < 60.) { float cone = smoothstep(0.82, 0.97, dot(hp / hd, uHeadDir)); c += col * vec3(1., 0.95, 0.85) * cone * uNight * 2.2 * exp(-hd / 22.); }
  o = vec4(fog(c, vRel), 1.);
}`;

const SKY_VS = `#version 300 es
out vec2 vP; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.; vP = p; gl_Position = vec4(p, 0.9999, 1.); }`;
const SKY_FS = `#version 300 es
precision highp float;
in vec2 vP; uniform mat3 uInv; uniform vec2 uTan;
uniform vec3 uSun, uSunCol, uSky, uHaze, uCamUp; uniform float uNight;
out vec4 o;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec3 d = normalize(uInv * vec3(vP * uTan, -1.));
  float e = dot(d, uCamUp), sd = max(dot(d, uSun), 0.);
  vec3 c = mix(uHaze, uSky, smoothstep(-0.02, 0.45, e));
  c += uSunCol * (pow(sd, 6.) * 0.18 + pow(sd, 60.) * 0.25) * (1. - uNight);
  c += uSunCol * smoothstep(0.9993, 0.9996, sd) * 2. * (1. - uNight);
  if (uNight > 0.5) { vec3 a = abs(d); vec2 g = floor((a.x > a.y && a.x > a.z ? d.yz : a.y > a.z ? d.xz : d.xy) * 300.); float s = h21(g); c += vec3(0.9) * step(0.9975, s) * smoothstep(0., 0.2, e); }
  o = vec4(c, 1.);
}`;
const DEPTH_FS = `#version 300 es
precision mediump float; out vec4 o; void main() { o = vec4(1); }`;

function compile(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n'));
    gl.attachShader(p, s);
  }
  ['aPos', 'aNrm', 'aUV', 'aMat'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i), name = info.name.replace(/\[0\]$/, ''); u[name] = gl.getUniformLocation(p, info.name); }
  return { p, u };
}

// ------------------------------------------------------------------ matrices (column-major)
export const M4 = {
  persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); },
  ortho(l, r, b, t, n, f) { return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]); },
  look(eye, at, up) {
    const f = norm(sub(at, eye)), s = norm(cross(f, up)), u = cross(s, f);
    return new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]);
  },
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  apply(m, v) { const x = v[0], y = v[1], z = v[2]; return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; },
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };

export class Renderer {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no WebGL2');
    this.gl = gl; this.canvas = canvas;
    this.geo = compile(gl, GEO_VS, GEO_FS); this.ground = compile(gl, GROUND_VS, GROUND_FS); this.sky = compile(gl, SKY_VS, SKY_FS);
    this.depth = compile(gl, GEO_VS, DEPTH_FS); this.depthG = compile(gl, GROUND_VS, DEPTH_FS);
    this.vaoSky = gl.createVertexArray();
    this.bld = this.geoBuffer(); this.dyn = this.geoBuffer();
    // the ground: positions (x, y, h, material) and indices
    this.gnd = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), n: 0 };
    gl.bindVertexArray(this.gnd.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.gnd.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.gnd.ib);
    for (const prog of [this.ground, this.depthG]) {
      const a = gl.getAttribLocation(prog.p, 'aPos'), m = gl.getAttribLocation(prog.p, 'aMat');
      if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 16, 0); }
      if (m >= 0) { gl.enableVertexAttribArray(m); gl.vertexAttribPointer(m, 1, gl.FLOAT, false, 16, 12); }
    }
    gl.bindVertexArray(null);
    // the shadow map
    this.SM = 2048; this.smTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.smTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.SM, this.SM);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    this.smFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.smFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.smTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  geoBuffer() {
    const gl = this.gl, b = { vao: gl.createVertexArray(), vb: gl.createBuffer(), n: 0, cap: 0 };
    gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.vb);
    const prog = this.geo.p, at = [['aPos', 3, 0], ['aNrm', 3, 3], ['aUV', 2, 6], ['aMat', 4, 8]];
    for (const [name, size, off] of at) { const l = gl.getAttribLocation(prog, name); if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, STRIDE * 4, off * 4); }
    gl.bindVertexArray(null);
    return b;
  }
  upload(b, mesh, usage) {
    const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b.vb);
    const data = mesh.a.subarray(0, mesh.n * STRIDE);
    if (data.byteLength > b.cap) { gl.bufferData(gl.ARRAY_BUFFER, mesh.a.byteLength, usage); b.cap = mesh.a.byteLength; }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); b.n = mesh.n;
  }
  setBuildings(mesh) { this.upload(this.bld, mesh, this.gl.STATIC_DRAW); }
  /** The roads' grown weights (scene.js roadTexture) and the avenues (scene.js avenueSegments). */
  setCity(roads, avenues) {
    const gl = this.gl; this.roads = roads; this.avenues = avenues;
    this.roadTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.roadTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, roads.W, roads.H, 0, gl.RED, gl.UNSIGNED_BYTE, roads.data);
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
    gl.activeTexture(gl.TEXTURE0);
    this.avA = new Float32Array(96); this.avB = new Float32Array(96);
    avenues.slice(0, 32).forEach(([a, b], i) => { this.avA.set(a, i * 3); this.avB.set(b, i * 3); });
  }
  setDynamic(mesh) { this.upload(this.dyn, mesh, this.gl.DYNAMIC_DRAW); }
  setGround(ter) {
    const gl = this.gl; gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gnd.vb); gl.bufferData(gl.ARRAY_BUFFER, ter.pos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.gnd.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ter.idx, gl.STATIC_DRAW); this.gnd.n = ter.idx.length;
  }
  /** Draw a frame. f: { R0, k, cam (world), view, proj, lvp, sun, sunCol, sky, haze, camUp, night, fogK, city (ground uniforms), paint, head } */
  draw(f) {
    const gl = this.gl, c = this.canvas;
    // shadow pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.smFbo); gl.viewport(0, 0, this.SM, this.SM);
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
    gl.useProgram(this.depth.p); this.common(this.depth, f, f.lvp);
    for (const b of [this.bld, this.dyn]) if (b.n) { gl.bindVertexArray(b.vao); gl.drawArrays(gl.TRIANGLES, 0, b.n); }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, c.width, c.height);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const vp = M4.mul(f.proj, f.view);
    // sky
    gl.depthMask(false); gl.useProgram(this.sky.p); const su = this.sky.u;
    const v = f.view, inv = new Float32Array([v[0], v[4], v[8], v[1], v[5], v[9], v[2], v[6], v[10]]);
    gl.uniformMatrix3fv(su.uInv, false, inv); gl.uniform2f(su.uTan, f.tan[0], f.tan[1]);
    this.lightU(su, f); gl.bindVertexArray(this.vaoSky); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
    // ground
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.smTex);
    gl.useProgram(this.ground.p); this.common(this.ground, f, vp); this.lightU(this.ground.u, f); const gu = this.ground.u;
    gl.uniform1i(gu.uShadow, 0); gl.uniformMatrix4fv(gu.uLVP, false, f.lvp);
    const C = f.city; gl.uniform3fv(gu.uA, C.A); gl.uniform3fv(gu.uF, C.F); gl.uniform3fv(gu.uR, C.R); gl.uniform1f(gu.uDa, C.da);
    gl.uniform3fv(gu.uSeed, C.seeds); gl.uniformMatrix3fv(gu.uRot, false, C.rots); gl.uniform1fv(gu.uPitch, C.pitch);
    gl.uniform4fv(gu.uSq, C.squares); gl.uniform1i(gu.uN, C.pitch.length); gl.uniform1f(gu.uRadius, C.radius); gl.uniform1f(gu.uStreet, C.street); gl.uniform1f(gu.uBase, C.base); gl.uniform1f(gu.uSea, C.sea);
    gl.uniform3fv(gu.uMatCol, C.matcol); gl.uniform3fv(gu.uHeadPos, f.head.pos); gl.uniform3fv(gu.uHeadDir, f.head.dir);
    if (this.roadTex) {
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.roadTex); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(gu.uRoads, 1); gl.uniform1i(gu.uRoadS, this.roads.S); gl.uniform1f(gu.uCut, this.roads.cut);
      gl.uniform3fv(gu.uAvA, this.avA); gl.uniform3fv(gu.uAvB, this.avB); gl.uniform1i(gu.uAvN, Math.min(32, this.avenues.length));
    } else gl.uniform1i(gu.uAvN, 0);
    gl.bindVertexArray(this.gnd.vao); gl.drawElements(gl.TRIANGLES, this.gnd.n, gl.UNSIGNED_INT, 0);
    // buildings and cars
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CW);
    gl.useProgram(this.geo.p); this.common(this.geo, f, vp); this.lightU(this.geo.u, f);
    gl.uniform1i(this.geo.u.uShadow, 0); gl.uniformMatrix4fv(this.geo.u.uLVP, false, f.lvp); gl.uniform3fv(this.geo.u.uPaint, f.paint);
    for (const b of [this.bld, this.dyn]) if (b.n) { gl.bindVertexArray(b.vao); gl.drawArrays(gl.TRIANGLES, 0, b.n); }
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(null);
  }
  common(prog, f, vp) {
    const gl = this.gl, u = prog.u;
    gl.uniform1f(u.uR0, f.R0); gl.uniform1f(u.uK, f.k); if (u.uBase && prog !== this.ground) gl.uniform1f(u.uBase, f.base); gl.uniform3fv(u.uCam, f.cam); gl.uniformMatrix4fv(u.uVP, false, vp);
  }
  lightU(u, f) {
    const gl = this.gl;
    gl.uniform3fv(u.uSun, f.sun); gl.uniform3fv(u.uSunCol, f.sunCol); gl.uniform3fv(u.uSky, f.sky); gl.uniform3fv(u.uHaze, f.haze);
    gl.uniform3fv(u.uCamUp, f.camUp); gl.uniform1f(u.uNight, f.night); if (u.uFogK) gl.uniform1f(u.uFogK, f.fogK);
  }
}
