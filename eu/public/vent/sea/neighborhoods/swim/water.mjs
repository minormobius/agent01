import * as T from '../../../lib/three.mjs';
import { random } from '../../../model.mjs';
import { krillShape } from '../../../field/swarm.mjs';
const { sin, cos, PI, max, min, sqrt } = Math;
export function sky(scene) {
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader: `varying vec3 dir;
 void main(){
 vec3 d=normalize(dir);
 float y=smoothstep(-.6,.52,d.y);
 vec3 c=mix(vec3(.008,.04,.069),vec3(.055,.27,.326),y);
 c+=vec3(.025,.068,.073)*pow(max(0.,dot(d,normalize(vec3(.5,.73,-.25)))),5.);
 gl_FragColor=vec4(c,1.);
 }`,
  });
  const bg = new T.Mesh(new T.SphereGeometry(90, 32, 20), mat);
  bg.frustumCulled = false;
  bg.renderOrder = -2;
  scene.add(bg);
  scene.fog = new T.FogExp2(0x124550, 0.089);
}
export function drift(data, x, z) {
  const { nx, ny, dx, U, V } = data,
    i = min(nx - 1, max(0, Math.floor((x + 300) / dx))),
    j = min(ny - 1, max(0, Math.floor((z + 100) / dx))),
    k = i + nx * j;
  return { u: U[k], v: V[k], k };
}
// Soft billows along the integrated plume centre lines, including their
// horizontal drift. The rendering clock is accelerated and independent of dye time.
export function plumes(scene, data) {
  const pos = [],
    params = [],
    seed = [];
  for (const [i, [x, y, z, X, Y, Z, r, n]] of data.profiles.entries()) {
    for (let j = 0; j < 3; j++) {
      pos.push(x, y, z);
      params.push(X - x, Y - y, Z - z, r);
      seed.push(random(i, j, 0), random(i, j, 1), random(i, j, 2), Math.log2(n + 1));
    }
  }
  const g = new T.BufferGeometry();
  for (const [key, a, n] of [
    ['position', pos, 3],
    ['step4', params, 4],
    ['seed', seed, 4],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(a, n));
  const m = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, size: { value: 700 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 attribute vec4 step4,seed;
 uniform float time,size;
 varying vec2 cover;
 void main(){
 float age=fract(seed.x+time*.6),a=seed.y*6.28318+sin(time*.35+position.y*.7);
 vec3 p=position+step4.xyz*age;
 float rad=(.034+step4.w)*(.3+.85*seed.z);
 p.xz+=rad*vec2(cos(a),sin(a));
 vec4 eye=viewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*eye;
 gl_PointSize=clamp((.24+step4.w*1.7)*size/max(.1,-eye.z),2.,115.);
 cover=vec2(.45*(.85+seed.w*.15)*sin(age*3.14159)*exp(-.085*length(eye.xyz))*smoothstep(.05,.6,-eye.z),seed.y+time*.1);
 }`,
    fragmentShader: `
 varying vec2 cover;
 void main(){
 vec2 d=gl_PointCoord-.5;
 float f=max(0.,1.-2.*length(d));
 float v=.83+.17*sin(22.*d.x+cover.y*16.)*sin(19.*d.y+cover.y);
 gl_FragColor=vec4(.61,.85,.86,cover.x*f*f*v);
 }`,
  });
  const v = new T.Points(g, m);
  v.frustumCulled = false;
  scene.add(v);
  return {
    tick(t, h) {
      m.uniforms.time.value = t;
      m.uniforms.size.value = h;
    },
    dispose() {
      scene.remove(v);
      m.dispose();
      g.dispose();
    },
  };
}
export function flecks(scene) {
  const n = 4200,
    g = new T.BufferGeometry(),
    arr = new Float32Array(3 * n),
    col = new Float32Array(4 * n);
  for (let i = 0; i < n; i++) {
    arr[3 * i] = 22 * random(i, 1);
    arr[3 * i + 1] = 20 * random(i, 2);
    arr[3 * i + 2] = 22 * random(i, 3);
    col.set([random(i, 4), random(i, 5), random(i, 6), i % 3 === 0 ? 0 : 1], 4 * i);
  }
  g.setAttribute('position', new T.BufferAttribute(arr, 3));
  g.setAttribute('kind', new T.BufferAttribute(col, 4));
  const m = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      offset: { value: new T.Vector2() },
      sampleC: { value: new T.Vector2() },
      size: { value: 1 },
    },
    vertexShader: `attribute vec4 kind; uniform float time,size;uniform vec2 offset,sampleC;varying vec4 shade;
 void main(){
 vec3 p=position+vec3(offset.x,time*(kind.y-.4)*.055,offset.y);
 p.x+=sin(time*.52+kind.x*24.)*.065;
 vec3 box=vec3(22.,20.,22.);
 p=mod(p-cameraPosition+.5*box,box)-.5*box;
 vec4 w=viewMatrix*vec4(p+cameraPosition,1.);
 gl_Position=projectionMatrix*w;
 float d=length(p);
 float source=kind.z<.5?sampleC.x:sampleC.y;
 vec3 c=kind.w>.5?(kind.z<.5?vec3(.28,1.,.72):vec3(1.,.6,.24)):vec3(.6,.8,.9);
 float a=kind.w>.5?source:.38;
 gl_PointSize=clamp((kind.w>.5?.018:.008)*(.55+kind.x)*size/max(.07,d),1.,16.);
 shade=vec4(c,a*(1.-smoothstep(4.,10.,d))*(.68+.32*sin(kind.x*70.+time)) * smoothstep(.07,.45,d));
 }`,
    fragmentShader: `
 varying vec4 shade;
 void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(shade.rgb,shade.a*max(0.,1.-r*r));}`,
  });
  const v = new T.Points(g, m);
  v.frustumCulled = false;
  scene.add(v);
  return (t, h, dt, local, a, b) => {
    const u = m.uniforms;
    u.time.value = t;
    u.size.value = h;
    u.offset.value.x += dt * local.u * 80;
    u.offset.value.y += dt * local.v * 80;
    u.sampleC.value.set(a, b);
  };
}
export function grazers(scene) {
  const time = { value: 0 };
  const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.clock = time;
    s.vertexShader =
      'uniform float clock;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
  vec3 transformed=position;
  float beat=clock*13.+instanceMatrix[3].x*4.;
  float tail=max(0.,-position.x);
  transformed.y+=sin(beat+tail*4.)*tail*tail*.36;
  if(position.y<-.10&&position.x>-.45) transformed.x+=.03*sin(beat*1.8+position.x*21.);
  `,
      );
  };
  const mesh = new T.InstancedMesh(krillShape(), mat, 180);
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  const obj = new T.Object3D();
  return (t, near, food, frac) => {
    time.value = t;
    let n = 0;
    for (const s of near) {
      if (s.distance > 12 || !s.shoal) continue;
      const caught = food?.destinations[s.i],
        mass = frac * (caught ? caught[0] + caught[1] : 0);
      const focus = min(1, mass * 1600);
      const count = min(44, Math.ceil(sqrt(s.shoal) * 1.05));
      for (let i = 0; i < count && n < 180; i++) {
        const r = (k) => random(s.i + 97, i, k),
          angle = r(1) * 6.28 + t * (0.31 + 0.26 * r(2)),
          w = 0.32 + (1.25 - 0.46 * focus) * r(3),
          y = 0.1 + (0.95 - 0.39 * focus) * r(4);
        obj.position.set(
          s.x + cos(angle) * w,
          s.y + s.height + y + 0.07 * sin(3 * angle),
          s.z + 0.76 * sin(angle) * w,
        );
        obj.rotation.set(0, -Math.atan2(0.76 * cos(angle), -sin(angle)), 0.22 * cos(3 * angle), 'YXZ');
        obj.scale.setScalar(0.038 + 0.029 * r(7));
        obj.updateMatrix();
        mesh.setMatrixAt(n++, obj.matrix);
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  };
}
