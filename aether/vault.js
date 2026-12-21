// A second lens under the Archive. Keep the palace camera where the player
// left it. Reuse the same renderer and meshes for every floor of the ascent.
import * as T from './foam/vendor/three.module.min.js';
let chamber;
const smooth = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
function build() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { antialias: true });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context });
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x17211f, 0.054);
  scene.background = new T.Color(0x0d1214);
  const eye = new T.PerspectiveCamera(53, 1, 0.05, 50);
  const map = new T.TextureLoader().load('art/marble.webp');
  map.colorSpace = T.SRGBColorSpace;
  map.repeat.set(0.48, 0.44);
  const rough = (color) => new T.MeshStandardMaterial({ map, color, roughness: 0.8 });
  const stone = rough(0x988468),
    slate = rough(0x506063),
    carved = rough(0xd6a479);
  const brass = new T.MeshStandardMaterial({ color: 0xc58f43, metalness: 0.42, roughness: 0.35 });
  const fire = new T.MeshBasicMaterial({ color: 0xffefb2 });
  const cube = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(1, 1, 1, 24);
  const curve = new T.TorusGeometry(1, 0.12, 8, 44, Math.PI);
  const batches = new Map();
  const pose = new T.Object3D();
  function put(g, m, x, y, z, w, h, d, rot = 0) {
    const id = g.id + ' ' + m.id;
    if (!batches.has(id)) batches.set(id, { g, m, matrices: [] });
    pose.position.set(x, y, z);
    pose.scale.set(w, h, d);
    pose.rotation.z = rot;
    pose.updateMatrix();
    batches.get(id).matrices.push(pose.matrix.clone());
  }
  const box = (...a) => put(cube, ...a);
  const shaft = (m, x, y, z, r, h) => put(cylinder, m, x, y, z, r, h, r);
  const candles = [];
  const halo = document.createElement('canvas');
  halo.width = halo.height = 128;
  const g = halo.getContext('2d'),
    fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#fff8c4');
  fade.addColorStop(0.21, '#fab354a0');
  fade.addColorStop(1, '#e2782900');
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  const material = new T.SpriteMaterial({
    map: new T.CanvasTexture(halo),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  for (let j = -4; j <= 4; j++)
    for (let k = 0; k < 8; k++)
      box((j + k) % 2 ? stone : slate, j * 1.8, -0.18, k * 1.52, 1.78, 0.36, 1.5);
  const light = new T.DirectionalLight(0xffdfb6, 1.52);
  light.position.set(5, 10, 3);
  scene.add(light, new T.HemisphereLight(0xb8dbed, 0x524936, 1.44));
  const stairs = [],
    lamps = [];
  for (const x of [-4, 0, 4]) {
    for (let step = 0; step <= 3; step++) {
      const z = -step * 3.4,
        y = step * 0.57;
      for (let i = 0; i < 21; i++) {
        const a = ((i + 0.5) * Math.PI) / 21;
        box(
          i % 2 ? stone : carved,
          x + Math.cos(a) * 1.72,
          2.38 + y + Math.sin(a) * 1.72,
          z,
          0.52,
          0.25,
          0.84,
          a,
        );
      }
      for (const r of [1.45, 1.54, 1.93]) put(curve, brass, x, 2.38 + y, z + 0.43, r, r, 0.44);
      box(carved, x, 4.88 + y, z, 4, 1.51, 1.2);
      box(brass, x, 4.42 + y, z + 0.57, 4, 0.07, 0.12);
      box(stone, x, 5.81 + y, z, 4, 0.38, 2);
      for (const sign of [-1, 1]) {
        const col = x + 1.72 * sign;
        box(slate, x + 1.93 * sign, 1.64 + y, z - 1.66, 0.94, 4.97, 3.43);
        shaft(carved, col, 1.16 + y, z + 0.13, 0.27, 2.39);
        for (const h of [0.14, 0.38, 2.07, 2.33]) {
          shaft(stone, col, y + h, z + 0.13, 0.39, 0.23);
          shaft(brass, col, y + h + 0.1, z + 0.13, 0.41, 0.06);
        }
        if (!step) {
          shaft(brass, col, 1.21, 0.57, 0.14, 0.14);
          shaft(fire, col, 1.46, 0.57, 0.067, 0.46);
          const glow = new T.Sprite(material);
          glow.position.set(col, 1.5, 0.73);
          glow.scale.setScalar(1.85);
          scene.add(glow);
          candles.push(glow);
        }
      }
    }
    const flight = new T.Group();
    flight.position.set(x, 0, 0);
    scene.add(flight);
    stairs.push(flight);
    for (let j = 0; j < 20; j++) {
      const tread = new T.Mesh(cube, j % 2 ? slate : stone);
      tread.position.set(0, j * 0.138 - 0.12, -j * 0.55);
      tread.scale.set(3.3, 0.24, 0.55);
      flight.add(tread);
    }
    const torch = new T.PointLight(0xffb753, 17, 11);
    torch.position.set(x, 2, -1.8);
    lamps.push(torch);
    scene.add(torch);
    const window = new T.Mesh(cube, new T.MeshBasicMaterial({ color: 0xffdeb1 }));
    window.position.set(x, 3.7, -11);
    window.scale.set(3, 3.1, 0.1);
    scene.add(window);
  }
  for (const { g, m, matrices } of batches.values()) {
    const batch = new T.InstancedMesh(g, m, matrices.length);
    matrices.forEach((v, i) => batch.setMatrixAt(i, v));
    scene.add(batch);
  }
  return { renderer, scene, eye, stairs, lamps, candles };
}
export function vault(holder, n, misses) {
  if (n !== 3) return;
  chamber ??= build();
  if (!chamber) return;
  const { renderer, eye, scene, lamps, candles, stairs } = chamber;
  holder.querySelector('canvas').replaceWith(renderer.domElement);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected = -1,
    tour,
    raf,
    prev = 0,
    dirty = true;
  function draw(time) {
    raf = requestAnimationFrame(draw);
    if (document.hidden || !holder.isConnected || (!dirty && !tour && (still || time - prev < 66)))
      return;
    const w = holder.clientWidth,
      h = holder.clientHeight;
    if (!w || !h) return;
    if (dirty) {
      const q = Math.min(1.6, devicePixelRatio, Math.sqrt(620000 / (w * h)));
      renderer.setSize(w * q, h * q, false);
      eye.aspect = w / h;
      eye.fov = (2 * Math.atan(Math.max(2.3, 6 / eye.aspect) / 8) * 180) / Math.PI;
      eye.updateProjectionMatrix();
      dirty = false;
    }
    const t = tour ? Math.min(1, (time - tour.start) / tour.duration) : 0;
    const move = smooth(0.04, 1, t);
    const dest = tour ? (tour.slot - 1) * 4 : 0;
    const advance = tour?.correct ? move * 14 : Math.sin(move * Math.PI) * 4.55;
    const x = tour?.correct ? dest * smooth(0, 0.56, t) : dest * Math.sin(move * Math.PI);
    eye.position.set(x, 2.03 + Math.max(0, advance - 8) * 0.24, 8 - advance);
    eye.lookAt(x, (tour ? 2.08 : 2.02) + Math.max(0, advance - 8) * 0.28, -10);
    if (tour?.correct) renderer.domElement.style.opacity = String(1 - smooth(0.78, 1, t));
    lamps.forEach((lamp, i) => {
      const hot = tour ? tour.slot === i : selected === i;
      const wrong = misses.includes(i) || (tour?.slot === i && !tour.correct);
      lamp.color.set(wrong ? 0xd75a28 : hot ? 0xffdf79 : 0x78e0d1);
      lamp.intensity = wrong ? 4 : hot ? 48 : 15;
      stairs[i].position.y = misses.includes(i)
        ? -3
        : -1.26 + (tour?.slot === i && tour.correct ? 1.26 * smooth(0, 0.46, t) : 0);
    });
    if (!still) candles.forEach((s, i) => s.scale.setScalar(1.8 + Math.sin(time * 0.006 + i) * 0.21));
    renderer.render(scene, eye);
    prev = time;
    if (t >= 1) tour.finish();
  }
  renderer.domElement.style.opacity = '1';
  const observer = new ResizeObserver(() => (dirty = true));
  observer.observe(holder);
  raf = requestAnimationFrame(draw);
  return {
    light(slot) {
      selected = slot;
      dirty = true;
    },
    travel(slot, correct) {
      return new Promise((finish) => {
        tour = { slot, correct, start: performance.now(), duration: correct ? 1060 : 640, finish };
      });
    },
    stop() {
      observer.disconnect();
      cancelAnimationFrame(raf);
      tour?.finish();
    },
  };
}
