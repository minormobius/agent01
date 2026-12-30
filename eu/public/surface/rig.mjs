// Original hard-surface truck. One static triangle buffer, articulated in
// the vertex shader so rolling, steering and suspension never rebuild it.
import { track, axle, wheel, gravity } from './drive.mjs';
import { rad } from './world.mjs';
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
layout(location=3) in float part;
uniform vec3 offset,angles;
uniform vec4 spring;
uniform vec3 tire;
uniform mat3 camera;
uniform vec2 lens;
uniform float roll,steer,thrust,clock,drop,lift;
out vec4 tint;
out vec3 N,view;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec3 p=position,n=normal;
 tint=paint;
 if(part>0.5 && part<4.5){
   int k=int(part-1.);
   vec3 hub=vec3(k%2==0?-tire.x:tire.x,tire.z,k<2?-tire.y:tire.y);
   p-=hub;
   p.yz=rot(-roll)*p.yz;n.yz=rot(-roll)*n.yz;
   if(k<2){p.xz=rot(steer)*p.xz;n.xz=rot(steer)*n.xz;}
   p+=hub;p.y+=spring[k];
 }else if(part>4.5){
   float f=part<5.5?thrust:part<6.5?lift:drop;
   float flicker=.89+.11*sin(clock*88.+p.x*3.);
   if(part<5.5)p.z=3.84+(p.z-3.84)*f*flicker;
   else if(part<6.5)p.y=1.6+(p.y-1.6)*f*flicker;
   else p.y=2.95+(p.y-2.95)*f*flicker;
   tint.rgb*=f;
   // Hot core fading into a blue exhaust. Discard unlit bells.
   if(f<.01)tint=vec4(0.,0.,0.,-1.);
   if(part<5.5)tint.rgb*=1.-.80*smoothstep(3.91,6.9,p.z);
 }
 p.xy=rot(angles.z)*p.xy;n.xy=rot(angles.z)*n.xy;
 p.yz=rot(angles.y)*p.yz;n.yz=rot(angles.y)*n.yz;
 p.xz=rot(angles.x)*p.xz;n.xz=rot(angles.x)*n.xz;
 N=n;view=-(p+offset);
 vec3 q=-view*camera;
 gl_Position=vec4(q.xy/lens,q.z*1.000003-.16,q.z);
}`;
const fragment = `#version 300 es
precision highp float;
in vec4 tint;
in vec3 N,view;
uniform vec3 sun;
uniform float beam,brake,thrust;
out vec4 color;
void main(){
 vec3 n=normalize(N),v=normalize(view);
 if(tint.w<0.){
   vec3 c=tint.rgb;
   if(tint.w< -2.5)c*=.52+brake*1.55;
   else if(tint.w< -1.5)c*=.38+thrust*1.36;
   color=vec4(c,1.);return;
 }
 float facing=clamp(dot(n,v),0.,1.);
 float key=max(0.,dot(sun,n))*beam;
 float gloss=tint.w;
 float sky=pow(clamp(.6+.55*reflect(-v,n).y,0.,1.),4.);
 vec3 fill=vec3(.42,.52,.66)*(.75+.25*n.y);
 vec3 base=tint.rgb*(fill+vec3(1.04,.9,.78)*key);
 float spec=pow(max(0.,dot(normalize(v+sun),n)),68.)*beam;
 vec3 rim=vec3(.5,.74,1.)*pow(1.-facing,3.)*(.10+.45*gloss);
 color=vec4(base+rim+gloss*(sky*vec3(.24,.32,.42)+spec*.92),1.);
}`;
const { sin, cos, PI } = Math;
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((x) => x / (Math.hypot(...a) || 1));
const steel = [0.41, 0.51, 0.57, 0.65],
  black = [0.076, 0.09, 0.114, 0.19],
  ink = [0.033, 0.047, 0.062, 0.04],
  tread = [0.135, 0.146, 0.163, 0.04],
  orange = [1.33, 0.31, 0.045, 0.46],
  white = [1.23, 1.25, 1.24, 0.49],
  brass = [0.94, 0.58, 0.21, 0.58],
  glass = [0.035, 0.18, 0.26, 1],
  blue = [0.24, 0.94, 1.5, -1],
  red = [1.6, 0.12, 0.036, -3],
  hot = [0.24, 0.88, 1.6, -2];
function chassis() {
  const data = [];
  let part = 0;
  function tri(a, b, c, paint) {
    const n = unit(cross(add(b, a, -1), add(c, a, -1)));
    for (const p of [a, b, c]) data.push(...p, ...n, ...paint, part);
  }
  function quad(a, b, c, d, paint) {
    tri(a, b, c, paint);
    tri(c, d, a, paint);
  }
  function box(x, y, z, w, h, l, paint, angle = 0) {
    const p = [];
    for (const k of [-1, 1])
      for (const j of [-1, 1])
        for (const i of [-1, 1]) {
          const a = (j * h) / 2,
            b = (k * l) / 2;
          p.push([
            x + (i * w) / 2,
            y + a * cos(angle) - b * sin(angle),
            z + a * sin(angle) + b * cos(angle),
          ]);
        }
    for (const [i, j, k, l] of [
      [0, 2, 3, 1],
      [4, 5, 7, 6],
      [0, 4, 6, 2],
      [1, 3, 7, 5],
      [0, 1, 5, 4],
      [2, 6, 7, 3],
    ])
      quad(p[i], p[j], p[k], p[l], paint);
  }
  function pipe(a, b, r, paint, r2 = r, n = 12, cap = true) {
    const dir = unit(add(b, a, -1));
    const u = unit(cross(dir, Math.abs(dir[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0])),
      v = cross(dir, u);
    let last, end;
    for (let i = 0; i <= n; i++) {
      const theta = (2 * PI * i) / n,
        axis = add(
          u.map((x) => x * cos(theta)),
          v,
          sin(theta),
        );
      const p = add(a, axis, r),
        q = add(b, axis, r2);
      if (i) {
        quad(last, p, q, end, paint);
        if (cap) {
          tri(a, p, last, paint);
          tri(b, end, q, paint);
        }
      }
      last = p;
      end = q;
    }
  }
  // Ladder frame, skid plates and body work.
  box(0, 1.56, 0, 2.43, 0.55, 6.36, ink);
  box(0, 1.94, 0, 3.05, 0.53, 6.98, orange);
  box(0, 2.26, -1.68, 3.05, 0.44, 3.59, orange);
  box(0, 2.46, -2.42, 2.64, 0.21, 1.78, black);
  box(0, 2.73, -0.55, 2.88, 0.64, 2.67, orange);
  box(0, 3.35, -0.43, 2.63, 0.83, 2.13, glass);
  box(0, 3.75, -0.43, 2.94, 0.16, 2.43, orange);
  box(0, 3.85, -0.42, 1.19, 0.06, 2.32, white);
  box(0, 3.875, -0.42, 0.25, 0.06, 2.32, black);
  box(0, 3.94, -1.53, 2.56, 0.17, 0.21, black);
  box(0, 2.29, 3.28, 3.37, 0.62, 0.42, orange);
  box(0, 2.27, 3.5, 2.75, 0.41, 0.06, black);
  box(0, 1.44, 3.4, 3.53, 0.23, 0.42, steel);
  box(0, 1.78, 3.34, 3.05, 0.14, 0.43, ink);
  box(0, 2.59, 1.96, 2.98, 0.22, 2.42, black);
  box(0, 3.11, 0.75, 2.9, 1.02, 0.16, ink);
  for (let i = -3; i <= 3; i++) {
    box(i * 0.343, 3.94, -1.65, 0.25, 0.107, 0.04, blue);
    box(i * 0.106, 2.26, 3.54, 0.045, 0.29, 0.03, steel);
  }
  for (const side of [-1, 1]) {
    const x = 1.38 * side;
    // Cab pillars, roll cage, steps and frame braces.
    for (const z of [-1.53, 0.61]) pipe([x, 2.88, z], [x * 0.98, 3.8, z], 0.097, orange);
    pipe([x, 3.72, 0.72], [x, 2.32, 2.66], 0.09, white);
    pipe([x, 3.73, 0.72], [-x, 2.51, 0.84], 0.073, steel);
    pipe([x, 1.33, -1.06], [x, 1.33, 1.06], 0.087, steel);
    box(side * 1.53, 2.1, 0, 0.07, 0.21, 6.38, white);
    box(x, 2.31, -3.46, 0.32, 0.2, 0.13, blue);
    box(side * 0.88, 2.3, 3.56, 0.89, 0.105, 0.065, red);
    box(side * 0.88, 2.16, 3.56, 0.89, 0.052, 0.063, red);
    box(side * 1.25, 1.44, 3.64, 0.22, 0.23, 0.09, orange);
    box(side * 1.73, 3.29, -1.13, 0.44, 0.34, 0.26, black);
    box(side * 1.73, 3.29, -0.98, 0.34, 0.22, 0.03, steel);
    pipe([side * 1.24, 2.9, 0.7], [side * 1.28, 4.68, 0.76], 0.026, steel, 0.012);
    pipe([side * 1.28, 4.67, 0.76], [side * 1.28, 4.74, 0.76], 0.043, red);
    for (const end of [-1, 1]) {
      const z = end * axle;
      pipe([0, 1.21, z], [side * track, 1.21, z], 0.17, black);
      for (const k of [-1, 1]) {
        pipe([side * 1.04, 1.5, z + k * 0.92], [side * 1.84, 1.18, z], 0.078, steel);
        pipe([side * 1.28, 2.87, z + 0.21 * k], [side * 1.69, 1.05, z + 0.21 * k], 0.122, brass);
      }
      box(side * 1.76, 2.82, z, 1.32, 0.18, 1.64, orange);
      for (const k of [-1, 1]) box(side * 1.76, 2.64, z + k * 1.095, 1.3, 0.18, 0.75, orange, k * 0.52);
    }
    // Twin rocket bells with stepped collars and cooling ribs.
    const x0 = side * 0.855;
    const nozzle = (z, r, to, r2, col, cap = true) =>
      pipe([x0, 3.115, z], [x0, 3.115, to], r, col, r2, 28, cap);
    nozzle(0.91, 0.5, 2.8, 0.59, steel);
    for (let i = 0; i < 6; i++)
      nozzle(1.33 + i * 0.231, 0.62, 1.43 + i * 0.231, 0.62, i === 2 ? orange : black);
    nozzle(2.74, 0.67, 3.04, 0.65, white);
    nozzle(3.04, 0.63, 3.38, 0.49, black);
    nozzle(3.37, 0.47, 3.78, 0.69, steel, false);
    nozzle(3.72, 0.71, 3.86, 0.71, black, false);
    nozzle(3.73, 0.58, 3.87, 0.645, brass, false);
    nozzle(3.31, 0.32, 3.87, 0.58, ink, false);
    nozzle(3.52, 0.39, 3.62, 0.46, hot);
    nozzle(3.625, 0.32, 3.65, 0.325, ink);
    nozzle(3.65, 0.21, 3.655, 0.24, hot);
  }
  for (let j = 0; j < 4; j++) {
    part = j + 1;
    const sign = j % 2 ? 1 : -1,
      x = track * sign,
      z = j < 2 ? -axle : axle;
    const hub = (a, b, r, s, p) => pipe([x + a * sign, wheel, z], [x + b * sign, wheel, z], r, p, s, 28);
    hub(-0.64, 0.64, 0.98, 0.98, ink);
    hub(-0.48, 0.48, 1.15, 1.15, black);
    for (let k = 0; k < 24; k++) {
      const a = (k * PI) / 12;
      for (const side of [-1, 1]) {
        const theta = a + side * 0.043;
        box(
          x + 0.315 * side,
          wheel + 1.165 * cos(theta),
          z + 1.165 * sin(theta),
          0.61,
          0.15,
          0.21,
          k % 3 === 0 ? tread : black,
          theta,
        );
      }
      if (k % 2 === 0) {
        box(x + 0.628 * sign, wheel + 0.937 * cos(a), z + 0.937 * sin(a), 0.066, 0.2, 0.081, tread, a);
        box(x + 0.77 * sign, wheel + 0.45 * cos(a), z + 0.45 * sin(a), 0.067, 0.24, 0.091, steel, a);
      }
    }
    hub(0.43, 0.645, 1.15, 0.97, tread);
    hub(0.642, 0.665, 0.883, 0.88, black);
    hub(0.65, 0.684, 0.7, 0.685, white);
    hub(0.68, 0.71, 0.63, 0.61, orange);
    hub(0.71, 0.73, 0.56, 0.54, ink);
    hub(0.726, 0.823, 0.31, 0.24, steel);
    hub(0.815, 0.845, 0.195, 0.194, orange);
  }
  part = 0;
  for (const x of [-1.89, 1.89])
    for (const z of [-axle, axle]) {
      pipe([x, 2.86, z], [x, 3, z], 0.235, black, 0.27);
      pipe([x, 3, z], [x, 3.02, z], 0.19, steel, 0.19);
      pipe([x, 3.02, z], [x, 3.04, z], 0.14, ink);
    }
  const solid = data.length / 11;
  for (const s of [-1, 1]) {
    part = 5;
    for (const [r, l, shade] of [
      [0.56, 3.82, [0.055, 0.25, 0.65, -1]],
      [0.36, 2.45, [0.12, 0.67, 1, -1]],
      [0.24, 1.36, [1, 1, 0.92, -1]],
    ]) {
      const a = [s * 0.855, 3.115, 3.85],
        b = [s * 0.855, 3.115, 3.85 + l];
      pipe(a, b, r, shade, 0.008, 14, false);
    }
    part = 6;
    pipe([s * 0.96, 1.6, 0], [s * 0.96, -2.5, 0], 0.4, [0.22, 0.6, 1, -1], 0.01);
    part = 7;
    for (const z of [-axle, axle]) {
      pipe([s * 1.89, 3, z], [s * 2.09, 5.6, z], 0.19, [0.06, 0.42, 0.85, -1], 0.01);
      pipe([s * 1.89, 3, z], [s * 1.99, 4.3, z], 0.13, [0.89, 0.8, 0.69, -1], 0.01);
    }
  }
  return { buffer: new Float32Array(data), solid };
}
export function buildRig(gl, program) {
  const spray = iceSpray(gl, program);
  const paint = program(vertex, fragment),
    vao = gl.createVertexArray();
  const { buffer, solid } = chassis();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, buffer, gl.STATIC_DRAW);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, [3, 3, 4, 1][i], gl.FLOAT, false, 44, [0, 12, 24, 40][i]);
  }
  gl.bindVertexArray(null);
  return (t, pos, eye, camera, lens, sun, beam) => {
    gl.bindVertexArray(vao);
    const lift = Math.max(0, 1 - (t.time - t.boost) / 0.45);
    paint({
      lift,
      offset: add(pos, eye, -1),
      angles: [t.heading * rad, t.pitch, t.roll],
      tire: [track, axle, wheel],
      spring: t.suspension,
      steer: t.turn * 0.38,
      roll: t.spin,
      thrust: t.throttle,
      brake: t.brake,
      drop: Number(t.drop),
      clock: t.time,
      camera,
      lens,
      sun,
      beam,
    });
    gl.drawArrays(gl.TRIANGLES, 0, solid);
    if (t.throttle > 0.03 || t.drop || lift) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES, solid, buffer.length / 11 - solid);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
    spray(t, pos, eye, camera, lens);
  };
}

// Ice thrown by the rear tyres keeps its launch velocity in the vacuum.
// Draw in the same depth buffer as the truck so the tyres occlude the spray.
function iceSpray(gl, program) {
  const shader = program(
    `#version 300 es
 layout(location=0) in vec4 p;
 uniform mat3 camera;
 uniform vec2 lens;
 uniform float pixels;
 out float opacity;
 void main(){
 vec3 q=p.xyz*camera;
 gl_Position=vec4(q.xy/lens,q.z*1.000003-.16,q.z);
 gl_PointSize=clamp(pixels*p.w/max(q.z,.4),1.,12.);
 opacity=min(1.,p.w*16.);
 }`,
    `#version 300 es
 precision highp float;
 in float opacity;
 out vec4 color;
 void main(){
 float r=length(gl_PointCoord-.5);
 color=vec4(.71,.91,1.,opacity*(1.-smoothstep(.18,.5,r)));
 }`,
  );
  const vao = gl.createVertexArray(),
    buffer = gl.createBuffer(),
    points = new Float32Array(4 * 320);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  gl.bindVertexArray(null);
  let previous,
    spawned = 0,
    pool = [],
    last = 0;
  return (t, pos, eye, camera, lens) => {
    if (t !== previous) {
      pool = [];
      previous = t;
      last = t.time;
    }
    const dt = Math.min(t.time - last, 0.095);
    last = t.time;
    const speed = Math.abs(t.speed);
    if (t.clearance < 0.55 && speed > 2) {
      spawned += dt * (90 + Math.min(speed, 180) * 4 + 900 * t.impact);
      const a = rad * t.heading,
        s = sin(a),
        c = cos(a);
      for (; spawned >= 1; spawned--) {
        const sign = Math.random() > 0.5 ? 1 : -1;
        const offset = sign * (track + Math.random() - 0.5);
        const kick = sign * (0.6 + 5 * Math.random()),
          drag = t.speed * (0.15 + 0.65 * Math.random());
        pool.push({
          x: pos[0] + c * offset + s * -axle,
          y: pos[1] + 0.21 + offset * sin(t.roll) - axle * sin(t.pitch),
          z: pos[2] + s * offset + c * axle,
          dx: c * kick + s * drag,
          dz: s * kick - c * drag,
          dy: 0.7 + (4 + t.impact * 7) * Math.random(),
          start: t.time - Math.random() * dt,
          size: 0.017 + 0.073 * Math.random(),
        });
      }
    }
    let count = 0;
    pool = pool.slice(-320).filter((p) => {
      const t0 = t.time - p.start;
      const dx = p.x - eye[0] + p.dx * t0,
        dz = p.z - eye[2] + p.dz * t0;
      if (t0 > 1.65 || dx * dx + dz * dz > 2400) return false;
      points[count++] = dx;
      points[count++] = p.y - eye[1] + p.dy * t0 - 0.5 * gravity * t0 * t0;
      points[count++] = dz;
      points[count++] = p.size * (1 - t0 / 1.65);
      return true;
    });
    if (!count) return;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STREAM_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    shader({ camera, lens, pixels: gl.drawingBufferHeight / lens[1] });
    gl.drawArrays(gl.POINTS, 0, count / 4);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };
}
