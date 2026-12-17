import { previewOf } from './records.js';
import { negatives } from './floor.js';
import { visible } from './sky.js';
import * as T from './foam/vendor/three.module.min.js';

// Keep a small window into the open feed in world space. Each canvas belongs
// to one frame and gets repainted only when its assigned post changes.
export function gallery(scene, camera, paper) {
  const panels = [],
    orbiting = [];
  const shape = new T.PlaneGeometry(3.06, 2.42);
  const reverse = new T.MeshPhongMaterial({ color: 0x976237, side: T.BackSide, shininess: 13 });
  const ray = new T.Raycaster();
  ray.far = 9;
  function frame(x, z, a, annex = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 600;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const panel = new T.Mesh(shape, new T.MeshBasicMaterial({ map, color: 0xe1d6ba }));
    panel.position.set(x + Math.sin(a) * 0.14, 2.47, z + Math.cos(a) * 0.14);
    panel.rotation.y = a;
    const print = document.createElement('div');
    print.className = 'print';
    const inscription = document.createElement('div');
    inscription.className = 'print-text';
    const portrait = new Image();
    portrait.className = 'portrait';
    const image = new Image();
    image.alt = '';
    image.hidden = true;
    const label = document.createElement('span');
    label.className = 'print-label';
    print.append(image, portrait, inscription, label);
    print.hidden = true;
    document.querySelector('#prints').append(print);
    panel.userData = { image, portrait, print, annex, inscription, label };
    if (annex) {
      orbiting.push(panel);
      panel.scale.setScalar(0.75);
      panel.material.color.set(0xfff0ce);
      panel.add(new T.Mesh(shape, reverse));
    }
    scene.add(panel);
    panels.push(panel);
    return panel;
  }
  // These six plates have their own assignment. A feed refresh must leave
  // a published clue pointing at precisely the same frame.
  const wall = negatives.map((z, i) => {
    const panel = frame(41.54, z, -Math.PI / 2);
    const data = panel.userData;
    data.plate = i;
    panel.visible = false;
    data.print.classList.add('negative-print');
    data.print.replaceChildren(data.image);
    const map = panel.material.map,
      g = map.image.getContext('2d');
    g.fillStyle = '#181813';
    g.fillRect(0, 0, 760, 600);
    g.strokeStyle = '#c19b57';
    g.lineWidth = 6;
    g.strokeRect(9, 9, 742, 582);
    g.textAlign = 'center';
    g.fillStyle = '#f8d284';
    g.font = '600 56px Cinzel,Georgia';
    g.fillText('BISK     ✧     ' + ['I', 'II', 'III', 'IV', 'V', 'VI'][i], 380, 558);
    map.needsUpdate = true;
    return panel;
  });
  function negativesOf(paper) {
    wall.forEach((frame, i) => {
      const img = paper.images[i],
        data = frame.userData;
      frame.visible = !!img;
      if (img && data.image.src !== img.thumb) data.image.src = img.thumb;
    });
  }
  function paint(panel, p) {
    if (panel.userData.post?.uri === p?.uri && panel.userData.drawn) return;
    const { image, portrait } = panel.userData;
    image.hidden = true;
    image.removeAttribute('src');
    portrait.removeAttribute('src');
    if (/^https:\/\//.test(p?.author.avatar)) portrait.src = p.author.avatar;
    Object.assign(panel.userData, { post: p, drawn: true });
    if (panel.userData.annex) panel.visible = !!p;
    const map = panel.material.map,
      g = map.image.getContext('2d');
    g.drawImage(paper, 116, 166, 780, 820, 0, 0, 760, 600);
    g.strokeStyle = '#8c6432';
    g.lineWidth = 4;
    g.strokeRect(12, 12, 736, 576);
    g.textAlign = 'center';
    g.fillStyle = '#392815';
    g.fillStyle = '#32241a';
    g.fillRect(15, 437, 730, 148);
    g.fillStyle = '#ebc97f';
    g.beginPath();
    g.arc(100, 510, 67, 0, 2 * Math.PI);
    g.fill();
    g.font = '600 68px Garamond';
    g.fillStyle = '#422113';
    g.fillText((p?.author.displayName || p?.author.handle || '✦').slice(0, 1), 100, 528);
    g.fillStyle = '#ffe4a0';
    g.textAlign = 'left';
    g.font = '600 49px Garamond';
    g.fillText(p?.author.displayName || p?.author.handle || 'A E T H E R', 192, 504, 525);
    g.font = '33px Garamond';
    g.fillStyle = '#f4e8d2';
    g.fillText(p ? '@' + p.author.handle : '', 192, 551, 520);
    g.textAlign = 'center';
    g.fillStyle = '#392815';
    g.font = '42px Garamond';
    const preview = previewOf(p, visible);
    panel.userData.label.textContent = preview.caption;
    const words = (preview.text || '✦').trim().split(/\s+/);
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
    panel.userData.inscription.textContent = shown.join('\n');
    shown.forEach((v, i) => g.fillText(v, 380, 239 + (i - (shown.length - 1) / 2) * 54, 633));
    map.needsUpdate = true;
    const src = preview.thumbnail;
    if (!/^https:\/\//.test(src)) return;
    image.src = src;
  }
  // The CDN permits displaying thumbnails but does not always grant read
  // access to their pixels. Project normal images onto the same frame in
  // screen space. The underlying inscription is visible until an image loads.
  const view = new T.Matrix4(),
    projection = new T.Matrix4(),
    m = new T.Matrix4();
  const pixels = new T.Matrix4().makeScale(3.06 / 760, -2.42 / 600, 1).setPosition(-1.53, 1.21, 0);
  const front = new T.Vector3(),
    direction = new T.Vector3();
  function project() {
    const w = innerWidth / 2,
      h = innerHeight / 2;
    view.makeScale(w, -h, 0.01).setPosition(w, h, 0);
    projection.copy(view).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
    for (const panel of panels) {
      const { image, portrait, print, annex, plate } = panel.userData;
      const east = plate !== undefined;
      const player = camera.position;
      const d = direction.subVectors(player, panel.position).length();
      const dot = direction.dot(panel.getWorldDirection(front));
      const show =
        panel.visible &&
        d < (annex ? 14 : 10) &&
        dot > 0.24 &&
        (east
          ? player.x > 37.48 || (player.z > -4 && panel.position.z > -4)
          : annex
            ? player.z < -30
            : Math.abs(player.z) < 3.4);
      print.hidden = !show;
      if (!show) continue;
      m.copy(projection).multiply(panel.matrixWorld).multiply(pixels);
      if (east) {
        const normal = direction.normalize().dot(camera.getWorldDirection(front));
        const onAxis = Math.max(0, Math.min(1, (-normal - 0.85) / 0.142));
        panel.material.color.setScalar(0.44 + onAxis * 0.75);
        print.style.filter = 'brightness(' + (0.48 + 0.57 * onAxis) + ')';
      }
      image.hidden = !image.naturalWidth;
      portrait.hidden = !portrait.naturalWidth;
      panel.userData.inscription.hidden = !image.hidden;
      print.style.transform = 'matrix3d(' + m.elements.join(',') + ')';
      print.style.opacity = Math.min(
        1,
        (annex ? 14 : 10) - d,
        annex || east ? 1 : 3.4 - Math.abs(player.z),
        dot * 2 - 0.4,
      );
    }
  }
  function hang(posts, visions = posts) {
    let index = 0;
    for (const m of panels) {
      if (m.userData.plate !== undefined) continue;
      paint(m, m.userData.annex ? visions[orbiting.indexOf(m)] : posts[index++]);
    }
  }
  function orbit(t) {
    orbiting.forEach((m, i) => {
      const a = t * 0.165 + (i * Math.PI) / 4;
      m.position.set(
        Math.sin(a) * 3.87,
        4.55 + Math.sin(2 * a + t * 0.37) * 1.58,
        -44 + Math.cos(a) * 3.87,
      );
      m.rotation.set(0, a, Math.sin(t * 0.42 + i * 3) * 0.06, 'YXZ');
    });
  }
  function pick(x, y) {
    ray.setFromCamera({ x: (x * 2) / innerWidth - 1, y: 1 - (y * 2) / innerHeight }, camera);
    const hit = ray
      .intersectObjects(panels, false)
      .find(
        ({ object: m }) =>
          m.visible && (m.userData.post || (m.userData.plate !== undefined && !m.userData.print.hidden)),
      );
    const data = hit?.object.userData;
    return data?.plate !== undefined ? { plate: data.plate } : data?.post;
  }
  return { frame, hang, pick, project, orbit, negativesOf };
}
