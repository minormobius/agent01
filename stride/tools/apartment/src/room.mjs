import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function furnish(model, objects) {
  const PI = Math.PI;
  let seed = 27613;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = new Map();
  const mat = (color) => {
    if (typeof color !== "string") return color;
    if (!colors.has(color))
      colors.set(color, new T.MeshStandardMaterial({ color, roughness: 0.82 }));
    return colors.get(color);
  };
  function tex(size, painter) {
    let a = document.createElement("canvas");
    a.width = a.height = size;
    painter(a.getContext("2d"), size);
    const m = new T.CanvasTexture(a);
    m.colorSpace = T.SRGBColorSpace;
    m.wrapS = m.wrapT = T.RepeatWrapping;
    m.anisotropy = 4;
    return m;
  }
  const flooring = new T.MeshStandardMaterial({
    map: tex(1536, (c, S) => {
      const w = S / 4,
        h = S / 19;
      c.fillStyle = "#be936d";
      c.fillRect(0, 0, S, S);
      for (let i = 0; i < 19; i++)
        for (let j = -1; j < 4; j++) {
          const x = w * (j + (i % 3) * 0.333),
            y = h * i;
          c.fillStyle = [
            "#e9c89e",
            "#e6c399",
            "#f0d2ac",
            "#efcda5",
            "#e3be94",
            "#edc99f",
            "#e8c9a3",
          ][Math.floor(rand() * 7)];
          c.fillRect(x + 1.4, y + 1.2, w - 1.4, h - 1.2);
          for (let k = 0; k < 68; k++) {
            let u = x + rand() * w,
              v = y + rand() * h;
            c.lineWidth = rand() * 1.7;
            c.strokeStyle = rand() < 0.4 ? "#ffffff34" : "#90664019";
            c.beginPath();
            c.moveTo(u, v);
            c.quadraticCurveTo(
              u + 40,
              v + rand() * 5,
              Math.min(x + w, u + rand() * 300),
              v + rand() * 2 - 1,
            );
            c.stroke();
          }
        }
    }),
    roughness: 0.8,
  });
  const rug = new T.MeshStandardMaterial({
    map: tex(768, (c, s) => {
      c.fillStyle = "#fbf1d9";
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 16; i++) {
        c.fillStyle =
          i % 4 === 0 ? "#ca6336" : i % 4 === 1 ? "#dcab71" : i % 4 === 2 ? "#485d7d" : "#ec9e67";
        c.fillRect(i * 48, 0, 24, s);
        c.fillRect(i * 48 + 30, 0, 5, s);
      }
      for (let k = 0; k < 768; k++) {
        c.fillStyle = k % 2 ? "#47261923" : "#fffff328";
        c.fillRect(0, k, s, 1);
      }
    }),
  });
  const shadeTexture = tex(128, (c, s) => {
    const grad = c.createRadialGradient(64, 64, 5, 64, 64, 64);
    grad.addColorStop(0, "#211409ee");
    grad.addColorStop(0.65, "#25140380");
    grad.addColorStop(1, "#29160900");
    c.fillStyle = grad;
    c.fillRect(0, 0, s, s);
  });
  const shading = new T.MeshBasicMaterial({
    map: shadeTexture,
    transparent: true,
    opacity: 0.39,
    depthWrite: false,
  });
  const oak = "#c48751",
    honey = "#dfac72",
    walnut = "#9a603f",
    ivory = "#f7f2e8",
    wall = "#eee9dc",
    ink = "#273144",
    teal = "#314e6b",
    slate = "#495462",
    metal = "#a3acb3",
    gold = "#bf7843",
    paper = "#ffffff",
    shadow = "#3b342e",
    sea = "#355f84";
  const chrome = new T.MeshPhongMaterial({ color: "#b7c4cd", specular: "#dddde4", shininess: 24 });
  const group = (p, x = 0, y = 0, z = 0, a = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.z = a;
    p.add(g);
    return g;
  };
  const walls = [group(model), group(model), group(model)];
  const entry = group(model);
  const table = group(model);
  const solid = group(model);
  function shape(p, geo, x, y, z, col) {
    let o = new T.Mesh(geo, mat(col));
    o.position.set(x, y, z);
    p.add(o);
    return o;
  }
  function box(p, x, y, z, u, v, h, col, r = 0) {
    return shape(
      p,
      r ? new RoundedBoxGeometry(u, v, h, r > 0.034 ? 3 : 1, r) : new T.BoxGeometry(u, v, h),
      x,
      y,
      z,
      col,
    );
  }
  function cyl(p, x, y, z, r, h, col, r2 = r, n = 24) {
    const g = new T.CylinderGeometry(r2, r, h, n);
    g.rotateX(PI / 2);
    return shape(p, g, x, y, z, col);
  }
  function blob(p, x, y, z, dx, dy, dz, col) {
    return shape(p, new T.SphereGeometry(1, 16, 10).scale(dx, dy, dz), x, y, z, col);
  }
  function shade(g, x, y, u, v, z = 0.009) {
    return shape(g, new T.PlaneGeometry(u, v), x, y, z, shading);
  }
  function plant(p, x, y, z, h) {
    const g = group(p, x, y, z);
    cyl(g, 0, 0, h * 0.14, h * 0.1, h * 0.28, "#ae5935", h * 0.145);
    cyl(g, 0, 0, h * 0.279, h * 0.139, 0.006, shadow);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        l = h * (0.24 + rand() * 0.39),
        r = h * (0.06 + rand() * 0.15);
      let leaf = group(g, 0, 0, h * 0.26, a);
      blob(
        leaf,
        r,
        0,
        l * 0.41,
        h * 0.045,
        h * 0.069,
        l * 0.58,
        ["#36684b", "#719052", "#497851", "#7a9e63"][i % 4],
      ).rotation.y = (2 * r) / l;
    }
  }
  // Match the measured 6.76 by 3.26 m main rectangle. The unobserved hall is beyond the cut.
  box(solid, 3.38, 1.63, -0.101, 6.98, 3.48, 0.18, "#eae4d8", 0.035);
  box(solid, 3.38, 1.63, -0.019, 6.76, 3.26, 0.038, flooring);
  for (const j of [0, 1]) {
    box(solid, 3.38, j ? 3.31 : -0.05, 0.045, 6.96, 0.1, 0.09, ivory);
    box(solid, j ? 6.81 : -0.05, 1.63, 0.045, 0.1, 3.26, 0.09, ivory);
  }
  box(walls[0], 3.38, 3.31, 1.135, 6.96, 0.1, 2.27, wall);
  box(walls[0], 3.38, 3.248, 0.064, 6.76, 0.032, 0.128, ivory);
  box(walls[0], 3.38, 3.31, 2.275, 6.96, 0.12, 0.024, ivory);
  box(walls[1], -0.05, 2.02, 1.135, 0.1, 2.48, 2.27, wall);
  // Window end, open through the window. Soft blue glass, mullions and drawn curtains.
  const win = walls[2];
  for (const [y, w] of [
    [0.28, 0.56],
    [2.96, 0.6],
  ])
    box(win, 6.81, y, 1.13, 0.1, w, 2.26, wall);
  box(win, 6.81, 1.61, 0.22, 0.1, 2.11, 0.44, ivory);
  box(win, 6.81, 1.61, 2.16, 0.1, 2.11, 0.23, ivory);
  const glass = new T.MeshBasicMaterial({
    color: 0xbadcf5,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  box(win, 6.83, 1.61, 1.25, 0.015, 2.11, 1.65, glass);
  for (let i of [0.57, 1.27, 1.97, 2.66]) box(win, 6.775, i, 1.245, 0.07, 0.049, 1.64, ivory);
  for (let i of [0.45, 2.065, 1.8]) box(win, 6.775, 1.615, i, 0.09, 2.12, 0.055, ivory);
  for (let y of [0.41, 2.81]) {
    for (let j = -3; j <= 3; j++)
      cyl(
        win,
        6.67 + (j % 2) * 0.024,
        y + j * 0.046,
        1.12,
        0.037,
        2.1,
        j % 2 ? "#c8b89d" : "#e0ceb1",
        0.031,
        12,
      );
  }
  // L-shaped kitchen
  function handle(p, x, y, z, l) {
    box(p, x, y, z, l, 0.031, 0.025, slate, 0.008);
  }
  function front(p, x, y, z, w, h, up = false) {
    box(p, x, y, z, w - 0.008, 0.038, h - 0.008, up ? "#f2d7ae" : "#e5b57e", 0.006);
    box(p, x, y - 0.019, z, w - 0.056, 0.009, h - 0.061, up ? "#f6dfbe" : "#ecc18e", 0.003);
    handle(p, x, y - 0.044, z + (up ? -1 : 1) * (h / 2 - 0.062), Math.min(0.18, w * 0.48));
  }
  // A counter local +X is across the run and -Y faces the cook.
  function base(p, x, y, w, n) {
    box(p, x, y, 0.065, w, 0.51, 0.13, "#705441");
    box(p, x, y, 0.482, w - 0.003, 0.58, 0.749, oak);
    for (let i = 0; i < n; i++)
      front(p, x, y - 0.294, 0.116 + (0.738 / n) * (i + 0.5), w, 0.738 / n);
  }
  for (let [x, w, n] of [
    [0.835, 0.35, 1],
    [1.878, 0.492, 4],
  ])
    base(solid, x, 2.976, w, n);
  const left = group(solid, 0, 0, 0, PI / 2);
  for (let [x, w] of [
    [1.025, 0.456],
    [1.49, 0.474],
    [1.949, 0.444],
    [2.412, 0.48],
  ])
    base(left, x, -0.304, w, 1);
  box(solid, 1.055, 2.95, 0.877, 2.115, 0.635, 0.045, slate, 0.009);
  box(solid, 0.329, 1.717, 0.877, 0.658, 1.85, 0.045, slate, 0.008);
  shade(solid, 0.35, 1.8, 1.23, 3.0);
  box(solid, 1.313, 2.971, 0.52, 0.605, 0.587, 0.667, "#202534", 0.008);
  box(solid, 1.313, 2.66, 0.517, 0.576, 0.047, 0.547, metal, 0.009);
  box(solid, 1.313, 2.63, 0.476, 0.527, 0.021, 0.391, "#222430", 0.018);
  box(solid, 1.313, 2.617, 0.48, 0.453, 0.011, 0.268, "#343b4d", 0.01);
  box(solid, 1.313, 2.603, 0.646, 0.485, 0.036, 0.028, chrome, 0.01);
  for (const x of [1.13, 1.21, 1.42, 1.5])
    cyl(solid, x, 2.619, 0.744, 0.025, 0.047, ink).rotation.x = PI / 2;
  front(solid, 1.313, 2.661, 0.132, 0.617, 0.182);
  box(solid, 1.315, 2.955, 0.908, 0.577, 0.503, 0.017, "#1d2834", 0.006);
  for (let x of [1.184, 1.446])
    for (let y of [2.84, 3.065]) {
      cyl(solid, x, y, 0.919, 0.097, 0.006, "#727886");
      cyl(solid, x, y, 0.923, 0.089, 0.005, ink);
      cyl(solid, x, y, 0.926, 0.052, 0.003, "#3c4049");
    }
  box(solid, 1.315, 3.13, 1.963, 0.242, 0.24, 0.616, metal);
  box(solid, 1.315, 3.02, 1.651, 0.672, 0.476, 0.057, chrome, 0.02);
  cyl(solid, 1.315, 3.08, 1.766, 0.425, 0.202, metal, 0.169, 4).scale.y = 0.54;
  box(solid, 2.422, 2.97, 1.112, 0.611, 0.602, 2.224, honey, 0.009);
  for (let i of [0, 1]) front(solid, 2.422, 2.66, 0.556 + i * 1.11, 0.605, 1.1, i === 1);
  for (let [p, x, w, dep] of [
    [left, 1.197, 0.74, -0.17],
    [left, 2.747, 0.405, -0.17],
    [solid, 0.655, 0.665, 3.1],
    [solid, 1.847, 0.465, 3.1],
  ]) {
    box(p, x, dep, 1.812, w, 0.34, 0.821, honey, 0.005);
    let n = w > 0.6 ? 2 : 1;
    for (let i = 0; i < n; i++)
      front(p, x + ((i - (n - 1) / 2) * w) / n, dep - 0.176, 1.812, w / n, 0.815, true);
  }
  // Sink and tap, microwave and a few objects at counter height.
  box(solid, 0.291, 2.217, 0.912, 0.426, 0.785, 0.02, chrome, 0.01);
  box(solid, 0.3, 2.367, 0.925, 0.346, 0.36, 0.015, "#596979", 0.007);
  box(solid, 0.297, 2.372, 0.932, 0.296, 0.315, 0.009, "#8293a0", 0.006);
  for (let i = 0; i < 6; i++)
    box(solid, 0.3, 1.856 + i * 0.051, 0.926, 0.316, 0.017, 0.016, metal, 0.005);
  cyl(solid, 0.061, 2.369, 1.025, 0.02, 0.26, chrome);
  cyl(solid, 0.145, 2.369, 1.146, 0.015, 0.18, chrome).rotation.y = PI / 2;
  cyl(solid, 0.23, 2.369, 1.12, 0.015, 0.07, chrome);
  box(solid, 0.223, 1.131, 1.052, 0.336, 0.485, 0.304, chrome, 0.018);
  box(solid, 0.397, 1.095, 1.053, 0.012, 0.349, 0.25, "#202839", 0.005);
  for (let z of [0.991, 1.124]) cyl(solid, 0.407, 1.321, z, 0.031, 0.03, slate).rotation.y = PI / 2;
  cyl(solid, 0.837, 3.04, 1.034, 0.084, 0.278, metal, 0.066);
  plant(solid, 1.937, 3.03, 0.903, 0.418);
  // Entry bin.
  box(solid, 1.36, 0.96, 0.306, 0.54, 0.31, 0.612, metal, 0.046);
  box(solid, 1.36, 0.96, 0.619, 0.541, 0.317, 0.046, ink, 0.021);
  box(solid, 0.903, 0.785, 0.098, 1.81, 0.085, 0.19, ivory);
  box(solid, 2.085, 0.433, 0.066, 0.97, 0.078, 0.129, oak).rotation.z = -0.82;
  box(solid, 2.97, 0.072, 0.095, 1.22, 0.145, 0.188, ivory);
  box(entry, 0.903, 0.785, 1.14, 1.81, 0.085, 2.275, wall);
  box(entry, 2.085, 0.433, 2.145, 0.97, 0.078, 0.26, ivory).rotation.z = -0.82;
  box(entry, 2.97, 0.072, 1.13, 1.22, 0.145, 2.26, wall);
  box(entry, 5.15, -0.045, 1.13, 3.28, 0.095, 2.26, wall);
  box(entry, 2.88, 0.18, 1.1, 0.86, 0.071, 2.15, oak, 0.016);
  cyl(entry, 2.61, 0.231, 1.08, 0.039, 0.093, chrome).rotation.x = PI / 2;
  box(entry, 4.82, 0.055, 1.51, 1.034, 0.072, 0.791, walnut, 0.01);
  box(entry, 4.82, 0.098, 1.51, 0.964, 0.025, 0.721, ivory);
  for (let i = 0; i < 5; i++)
    box(
      entry,
      4.48 + 0.17 * i,
      0.118,
      1.5,
      0.122,
      0.026,
      0.29 + Math.sin(i) * 0.18,
      [ink, teal, oak, sea, gold][i],
    );

  // Sofa
  function at(i, parent = solid, delta = 0) {
    const { c, angle } = objects[i];
    return group(parent, c[0], c[1], 0, (angle * PI) / 180 + delta);
  }
  const sofa = at(11);
  shade(sofa, 0, 0, 2.38, 1.43);
  for (let x of [-0.746, 0.746])
    for (let y of [-0.339, 0.339]) cyl(sofa, x, y, 0.079, 0.042, 0.156, walnut);
  box(sofa, 0, 0, 0.255, 1.7, 0.89, 0.31, teal, 0.069);
  box(sofa, 0, -0.36, 0.578, 1.691, 0.206, 0.485, teal, 0.068);
  for (let s of [-1, 1]) {
    box(sofa, 0.767 * s, 0, 0.465, 0.197, 0.926, 0.46, teal, 0.077);
    box(sofa, 0.334 * s, 0.094, 0.432, 0.669, 0.724, 0.17, sea, 0.054);
    box(sofa, 0.334 * s, -0.226, 0.664, 0.669, 0.238, 0.408, sea, 0.067).rotation.x = 0.16;
    let cushion = group(sofa, 0.475 * s, 0.015, 0.683, s * 0.29);
    cushion.rotation.x = 0.32;
    box(cushion, 0, 0, 0, 0.329, 0.151, 0.309, s > 0 ? "#f1b052" : "#f9edd6", 0.068);
    for (let i = -2; i <= 2; i++)
      box(cushion, i * 0.046, 0.077, 0, 0.014, 0.006, 0.226, s > 0 ? "#db7739" : "#d0774e", 0.003);
  }
  const carpet = box(solid, 4.856, 1.515, 0.008, 1.838, 1.116, 0.013, rug, 0.006);
  const coffee = at(16, table);
  shade(coffee, 0, 0, 1.36, 0.848, 0.018);
  for (let x of [-0.46, 0.46])
    for (let y of [-0.226, 0.226]) box(coffee, x, y, 0.21, 0.067, 0.067, 0.403, walnut, 0.006);
  for (let y of [-0.248, 0.248]) box(coffee, 0, y, 0.41, 1.035, 0.055, 0.073, oak, 0.007);
  for (let x of [-0.487, 0.487]) box(coffee, x, 0, 0.41, 0.058, 0.452, 0.073, oak, 0.007);
  box(coffee, 0, 0, 0.418, 0.917, 0.441, 0.036, "#b4b1a0", 0.007);
  box(coffee, 0.194, -0.03, 0.452, 0.236, 0.176, 0.029, "#345876", 0.003).rotation.z = 0.11;
  box(coffee, 0.216, -0.032, 0.48, 0.205, 0.153, 0.025, "#f6e7b9", 0.004).rotation.z = -0.1;
  cyl(coffee, -0.258, 0.03, 0.488, 0.05, 0.09, ivory);
  cyl(coffee, -0.258, 0.03, 0.535, 0.043, 0.006, walnut);
  const end = at(17);
  shade(end, 0, 0, 0.837, 0.835);
  for (let x of [-0.222, 0.222])
    for (let y of [-0.22, 0.22]) box(end, x, y, 0.212, 0.042, 0.042, 0.431, walnut);
  box(end, 0, 0, 0.433, 0.521, 0.514, 0.052, oak, 0.007);
  plant(end, 0, 0, 0.46, 0.44);
  // Table and chairs
  const dining = at(12);
  shade(dining, 0, 0, 1.12, 1.045);
  cyl(dining, 0, 0, 0.732, 0.383, 0.047, ivory, 0.383, 48);
  cyl(dining, 0, 0, 0.375, 0.053, 0.694, chrome);
  cyl(dining, 0, 0, 0.028, 0.187, 0.048, metal);
  cyl(dining, 0, 0.012, 0.776, 0.128, 0.041, "#b87348", 0.147);
  for (let i = 0; i < 6; i++)
    blob(
      dining,
      Math.cos((i * PI) / 3) * 0.072,
      0.012 + Math.sin((i * PI) / 3) * 0.072,
      0.803,
      0.041,
      0.041,
      0.047,
      ["#e59a28", "#87a246", "#db692f"][i % 3],
    );
  for (let i of [13, 14]) {
    const g = at(i, solid, (i === 13 ? -0.5 : 0.5) * PI);
    shade(g, 0, 0, 0.73, 0.65);
    for (let x of [-0.134, 0.134])
      for (let y of [-0.153, 0.153]) cyl(g, x, y, 0.226, 0.013, 0.437, slate);
    box(g, 0, 0, 0.46, 0.38, 0.414, 0.051, walnut, 0.022);
    box(g, 0, -0.19, 0.63, 0.376, 0.048, 0.369, oak, 0.023).rotation.x = 0.12;
  }
  const desk = at(15);
  shade(desk, 0, 0, 1.777, 0.706);
  for (let x of [-0.577, 0.577]) box(desk, x, 0, 0.397, 0.047, 0.447, 0.782, walnut, 0.006);
  box(desk, 0, 0, 0.78, 1.22, 0.447, 0.057, oak, 0.006);
  box(desk, 0, 0, 0.809, 1.153, 0.438, 0.012, "#f4e9d6");
  box(desk, -0.192, -0.021, 0.837, 0.398, 0.26, 0.05, chrome, 0.012);
  box(desk, -0.145, -0.074, 0.875, 0.148, 0.039, 0.019, ink, 0.007).rotation.z = -0.43;
  plant(desk, 0.388, 0.018, 0.812, 0.283);
  const tv = at(18, walls[0]);
  box(tv, 0, 0, 1.406, 0.91, 0.068, 0.524, "#171d2b", 0.01);
  box(tv, 0, -0.036, 1.406, 0.869, 0.006, 0.484, "#2b3c53");
  cyl(solid, 6.59, 0.221, 0.026, 0.137, 0.043, chrome);
  cyl(solid, 6.59, 0.221, 0.813, 0.015, 1.612, chrome);
  cyl(solid, 6.59, 0.221, 1.62, 0.205, 0.368, "#f9e4b8", 0.152);
  // Batch opaque solids and shadows within movable groups.
  function merge(root) {
    root.updateWorldMatrix(true, true);
    const groups = new Map(),
      local = root.matrixWorld.clone().invert();
    root.traverse((m) => {
      if (!m.isMesh) return;
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      geo.applyMatrix4(local.clone().multiply(m.matrixWorld));
      if (!groups.has(m.material)) groups.set(m.material, []);
      groups.get(m.material).push(geo);
    });
    root.clear();
    for (let [mat, list] of groups) {
      const mesh = new T.Mesh(mergeGeometries(list), mat);
      mesh.castShadow = mesh.receiveShadow = !mat.transparent;
      if (!mesh.castShadow) mesh.userData.skip = true;
      root.add(mesh);
    }
  }
  for (let part of [solid, table, entry, ...walls]) merge(part);
  return { walls, table, entry };
}
