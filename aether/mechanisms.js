// Brass instruments on the three west lamp stands and the rising front page.
import * as T from './foam/vendor/three.module.min.js';
import { centers } from './floor.js';

export function mechanisms({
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
}) {
  const pi = Math.PI;
  const lamps = [],
    wheels = [];
  const pool = new T.MeshBasicMaterial({
    color: 0xffce6c,
    map: gradient,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  for (const [i, cx] of centers.entries()) {
    const x = cx - 3.26;
    const paint = new T.MeshBasicMaterial({ color: [0xea9d57, 0xffde8c, 0x6be2ec][i] });
    lamps.push(paint);
    local(x, 2.7, -8.04, 0, 0.36, 0, () => {
      for (const [h, w, m] of [
        [-1.88, 0.62, bronze],
        [-1.7, 0.54, relief],
        [-1.52, 0.39, gilt],
        [-0.75, 0.42, gilt],
        [-0.54, 0.33, bronze],
      ])
        cyl(m, 0, h, 0, w, 0.19);
      cyl(ebony, 0, -1.13, 0, 0.3, 1.1);
      panel(pool, 0, 0, -0.38, 3.7, 3.7);
      cyl(ebony, 0, 0, 0, 0.63, 0.25, pi / 2);
      for (const r of [0.6, 0.64, 0.77]) ring(rim, 0, 0, 0.15, r);
      for (let k = 0; k < 24; k++) {
        const a = (pi * k) / 12;
        box(
          k % 3 ? gilt : paint,
          0.71 * Math.sin(a),
          0.71 * Math.cos(a),
          0.11,
          0.036,
          0.11,
          0.063,
          0,
          0,
          -a,
        );
      }
      if (i === 0) {
        for (let j = 0; j < 6; j++) box(paint, 0, 0.3 - 0.101 * j, 0.16, 0.15 + j * 0.1, 0.05, 0.04);
      } else if (i === 1) {
        for (const r of [0.17, 0.42]) ring(paint, 0, 0, 0.17, r);
        for (let j = 0; j < 4; j++)
          local(0, 0, 0, 0, 0, (j * pi) / 2, () => box(paint, 0, 0.4, 0.18, 0.025, 0.32, 0.02));
        sphere(paint, 0, 0, 0.19, 0.06);
      } else {
        for (let j = 0; j < 6; j++)
          local(0, 0, 0, 0, 0, (j * pi) / 3, () => box(paint, 0, 0.32, 0.16, 0.24, 0.14, 0.03));
        sphere(paint, 0, 0, 0.15, 0.13);
      }
    });
  }
  const map = canvasArt(1024, 750, () => {});
  const sheet = new T.Mesh(new T.PlaneGeometry(5.42, 3.95), art(map));
  const platen = new T.Group();
  platen.position.set(0, 0.8, -12);
  platen.rotation.y = 0.27;
  sheet.rotation.x = -0.55;
  platen.add(sheet);
  scene.add(platen);
  for (const sign of [-1, 1]) {
    const hub = new T.Group();
    hub.position.set(sign * 4.4, 3, 0.4);
    for (let j = 0; j < 6; j++) {
      const spoke = new T.Mesh(new T.BoxGeometry(0.05, 1.19, 0.055), rim);
      spoke.rotation.x = (j * pi) / 6;
      hub.add(spoke);
    }
    platen.add(hub);
    wheels.push(hub);
  }
  let total = 0,
    position = 0,
    speed = 0;
  sheet.visible = false;
  function print(paper) {
    const g = map.image.getContext('2d');
    g.drawImage(parchment.image, 91, 126, 920, 1150, 0, 0, 1024, 750);
    g.save();
    g.fillStyle = g.strokeStyle = '#39241a';
    g.textAlign = 'center';
    g.font = '600 220px Garamond,Georgia';
    g.fillText('Bisk', 512, 236);
    g.lineWidth = 6;
    g.strokeRect(54, 275, 916, 93);
    g.font = '600 42px Cinzel,Georgia';
    g.fillText(paper.date + '    ✦    ' + paper.weather, 512, 339, 870);
    g.font = '600 64px Garamond,Georgia';
    g.fillText(paper.words.join('  ·  '), 512, 464, 910);
    for (let j = 0; j < 7; j++)
      for (let col = 0; col < 3; col++) g.fillRect(62 + col * 306, 514 + j * 24, 286 - (j % 3) * 12, 6);
    g.restore();
    map.needsUpdate = true;
    [paper.totals.delve, paper.totals.plate, paper.totals.night].forEach((n, i) => {
      lamps[i].color.set(n ? 0x96ffbd : [0xea9d57, 0xffde8c, 0x6be2ec][i]);
    });
    const count = Object.values(paper.totals).filter(Boolean).length;
    if (count !== total) speed = 1;
    total = count;
    sheet.visible = total > 0;
  }
  function turn(dt) {
    position += (total / 3 - position) * Math.min(1, dt * 1.5);
    speed = Math.max(0, speed - dt * 0.32);
    sheet.scale.y = Math.max(0.001, position);
    sheet.position.set(0, 7.22 - 1.68 * (1 - position), -1.45 + 1.04 * (1 - position));
    for (const hub of wheels) hub.rotation.x -= dt * (speed * 4 + total * 0.06);
  }
  return { print, turn };
}
