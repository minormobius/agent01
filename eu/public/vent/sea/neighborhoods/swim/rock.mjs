import * as T from '../../../lib/three.mjs';
import { height } from '../../../field/field.mjs';
import { random } from '../../../model.mjs';
const { sin, cos, PI, sqrt, max, min } = Math,
  turn = 2 * PI;
export const bed = (x, z) => height(x, z, 976);
export const colors = [
  [0.36, 1, 0.79],
  [0.8, 0.6, 1],
  [1, 0.64, 0.27],
];
export const radius = (s) => 0.115 + min(0.17, s.height * 0.045) + Math.min(0.05, s.paths * 0.00016);
const V = (...xyz) => new T.Vector3(...xyz);
export function stoneMaterial() {
  const n = 256,
    texels = new Uint8Array(n * n * 4);
  for (let i = 0; i < texels.length; i++) texels[i] = Math.floor(random(i, 152) * 256);
  const map = new T.DataTexture(texels, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.needsUpdate = true;
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { grain: { value: map }, lamp: { value: 1 } },
    vertexShader: `
 attribute vec3 tint;
 attribute float living;
 varying vec3 P,N,C;
 varying float B;
 void main(){
    P=position;N=normal;C=tint;B=living;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
    fragmentShader: `
 varying vec3 P,N,C;
 varying float B;
 uniform float lamp;
 uniform sampler2D grain;
 void main(){
   vec3 V=cameraPosition-P;
   float d=length(V);
   V/=max(.0001,d);

   vec2 p=vec2(P.x+P.z*.73,P.y+P.z*.66-P.x*.22);
   vec3 n1=texture2D(grain,p*.081).rgb-.5;
   vec3 n2=texture2D(grain,p*.43).rgb-.5;
   vec3 n3=texture2D(grain,p*1.95).rgb-.5;
   vec3 norm=normalize(N+(n1*.7+n2*.48+n3*.29)*(1.-.8*B));
   float facet=max(0.,dot(norm,normalize(vec3(-.52,.75,-.64))));
   float facing=max(0.,dot(V,norm));
   float rim=pow(1.-abs(dot(norm,V)),3.);
   float glow=dot(V,vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
   float spot=lamp*(.2+.8*smoothstep(.60,.99,glow))/(1.+.085*d*d);
   float layer=sin(P.y*94.+n1.r*4.+P.x*1.7+P.z);
   float band=smoothstep(.22,.43,n1.r+.43*n2.r-.18*n3.g+.09*layer);
   float fissure=1.-smoothstep(.01,.08,abs(n1.g+.13*layer+.2*n2.r));
   vec3 base=C*(1.+(.34*n1.g+.36*n2.b+.28*n3.r+.065*layer)*(1.-B));
   base*=1.-(.26*fissure+.14*band)*(1.-B);
   base+=vec3(.1,.088,.055)*band;
   vec3 col=base*(vec3(.11,.21,.26)+vec3(.45,.76,.85)*facet
    +vec3(1.,.93,.78)*spot*(.27+.84*facing));
   col+=rim*vec3(.03,.135,.15)*(.4+facet)+vec3(.08,.11,.12)*pow(facing,28.)*spot;
   col+=B*C*(.35+.36*rim);
   vec3 fog=mix(vec3(.008,.04,.069),vec3(.055,.27,.326),smoothstep(-.6,.52,-V.y));
   float trans=exp(-.046*d-.00075*d*d);
   gl_FragColor=vec4(mix(fog,col*vec3(exp(-d*.055),1.,1.),trans),1.);
 }`,
  });
}
export function geo() {
  const p = [],
    c = [],
    l = [],
    idx = [];
  function vertex(x, y, z, color, t = 1, e = 0) {
    const i = l.length;
    p.push(x, y, z);
    c.push(color[0] * t, color[1] * t, color[2] * t);
    l.push(e);
    return i;
  }
  function ring(a, b, k) {
    for (let j = 0; j < k; j++) {
      const i = (j + 1) % k;
      idx.push(a + j, b + j, a + i, a + i, b + j, b + i);
    }
  }
  function build() {
    const g = new T.BufferGeometry();
    for (const [key, data, n] of [
      ['position', p, 3],
      ['tint', c, 3],
      ['living', l, 1],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, n));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  return { vertex, ring, build, idx, size: () => l.length };
}
// Match the heights of the same synthetic floor used by pressure and transport.
// Blocks stream in near the observer. Neighbouring edges share grid samples.
export function seabed(scene, mat) {
  const blocks = new Map(),
    size = 16,
    n = 36;
  let last = '';
  function tile(a, b) {
    const m = geo(),
      X = size * a,
      Z = size * b;
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const x = X + (i * size) / n,
          z = Z + (j * size) / n,
          y = bed(x, z);
        const r = random(a, b, i, j);
        const t = 0.36 + 0.07 * sin(x * 1.7 + y * 4.7) + 0.18 * r + 0.14 * sin(y + z * 0.29);
        const h = m.vertex(x, y, z, [0.13 + 0.31 * t, 0.21 + 0.27 * t, 0.25 + 0.22 * t]);
        if (i < n && j < n) m.idx.push(h, h + n + 1, h + 1, h + 1, h + n + 1, h + n + 2);
      }
    for (let i = 0; i < 95; i++) {
      const r = (q) => random(513 + a, b, i, q),
        x = X + size * r(3),
        z = Z + size * r(4),
        rr = 0.022 + 0.32 * r(2) ** 5,
        y = bed(x, z) - rr * 0.21;
      const k = m.size(),
        t = 0.32 + 0.82 * r(5),
        h = rr * (0.6 + r(6));
      for (let row = 0; row < 3; row++) {
        for (let j = 0; j < 5; j++) {
          const a = (j * turn) / 5 + 0.3 * row,
            rad = rr * (0.7 + 0.5 * r(7 + j)) * (row === 2 ? 0.31 : 1);
          m.vertex(
            x + rad * cos(a),
            y + h * ([-0.7, 0.35, 0.75][row] + 0.22 * r(14 + j)),
            z + rad * 0.74 * sin(a),
            [0.28, 0.35, 0.39],
            t * (row * 0.39 + 0.29),
          );
        }
        if (row) m.ring(k + (row - 1) * 5, k + row * 5, 5);
      }
      for (let j = 1; j < 4; j++) m.idx.push(k + 10, k + 11 + j, k + 10 + j);
    }
    const mesh = new T.Mesh(m.build(), mat);
    scene.add(mesh);
    return mesh;
  }
  return (x, z) => {
    const a = Math.floor(x / size),
      b = Math.floor(z / size);
    const tag = a + '/' + b;
    if (tag === last) return;
    last = tag;
    const keep = new Set();
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++) {
        if (i * i + j * j > 13) continue;
        const k = a + i + '/' + (b + j);
        keep.add(k);
        if (!blocks.has(k)) blocks.set(k, tile(a + i, b + j));
      }
    for (const [k, v] of blocks)
      if (!keep.has(k)) {
        scene.remove(v);
        v.geometry.dispose();
        blocks.delete(k);
      }
  };
}
export function stacks(s) {
  const m = geo(),
    anchors = [],
    R = radius(s),
    H = s.height,
    lip = colors[s.strain] || [0.37, 0.36, 0.31];
  const top = s.y + H;
  // One principal conduit, buttresses, and clusters of smaller mouths.
  for (let i = 0; i < 34; i++) {
    const r = (q) => random(s.i + 881, i, q);
    const theta = i * 2.399963,
      range = i ? R * (0.44 + 2.08 * Math.sqrt(i / 34)) : 0;
    const x = s.x + range * cos(theta),
      z = s.z + range * sin(theta);
    const radius = i ? R * (0.22 + 0.46 * r(8)) : R;
    const base = min(s.y, bed(x, z)) - 0.24;
    const peak = i ? min(top - 0.035, s.y + H * (0.23 + 0.72 * r(1)) * (1 - (0.53 * i) / 34)) : top;
    const rise = peak - base,
      offs = i ? range * 0.28 : 0;
    const X = x + cos(theta) * offs,
      Z = z + sin(theta) * offs;
    const rows = i ? 9 : 24,
      sides = i ? 8 : 26;
    let prev;
    const tint = r(43) < 0.32 ? [0.64, 0.49, 0.34] : r(41) < 0.44 ? [0.53, 0.55, 0.48] : [0.38, 0.42, 0.41];
    const active = !s.collar && s.strain >= 0 && (!i || r(74) < s.cover);
    for (let j = 0; j <= rows + 3; j++) {
      const k = m.size(),
        f = min(1, j / rows),
        rt =
          radius *
          (j > rows
            ? [0.61, 0.35, 0.27][j - rows - 1]
            : 0.76 + 1.64 * (1 - f) ** 2 + 0.24 * r(110 + j) + 0.15 * sin(f * 10 + theta));
      const yc = base + rise * f - (j === rows + 3 ? radius * 1.12 : 0);
      for (let t = 0; t < sides; t++) {
        const a = (turn * t) / sides,
          rad = rt * (0.76 + 0.39 * r(35 + t) + 0.22 * r(t + 159 * j));
        const h = yc + min(0.049, radius * 0.25) * (r(t + 78) - 0.5) * (j >= rows ? 0.17 : 0.92);
        // In the whole-mouth trial, the decorative pits disappear and
        // the central well is exactly the simulated throat diameter.
        const well = s.collar && j > rows;
        const distance = well ? (i ? 0.0002 : 0.001 * s.radius) : rad;
        const u = x + (X - x) * f + cos(a) * distance,
          v = z + (Z - z) * f + sin(a) * distance;
        const e = active && j === rows + 1;
        const color =
          j > rows + 1
            ? [0.05, 0.04, 0.03]
            : e
              ? lip.map((c) => c * 0.57)
              : j >= rows - 1
                ? [0.82, 0.79, 0.63]
                : tint;
        m.vertex(
          u,
          well ? peak - (j === rows + 1 ? 0.0002 : j === rows + 2 ? 0.003 : 0.026) : h,
          v,
          color,
          (0.32 + 0.62 * f) * (0.74 + 0.42 * r(t + 819)),
          e ? 0.05 : 0,
        );
      }
      if (prev !== undefined) m.ring(prev, k, sides);
      prev = k;
    }
    // Light-facing carbonate scales and fans of mineral needles. These
    // are abiotic relief, never extra colonies in the energy ledger.
    if (i === 0 || i % 4 === 1)
      for (let j = 0; j < (i ? 8 : 72); j++) {
        const a = r(601 + j) * turn,
          f = 0.29 + 0.66 * r(900 + j),
          rad = radius * (0.66 + 1.58 * (1 - f) ** 2);
        const A = x + cos(a) * rad + offs * f * cos(theta),
          D = z + sin(a) * rad + offs * f * sin(theta),
          Y = base + rise * f;
        const size = radius * (0.16 + 0.73 * r(194 + j)),
          warm = r(461 + j);
        const hue = warm > 0.79 ? [0.86, 0.58, 0.31] : [0.68, 0.69, 0.57];
        const n = 6,
          idx = m.size();
        for (let k = 0; k < n; k++) {
          const phi = (turn * k) / n,
            rr = size * (0.7 + 0.36 * r(351 + k + j));
          const u = rr * (0.47 + 0.88 * cos(phi)),
            v = rr * 0.77 * sin(phi);
          m.vertex(
            A + cos(a) * u - sin(a) * v,
            Y + u * 0.28 + rr * 0.14 * r(339 + j + k),
            D + sin(a) * u + cos(a) * v,
            hue,
            0.66 + 0.39 * r(51 + k + j),
          );
        }
        m.vertex(A, Y + size * 0.51, D, hue, 1.08);
        m.vertex(A, Y - size * 0.36, D, hue, 0.42);
        for (let k = 0; k < n; k++) {
          const l = idx + ((k + 1) % n);
          m.idx.push(idx + k, idx + n, l, idx + k, l, idx + n + 1);
        }
      }
    if (active && peak > bed(X, Z) - 0.06) {
      const count = i ? Math.ceil(11 * s.cover) : Math.ceil(55 * s.cover);
      for (let j = 0; j < count; j++) {
        const a = (turn * j) / count,
          rr = radius * (0.54 + 0.11 * r(350 + j));
        anchors.push([X + rr * cos(a), peak - 0.002, Z + rr * sin(a), a + (j ? 5.7 * r(533 + j) : 0)]);
      }
    }
  }
  s.anchors = anchors.slice(0, Math.ceil(s.paths * s.cover));
  return m.build();
}
// True-scale representative three-year lattice repeated on a plausible mouth.
// The growth solver returns endpoints, inner radii and outer radii in mm.
export function lattice(s, tube) {
  const m = geo(),
    color = colors[s.strain],
    sides = 10;
  const bands = [...tube.bands, ...tube.links],
    ends = [];
  const parents = new Set(tube.bands.map((v) => v.parent));
  for (const [j, b] of bands.entries()) {
    const u = V(...b.a).multiplyScalar(0.001),
      v = V(...b.b).multiplyScalar(0.001),
      d = v.clone().sub(u).normalize();
    // Propagate the local frame along the centerline. A fork inherits the
    // actual end vertices of its parent, including changes in wall thickness.
    const root = ends[b.parent];
    const p = root
      ? root.p.clone().addScaledVector(d, -d.dot(root.p)).normalize()
      : d
          .clone()
          .cross(Math.abs(d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0))
          .normalize();
    const q = p.clone().cross(d);
    const terminal = !parents.has(j) && !b.brace;
    let prev = root?.ring;
    const tint = b.alive ? color : [0.56, 0.44, 0.32];
    const band = (pt, r, t, e) => {
      const start = m.size();
      for (let i = 0; i < sides; i++) {
        const a = (i * turn) / sides,
          pos = pt
            .clone()
            .addScaledVector(p, 0.001 * r * cos(a))
            .addScaledVector(q, 0.001 * r * sin(a));
        m.vertex(pos.x, pos.y, pos.z, tint, t * 0.67, b.alive ? e : 0);
      }
      if (prev !== undefined) m.ring(prev, start, sides);
      prev = start;
    };
    if (!root) band(u, b.R, 0.7, 0.22);
    band(u.clone().lerp(v, 0.7), b.R * 1.017, 0.88, 0.41);
    band(v, b.R, 0.68, 0.27);
    ends.push({ p, ring: prev });
    if (terminal) {
      band(v, b.r, 1.22, 0.86);
      band(v.clone().addScaledVector(d, -0.0025), b.r, 0.18, 0);
    }
  }
  const g = m.build(),
    out = new T.InstancedBufferGeometry().copy(g);
  const bases = [];
  for (const point of s.anchors) bases.push(...point);
  out.setAttribute('anchor', new T.InstancedBufferAttribute(new Float32Array(bases), 4));
  out.instanceCount = s.anchors.length;
  out.boundingSphere = new T.Sphere(V(s.x, s.y + s.height * 0.5, s.z), s.height / 2 + 2);
  return out;
}
export function tissueMaterial(stone) {
  const a = stone.clone();
  a.uniforms = stone.uniforms;
  a.vertexShader =
    'attribute vec4 anchor;\n' +
    stone.vertexShader.replace(
      'P=position;N=normal;',
      `
 float c=cos(anchor.w),s=sin(anchor.w);
 mat3 rotate=mat3(c,0.,s,0.,1.,0.,-s,0.,c);
 P=rotate*position+anchor.xyz;N=rotate*normal;`,
    );
  return a;
}
