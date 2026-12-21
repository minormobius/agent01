import * as T from "./vendor/three.mjs";

export function studio(view, description, geometry, walker) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.02, 45);
  camera.up.set(0, 0, 1);
  scene.background = new T.Color(0xe9edf6);
  scene.fog = new T.Fog(0xe9edf6, 2.8, 8);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  view.appendChild(renderer.domElement);
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const orbit = new T.OrbitControls(camera, renderer.domElement);
  orbit.enablePan = false;
  orbit.minDistance = 1.08;
  orbit.maxDistance = 5.8;
  orbit.maxPolarAngle = Math.PI * 0.499;
  orbit.minPolarAngle = 0.002;
  const focus = new T.Vector3(0, 0, 0.65);
  function setView(name) {
    let a =
      name === "side"
        ? [0, -2.95, 0.2]
        : name === "top"
          ? [0, -0.01, 3.15]
          : [1.82, -2.37, 0.71];
    orbit.target.copy(focus);
    camera.position.set(...a).add(focus);
    orbit.update();
  }
  setView("orbit");
  orbit.addEventListener("start", () => {
    for (const b of document.querySelectorAll("[data-view]"))
      b.classList.toggle("active", b.dataset.view === "orbit");
  });
  const resize = () => {
    const w = view.clientWidth,
      h = view.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the hands and feet clear of the controls in a tall viewport.
    camera.fov = Math.max(32, Math.min(42, 25 / camera.aspect));
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(view);
  resize();
  // Ground texture is a one-metre tile with quarter-metre subdivisions.
  function texture(fn) {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    fn(c.getContext("2d"));
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  const grid = texture((c) => {
    c.fillStyle = "#eef1f8";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i ? "#dce2ef" : "#b6c3dc";
      c.fillRect(i * 128, 0, i ? 1.4 : 2.3, 512);
      c.fillRect(0, i * 128, 512, i ? 1.4 : 2.3);
    }
    c.fillStyle = "#8c9fbd";
    for (let x of [0, 512])
      for (let y of [0, 512]) {
        c.fillRect(x - 10, y - 1, 20, 3);
        c.fillRect(x - 1, y - 10, 3, 20);
      }
  });
  grid.wrapS = grid.wrapT = T.RepeatWrapping;
  grid.repeat.set(40, 40);
  grid.anisotropy = 4;
  const floor = new T.Mesh(
    new T.PlaneGeometry(40, 40),
    new T.MeshStandardMaterial({ map: grid, roughness: 1, color: 0xc6c5c5 }),
  );
  floor.receiveShadow = true;
  scene.add(floor);
  const sun = new T.DirectionalLight(0xfff8f1, 2.05);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -1.65,
    right: 1.65,
    top: 1.65,
    bottom: -1.65,
    near: 0.1,
    far: 10,
  });
  sun.shadow.normalBias = 0.006;
  sun.shadow.bias = -0.0003;
  scene.add(sun, sun.target);
  const ambient = new T.HemisphereLight(0xf6faff, 0xc4d1ea, 1.85);
  ambient.position.set(0, 0, 4);
  scene.add(ambient);
  const fill = new T.DirectionalLight(0xabcaff, 2.2);
  fill.position.set(-3, 2, 1.9);
  scene.add(fill);
  const bodies = Array.from({ length: walker.model.nbody }, () => {
    const g = new T.Group();
    scene.add(g);
    return g;
  });
  for (const part of description) {
    const { nv, nf, offset, body, name, pos, quat } = part;
    const geo = new T.BufferGeometry();
    for (let [i, s] of ["position", "normal"].entries())
      geo.setAttribute(
        s,
        new T.BufferAttribute(
          new Float32Array(geometry, offset + i * nv * 12, nv * 3),
          3,
        ),
      );
    geo.setIndex(
      new T.BufferAttribute(
        new Uint16Array(geometry, offset + nv * 24, nf * 3),
        1,
      ),
    );
    const accent = /shoulder_pitch|pelvis_contour/.test(name),
      head = name === "head_link";
    const color = accent
      ? 0x234aff
      : head
        ? 0x111929
        : part.dark
          ? 0x273248
          : 0xe5e9f4;
    const mat = new T.MeshPhongMaterial({
      color,
      specular: head ? 0x7583a0 : 0x383c4a,
      shininess: head ? 27 : 54,
    });
    const obj = new T.Mesh(geo, mat);
    obj.position.fromArray(pos);
    obj.quaternion.set(quat[1], quat[2], quat[3], quat[0]);
    obj.castShadow = true;
    obj.receiveShadow = true;
    bodies[body].add(obj);
  }
  const smudge = texture((c) => {
    const g = c.createRadialGradient(256, 256, 5, 256, 256, 255);
    g.addColorStop(0, "rgba(19,31,62,.58)");
    g.addColorStop(1, "rgba(19,31,62,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  const shade = walker.feet.map(() => {
    const m = new T.Mesh(
      new T.PlaneGeometry(0.46, 0.27),
      new T.MeshBasicMaterial({
        map: smudge,
        transparent: true,
        depthWrite: false,
      }),
    );
    scene.add(m);
    return m;
  });
  const print = texture((c) => {
    c.fillStyle = "white";
    c.beginPath();
    c.roundRect(5, 29, 502, 454, 110);
    c.fill();
    c.globalCompositeOperation = "destination-out";
    c.fillRect(131, 0, 21, 512);
  });
  const colors = [0x2248f3, 0xe95825];
  const prints = Array.from({ length: 32 }, () => {
    const m = new T.Mesh(
      new T.PlaneGeometry(0.206, 0.084),
      new T.MeshBasicMaterial({
        map: print,
        transparent: true,
        depthWrite: false,
      }),
    );
    m.visible = false;
    scene.add(m);
    return m;
  });
  let count = 0;
  function stamp() {
    for (let i = 0; i < 2; i++) {
      if (!walker.strikes[i]) continue;
      const j = walker.feet[i],
        x = walker.data.xpos,
        r = walker.data.xmat;
      const p = prints[count++ % prints.length],
        ang = Math.atan2(r[9 * j + 3], r[9 * j]);
      p.visible = true;
      p.position.set(
        x[3 * j] + 0.036 * Math.cos(ang),
        x[3 * j + 1] + 0.036 * Math.sin(ang),
        0.001,
      );
      p.rotation.z = ang;
      p.material.color.setHex(colors[i]);
      p.userData.time = walker.data.time;
    }
  }
  function reset() {
    count = 0;
    prints.forEach((p) => (p.visible = false));
  }
  const next = new T.Vector3();
  function draw() {
    const data = walker.data,
      x = data.xpos,
      r = data.xmat,
      q = data.xquat;
    for (let i = 1; i < bodies.length; i++) {
      bodies[i].position.fromArray(x, i * 3);
      bodies[i].quaternion.set(
        q[i * 4 + 1],
        q[i * 4 + 2],
        q[i * 4 + 3],
        q[i * 4],
      );
    }
    for (let i = 0; i < 2; i++) {
      const j = walker.feet[i],
        ang = Math.atan2(r[9 * j + 3], r[9 * j]);
      const m = shade[i];
      m.rotation.z = ang;
      m.position.set(
        x[3 * j] + 0.03 * Math.cos(ang),
        x[3 * j + 1] + 0.03 * Math.sin(ang),
        0.002,
      );
      m.material.opacity = Math.max(0.09, 0.86 - x[3 * j + 2] * 3.3);
    }
    for (const p of prints)
      if (p.visible)
        p.material.opacity =
          0.68 * Math.max(0, 1 - (data.time - p.userData.time) / 8);
    next.set(x[3], x[4], walker.fell ? 0.43 : 0.65);
    const k = data.time < 0.03 || walker.fell ? 1 : 0.18;
    focus.lerp(next, k);
    camera.position.sub(orbit.target).add(focus);
    orbit.target.copy(focus);
    orbit.update();
    sun.position.copy(focus).add(new T.Vector3(2, -2, 4.2));
    sun.target.position.copy(focus);
    floor.position.set(Math.round(focus.x), Math.round(focus.y), 0);
    renderer.render(scene, camera);
  }
  return { draw, reset, stamp, setView };
}
