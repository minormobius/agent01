// One world, in metres. The transverse gallery runs along x, monuments stand
// north of it. Everything is built in place, including the rooms out of view.
import { mechanisms } from './mechanisms.js';
import { heavens } from './heavens.js';
import { gallery } from './gallery.js';
import * as T from './foam/vendor/three.module.min.js';
import { negatives, centers, columns, lampX, lampZ } from './floor.js';
const pi = Math.PI,
  half = pi / 2,
  tau = 2 * pi;

export async function palace(renderer) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.065, 195);
  const loader = new T.TextureLoader();
  const [atlas, keyboard, parchment] = await Promise.all(
    ['marble', 'keys', 'paper'].map((name) => loader.loadAsync('art/' + name + '.webp')),
  );
  function slice(image, x, y, w, h, u = 1, v = 1) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(image.image, x, y, w, h, 0, 0, w, h);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.MirroredRepeatWrapping;
    map.repeat.set(u, v);
    map.anisotropy = Math.min(2, renderer.capabilities.getMaxAnisotropy());
    return map;
  }
  const mat = (color, map, shine = 0) =>
    new T.MeshPhongMaterial({
      color,
      map: map || null,
      shininess: shine || 8,
      specular: shine ? 0x98815d : 0x10100d,
    });
  const art = (map) => new T.MeshBasicMaterial({ map, side: T.DoubleSide });
  const tile = slice(atlas, 3, 2, 621, 623, 4, 5),
    vein = slice(atlas, 630, 3, 620, 620);
  const trim = slice(atlas, 3, 780, 620, 252),
    plate = slice(atlas, 631, 632, 619, 613);
  const marble = mat(0xdbcba9, vein),
    basalt = mat(0x695c44, vein);
  const relief = mat(0xffda9c, trim, 23),
    sun = mat(0xffe3b1, plate, 34);
  const gilt = mat(0xb5803e, null, 33),
    rim = mat(0xe0ac58, null, 54);
  const bronze = mat(0x795130, vein, 17),
    iron = mat(0x352f26, null, 25),
    ebony = mat(0x171713, null, 32);
  const ink = mat(0x162532, null, 40),
    ivory = mat(0xe4c487),
    slab = mat(0xa49986, tile, 18);
  const shine = new T.MeshBasicMaterial({ color: 0xffefad });
  const cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 24),
    ball = new T.SphereGeometry(1, 18, 12),
    flat = new T.PlaneGeometry();
  const batches = new Map(),
    moving = [],
    part = new T.Object3D(),
    basis = new T.Matrix4();
  let parent = basis,
    section = 0;
  function local(x, y, z, rx, ry, rz, fn) {
    const save = parent;
    part.position.set(x, y, z);
    part.rotation.set(rx, ry, rz);
    part.scale.setScalar(1);
    part.updateMatrix();
    parent = new T.Matrix4().multiplyMatrices(save, part.matrix);
    fn();
    parent = save;
  }
  function put(g, m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const key = section + ':' + g.id + ':' + m.id;
    if (!batches.has(key)) batches.set(key, { g, m, list: [] });
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    part.rotation.set(rx, ry, rz);
    part.updateMatrix();
    batches.get(key).list.push(new T.Matrix4().multiplyMatrices(parent, part.matrix));
  }
  const box = (m, ...p) => put(cube, m, ...p),
    cyl = (m, x, y, z, r, h, ...p) => put(tube, m, x, y, z, r, h, r, ...p);
  const sphere = (m, x, y, z, r) => put(ball, m, x, y, z, r, r, r);
  const panel = (m, x, y, z, w, h, ...p) => put(flat, m, x, y, z, w, h, 1, ...p);
  const hoop = new T.TorusGeometry(1, 0.018, 6, 64);
  const ring = (m, x, y, z, r, ...p) => put(hoop, m, x, y, z, r, r, r, ...p);
  function canvasArt(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  const gradient = canvasArt(128, 128, (g) => {
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [t, a] of [
      [0, 1],
      [0.22, 0.78],
      [0.48, 0.39],
      [0.8, 0.09],
      [1, 0],
    ])
      f.addColorStop(t, 'rgba(255,255,255,' + a + ')');
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
  });
  const shadow = new T.MeshBasicMaterial({
    map: gradient,
    color: 0x0b0908,
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
  });
  const lightPool = new T.MeshBasicMaterial({
    map: gradient,
    color: 0xffbc51,
    transparent: true,
    blending: T.AdditiveBlending,
    opacity: 0.38,
    depthWrite: false,
  });
  const glow = new T.SpriteMaterial({
    map: gradient,
    color: 0xffaa3d,
    blending: T.AdditiveBlending,
    opacity: 0.65,
    transparent: true,
    depthWrite: false,
  });
  function lamp(x, y, z) {
    for (const [r, h, dy, m] of [
      [0.31, 0.1, 0, iron],
      [0.23, 0.12, 0.09, gilt],
      [0.127, 0.55, 0.41, shine],
      [0.22, 0.07, 0.71, gilt],
      [0.14, 0.12, 0.8, iron],
    ])
      cyl(m, x, y + dy, z, r, h);
    for (let i = 0; i < 4; i++)
      cyl(bronze, x + 0.15 * Math.cos(i * half), y + 0.42, z + 0.15 * Math.sin(i * half), 0.016, 0.56);
    sphere(gilt, x, y + 0.95, z, 0.076);
    const sprite = new T.Sprite(glow);
    sprite.position.set(x, y + 0.4, z).applyMatrix4(parent);
    sprite.scale.setScalar(2.45);
    scene.add(sprite);
    panel(lightPool, x, 0.025, z, 4, 4, -half);
  }
  // Tall shafts with fluted plinths, bands and archivolts.
  function pillar(x, z) {
    box(basalt, x, 0.66, z, 1.57, 1.32, 1.57);
    for (const [dy, w, h, m] of [
      [0.14, 1.95, 0.28, marble],
      [0.36, 1.78, 0.15, gilt],
      [1.26, 1.8, 0.18, marble],
      [1.43, 1.65, 0.1, rim],
      [10.65, 1.72, 0.3, gilt],
      [10.98, 1.92, 0.27, marble],
    ]) {
      box(m, x, dy, z, w, h, w);
    }
    for (const [y, r, h, m] of [
      [1.66, 0.8, 0.34, relief],
      [6.13, 0.622, 8.82, marble],
      [9.95, 0.728, 0.79, relief],
      [10.39, 0.84, 0.21, gilt],
    ])
      cyl(m, x, y, z, r, h);
    for (const y of [1.92, 2.06, 4.6, 7.35, 9.37, 9.54]) cyl(gilt, x, y, z, 0.654, 0.063);
    panel(shadow, x, 0.022, z, 5, 5, -half);
  }
  const curved = new T.TorusGeometry(1, 0.08, 8, 40, pi);
  function arch(x, z, r, yaw = 0) {
    local(x, 10.87, z, 0, yaw, 0, () => {
      put(curved, marble, 0, 0, 0, r, r, 7);
      for (const side of [-1, 1]) put(curved, gilt, 0, 0, side * 0.45, r * 0.98, r * 0.98, 1.4);
      box(relief, 0, r + 0.1, 0, 0.76, 1.65, 1.45);
    });
  }
  function rail(x, z, length, rotation = 0) {
    local(x, 0, z, 0, rotation, 0, () => {
      box(basalt, 0, 0.16, 0, length, 0.32, 0.48);
      box(gilt, 0, 0.99, 0, length, 0.12, 0.34);
      box(marble, 0, 1.09, 0, length, 0.11, 0.4);
      for (let i = 0.36; i < length; i += 0.66) cyl(bronze, i - length / 2, 0.62, 0, 0.079, 0.79);
    });
  }
  function medallion(x, z, r) {
    for (const s of [0.71, 0.91, 1]) ring(gilt, x, 0.03, z, r * s, -half);
    for (let i = 0; i < 32; i++) {
      const a = (i * pi) / 16;
      box(
        gilt,
        x + Math.sin(a) * r * 0.76,
        0.027,
        z + Math.cos(a) * r * 0.76,
        0.046,
        0.02,
        r * (i % 4 ? 0.24 : 0.52),
        0,
        a,
      );
    }
    cyl(sun, x, 0.021, z, r * 0.43, 0.025);
  }
  const sky = heavens(scene);
  const hem = new T.HemisphereLight(0xffeac4, 0x987455, 1.48),
    key = new T.DirectionalLight(0xffe7a0, 2.05);
  key.position.set(-28, 23, 9);
  scene.add(hem, key);
  const edge = new T.DirectionalLight(0xc6e3ff, 1.05);
  edge.position.set(11, 9, -30);
  scene.add(edge);
  const flicker = new T.PointLight(0xffc168, 24, 15, 1.7);
  scene.add(flicker);
  scene.fog = new T.FogExp2(0x999276, 0.018);

  for (const x of centers) {
    box(slab, x, -0.51, -7, 20, 1, 28);
    medallion(x, 0, 3.05);
    for (const i of [-1, 1]) {
      for (const d of [3.1, 3.28]) box(gilt, x + i * d, 0.009, -5, 0.048, 0.022, 22);
      for (const z of [-20, -12, -4, 4]) {
        pillar(x + i * 10, z);
        if (z !== 4) arch(x + i * 10, z + 4, 4, half);
      }
      rail(x + i * 10, -12, 16, half);
      if (x === 32 * i) rail(x + i * 10, 0, 8, half);
      for (const z of columns) {
        pillar(x + i * 4.95, z);
      }
      arch(x, i === 1 ? 6.6 : -20, 4.95);
      lamp(x + i * lampX, 0, lampZ);
    }
    rail(x, 6.6, 20);
    if (x !== 0) rail(x, -20, 20);
    // Spring the clerestory directly from the arches. Its frieze also
    // carries the ribs above the open observatory.
    for (const i of [-1, 1]) {
      for (const [h, y, m, d] of [
        [0.32, 15.32, gilt, 1.4],
        [3.55, 17.25, basalt, 1.15],
        [0.73, 16.51, relief, 1.24],
        [0.18, 17.04, gilt, 1.31],
        [0.31, 18.65, marble, 1.6],
      ]) {
        box(m, x + i * 10, y, -7, d, h, 28);
        box(m, x, y, i === 1 ? 6.6 : -20, 20, h, d);
      }
      for (const z of [-20, -12, -4, 4]) {
        box(basalt, x + i * 10, 13.25, z, 0.95, 4.45, 1.1);
        box(relief, x + i * 10, 14.73, z, 1.34, 0.64, 1.39);
      }
    }
    for (const z of x === 32 ? [-12] : [-12, -4, 4]) {
      box(basalt, x, 18.76, z, 20.2, 0.85, 1.4);
      box(relief, x, 18.25, z, 20, 0.27, 1.48);
    }
    if (x !== 32) {
      // Two banks of carved coffers leave the central skylight open.
      for (const i of [-1, 1]) {
        box(basalt, x + 6.7 * i, 19.1, -7, 7.15, 0.65, 28);
        box(relief, x + 3.23 * i, 18.73, -7, 0.51, 0.47, 28);
        for (const z of [-16, -8, 0]) {
          box(sun, x + 6.65 * i, 18.72, z, 5.94, 0.12, 6.55);
          box(gilt, x + 6.65 * i, 18.64, z, 6, 0.07, 0.067);
        }
      }
    }
    if (x !== 32) box(basalt, x, 18.62, -2, 20, 0.27, 0.22);
    panel(shadow, x, 0.013, -12, 20, 17, -half);
    for (let j = 0; j < 3; j++) {
      const r = 5.1 - j * 0.29;
      box(marble, x, 0.14 + j * 0.255, -12, 2 * r, 0.27, 2 * r - 2);
      box(gilt, x, 0.23 + j * 0.255, -12, 2 * r + 0.04, 0.035, 2 * r - 1.98);
    }
    for (const i of [-1, 1]) lamp(x + i * 4.1, 0.8, -8.94);
  }
  // Two open-air causeways. Identical geometry, different light as the
  // player crosses from the gilded east side into the blue observatory.

  function sign(title) {
    return art(
      canvasArt(1024, 152, (g, w, h) => {
        g.fillStyle = '#191913';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#b99861';
        g.lineWidth = 5;
        g.strokeRect(6, 6, w - 12, h - 12);
        g.lineWidth = 2;
        g.strokeRect(16, 16, w - 32, h - 32);
        g.textAlign = 'center';
        g.font = '600 68px Cinzel,Georgia';
        g.fillStyle = '#ffe5ab';
        g.fillText(title, w / 2, 100);
        for (const x of [55, w - 55]) {
          g.beginPath();
          g.moveTo(x, 51);
          g.lineTo(x + 12, 76);
          g.lineTo(x, 101);
          g.lineTo(x - 12, 76);
          g.fill();
        }
      }),
    );
  }
  const exhibit = gallery(scene, camera, parchment.image);
  const hallLabel = sign('THE GREAT HALL');
  for (const i of [-1, 1]) {
    const x = 16 * i;
    const title = sign(i < 0 ? 'THE ARCHIVE' : 'OBSERVATORY');
    box(slab, x, -0.51, 0, 12.05, 1, 8);
    for (const j of [-1, 1]) {
      rail(x, j * 4, 12);
      for (const shift of [-3, 3]) {
        const angle = (j === 1 ? pi : 0) + i * j * 0.22;
        const px = x + shift,
          pz = j * 3.49;
        local(px, 2.47, pz, 0, angle, 0, () => {
          box(bronze, 0, 0, 0, 3.36, 2.72, 0.24);
          for (const k of [-1, 1]) {
            cyl(gilt, k * 1.52, -1.67, 0, 0.076, 1.59);
            box(relief, k * 1.61, 0, 0.08, 0.16, 2.74, 0.21);
            box(rim, 0, 1.28 * k, 0.09, 3.19, 0.14, 0.17);
            sphere(gilt, k * 1.59, 1.43, 0, 0.128);
          }
        });
        exhibit.frame(px, pz, angle);
      }
      for (const z of [3.05, 3.25]) box(gilt, x, 0.008, j * z, 32, 0.02, 0.055);
      for (const u of [10, 16, 22]) lamp(u * i, 0, j * 2.89);
    }
    for (const u of [10, 16, 22]) {
      if (u === 16) {
        for (const j of [-1, 1]) pillar(u * i, 4 * j);
        arch(u * i, 0, 4, half);
      }
      if (u === 10) {
        for (const z of [-2.27, 2.27]) cyl(gilt, u * i, 8.94, z, 0.028, 7.5);
        box(iron, u * i, 5.06, 0, 0.19, 0.91, 5.85);
        panel(title, u * i - i * 0.101, 5.06, 0, 5.78, 0.87, 0, -i * half);
        panel(hallLabel, u * i + i * 0.101, 5.06, 0, 5.78, 0.87, 0, i * half);
      }
    }
  }
  // The Great Hall: the mechanism has a separate carriage, key levers,
  // paper feed and flywheels. Coordinates are local to the rotating stand.
  section = 1;
  const face = mat(0xffffff, slice(keyboard, 244, 193, 1190, 356));
  const page = mat(0xfff0c4, slice(parchment, 91, 126, 920, 1150));
  local(0, 0.8, -12, 0, 0.27, 0, () => {
    for (const x of [-3, 3])
      for (const z of [-2, 2]) {
        cyl(iron, x, 0.45, z, 0.63, 0.92);
        cyl(relief, x, 0.7, z, 0.71, 0.37);
      }
    box(iron, 0, 1.06, 0, 7.74, 0.75, 5.85);
    box(ebony, 0, 2.45, -0.74, 7.4, 3.74, 4.33);
    box(sun, 0, 4.89, -1, 7.4, 2.02, 3.44);
    box(gilt, 0, 5.93, -1, 7.7, 0.18, 3.63);
    for (const i of [-1, 1]) {
      box(sun, i * 3.71, 2.92, -0.85, 0.16, 3.8, 3.78);
      for (const z of [-2.7, 1.21]) {
        cyl(iron, i * 3.77, 3, z, 0.33, 4.53);
        for (const y of [1.12, 4.9]) cyl(relief, i * 3.77, y, z, 0.396, 0.58);
      }
      for (const z of [-1.45, 0.4]) {
        cyl(iron, i * 3.96, 3, z, 0.84, 0.4, 0, 0, half);
        cyl(bronze, i * 4.2, 3, z, 0.66, 0.15, 0, 0, half);
        ring(rim, i * 4.31, 3, z, 0.62, 0, half);
        cyl(gilt, i * 4.38, 3, z, 0.18, 0.29, 0, 0, half);
      }
      for (const z of [-2.35, -0.72]) box(bronze, i * 3.04, 6.52, z, 0.49, 4.3, 0.53, -0.21);
    }
    panel(face, 0, 3.54, 1.65, 7.5, 2.24);
    box(bronze, 0, 2.34, 1.42, 7.87, 0.21, 1.02);
    // Paper on an inclined platen
    box(iron, 0, 7.21, -1.78, 6.4, 4.24, 0.36, -0.55);
    box(page, 0, 7.22, -1.56, 5.58, 4.02, 0.08, -0.55);
    for (const s of [-1, 1]) box(gilt, s * 3.32, 7.13, -1.76, 0.18, 4.48, 0.51, -0.55);
    for (const [z, y, r] of [
      [-2.92, 9.23, 0.72],
      [-2.41, 8.45, 0.18],
      [-0.47, 5.83, 0.17],
    ]) {
      cyl(ebony, 0, y, z, r, 7.48, 0, 0, half);
      for (const i of [-1, 1]) {
        cyl(gilt, i * 3.67, y, z, r * 1.08, 0.19, 0, 0, half);
        cyl(iron, i * 3.96, y, z, r * 0.52, 0.58, 0, 0, half);
        cyl(relief, i * 4.25, y, z, r * 0.81, 0.34, 0, 0, half);
      }
    }
    for (let j = -18; j <= 18; j++) box(gilt, j * 0.18, 8.47, -2.03, 0.053, 0.61, 0.27, -0.53);
    box(iron, 0, 1.5, 2.75, 7.25, 0.33, 2.13, 0.28);
    for (let row = 0; row < 4; row++) {
      const z = 1.86 + row * 0.47,
        y = 2.29 - row * 0.16;
      for (let col = 0; col < 12; col++) {
        const x = (col - 5.5) * 0.536 + (row % 2) * 0.16;
        cyl(gilt, x, y - 0.21, z, 0.065, 0.45);
        cyl(rim, x, y, z, 0.202, 0.09, 0.22);
        cyl(ebony, x, y + 0.045, z, 0.178, 0.067, 0.22);
      }
    }
    box(bronze, 0, 1.56, 3.61, 4.3, 0.16, 0.26);
  });
  // Archive stacks: irregular calfskin bindings, ribs and gilt labels.
  let seed = 7482;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  section = 2;
  const leather = [0x723823, 0x43553c, 0x482e23, 0x873a1f, 0x234344, 0x502426].map((c) => mat(c));
  function stack(x, z, angle) {
    section++;
    local(x, 0, z, 0, angle, 0, () => {
      box(bronze, 0, 7, 0, 8, 14, 1);
      for (const i of [-1, 1]) {
        box(relief, i * 3.9, 7, 0.48, 0.38, 14, 0.4);
        cyl(gilt, i * 3.68, 7, 0.58, 0.12, 14);
      }
      for (let row = 0; row < 11; row++) {
        const y = row * 1.23 + 0.33;
        box(iron, 0, y, 0.74, 7.6, 0.14, 0.93);
        box(gilt, 0, y, 1.22, 7.6, 0.046, 0.09);
        for (let left = -3.58; left < 3.4;) {
          const w = 0.14 + random() * 0.29,
            h = 0.59 + random() * 0.56,
            z = 0.77 + random() * 0.1;
          box(leather[Math.floor(random() * 6)], left + w / 2, y + h / 2 + 0.06, z, w - 0.013, h, 0.61);
          if (random() > 0.27) box(gilt, left + w / 2, y + h * 0.76, z + 0.31, w - 0.024, 0.054, 0.015);
          left += w;
        }
      }
    });
  }
  for (const x of [-40, -32, -24]) stack(x, -21, 0);
  for (const i of [-1, 1]) for (const z of [-16, -8]) stack(-32 + 11 * i, z, -i * half);
  section++;
  const leaf = art(
    canvasArt(768, 960, (g, w, h) => {
      g.drawImage(parchment.image, 89, 88, 906, 1250, 0, 0, w, h);
      g.strokeStyle = '#915e25';
      g.lineWidth = 5;
      g.strokeRect(25, 25, w - 50, h - 50);
      g.translate(w / 2, h / 2);
      g.fillStyle = '#63431c';
      g.lineWidth = 3;
      for (const r of [101, 149, 244, 280, 287, 301]) {
        g.beginPath();
        g.arc(0, 0, r, 0, tau);
        g.stroke();
      }
      for (let k = 0; k < 24; k++) {
        g.beginPath();
        g.moveTo(-28, 0);
        g.lineTo(0, k % 2 ? 226 : 265);
        g.lineTo(28, 0);
        g.stroke();
        g.rotate(pi / 12);
      }
      for (const [index, t] of ['A E T H E R', 'A R C H I V E'].entries()) {
        g.font = '40px Cinzel,Georgia';
        g.textAlign = 'center';
        g.fillText(t, 0, index ? 395 : -360);
      }
    }),
  );
  local(-32, 0.8, -12, 0, -0.18, 0, () => {
    box(basalt, 0, 1.39, 0, 7.1, 2.78, 3.8);
    box(sun, 0, 1.64, 1.93, 6.9, 2.71, 0.2);
    for (const y of [0.34, 2.77]) box(relief, 0, y, 0, 7.67, 0.53, 4.84);
    for (const i of [-1, 1]) {
      cyl(gilt, i * 3.44, 1.49, 2.13, 0.29, 2.8);
      sphere(rim, i * 3.44, 2.86, 2.13, 0.34);
    }
    local(0, 5.4, 0, -0.64, 0, 0, () => {
      for (const i of [-1, 1])
        local(i * 2.17, 0, 0.31, 0, -i * 0.18, 0, () => {
          box(sun, 0, 0, 0, 4.5, 6.39, 0.31);
          box(ivory, 0, 0, 0.42, 4.31, 6.1, 0.65);
          for (let n = 0; n < 6; n++) box(gilt, 0, 0, 0.24 + n * 0.09, 4.35, 6.13, 0.024);
          panel(leaf, 0, 0, 0.76, 4.3, 6.09);
        });
      cyl(bronze, 0, 0, 0.12, 0.32, 6.5);
    });
  });
  // The night editor's wall. These lamps frame the empty sky between pillars.
  section++;
  for (const z of negatives) {
    local(41.54, 2.47, z, 0, -half, 0, () => {
      box(ebony, 0, 0, 0, 3.24, 2.65, 0.23);
      for (const side of [-1, 1]) {
        box(rim, 1.57 * side, 0, 0.1, 0.1, 2.61, 0.12);
        box(relief, 0, 1.27 * side, 0.1, 3.31, 0.13, 0.16);
        cyl(bronze, side * 1.32, -1.83, 0, 0.069, 1.3);
        sphere(gilt, side * 1.57, 1.32, 0, 0.115);
      }
      box(iron, 0, 1.49, 0.27, 1.66, 0.12, 0.48);
      box(shine, 0, 1.41, 0.36, 1.26, 0.044, 0.27);
    });
  }
  // Telescope, calibrated brass scales and a slowly precessing armillary.
  section++;
  local(32, 0.8, -12, 0, -0.35, 0, () => {
    for (const [m, y, r, h] of [
      [iron, 0.27, 3.26, 0.56],
      [relief, 0.68, 3.18, 0.32],
      [ink, 1.66, 2.95, 1.69],
      [gilt, 2.5, 3.1, 0.16],
      [iron, 2.89, 2.45, 0.69],
      [relief, 3.24, 2.2, 0.25],
      [gilt, 4.3, 0.88, 2.2],
    ])
      cyl(m, 0, y, 0, r, h);
    for (let i = 0; i < 42; i++) {
      const a = (tau * i) / 42;
      box(rim, 2.956 * Math.cos(a), 1.79, 2.956 * Math.sin(a), 0.1, i % 3 ? 0.57 : 1.23, 0.08);
    }
    local(0, 5.56, 0, 0, 0, 1.04, () => {
      for (const [m, y, r, h] of [
        [bronze, 1.41, 1.05, 6.41],
        [ink, 4.75, 0.88, 2.71],
        [gilt, 6.49, 0.97, 0.94],
        [ink, -2.12, 0.75, 2.91],
        [gilt, -3.93, 0.36, 1.3],
        [ebony, -4.8, 0.29, 0.61],
        [relief, -5.17, 0.45, 0.32],
      ])
        cyl(m, 0, y, 0, r, h);
      for (const y of [-3.36, -3.04, -1.78, -1.35, 1.2, 1.58, 2.7, 3.58, 4.5, 5.95, 6.97])
        cyl(rim, 0, y, 0, y < -2 ? 0.81 : 1.11, 0.115);
      cyl(ink, 0, 7.05, 0, 0.86, 0.19);
      cyl(iron, 0, 0, 0, 1.41, 2.51, half);
      for (const s of [-1, 1]) {
        cyl(relief, 0, 0, 1.3 * s, 1.42, 0.27, half);
        cyl(gilt, 0, 0, 1.53 * s, 0.44, 0.3, half);
        ring(rim, 0, 0, 1.45 * s, 1.31);
        for (let j = 0; j < 16; j++) box(gilt, 0, 0, 1.49 * s, 2.55, 0.047, 0.08, 0, 0, (j * pi) / 16);
      }
      cyl(gilt, 1.31, 1.12, 0, 0.18, 3.6);
    });
  });
  for (const x of [-32, 0]) {
    const group = new T.Group();
    group.position.set(x, 13.9, -2);
    scene.add(group);
    for (let j = 0; j < 4; j++) {
      const orbit = new T.Mesh(new T.TorusGeometry(1.24 + j * 0.32, 0.022, 8, 88), rim);
      orbit.rotation.set(0.4 + j * 0.47, 0.63 * j, 0.28);
      group.add(orbit);
      const planet = new T.Mesh(ball, gilt);
      planet.position.x = 1.24 + 0.32 * j;
      planet.scale.setScalar(0.15);
      orbit.add(planet);
    }
    const core = new T.Mesh(ball, sun);
    core.scale.setScalar(0.75);
    group.add(core);
    cyl(gilt, x, 17.1, -2, 0.04, 3.1);
    moving.push(group);
  }
  // A second, much deeper arcade behind the typewriter. Each bay can
  // actually be crossed and is open to the surrounding terraces.
  section++;
  const annLabel = sign('ALCHEMICAL ANNEX');
  box(slab, 0, -0.53, -27, 9.65, 1.03, 13);
  for (const side of [-1, 1]) {
    rail(4.79 * side, -27, 12, half);
    box(gilt, side * 2.63, 0.012, -27, 0.076, 0.024, 13);
    rail(7.43 * side, -20, 4.85);
    for (const z of [-26, -32]) {
      pillar(side * 4.95, z);
      arch(side * 4.95, z + 3, 3, half);
      lamp(side * 4.1, 0, z + 2);
    }
    cyl(gilt, side * 2.14, 9.5, -20, 0.032, 9.5);
  }
  for (const z of [-26, -32]) arch(0, z, 4.95);
  box(ebony, 0, 4.65, -20, 6.23, 1.01, 0.23);
  panel(annLabel, 0, 4.65, -19.875, 6.15, 0.91);
  panel(hallLabel, 0, 4.65, -20.125, 6.15, 0.91, 0, pi);
  // A constellation of towers, lanterns and viaducts. Keep the skyline
  // fixed in world space so that the nearer roofs have stronger parallax.
  section++;
  const windowLight = new T.MeshBasicMaterial({ color: 0xffedbc });
  const towerRoof = new T.ConeGeometry(1, 1, 8);
  for (let i = 0; i < 42; i++) {
    const a = i * 2.39996,
      r = 54 + random() * 26;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r - 14;
    if (Math.abs(x) < 18 && z < -28) continue;
    const h = random() * 30 - 10,
      w = 1.85 + random() * 3.9;
    local(x, 0, z, 0, a, 0, () => {
      box(basalt, 0, h - 31, 0, w * 2, 62, w * 2);
      for (const y of [h - 13, h - 1.4, h]) {
        box(marble, 0, y, 0, w * 2.25, 0.7, w * 2.25);
        box(relief, 0, y + 0.45, 0, w * 2.1, 0.27, w * 2.1);
      }
      for (const j of [-1, 1]) {
        box(marble, j * w, h - 10, w, 1, 20, 1);
        box(marble, -w, h - 10, j * w, 1, 20, 1);
        box(windowLight, j * w * 0.45, h - 6, w + 0.04, 0.22, 3.7, 0.08);
        box(windowLight, -w - 0.04, h - 6, j * w * 0.45, 0.08, 3.7, 0.22);
        cyl(marble, j * w * 0.73, h + 3.3, w * 0.7, 0.34, 6);
        cyl(marble, j * w * 0.73, h + 3.3, -w * 0.7, 0.34, 6);
      }
      box(marble, 0, h + 6.3, 0, w * 1.98, 0.5, w * 1.98);
      put(towerRoof, bronze, 0, h + 8.77, 0, w * 1.32, 4.6, w * 1.32);
      cyl(gilt, 0, h + 11, 0, 0.105, 3);
      sphere(shine, 0, h + 12.5, 0, 0.27);
    });
  }
  for (const [z, y] of [
    [25, 4],
    [-61, -8],
  ]) {
    local(0, y - 14, z, 0, 0, 0, () => {
      box(basalt, 0, 14.66, 0, 106, 1.7, 6);
      box(marble, 0, 15.55, 0, 107, 0.36, 6.55);
      for (let i = -5; i <= 5; i++) {
        box(marble, i * 10, 0, 0, 2.6, 28, 5);
        arch(i * 10 + 5, 0, 5);
        cyl(gilt, i * 10, 17, 0, 0.16, 3);
        sphere(shine, i * 10, 18.5, 0, 0.41);
      }
    });
  }
  // The Annex. A still surrounded by a ring of open arches, suspended
  // retorts, and a moving carousel of real post panels.
  section++;
  const fire = new T.MeshPhongMaterial({
    color: 0x59fff1,
    emissive: 0x0ab9b2,
    specular: 0xd1fffe,
    shininess: 28,
  });
  const elixir = new T.MeshPhongMaterial({ color: 0xffb765, emissive: 0xb34b20, shininess: 22 });
  const halo = new T.SpriteMaterial({
    map: gradient,
    color: 0x3df8e8,
    blending: T.AdditiveBlending,
    transparent: true,
    opacity: 0.73,
    depthWrite: false,
  });
  local(0, 0, -44, 0, 0, 0, () => {
    cyl(slab, 0, -0.54, 0, 13.65, 1.06);
    for (const r of [5.1, 5.35, 9.4, 10, 11.3]) ring(gilt, 0, 0.03, 0, r, -half);
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12,
        b = a + pi / 12;
      const x = 13 * Math.sin(b),
        z = 13 * Math.cos(b);
      pillar(x, z);
      arch(12.56 * Math.sin(a), 12.56 * Math.cos(a), 3.37, a);
      local(0, 0, 0, 0, a, 0, () => {
        if (i !== 0) rail(0, 12.6, 6.7);
        box(relief, 0, 14.52, 12.54, 6.91, 0.78, 1.12);
        box(gilt, 0, 15, 12.54, 7.02, 0.2, 1.36);
        box(gilt, 0, 0.032, 7.35, 0.064, 0.032, 3.69);
        cyl(gilt, 0, 11.21, 10, 0.037, 6.5);
        sphere(bronze, 0, 8.23, 10, 0.7);
        sphere(i % 2 ? fire : elixir, 0, 7.84, 10, 0.56);
        cyl(gilt, 0, 7.4, 10, 0.14, 0.61);
        if (i !== 0) {
          const c = i % 2 ? elixir : fire;
          cyl(iron, 0, 0.62, 10.65, 0.91, 1.27);
          cyl(gilt, 0, 1.32, 10.65, 1, 0.15);
          sphere(c, 0, 2.14, 10.65, 0.78);
          cyl(gilt, 0, 3.22, 10.65, 0.33, 1.08);
          ring(gilt, 0, 2.15, 10.65, 0.89, 0, half);
          put(curved, bronze, 0.71, 3.72, 10.65, 0.71, 0.87, 1.66);
          cyl(bronze, 1.43, 2.31, 10.65, 0.085, 2.9);
        }
      });
    }
    for (const [y, h, r, m] of [
      [0.21, 0.44, 4.03, basalt],
      [0.49, 0.15, 3.85, rim],
      [0.75, 0.39, 3.44, bronze],
      [1.02, 0.23, 3.6, relief],
      [1.26, 0.27, 3.17, iron],
      [1.42, 0.09, 2.95, fire],
    ])
      cyl(m, 0, y, 0, r, h);
    for (let i = 0; i < 28; i++) {
      const a = (tau * i) / 28;
      cyl(gilt, Math.sin(a) * 3.08, 1.63, Math.cos(a) * 3.08, 0.11, 0.84);
      sphere(shine, Math.sin(a) * 3.08, 2.1, Math.cos(a) * 3.08, 0.144);
    }
    for (let i = 0; i < 4; i++)
      ring(i === 2 ? fire : rim, 0, 4.37, 0, 1.34 + i * 0.31, i * 0.62, 0.53 * i);
    sphere(fire, 0, 4.37, 0, 1.06);
    const radiance = new T.Sprite(halo);
    radiance.position.set(0, 4.37, -44);
    radiance.scale.setScalar(10);
    scene.add(radiance);
    cyl(fire, 0, 3, 0, 0.074, 3.2);
    for (let i = 0; i < 8; i++) exhibit.frame(0, 0, 0, true);
  });
  const vapor = new T.BufferGeometry(),
    drops = new Float32Array(720 * 3);
  vapor.setAttribute('position', new T.BufferAttribute(drops, 3));
  const sparks = new T.Points(
    vapor,
    new T.PointsMaterial({
      size: 0.14,
      color: 0x70fff1,
      map: gradient,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  sparks.position.z = -44;
  sparks.frustumCulled = false;
  scene.add(sparks);
  function alchemy(t) {
    sparks.visible = camera.position.z < -18;
    if (!sparks.visible) return;
    for (let i = 0; i < drops.length; i += 3) {
      const h = (i * 0.387 + t * 1.19) % 12,
        a = i * 0.2 + h * 0.94 + t * 0.37,
        r = 1.7 + 0.14 * h + Math.cos(i * 21);
      drops[i] = Math.sin(a) * r;
      drops[i + 1] = 1.54 + h;
      drops[i + 2] = Math.cos(a) * r;
    }
    vapor.attributes.position.needsUpdate = true;
  }

  const press = mechanisms({
    scene,
    local,
    box,
    ring,
    cyl,
    sphere,
    panel,
    canvasArt,
    gradient,
    art,
    gilt,
    rim,
    ebony,
    bronze,
    relief,
    parchment,
  });
  let prevTime = 0;
  for (const { g, m, list } of batches.values()) {
    const mesh = new T.InstancedMesh(g, m, list.length);
    list.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    scene.add(mesh);
  }
  // The upper gaps between the arcade bays admit shafts of amber light.
  const beam = canvasArt(128, 256, (g, w, h) => {
    for (let x = 0; x < w; x++) {
      const v = g.createLinearGradient(0, 0, 0, h);
      const a = Math.sin((x * pi) / w) ** 2 * (0.56 + random() * 0.44);
      v.addColorStop(0, 'rgba(255,242,184,' + a + ')');
      v.addColorStop(1, 'rgba(255,227,154,0)');
      g.fillStyle = v;
      g.fillRect(x, 0, 1, h);
    }
  });
  const beamMat = new T.MeshBasicMaterial({
    map: beam,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.24,
    transparent: true,
  });
  for (const x of [-32, 0, 32])
    for (const z of [-15, -8, 0]) {
      const ray = new T.Mesh(flat, beamMat);
      ray.scale.set(4.4, 20, 1);
      ray.rotation.z = 0.51;
      ray.position.set(x - 3.4, 9, z);
      scene.add(ray);
    }
  const points = new T.BufferGeometry();
  const mote = new Float32Array(4200);
  for (let i = 0; i < mote.length;) {
    mote[i++] = random() * 90 - 45;
    mote[i++] = random() * 15;
    mote[i++] = random() * 30 - 22;
  }
  points.setAttribute('position', new T.BufferAttribute(mote, 3));
  const dust = new T.Points(
    points,
    new T.PointsMaterial({
      size: 0.078,
      color: 0xffda89,
      opacity: 0.9,
      transparent: true,
      map: gradient,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(dust);
  const dayFog = new T.Color(0xb2a37e),
    nightFog = new T.Color(0x143c4b),
    sunny = new T.Color(0xffedb8),
    moon = new T.Color(0x82c4f6);
  const marker = new T.Vector3();
  return {
    print(paper) {
      press.print(paper);
      exhibit.negativesOf(paper);
    },
    hang: exhibit.hang,
    pick: exhibit.pick,
    draw(player, bob, t) {
      const x = player.x;
      const n = Math.max(T.MathUtils.smoothstep(x, 8, 25), T.MathUtils.smoothstep(-player.z, 16, 35));
      beamMat.opacity = 0.24 - 0.14 * n;
      sky(player, t, n);
      scene.fog.color.lerpColors(dayFog, nightFog, n);
      scene.fog.density = 0.017 + 0.004 * (1 - n);
      hem.color.lerpColors(sunny, moon, n);
      hem.intensity = 1.24 - 0.68 * n;
      key.color.lerpColors(sunny, moon, n);
      key.intensity = 2.54 - 1.35 * n;
      flicker.position.set(x + 2, 3.2, player.z - 2);
      flicker.intensity = 14 + Math.sin(t * 4) * 0.56 + n * 6;
      for (const group of moving) group.rotation.y = t * 0.14;
      dust.position.set(0.5 * Math.cos(t * 0.11), 0.64 * Math.sin(t * 0.21), 0.4 * Math.sin(t * 0.17));
      camera.position.set(x, 1.86 + bob, player.z);
      camera.rotation.set(player.pitch, -player.yaw, 0, 'YXZ');
      press.turn(t === 0 ? 1 : Math.max(0, Math.min(0.15, t - prevTime)));
      prevTime = t;
      alchemy(t);
      exhibit.orbit(t);
      renderer.render(scene, camera);
      exhibit.project();
    },
    project(x, y, z) {
      marker.set(x, y, z).project(camera);
      return marker.z > 1 || marker.z < 0
        ? null
        : [((marker.x + 1) * innerWidth) / 2, ((1 - marker.y) * innerHeight) / 2];
    },
    resize(w, h, q) {
      renderer.setSize(Math.round(w * q), Math.round(h * q), false);
      camera.aspect = w / h;
      camera.fov = camera.aspect < 1 ? 85 : 68;
      camera.updateProjectionMatrix();
    },
  };
}
