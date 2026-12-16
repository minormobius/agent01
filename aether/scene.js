// Camera calibration in reference pixels. The stone plate fills areas exposed
// by dollying past the printing press and the nearer piles of books.
const W = 1672,
  H = 941;
const press = new Path2D(
  `M500 850L500 607 507 593 527 590 530 578 591 574 591 539 600 539 601 569 618 575 621 542 627 542 627 563 641 567 636 536 616 477 608 437 574 430 577 422 545 398 556 349 532 338 519 310 494 297 505 275 517 272 549 209 563 203 Q587 161 627 188L800 259 Q833 266 821 320 L830 326 825 334 812 333 853 373 847 379 933 440 1023 469 1021 459 1032 461 1039 478 1050 485 1069 523 1061 532 1060 543 1077 548 1079 610 1068 615 1054 600 1000 624 1005 679 1045 682 1067 707 1063 713 1092 743 1112 745 1111 754 1127 760 1128 776 1050 775 1030 807 1010 809 1019 836 1045 837 1047 851Z`,
);
const piles = new Path2D(
  `M0 662L54 661 83 676 90 707 59 711 84 738 62 756 104 761 110 797 129 811 169 807 209 823 210 840 271 843 272 855 360 866 370 905 0 925Z M1034 899L1038 845 1066 845 1067 838 1109 838 1111 821 1136 822 1136 803 1207 801 1218 821 1239 821 1238 834 1272 835 1291 864 1290 883Z M1350 835L1354 813 1367 813 1366 793 1450 792 1465 776 1567 770 1564 739 1625 736 1622 714 1672 713 1672 941 1400 941 1413 848Z`,
);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const main = document.querySelector('#world'),
  scene = document.querySelector('#scene');
const gl = scene.getContext('webgl2', { alpha: false, antialias: false });
let program;
function initGL() {
  const shader = (kind, source) => {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vert = shader(
    gl.VERTEX_SHADER,
    `#version 300 es
    in vec3 pos;
    uniform vec2 origin, screen;
    uniform vec3 camera;
    uniform float scale, lens;
    out vec2 uv;
    void main() {
      uv=pos.xy/vec2(1672.,941.);
      float z=pos.z-camera.z;
      vec2 p=pos.xy;
      float left=max(0.,525.-max(p.x,0.));
      float right=max(0.,p.x-1100.);
      p.x+=lens*(.00062*left*left+.0011*right*right+.09*(801.-p.x));
      vec2 xyz=(p-origin)*pos.z-camera.xy;
      vec2 xy=xyz*scale*2./screen;
      gl_Position=vec4(xy.x,-xy.y,0.,z);
    }`,
  );
  const frag = shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D plate;
    out vec4 color;
    void main(){
      color=texture(plate,uv);
    }`,
  );
  program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
if (gl) initGL();

function surface(image, path, depth) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (path) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const context = c.getContext('2d');
    context.clip(path);
    context.drawImage(image, 0, 0);
    image = c;
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  // Sample the depth field on a regular grid. Back-project each vertex
  // along its original ray, so all surfaces align at the resting camera.
  const vertices = [];
  const add = (x, y) => vertices.push(x, y, depth(x, y));
  const step = 22;
  for (let x = path ? 0 : -600; x < (path ? W : W + 600); x += step) {
    for (let y = path ? 0 : -400; y < (path ? H : H + 400); y += step) {
      const r = path ? Math.min(x + step, W) : x + step,
        b = path ? Math.min(y + step, H) : y + step;
      add(x, y);
      add(x, b);
      add(r, y);
      add(r, y);
      add(x, b);
      add(r, b);
    }
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'pos');
  return () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 3);
  };
}
const chambers = ['archive', 'hall', 'observatory'];
const images = {},
  models = {};
async function build(name) {
  const load = async (key) => {
    const img = new Image();
    img.src = 'art/' + key + '.webp';
    await img.decode();
    images[key] = img;
    return img;
  };
  const img = await load(name);
  if (gl) {
    if (name === 'hall') {
      const stone = await load('stone');
      // Receding screen wall, sloping floor, shoulders of the press,
      // projecting keyboard and books at the camera's feet.
      models[name] = [
        surface(stone, null, (x, y) => 1.72 - 0.56 * clamp((y - 797) / 145, 0, 1)),
        surface(
          img,
          press,
          (x, y) =>
            1.07 -
            0.15 * clamp((y - 410) / 245, 0, 1) +
            (0.14 * Math.abs(x - 802)) / 320 -
            0.13 * clamp((x + y - 1660) / 150, 0, 1),
        ),
        surface(img, piles, (_, y) => 0.69 - clamp((y - 690) / 1300, 0, 0.16)),
      ];
    } else {
      const center = name === 'archive' ? 570 : 605;
      models[name] = [
        surface(
          img,
          null,
          (x, y) =>
            1.5 -
            0.47 * Math.exp(-(((x - center) / 420) ** 2 + ((y - 510) / 440) ** 2)) -
            0.63 * clamp((y - 730) / 250, 0, 1),
        ),
      ];
    }
  }
  dirty = true;
}
const ready = { hall: build('hall') };
ready.hall.then(() => {
  for (const room of ['archive', 'observatory']) ready[room] = build(room);
});
let current = 1,
  dirty = true,
  openRatio = 1;
const target = { x: 0, y: 0, z: 0 },
  cam = { ...target },
  pointer = { x: 0, y: 0 };
let width, height, s, ox, oy, grip;
const points = [
  [
    [554, 460, 'archive', 'Open manuscript'],
    [1425, 593, 'feed', 'Great Hall'],
  ],
  [
    [278, 662, 'archive', 'Archive'],
    [782, 350, 'feed', 'Read feed'],
    [1013, 723, 'compose', 'Compose'],
    [1273, 406, 'search', 'Observatory'],
  ],
  [
    [692, 372, 'show', 'Find a profile'],
    [1383, 585, 'feed', 'Great Hall'],
  ],
];
function pins() {
  document.querySelector('#pins').innerHTML = points[current]
    .map(
      ([, , act, title]) =>
        `<button class="pin" data-action="${act}" aria-label="${title}"><b></b><span>${title}</span></button>`,
    )
    .join('');
}
pins();
let travel = 0;
export function arrive(n) {
  ++travel;
  current = n;
  openRatio = 1;
  main.classList.remove('moving');
  for (const a of [target, cam, pointer]) Object.assign(a, { x: 0, y: 0, z: 0 });
  pins();
  dirty = true;
}
export async function visit(n) {
  const ticket = ++travel;
  Object.assign(target, { x: 0, y: 0, z: 0 });
  if (current === n) {
    main.classList.remove('moving');
    return;
  }
  const dir = n > current ? 1 : -1;
  target.x = dir * 125;
  target.z = 0.17;
  main.classList.add('moving');
  await ready.hall;
  await Promise.all([ready[chambers[n]], new Promise((r) => setTimeout(r, reduced.matches ? 0 : 370))]);
  if (ticket !== travel) return;
  current = n;
  cam.x = -dir * 90;
  cam.z = 0.12;
  if (document.body.classList.contains('writing')) focusCamera(145, 125, 0.33);
  else focusCamera(0, 0, 0);
  pins();
  dirty = true;
  main.classList.remove('moving');
}
export function focusCamera(x, y, z) {
  Object.assign(target, { x, y, z });
}
function resize() {
  if (width && width !== innerWidth) focusCamera(0, 0, 0);
  width = innerWidth;
  height = innerHeight;
  const dpr = Math.min(devicePixelRatio, 1.8);
  scene.width = Math.round(width * dpr);
  scene.height = Math.round(height * dpr);
  if (gl) gl.viewport(0, 0, scene.width, scene.height);
  dust.width = width;
  dust.height = height;
  dirty = true;
}
function render() {
  const hidden = document.body.classList.contains('closed');
  const mobile = matchMedia('(max-width: 950px) and (orientation: portrait)').matches;
  const name = chambers[current];
  const spread = mobile && !hidden;
  s = spread ? Math.max(width / 1450, (height * 0.55) / H) : Math.max(width / W, height / H) * 1.03;
  const anchor = mobile ? 0.5 : 0.5 - 0.155 * openRatio;
  const lens = current === 1 && !mobile && gl ? openRatio : 0;
  ox = (current === 1 ? 801 : 836 - 206 * openRatio) + (width * (0.5 - anchor)) / s;
  oy = spread ? 520 + (height * 0.225) / s : 470;
  if (gl && models[name]) {
    gl.uniform2f(gl.getUniformLocation(program, 'origin'), ox, oy);
    gl.uniform2f(gl.getUniformLocation(program, 'screen'), width, height);
    gl.uniform3f(gl.getUniformLocation(program, 'camera'), cam.x, cam.y, cam.z);
    gl.uniform1f(gl.getUniformLocation(program, 'scale'), s);
    gl.uniform1f(gl.getUniformLocation(program, 'lens'), lens);
    models[name].forEach((draw) => draw());
    scene.style.visibility = 'visible';
  } else {
    scene.style.visibility = 'hidden';
    main.style.backgroundImage = 'url(art/' + name + '.webp)';
    const a = s / (1 - cam.z);
    main.style.backgroundSize = W * a + 'px ' + H * a + 'px';
    main.style.backgroundPosition =
      width / 2 - (ox + cam.x) * a + 'px ' + (height / 2 - (oy + cam.y) * a) + 'px';
  }
  document.querySelectorAll('.pin').forEach((el, i) => {
    const [x, y, act] = points[current][i];
    const depth = !gl ? 1 : ['search', 'archive'].includes(act) ? 1.72 : 1;
    const screenX =
      x +
      lens *
        (0.00062 * Math.max(0, 525 - x) ** 2 + 0.0011 * Math.max(0, x - 1100) ** 2 + 0.09 * (801 - x));
    const px = width / 2 + (((screenX - ox) * depth - cam.x) * s) / (depth - cam.z);
    const py = height / 2 + (((y - oy) * depth - cam.y) * s) / (depth - cam.z);
    el.classList.toggle('near-left', px < 90);
    el.style.transform = `translate3d(${px}px,${py}px,0)`;
    el.hidden =
      (!hidden && (act === 'show' || (act === 'feed' && current === 1))) ||
      (!hidden && px > width - document.querySelector('#reader').offsetWidth - width * 0.05) ||
      px < 36 ||
      px > width - 24 ||
      py < 85 ||
      py > height - 55;
  });
}
const dust = document.querySelector('#dust'),
  d = dust.getContext('2d');
const motes = Array.from({ length: 170 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
  Math.random() * 6.28,
]);
function float(t) {
  d.clearRect(0, 0, width, height);
  d.fillStyle = '#fff2aa';
  for (const [a, b, z, p] of motes) {
    const x = (a * width + 18 * Math.sin(t * 0.33 + p) - cam.x * s * z + width * 2) % width;
    const y = (b * height - 7 * t * (0.22 + z) - cam.y * s * z + height * 1000) % height;
    d.globalAlpha = (0.52 + 0.44 * Math.sin(p + t * 1.4)) * (0.22 + 0.69 * z);
    d.beginPath();
    d.arc(x, y, 0.45 + z * z * 1.24, 0, 6.283);
    d.fill();
  }
}
let prev = 0,
  lastFloat = 0;
function tick(t) {
  if (document.body.classList.contains('walking')) {
    requestAnimationFrame(tick);
    return;
  }
  const delta = t - prev;
  if (delta > 15) {
    prev = t;
    const k = reduced.matches ? 1 : 1 - Math.exp(-delta / (grip ? 45 : 160));
    const f = document.body.classList.contains('closed') ? 0 : 1;
    if (Math.abs(f - openRatio) > 0.001) {
      openRatio += k * (f - openRatio);
      dirty = true;
    }
    for (const axis of ['x', 'y', 'z']) {
      const diff = target[axis] + (pointer[axis] || 0) - cam[axis];
      if (Math.abs(diff) > (axis === 'z' ? 0.00005 : 0.04)) {
        cam[axis] += diff * k;
        dirty = true;
      }
    }
    if (dirty) {
      render();
      dirty = false;
    }
    if (
      !reduced.matches &&
      t - lastFloat >= 32 &&
      (!document.body.classList.contains('writing') || f === 0)
    ) {
      float(t / 1000);
      lastFloat = t;
    }
  }
  requestAnimationFrame(tick);
}
resize();
window.addEventListener('resize', resize);
new MutationObserver(() => (dirty = true)).observe(document.body, {
  attributes: true,
  attributeFilter: ['class'],
});
requestAnimationFrame(tick);
const pan = (x, y) => {
  const bounds = Math.max(12, (W - width / s) / 2);
  target.x = clamp(
    x,
    Math.min(0, 836 - ox - bounds) - 35 - target.z * 400,
    Math.max(0, 836 - ox + bounds) + 45 + target.z * 400,
  );
  target.y = clamp(y, -32 - target.z * 370, 32 + target.z * 370);
};
main.onpointerdown = (e) => {
  if (e.target.closest('button')) return;
  main.setPointerCapture(e.pointerId);
  grip = { x: e.clientX, y: e.clientY, tx: target.x, ty: target.y };
  main.classList.add('drag');
};
window.addEventListener('pointermove', (e) => {
  if (document.body.classList.contains('walking')) return;
  if (grip) {
    pan(grip.tx - (e.clientX - grip.x) / s, grip.ty - (e.clientY - grip.y) / s);
  } else if (!reduced.matches && e.pointerType === 'mouse') {
    pointer.x = 16 * (e.clientX / width - 0.5);
    pointer.y = 10 * (e.clientY / height - 0.5);
  }
});
let lastTap;
main.onpointerup = (e) => {
  if (e.pointerType !== 'touch' || !grip || Math.hypot(e.clientX - grip.x, e.clientY - grip.y) > 7)
    return;
  if (
    lastTap &&
    e.timeStamp - lastTap.timeStamp < 320 &&
    Math.hypot(e.clientX - lastTap.clientX, e.clientY - lastTap.clientY) < 30
  ) {
    zoom(e);
    lastTap = null;
  } else lastTap = e;
};
main.onlostpointercapture = () => {
  grip = null;
  main.classList.remove('drag');
};
main.onwheel = (e) => {
  e.preventDefault();
  target.z = clamp(target.z - e.deltaY * 0.00055, 0, 0.39);
  pan(target.x, target.y);
};
main.ondblclick = (e) => {
  if (!e.sourceCapabilities?.firesTouchEvents) zoom(e);
};
function zoom(e) {
  if (e.target.closest('button')) return;
  const reset = target.z > 0.2;
  target.z = reset ? 0 : 0.34;
  pan(
    reset ? 0 : target.x + ((e.clientX - width / 2) * 0.48) / s,
    reset ? 0 : target.y + ((e.clientY - height / 2) * 0.48) / s,
  );
}
