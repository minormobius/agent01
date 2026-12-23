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
