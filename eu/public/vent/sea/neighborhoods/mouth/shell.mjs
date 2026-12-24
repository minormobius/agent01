import { geometry, forkAt, stem } from './branch.mjs';
import * as T from '../../../lib/three.mjs';
import { geo, colors } from '../swim/rock.mjs';
import { bore, outer } from './engine.mjs';
import { center, jets } from './jets.mjs';
const { PI, cos, sin, max, min, ceil } = Math,
  tau = PI * 2;
const stone = [0.63, 0.46, 0.29],
  inside = [0.84, 0.38, 0.12];
export function shell(s) {
  const f = s.collar,
    m = geo(),
    green = colors[s.strain] || stone;
  function add(x, y, z, color, value, life = 0) {
    m.vertex(s.x + x * 0.001, s.peak + y * 0.001, s.z + z * 0.001, color, value, life);
  }
  // Revolve the roof around the open leak, including the lip of the throat.
  let prev;
  for (const [r, y, c, k] of [
    [s.radius + 2 * outer + 3, -3, stone, 0.57],
    [s.radius + 2 * outer, 0.1, stone, 0.91],
    [s.radius, 0.15, stone, 0.55],
    [f.aperture, 0.14, stone, 0.88],
    [f.aperture, -1.5, inside, 0.6],
    [0, -5, inside, 0.36],
  ]) {
    if (s.radius === r && y === 0.14) continue;
    const a = m.size();
    for (let i = 0; i < 60; i++) {
      const u = (tau * i) / 60;
      add(r * cos(u), y, r * sin(u), c, k * (0.84 + 0.16 * cos(19 * u)));
    }
    if (prev !== undefined) m.ring(prev, a, 60);
    prev = a;
  }
  if (f.tree) {
    branching(s, f, m, add, green);
    return m.build();
  }
  const height = f.h;
  for (let j = 0; j < f.n; j++) {
    const [x, z] = center(s, j);
    const sides = 14;
    let last;
    const ring = (y, r, color, light, alive) => {
      const a = m.size();
      for (let i = 0; i < sides; i++) {
        const u = (i * tau) / sides + j * 0.4;
        // Keep lumens straight. Relief and pigmentation vary on the outer wall.
        const relief = r > bore ? Math.min(1, y / 4, (height - y) / 5) : 0;
        const line = 3 * u + j * 7 + y * 0.041;
        const groove = sin(line) * 0.086 + 0.039 * cos(5 * u + y * 0.26) + 0.038 * sin(y * 0.34 + 4 * j);
        const radius = r * (1 + relief * groove);
        const at = y + relief * (0.74 * sin(u * 2 + y * 0.35 + j) + 0.5 * cos(y * 0.18 + j * 2));
        const tint = 0.63 + 0.19 * sin(line) + 0.105 * cos(y * 0.51 + u * 3) + 0.08 * sin(y * 0.14 + j);
        add(x + radius * cos(u), at, z + radius * sin(u), color, light * tint, alive * tint);
      }
      if (last !== undefined) m.ring(last, a, sides);
      last = a;
    };
    const count = max(3, ceil(height / 6));
    for (let l = 0; l < count; l++) {
      const y = (height * l) / count,
        h = height / count;
      const v = f.bands[Math.floor(y / 3)];
      const alive = v.profit > 0,
        shade = alive ? green : stone;
      const ridge = 0.5 + 0.5 * sin(118.9 * j + 31.8 * l);
      const age = y / height;
      const glow = alive ? 0.17 + age * 0.24 : 0;
      const tint = shade.map((c, i) => c * (0.32 + 0.68 * age) + stone[i] * (1 - age) * 0.55);
      ring(y, outer * 0.96, tint, 0.74, glow);
      ring(y + h * 0.62, outer, tint, 0.92, glow * 0.94);
      ring(y + h * 0.84, outer * (1 + 0.075 * ridge), tint, 1.02, glow * 1.2);
    }
    const live = f.bands.at(-1).profit > 0;
    ring(height, outer, live ? green : stone, 1.1, live ? 0.67 : 0);
    ring(height, bore, live ? green : stone, 1.28, live ? 0.9 : 0);
    ring(height - 1, bore, inside, 0.45, 0.16);
    ring(height - 5, bore, inside, 0.15, 0);
    ring(height - 6, 0, inside, 0.12, 0);
    if (j === f.n - 1 && f.n < s.count) continue;
    const [X, Z] = center(s, j + 1);
    const l = Math.hypot(X - x, Z - z),
      nx = (X - x) / l,
      nz = (Z - z) / l;
    for (let y = 1; y <= height; y += 12) {
      const start = m.size();
      for (const t of [outer - 0.65, l - outer + 0.65]) {
        for (const [u, v] of [
          [-1, -0.5],
          [1, -0.5],
          [1, 0.5],
          [-1, 0.5],
        ])
          add(x + nx * t + nz * u, y + v, z + nz * t - nx * u, stone, 0.98);
      }
      m.ring(start, start + 4, 4);
    }
  }
  return m.build();
}
// Pulsing sprites sample the computed jet centerlines, widths and temperatures.
export function mist(scene, s, weather, touch) {
  const f = s.collar;
  const model = jets(s, f, weather, { touch, above: 0.72, step: 0.002 });
  const g = new T.BufferGeometry(),
    coords = [],
    size = [];
  for (const [x, y, z, X, Y, Z, r, n, Q, id, temp, speed] of model.paths) {
    coords.push(s.x + X, s.peak + Y, s.z + Z);
    size.push(r, Math.min(1, (temp - 4) / 90), speed, Y);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  g.setAttribute('jet', new T.Float32BufferAttribute(size, 4));
  const mat = new T.ShaderMaterial({
    uniforms: { clock: { value: 0 }, scale: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 jet;uniform float clock,scale;varying vec4 tint;
   void main(){
    float r=jet.x,h=jet.w,phase=95.*h-clock*5.;
    vec3 p=position;
    p.xz+=r*.42*vec2(cos(phase*.71),sin(phase))+.13*r*vec2(sin(phase*2.),cos(phase*3.));
    vec4 eye=viewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(scale*3.2*r/max(.03,-eye.z),2.,128.);
    vec3 c=mix(vec3(.34,.77,.98),vec3(1.,.64,.3),jet.y*.75);
    tint=vec4(c,(.44+.21*sin(phase*1.7))*min(1.,.0035/r)*smoothstep(.02,.085,-eye.z));
   }`,
    fragmentShader: `varying vec4 tint;
  void main(){float f=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(tint.rgb,tint.a*f*f);}`,
  });
  const mesh = new T.Points(g, mat);
  scene.add(mesh);
  return {
    tick(t, h) {
      mat.uniforms.clock.value = t;
      mat.uniforms.scale.value = h;
    },
    dispose() {
      scene.remove(mesh);
      g.dispose();
      mat.dispose();
    },
  };
}
// Skin the same millimetre-scale paths that determine pressure loss and
// exchange. Horizontal rings share a seam at bends. The two daughters
// overlap only in their common Y throat.
function branching(s, f, m, add, tint) {
  const { lines, edges } = geometry(s, f);
  const { path, flare } = f.tree;
  const lum = [0.28, 0.76, 1.0],
    tie = [1, 0.7, 0.33];
  for (const line of lines) {
    const { a, b, start, end } = line;
    const daughter = f.tree.fork && start >= (f.tree.forkAt ?? forkAt);
    const R = outer / (daughter ? Math.SQRT2 : 1),
      r = (bore * R) / outer;
    const count = ceil((end - start) / 3),
      sides = 12;
    let prev;
    function ring(t, offset, radius, c, bright, active) {
      const k = m.size();
      const x = a[0] + (b[0] - a[0]) * t,
        y = a[1] + (b[1] - a[1]) * t + offset,
        z = a[2] + (b[2] - a[2]) * t;
      for (let j = 0; j < sides; j++) {
        const u = (tau * j) / sides,
          v = sin(u * 4 + y * 0.15);
        const w = radius * (1 + 0.045 * v);
        const striation = 0.77 + 0.19 * v + 0.13 * sin(5 * u + y * 0.35);
        add(x + w * cos(u), y, z + w * sin(u), c, bright * striation, active * striation);
      }
      if (prev !== undefined) m.ring(prev, k, sides);
      prev = k;
    }
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        arc = start + (end - start) * t;
      const live = f.bands[min(f.bands.length - 1, Math.floor(arc / 3))].profit > 0;
      const age = arc / path;
      const c = live ? tint.map((x, k) => x * (0.5 + 0.5 * age) + stone[k] * (1 - age) * 0.36) : stone;
      const size = i && i < count ? 1 + 0.065 * sin(arc * 0.42 + a[0] * 0.1) : 1;
      ring(t, 0, R * size, c, 0.88, live ? 0.25 + age * 0.2 : 0);
    }
    if (end === path) {
      const living = f.bands.at(-1).profit > 0;
      ring(1, 0, r, living ? tint : stone, 1.3, living ? 0.85 : 0);
      ring(1, -1, r, inside, 0.65, 0.12);
      ring(1, -3, 0, inside, 0.07, 0);
    }
  }
  function ribbon(a, b, w, rad, c, life) {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      len = Math.hypot(dx, dz);
    if (!len) return;
    // Keep every segment of dense root systems. Fewer intermediate
    // rings suffice on a straight ribbon with submillimetre thickness.
    const dense = edges.length > 700;
    const steps = dense ? 2 : max(2, ceil(len / 4)),
      sides = dense ? 4 : 6;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        bulge = 0.67 + 0.33 * sin(t * PI),
        k = m.size();
      for (let j = 0; j < sides; j++) {
        const u = (tau * j) / sides,
          r = rad * cos(u);
        add(
          a[0] + t * dx + (dz * r) / len,
          a[1] + t * (b[1] - a[1]) + w * bulge * 0.5 * sin(u),
          a[2] + t * dz - (dx * r) / len,
          c,
          0.74 + 0.32 * cos(u + 3 * t),
          life,
        );
      }
      if (i) m.ring(k - sides, k, sides);
    }
  }
  for (const e of edges) {
    const bridge = e.kind === 'bridge';
    ribbon(
      e.a,
      e.b,
      e.width,
      e.kind === 'feather' ? 0.21 : 0.4,
      f.dead ? stone : bridge ? tie : lum,
      f.dead ? 0 : bridge ? 0.35 : 0.48,
    );
  }
  for (let i = 0; i < f.n; i++) {
    if (i === f.n - 1 && f.n < s.count) continue;
    const [x, z] = center(s, i),
      [X, Z] = center(s, i + 1);
    for (let y = 1; y <= (flare ? min(f.tree.stem ?? stem, path) : path); y += 12)
      ribbon([x, y, z], [X, y, Z], 1, 1, stone, 0);
  }
}
