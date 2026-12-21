import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { tip } from "./sim.mjs";

export function studio(el, sim, data, bytes) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  el.prepend(renderer.domElement);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(29, 1, 0.008, 12);
  cam.up.set(0, 0, 1);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.enablePan = true;
  controls.zoomSpeed = 0.85;
  controls.minDistance = 0.16;
  controls.maxDistance = 3.1;
  controls.maxPolarAngle = 1.63;
  const v = (...xyz) => new T.Vector3(...xyz);
  const key = new T.DirectionalLight(0xfff5eb, 2.15);
  key.position.set(0.9, -0.9, 1.9);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -0.75,
    right: 1,
    top: 1,
    bottom: -0.96,
    near: 0.25,
    far: 4,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.0015;
  const edge = new T.DirectionalLight(0xc4d4ff, 1.6);
  edge.position.set(-0.8, 0.65, 0.6);
  scene.add(new T.HemisphereLight(0xf9fbff, 0xc3cdde, 1.6), key, edge);
  const mat = (c, shininess = 25) =>
    new T.MeshPhongMaterial({ color: c, specular: 0x353945, shininess });
  const white = mat(0xe7e9f0, 52),
    blue = mat(0x143bde, 55),
    black = mat(0x141d31, 68),
    face = mat(0x081023, 90),
    gray = mat(0x73819b),
    silver = mat(0xb2bccd, 82),
    orange = mat(0xff571c, 38);
  const obj = (geometry, material, x = 0, y = 0, z = 0, parent = scene) => {
    let o = new T.Mesh(geometry, material);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const box = (size, pos, material, r = 0.003, group) =>
    obj(
      r ? new RoundedBoxGeometry(...size, 2, r) : new T.BoxGeometry(...size),
      material,
      ...pos,
      group,
    );
  const cyl = (rad, h, pos, material, parent) => {
    let o = obj(new T.CylinderGeometry(rad, rad, h, 48), material, ...pos, parent);
    o.rotation.x = Math.PI / 2;
    return o;
  };
  const ring = (r, w, pos, col, parent = scene) => {
    let o = obj(
      new T.RingGeometry(r - w, r, 72),
      new T.MeshBasicMaterial({ color: col, side: T.DoubleSide }),
      ...pos,
      parent,
    );
    o.castShadow = false;
    return o;
  };
  const parts = [scene];
  for (let i = 1; i < sim.model.nbody; i++) {
    let g = new T.Group();
    scene.add(g);
    parts.push(g);
  }
  for (let part of data.forms) {
    let { nv, nf, name, pos, quat, body, offset } = part,
      g = new T.BufferGeometry();
    for (const [i, attr] of ["position", "normal"].entries())
      g.setAttribute(
        attr,
        new T.BufferAttribute(new Float32Array(bytes, offset + 12 * i * nv, nv * 3), 3),
      );
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes, offset + 24 * nv, nf * 3), 1));
    let paint =
      name === "head_link"
        ? face
        : /shoulder_pitch|pelvis_contour|wrist_roll/.test(name)
          ? blue
          : /_(middle|index|thumb)_\d/.test(name)
            ? black
            : part.dark
              ? black
              : white;
    let mesh = obj(g, paint, ...pos, parts[body]);
    if (name === "logo_link") mesh.position.x += 0.002;
    mesh.quaternion.set(quat[1], quat[2], quat[3], quat[0]);
  }
  // The stock head mesh has an open sensor bay. The visor is cosmetic.
  const visor = box([0.067, 0.087, 0.084], [0.019, 0, 0.381], mat(0x18233b, 65), 0.026, parts[4]);
  visor.rotation.y = -0.14;
  box([0.01, 0.067, 0.021], [0.052, 0, 0.384], black, 0.005, parts[4]);
  for (let y of [-0.022, 0.022]) {
    let lens = cyl(0.0055, 0.004, [0.058, y, 0.384], mat(0x447bfa, 90), parts[4]);
    lens.rotation.set(0, Math.PI / 2, 0);
  }
  // Flush printed work mat. The ortho grid in the controller uses the same axes.
  let canvas = document.createElement("canvas");
  canvas.width = 2280;
  canvas.height = 1280;
  let ctx = canvas.getContext("2d");
  ctx.fillStyle = "#d7dde6";
  ctx.fillRect(0, 0, 2280, 1280);
  ctx.translate(1140, 640);
  ctx.fillStyle = "#a7b3c6";
  for (let x = -1100; x <= 1100; x += 50)
    for (let y = -600; y <= 600; y += 50) {
      let w = x % 200 === 0 && y % 200 === 0 ? 4 : 1.8;
      ctx.beginPath();
      ctx.arc(x, y, w, 0, Math.PI * 2);
      ctx.fill();
    }
  ctx.textAlign = "center";
  ctx.fillStyle = "#51607c";
  ctx.font = "bold 19px monospace";
  for (let i = -500; i <= 500; i += 10) {
    ctx.fillRect(2 * i, 620, 2, i % 100 === 0 ? -32 : i % 50 === 0 ? -21 : -10);
  }
  for (let i = -500; i <= 500; i += 100) ctx.fillText(i, 2 * i, 573);
  ctx.strokeStyle = "#9aa8be";
  ctx.lineWidth = 2;
  ctx.strokeRect(-1100, -600, 2200, 1220);
  ctx.font = "bold 23px monospace";
  ctx.fillText("01   /   PLUNGER", -350, 213);
  ctx.fillText("02   /   BLOCK", 350, 213);
  ctx.strokeStyle = "#7a8bb3";
  ctx.setLineDash([11, 9]);
  ctx.strokeRect(264, -96, 172, 172);
  ctx.beginPath();
  ctx.arc(0, -10, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -10, 85, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#475979";
  ctx.textAlign = "left";
  ctx.font = "bold 30px monospace";
  ctx.fillText("///  STRIDE", -1030, -500);
  ctx.textAlign = "right";
  ctx.font = "bold 20px monospace";
  ctx.fillText("25 mm   /   GRID", 1030, -500);
  let tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 2;
  let surface = obj(
    new T.PlaneGeometry(1.14, 0.64),
    new T.MeshPhongMaterial({ map: tex, specular: 0x0e101d }),
    0.42,
    0,
    -0.045,
  );
  surface.rotation.z = Math.PI / 2;
  surface.castShadow = false;
  box([0.64, 1.14, 0.045], [0.42, 0, -0.068], silver, 0.004);
  box([0.635, 1.135, 0.011], [0.42, 0, -0.091], black);
  for (let x of [0.124, 0.716])
    for (let y of [-0.546, 0.546]) {
      cyl(0.009, 0.002, [x, y, -0.045], gray);
      cyl(0.004, 0.002, [x, y, -0.044], black);
      box([0.067, 0.067, 0.72], [x, y, -0.455], gray);
    }
  // Pedestal and back rail.
  cyl(0.087, 0.21, [0, 0, -0.21], black);
  cyl(0.103, 0.035, [0, 0, -0.122], blue);
  box([0.43, 0.28, 0.043], [0.076, 0, -0.151], black);
  for (let y of [-0.37, 0.37]) box([0.48, 0.06, 0.062], [0.415, y, -0.119], gray);
  const xx = 0.415,
    yy = -0.175;
  box([0.144, 0.144, 0.02], [xx, yy, -0.035], black, 0.006);
  box([0.138, 0.138, 0.004], [xx, yy, -0.026], gray);
  for (let x of [-0.052, 0.052])
    for (let y of [-0.052, 0.052]) {
      cyl(0.009, 0.005, [xx + x, yy + y, -0.023], silver);
      cyl(0.004, 0.001, [xx + x, yy + y, -0.02], black);
    }
  cyl(0.048, 0.011, [xx, yy, -0.0185], black);
  cyl(0.035, 0.009, [xx, yy, -0.011], silver);
  cyl(0.029, 0.056, [xx, yy, 0.021], white);
  cyl(0.03, 0.0106, [xx, yy, 0.044], black);
  cyl(0.0297, 0.005, [xx, yy, 0.001], blue);
  const slide = parts[33],
    cube = parts[34];
  cyl(0.014, 0.038, [0, 0, -0.025], silver, slide);
  cyl(0.025, 0.014, [0, 0, 0], orange, slide);
  ring(0.019, 0.0011, [0, 0, 0.0071], 0xffc49a, slide);
  cyl(0.003, 0.00025, [0, 0, 0.00715], white, slide);
  box([0.06, 0.06, 0.06], [0, 0, 0], blue, 0.003, cube);
  for (let axis = 0; axis < 3; axis++)
    for (let sign of [-1, 1]) {
      let p = [0, 0, 0];
      p[axis] = sign * 0.0301;
      let r = ring(0.012, 0.0023, p, 0xcad8ff, cube);
      if (axis !== 2) r.rotation[axis === 0 ? "y" : "x"] = Math.PI / 2;
    }
  const ghost = new T.Group();
  scene.add(ghost);
  const marker = new T.MeshBasicMaterial({
    color: 0x1554ff,
    transparent: true,
    opacity: 0.82,
    depthTest: false,
  });
  for (let i = 0; i < 3; i++) {
    let size = [0.0015, 0.0015, 0.0015];
    size[i] = 0.027;
    let s = box(size, [0, 0, 0], marker, 0, ghost);
    s.renderOrder = 10;
    s.castShadow = false;
  }
  const tether = new T.Line(
    new T.BufferGeometry().setFromPoints([v(), v()]),
    new T.LineBasicMaterial({
      color: 0x2054fc,
      transparent: true,
      opacity: 0.65,
      depthTest: false,
    }),
  );
  tether.renderOrder = 10;
  scene.add(tether);
  let mode = "Orbit",
    side = "right",
    dirty = true;
  const setView = (m = mode, s = side) => {
    side = s;
    mode = m;
    const aspect = cam.aspect,
      right = side === "right";
    const focus = right ? v(0.397, -0.175, 0.084) : v(0.387, 0.16, 0.03);
    let target, dir, span;
    if (m === "Hand") {
      target = focus;
      dir = v(0.62, right ? -0.85 : 0.85, 0.42);
      span = 0.345;
    } else if (m === "Top") {
      target = v(0.305, 0, 0.06);
      dir = v(0.001, 0, 1);
      span = 0.9385;
    } else {
      target = v(0.215, 0, 0.165);
      dir = v(1, -0.46, 0.44);
      span = 0.88;
    }
    controls.target.copy(target);
    cam.position
      .copy(target)
      .addScaledVector(dir.normalize(), span / (0.517 * Math.min(1, aspect)));
    controls.update();
    dirty = true;
  };
  controls.addEventListener("change", () => (dirty = true));
  function resize() {
    let w = el.clientWidth,
      h = el.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    setView();
  }
  new ResizeObserver(resize).observe(el);
  resize();
  return {
    setView,
    draw(s, active, force) {
      if (!force && !dirty && ghost.visible === active && s === side) return;
      dirty = false;
      side = s;
      for (let i = 1; i < parts.length; i++) {
        let d = sim.d,
          q = d.xquat,
          k = i * 4;
        parts[i].position.fromArray(d.xpos, i * 3);
        parts[i].quaternion.set(q[k + 1], q[k + 2], q[k + 3], q[k]);
      }
      ghost.visible = tether.visible = active;
      if (active) {
        const end = tip(sim.d, s);
        ghost.position.fromArray(sim.targets[s]);
        const pos = tether.geometry.attributes.position;
        pos.setXYZ(0, ...end);
        pos.setXYZ(1, ...sim.targets[s]);
        pos.needsUpdate = true;
        tether.frustumCulled = false;
      }
      renderer.render(scene, cam);
    },
  };
}
