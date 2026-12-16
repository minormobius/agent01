import * as T from './foam/vendor/three.module.min.js';

// Keep a small window into the open feed in world space. Each canvas belongs
// to one frame and gets repainted only when its assigned post changes.
export function gallery(scene, camera, paper) {
  const panels = [];
  const shape = new T.PlaneGeometry(3.06, 2.42);
  const ray = new T.Raycaster();
  ray.far = 9;
  function frame(x, z, a) {
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 600;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const panel = new T.Mesh(shape, new T.MeshBasicMaterial({ map, color: 0xe1d6ba }));
    panel.position.set(x + Math.sin(a) * 0.14, 2.47, z + Math.cos(a) * 0.14);
    panel.rotation.y = a;
    const image = new Image();
    image.alt = '';
    image.hidden = true;
    document.querySelector('#prints').append(image);
    panel.userData = { image };
    scene.add(panel);
    panels.push(panel);
  }
  function paint(panel, p) {
    if (panel.userData.post?.uri === p?.uri && panel.userData.drawn) return;
    const { image } = panel.userData;
    image.hidden = true;
    image.removeAttribute('src');
    panel.userData = { post: p, drawn: true, image };
    const map = panel.material.map,
      g = map.image.getContext('2d');
    g.drawImage(paper, 116, 166, 780, 820, 0, 0, 760, 600);
    g.strokeStyle = '#8c6432';
    g.lineWidth = 4;
    g.strokeRect(12, 12, 736, 576);
    g.textAlign = 'center';
    g.fillStyle = '#392815';
    g.font = '600 40px Garamond';
    g.fillText(p ? '@' + p.author.handle : 'A E T H E R', 380, 554, 640);
    g.font = '42px Garamond';
    const words = (p?.record.text || p?.embed?.external?.title || '✦').trim().split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      if (line && g.measureText(line + ' ' + word).width > 627) {
        lines.push(line);
        line = '';
      }
      line += (line ? ' ' : '') + word;
    }
    if (line) lines.push(line);
    const shown = lines.slice(0, 7);
    if (lines.length > 7) shown[6] += '…';
    shown.forEach((v, i) => g.fillText(v, 380, 275 + (i - (shown.length - 1) / 2) * 54, 633));
    map.needsUpdate = true;
    const src = (p?.embed?.media || p?.embed)?.images?.[0]?.thumb;
    if (!/^https:\/\//.test(src)) return;
    image.src = src;
  }
  // The CDN permits displaying thumbnails but does not always grant read
  // access to their pixels. Project normal images onto the same frame in
  // screen space. The underlying inscription is visible until an image loads.
  const view = new T.Matrix4(),
    projection = new T.Matrix4(),
    m = new T.Matrix4();
  const pixels = new T.Matrix4().makeScale(3.06 / 760, -2.42 / 600, 1).setPosition(-1.39, 1.069, 0);
  const front = new T.Vector3(),
    direction = new T.Vector3();
  function project() {
    const w = innerWidth / 2,
      h = innerHeight / 2;
    view.makeScale(w, -h, 0.01).setPosition(w, h, 0);
    projection.copy(view).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
    for (const panel of panels) {
      const { image } = panel.userData;
      const player = camera.position;
      const d = direction.subVectors(player, panel.position).length();
      const dot = direction.dot(panel.getWorldDirection(front));
      const show = image.naturalWidth > 0 && d < 8.8 && dot > 0.36 && Math.abs(player.z) < 3.2;
      image.hidden = !show;
      if (!show) continue;
      m.copy(projection).multiply(panel.matrixWorld).multiply(pixels);
      image.style.transform = 'matrix3d(' + m.elements.join(',') + ')';
      image.style.opacity = Math.min(1, 8.8 - d, 3.2 - Math.abs(player.z), dot - 0.3);
    }
  }
  function hang(posts) {
    panels.forEach((m, i) => paint(m, posts[i]));
  }
  function pick(x, y) {
    ray.setFromCamera({ x: (x * 2) / innerWidth - 1, y: 1 - (y * 2) / innerHeight }, camera);
    return ray.intersectObjects(panels, false)[0]?.object.userData.post;
  }
  return { frame, hang, pick, project };
}
