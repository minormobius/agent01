import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { gunzipSync } from "fflate";
import { furnish } from "./room.mjs";
const V = (...a) => new T.Vector3(...a),
  color = (c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
const $ = (id) => document.getElementById(id);
const fetchBin = async (path) =>
  gunzipSync(new Uint8Array(await (await fetch(path)).arrayBuffer()));
const TAU = Math.PI * 2;
export function create(objs, onTap) {
  let redraw = true,
    scan = false,
    measure = false,
    plan = false,
    route,
    allow = true;
  let size = 0.42,
    progress = 0,
    robot,
    cycle,
    cloud;
  const mark = () => {
    redraw = true;
  };
  const stage = $("stage"),
    scene = new T.Scene(),
    cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.01, 100);
  cam.up.set(0, 0, 1);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);
  let riding = false,
    yaw = 0,
    pitch = 0,
    drag = null;
  const eye = new T.PerspectiveCamera(77, 1, 0.035, 32);
  eye.up.set(0, 0, 1);
  function ride(v) {
    riding = v;
    ctl.enabled = !v;
    yaw = pitch = 0;
    drag = null;
    $("ride").setAttribute("aria-pressed", String(v));
    $("plan").setAttribute("aria-pressed", String(!v && plan));
    $("viewer").classList.toggle("riding", v);
    mark();
  }
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.maxPolarAngle = Math.PI * 0.483;
  ctl.minZoom = 0.56;
  ctl.maxZoom = 6.8;
  ctl.zoomToCursor = true;
  ctl.screenSpacePanning = true;
  ctl.addEventListener("change", mark);

  const sun = new T.DirectionalLight(0xfff3e6, 1.97);
  sun.position.set(8.0, -2, 8.8);
  sun.target.position.set(3.4, 1.9, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -4.44,
    right: 4.44,
    bottom: -4.44,
    top: 4.44,
    near: 0.5,
    far: 20,
  });
  sun.shadow.normalBias = 0.007;
  sun.shadow.bias = -0.00018;
  sun.shadow.radius = 4;
  const hemi = new T.HemisphereLight(0xfffaff, 0xd4c9bc, 1.64);
  hemi.position.set(0, 0, 7);
  const fill = new T.DirectionalLight(0xb4d3ff, 0.69);
  fill.position.set(-2, -4, 3);
  scene.add(sun, sun.target, hemi, fill);
  const model = new T.Group();
  scene.add(model);
  const { walls, table, entry } = furnish(model, objs);
  const ceiling = new T.Mesh(
    new T.PlaneGeometry(7.0, 3.54),
    new T.MeshBasicMaterial({ color: 0xfff9f0, side: T.BackSide }),
  );
  ceiling.position.set(3.38, 1.63, 2.268);
  ceiling.visible = false;
  model.add(ceiling);
  const under = new T.Mesh(new T.PlaneGeometry(7.06, 3.6), new T.ShadowMaterial({ opacity: 0.13 }));
  under.position.set(3.38, 1.63, -0.19);
  under.receiveShadow = true;
  scene.add(under);
  // Feather the plinth shadow independent of the transparent scene background.
  const sm = document.createElement("canvas");
  sm.width = 1024;
  sm.height = 640;
  const ctx = sm.getContext("2d");
  ctx.filter = "blur(29px)";
  ctx.fillStyle = "#1a354255";
  ctx.fillRect(103, 116, 816, 405);
  const base = new T.Mesh(
    new T.PlaneGeometry(8.88, 5.52),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(sm), transparent: true, depthWrite: false }),
  );
  base.position.set(3.34, 1.63, -0.211);
  base.renderOrder = -2;
  scene.add(base);
  const cloudWrap = new T.Group();
  scene.add(cloudWrap);
  let clip = 2.21;
  async function loadCloud() {
    const bin = await fetchBin("assets/scan.bin");
    const n = bin.length / 9;
    const p = new Float32Array(n * 3),
      d = new Int16Array(bin.buffer, bin.byteOffset, 3 * n);
    for (let i = 0; i < p.length; i++) p[i] = d[i] * 0.001;
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(p, 3));
    geo.setAttribute(
      "color",
      new T.BufferAttribute(new Uint8Array(bin.buffer, bin.byteOffset + 6 * n, n * 3), 3, true),
    );
    const mat = new T.ShaderMaterial({
      uniforms: {
        height: { value: 2.21 },
        dir: { value: V() },
        r: { value: 2 },
        ride: { value: 0 },
      },
      vertexColors: true,
      vertexShader: `uniform float height;uniform float ride;uniform float r;uniform vec3 dir;varying vec3 tone;
   void main(){
    vec3 p=position;
    bool cut=p.z>height || (ride<.5 && p.z>.125 && ((dir.y<.1 && (p.y<.14 || (p.x<1.95 && p.y<.83 && p.z>.67) || (p.x<3.56 && p.y<.26) || (p.x<2.53 && p.y<.82 && p.z>1.9))) || (dir.x>.12 && p.x>6.55) || (dir.x<-.12 && p.x<.07) || (dir.y>.1 && p.y>3.14)));
    gl_Position=cut ? vec4(2.,2.,2.,1.) : projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=ride>.5?clamp(r/max(.03,gl_Position.w),1.5,27.):r;
    tone=clamp(color.rgb*1.05+vec3(.02,.023,.03),0.,1.);
   }`,
      fragmentShader: `varying vec3 tone;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(tone,1.0);}`,
    });
    cloud = new T.Points(geo, mat);
    cloudWrap.add(cloud);
    mark();
  }
  const char = new T.Group(),
    routeG = new T.Group(),
    tapeG = new T.Group();
  scene.add(char, routeG, tapeG);
  const g1 = new T.Group();
  char.add(g1);
  async function loadBot() {
    const [data, forms, bin] = await Promise.all([
      fetch("assets/gait.json").then((r) => r.json()),
      fetch("../assets/forms.json").then((r) => r.json()),
      fetch("../assets/forms.bin").then((r) => r.arrayBuffer()),
    ]);
    cycle = data.frames;
    robot = Array.from({ length: 14 }, () => new T.Group());
    for (const b of robot) g1.add(b);
    for (const part of forms) {
      const { nv, nf, offset, body, name, pos, quat } = part;
      let geo = new T.BufferGeometry();
      for (const [i, k] of ["position", "normal"].entries())
        geo.setAttribute(
          k,
          new T.BufferAttribute(new Float32Array(bin, offset + i * nv * 12, nv * 3), 3),
        );
      geo.setIndex(new T.BufferAttribute(new Uint16Array(bin, offset + nv * 24, nf * 3), 1));
      const col = /shoulder_pitch|pelvis_contour/.test(name)
        ? 0x163fff
        : name === "head_link"
          ? 0x0f193a
          : part.dark
            ? 0x25304a
            : 0xf7f9ff;
      const m = new T.Mesh(
        geo,
        new T.MeshPhongMaterial({ color: col, specular: 0x687491, shininess: 50 }),
      );
      m.position.fromArray(pos);
      m.quaternion.set(quat[1], quat[2], quat[3], quat[0]);
      m.castShadow = true;
      robot[body].add(m);
    }
    mark();
  }
  const botReady = loadBot(),
    scanReady = loadCloud();
  function sizeCam() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    const asp = w / h;
    eye.aspect = asp;
    eye.fov = asp < 1 ? 87 : 70;
    eye.updateProjectionMatrix();
    const mobile = innerWidth <= 880 && innerHeight > innerWidth;
    const unit = plan
      ? Math.max(7.52, 4.65 * asp)
      : Math.max(8.26, 7.34 * asp * (mobile ? 1.08 : 1));
    Object.assign(cam, {
      left: -unit / 2,
      right: unit / 2,
      top: unit / asp / 2,
      bottom: -unit / asp / 2,
    });
    cam.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    mark();
  }
  function home(over = false) {
    ride(false);
    plan = over;
    const m = innerWidth <= 880 && innerHeight > innerWidth;
    ctl.target.set(3.38, 1.63, plan ? 0 : 0.82);
    cam.position
      .copy(ctl.target)
      .add(plan ? V(0, -0.001, 14) : m ? V(3.1, -10, 8.55) : V(4.0, -10, 8.4));
    cam.zoom = 1;
    sizeCam();
    ctl.update();
    mark();
    $("plan").setAttribute("aria-pressed", String(plan));
  }
  new ResizeObserver(sizeCam).observe(stage);
  home();
  function zoom(factor) {
    cam.zoom = T.MathUtils.clamp(cam.zoom * factor, 0.56, 6.8);
    cam.updateProjectionMatrix();
    mark();
  }
  const clean = (g) => {
    g.traverse((m) => {
      m.geometry?.dispose();
      m.material?.dispose();
    });
    g.clear();
  };
  function marker(g, x, y, z, r, clr, ring = 0.5) {
    const m = new T.Mesh(new T.RingGeometry(r * ring, r, 48), color(clr));
    m.position.set(x, y, z);
    m.material.depthWrite = false;
    m.renderOrder = 3;
    g.add(m);
    return m;
  }
  function tube(g, a, b, r, clr) {
    const ob = new T.Mesh(new T.CylinderGeometry(r, r, a.distanceTo(b), 10), color(clr));
    ob.position.copy(a).lerp(b, 0.5);
    ob.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    g.add(ob);
    return ob;
  }
  const ringClr = 0x244dff,
    badClr = 0xe1431a;
  const envelope = marker(char, 0, 0, 0.036, 0.5, ringClr, 0.89);
  const disc = marker(char, 0, 0, 0.034, 0.5, ringClr, 0);
  disc.material.transparent = true;
  disc.material.opacity = 0.17;
  function journey(p, diam) {
    route = p;
    size = diam / 100;
    allow = p && diam <= p.limit;
    const clr = allow ? ringClr : badClr;
    for (let o of [disc, envelope]) {
      o.scale.set(size, size, 1);
      o.material.color.setHex(clr);
    }
    clean(routeG);
    if (!p) {
      char.visible = false;
      mark();
      return;
    }
    const z = scan ? 0.066 : 0.029;
    for (let i = 1; i < p.points.length; i++) {
      const a = V(...p.points[i - 1], z),
        b = V(...p.points[i], z),
        n = Math.ceil(a.distanceTo(b) / 0.157);
      for (let j = 0; j < n; j++) {
        const u = a.clone().lerp(b, j / n),
          v = a.clone().lerp(b, (j + 0.68) / n);
        const seg = tube(routeG, u, v, 0.02, clr);
        seg.renderOrder = 1;
      }
    }
    for (const pt of [p.points[0], p.points.at(-1)]) {
      marker(routeG, ...pt, z + 0.014, 0.132, 0xffffff, 0);
      marker(routeG, ...pt, z + 0.016, 0.127, clr, 0.71);
      marker(routeG, ...pt, z + 0.021, 0.051, clr, 0);
    }
    if (!allow) {
      const center = V(...p.pinch, z + 0.02);
      marker(routeG, ...p.pinch, z + 0.016, size / 2, badClr, 0.92);
      for (const sign of [-1, 1])
        tube(
          routeG,
          center.clone().add(V(-0.061, -sign * 0.061, 0)),
          center.clone().add(V(0.061, sign * 0.061, 0)),
          0.019,
          badClr,
        );
    }
    update(0);
  }
  function update(v) {
    progress = v;
    char.visible = !!route && !measure;
    routeG.visible = !measure;
    mark();
  }
  function walk() {
    if (!route || !robot || measure) return;
    const { length, along, points } = route,
      s = progress * length;
    const at = (len) => {
      let i = 1;
      while (i < along.length - 1 && len > along[i]) i++;
      const t = (len - along[i - 1]) / (along[i] - along[i - 1]);
      return V(...points[i - 1], 0).lerp(V(...points[i], 0), t);
    };
    const a = at(Math.max(s - 0.145, 0)),
      b = at(Math.min(s + 0.145, length));
    char.position.copy(at(s));
    char.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
    if (riding) {
      // Blend turns over a longer distance than the body's orientation.
      const look = at(Math.min(length, s + 0.62)).sub(at(Math.max(0, s - 0.34)));
      let angle = Math.atan2(look.y, look.x) + yaw,
        pan = pitch - 0.33;
      eye.position.copy(char.position).add(V(0, 0, 1.215));
      eye.lookAt(
        eye.position
          .clone()
          .add(V(Math.cos(angle) * Math.cos(pan), Math.sin(angle) * Math.cos(pan), Math.sin(pan))),
      );
    }
    const phase = ((s / 0.44) % 1) * 40,
      k = Math.floor(phase),
      u = phase - k;
    const ramp = Math.min(1, s / 0.12, (length - s) / 0.12);
    for (let i = 1; i < robot.length; i++) {
      const m = robot[i],
        p0 = cycle[0][i],
        p1 = cycle[k + 1][i],
        p2 = cycle[k + 2][i];
      m.position
        .fromArray(p1)
        .lerp(V(...p2), u)
        .lerp(V(...p0), 1 - ramp);
      m.quaternion
        .fromArray(p1, 3)
        .slerp(new T.Quaternion().fromArray(p2, 3), u)
        .slerp(new T.Quaternion().fromArray(p0, 3), 1 - ramp);
    }
  }
  const ray = new T.Raycaster();
  let anchors = [];
  function tape(pts) {
    anchors = pts;
    mark();
    clean(tapeG);
    for (let p of pts) {
      let m = new T.Mesh(new T.SphereGeometry(0.043, 16, 12), color(0xf9501c));
      m.position.copy(p);
      tapeG.add(m);
    }
    if (pts.length === 2) {
      tube(tapeG, pts[0], pts[1], 0.014, 0xf9501c);
      const dif = pts[1].clone().sub(pts[0]),
        len = dif.length();
      if (len > 0.08) {
        const normal = dif.clone().normalize(),
          perp = V()
            .crossVectors(normal, Math.abs(normal.z) > 0.95 ? V(1, 0, 0) : V(0, 0, 1))
            .normalize();
        for (let i = 0.1; i < len; i += 0.1) {
          let p = pts[0].clone().addScaledVector(normal, i);
          tube(
            tapeG,
            p.clone().addScaledVector(perp, -0.024),
            p.clone().addScaledVector(perp, 0.024),
            0.007,
            0xffd299,
          );
        }
      }
    }
    tapeG.traverse((m) => {
      if (m.material) {
        m.renderOrder = 10;
        m.material.depthTest = false;
        m.material.transparent = true;
      }
    });
  }
  function meters() {
    return (cam.right - cam.left) / cam.zoom / stage.clientWidth;
  }
  const dir = () => cam.position.clone().sub(ctl.target).normalize();
  function visible(p) {
    let d = dir();
    return (
      p.z <= clip &&
      (p.z <= 0.125 ||
        (!(
          d.y < 0.1 &&
          (p.y < 0.14 ||
            (p.x < 1.95 && p.y < 0.83 && p.z > 0.67) ||
            (p.x < 3.56 && p.y < 0.26) ||
            (p.x < 2.53 && p.y < 0.82 && p.z > 1.9))
        ) &&
          (d.x <= 0.12 || p.x <= 6.55) &&
          (d.x >= -0.12 || p.x >= 0.07) &&
          (d.y <= 0.1 || p.y <= 3.14)))
    );
  }
  function pick(e) {
    const b = stage.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - (2 * (e.clientY - b.top)) / b.height,
      ),
      cam,
    );
    if (!measure) {
      const x = ray.ray.intersectPlane(new T.Plane(V(0, 0, 1), 0), V());
      if (x) onTap(x);
      return;
    }
    if (scan) {
      if (!cloud) return;
      ray.params.Points.threshold = Math.min(0.065, Math.max(0.015, meters() * 2.5));
      const hit = ray
        .intersectObject(cloud)
        .map((h) => V().fromBufferAttribute(cloud.geometry.attributes.position, h.index))
        .find(visible);
      onTap(hit);
    } else {
      const hit = ray
        .intersectObjects(
          model.children.filter((g) => g.visible),
          true,
        )
        .find((h) => !h.object.userData.skip);
      onTap(hit?.point);
    }
  }
  const fingers = new Set();
  let start;
  stage.addEventListener("pointerdown", (e) => {
    if (riding) {
      drag = [e.clientX, e.clientY, yaw, pitch];
      stage.setPointerCapture(e.pointerId);
      return;
    }
    fingers.add(e.pointerId);
    start = fingers.size === 1 && e.button === 0 ? [e.clientX, e.clientY] : null;
  });
  stage.addEventListener("pointermove", (e) => {
    if (riding && drag) {
      yaw = drag[2] + 0.006 * (e.clientX - drag[0]);
      pitch = T.MathUtils.clamp(drag[3] + 0.006 * (e.clientY - drag[1]), -1.08, 1.52);
      mark();
      return;
    }
    if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5) start = null;
    if (fingers.size && plan && ctl.getPolarAngle() > 0.005) {
      plan = false;
      $("plan").setAttribute("aria-pressed", "false");
    }
  });
  stage.addEventListener("pointercancel", (e) => {
    drag = null;
    fingers.delete(e.pointerId);
    start = null;
  });
  stage.addEventListener("pointerup", (e) => {
    drag = null;
    fingers.delete(e.pointerId);
    if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 6) pick(e);
    start = null;
  });
  const setMap = (s, shift, h) => {
    scan = s;
    clip = h;
    model.visible = !s;
    cloudWrap.visible = s;
    table.position.y = shift;
    renderer.shadowMap.enabled = !scan;
    mark();
  };
  function tool(v) {
    if (v) ride(false);
    measure = v;
    tapeG.visible = v;
    update(progress);
  }
  function render() {
    if (!redraw) return;
    redraw = false;
    const d = dir();
    walls[0].visible = riding || d.y < 0.15 || d.z > 0.94;
    walls[1].visible = riding || d.x > -0.18 || d.z > 0.94;
    walls[2].visible = riding || d.x < 0.18 || d.z > 0.94;
    ceiling.visible = riding;
    entry.visible = riding || d.y > 0.08;
    char.visible = !!route && !measure && !riding;
    if (riding && !route) ride(false);
    if (cloud && scan) {
      const u = cloud.material.uniforms;
      u.ride.value = riding ? 1 : 0;
      u.height.value = clip;
      u.dir.value.copy(d);
      u.r.value = riding
        ? 0.017 * stage.clientHeight * renderer.getPixelRatio()
        : Math.max(1.28, Math.min(20, (0.026 * renderer.getPixelRatio()) / meters()));
    }
    const bar = meters() > 0.009 ? 1 : meters() > 0.005 ? 0.5 : meters() > 0.002 ? 0.25 : 0.1;
    $("scale").firstElementChild.textContent = bar === 1 ? "1 m" : Math.round(bar * 100) + " cm";
    $("scale").lastElementChild.style.width = bar / meters() + "px";
    walk();
    renderer.render(scene, riding ? eye : cam);
    $("pinline").hidden = !measure || anchors.length !== 2;
    if (measure && anchors.length === 2) {
      let p = anchors[0].clone().lerp(anchors[1], 0.5).project(cam);
      let tag = $("pinline");
      tag.textContent = Math.round(anchors[0].distanceTo(anchors[1]) * 100) + " cm";
      tag.style.left =
        Math.max(38, Math.min(stage.clientWidth - 38, ((p.x + 1) * stage.clientWidth) / 2)) + "px";
      tag.style.top =
        Math.max(75, Math.min(stage.clientHeight - 26, ((1 - p.y) * stage.clientHeight) / 2 - 24)) +
        "px";
    }
  }
  return {
    home,
    zoom,
    journey,
    update,
    render,
    setMap,
    tool,
    tape,
    botReady,
    scanReady,
    toggleRide: () => ride(!riding),
    top: () => home(riding || !plan),
  };
}
