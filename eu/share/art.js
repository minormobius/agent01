// Rendered in a local Chromium tab at build time only.
const rad = Math.PI / 180;
const { sin, cos } = Math;
const plate = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
async function load(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

// A view of the same east-positive, simple cylindrical tiles shown by Leaflet.
// The mapping from pixels to lat/lon is the inverse of project() below.
async function surfaceMap() {
  const atlas = plate(5120, 2560),
    ctx = atlas.getContext('2d');
  await Promise.all(
    Array.from({ length: 32 }, async (_, i) => {
      const x = i % 8,
        y = Math.floor(i / 8);
      ctx.drawImage(await load('/tiles/2-' + x + '-' + y + '.webp'), x * 640, y * 640);
    }),
  );
  const globe = plate(2400, 1260),
    g = globe.getContext('2d');
  document.querySelector('main').append(globe);
  const source = ctx.getImageData(0, 0, 5120, 2560).data;
  const out = g.createImageData(globe.width, globe.height);
  const cx = 1040,
    cy = 328,
    r = 562,
    center = 188,
    lat0 = -5 * rad;
  function project(lon, lat) {
    const a = (lon - center) * rad,
      b = lat * rad;
    return [cx + r * sin(a) * cos(b), cy - r * (sin(b) * cos(lat0) - cos(b) * cos(a) * sin(lat0))];
  }
  for (let j = 0; j < globe.height; j++)
    for (let i = 0; i < globe.width; i++) {
      const x = ((i + 0.5) / 2 - cx) / r,
        y = (cy - (j + 0.5) / 2) / r;
      if (x * x + y * y > 1) continue;
      const z = Math.sqrt(1 - x * x - y * y);
      const lon = center + Math.atan2(x, z * cos(lat0) - y * sin(lat0)) / rad;
      const lat = Math.asin(z * sin(lat0) + y * cos(lat0)) / rad;
      const u = Math.floor((lon * 5120) / 360),
        v = Math.floor(((90 - lat) * 2560) / 180);
      const luma = source[4 * (u + v * 5120)];
      // A cool shadow / warm highlight display stretch. No elevation inference.
      const tone = Math.max(0, Math.min(1, (luma - 74) / 122));
      const light = Math.max(0.14, 0.07 + 0.54 * z + 0.55 * y - 0.71 * x);
      const k = (j * globe.width + i) * 4;
      out.data[k] = (6 + 261 * tone) * light;
      out.data[k + 1] = (29 + 206 * tone) * light;
      out.data[k + 2] = (51 + 153 * tone) * light;
      out.data[k + 3] = 255;
    }
  g.putImageData(out, 0, 0);
  g.scale(2, 2);
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.clip();
  g.lineWidth = 1;
  g.strokeStyle = '#fff6db66';
  g.beginPath();
  for (let lat = -60; lat <= 60; lat += 15) {
    g.moveTo(...project(center - 90, lat));
    for (let a = -89; a <= 90; a++) g.lineTo(...project(center + a, lat));
  }
  for (let lon = 30; lon <= 150; lon += 15) {
    g.moveTo(...project(lon, -85));
    for (let b = -84; b <= 85; b++) g.lineTo(...project(lon, b));
  }
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, r - 1, 0, Math.PI * 2);
  g.strokeStyle = '#ffe4bfba';
  g.lineWidth = 2.6;
  g.stroke();
  const places = await fetch('/data/places.json').then((r) => r.json());
  for (const [name, label, focus] of [
    ['Rhadamanthys Linea', 'Rhadamanthys Linea'],
    ['Cilix', 'Cilix Crater', true],
    ['Yelland Linea', 'Yelland Linea'],
  ]) {
    const { lat, lon } = places.find((p) => p.name === name);
    const [x, y] = project(lon, lat);
    g.save();
    g.translate(x, y);
    g.fillStyle = '#ff794d';
    g.lineWidth = 3;
    g.strokeStyle = '#101622';
    if (focus) {
      g.beginPath();
      g.arc(0, 0, 32, 0, 2 * Math.PI);
      g.fillStyle = '#fc5b2399';
      g.fill();
      g.strokeStyle = '#ff7a44';
      g.stroke();
      g.beginPath();
      g.moveTo(0, 1);
      g.bezierCurveTo(-5, -8, -21, -22, -21, -35);
      g.arc(0, -35, 21, Math.PI, Math.PI * 2);
      g.bezierCurveTo(21, -22, 5, -8, 0, 1);
      g.strokeStyle = '#2a1613';
      g.fillStyle = '#ff7042';
      g.fill();
      g.stroke();
      g.fillStyle = '#fff8eb';
    }
    g.beginPath();
    g.arc(0, focus ? -35 : 0, focus ? 8 : 7, 0, 2 * Math.PI);
    g.fill();
    g.stroke();
    g.font = '610 ' + (focus ? 32 : 25) + 'px Inter';
    g.fillStyle = 'white';
    g.lineJoin = 'round';
    g.lineWidth = 5;
    g.shadowColor = '#060609';
    g.shadowBlur = 9;
    g.strokeStyle = '#070b10c4';
    const dy = focus ? 70 : 38;
    g.textAlign = 'center';
    g.strokeText(label, 0, dy);
    g.fillText(label, 0, dy);
    g.restore();
  }
}

async function interior() {
  const { makeFigure } = await import('/interior/cutaway.mjs');
  const { interior } = await import('/interior/model.mjs');
  const figure = makeFigure(plate(1), await load('/interior/hemispheres.jpg'));
  figure.setModel(interior(), true);
  const canvas = plate(1200);
  canvas.getContext('2d').drawImage(figure.base, 6, 18, 1200, 1200, 0, 0, 1200, 1200);
  document.querySelector('main').append(canvas);
}

async function ocean() {
  const { evolve } = await import('/evolution/history.mjs');
  const { flow, basin, settings } = await import('/ocean/model.mjs');
  const { paint, particles } = await import('/ocean/map.mjs');
  const f = flow(evolve().at(-1), basin(settings.seed), settings);
  paint(f, null, 'current');
  // The page seeds its trails deterministically before its first frame.
  particles(f, false, true, 'current', true);
  const canvas = plate(1440, 720),
    g = canvas.getContext('2d');
  for (const id of ['back', 'trails']) g.drawImage(document.getElementById(id), 0, 0, 1440, 720);
  document.querySelector('main').append(canvas);
}

async function evolution() {
  const { evolve } = await import('/evolution/history.mjs');
  const { relief, templates } = await import('/evolution/terrain.mjs');
  const { paintMap } = await import('/evolution/charts.mjs');
  const end = evolve().at(-1);
  paintMap(relief(templates(1610), end), 'floor', end);
  document.querySelector('main').append(document.getElementById('field'));
}

async function art(key) {
  const main = document.querySelector('main');
  if (key === 'swarm') {
    const {card} = await import('/vent/sea/neighborhoods/mouth/forest/swarm/scene.mjs');
    const {traverse} = await import('/vent/sea/neighborhoods/mouth/forest/swarm/swim.mjs');
    const canvas = plate(1200,720);
    card(canvas, traverse().shot);
    main.append(canvas);
    return;
  }
  if (key === 'migration') {
    const {card} = await import('/vent/sea/neighborhoods/mouth/forest/migration/scene.mjs');
    const {simulate} = await import('/vent/sea/neighborhoods/mouth/forest/migration/model.mjs');
    const canvas = plate(1200,630);
    card(canvas, simulate());
    main.append(canvas);
    return;
  }
  if (key === 'forest') {
    const {paint} = await import('/vent/sea/neighborhoods/mouth/forest/scene.mjs');
    const {run,designs} = await import('/vent/sea/neighborhoods/mouth/forest/model.mjs');
    const canvas = plate(1200,660);
    paint(canvas, run(designs.paired).at(-1), 0, true);
    main.append(canvas);
    return;
  }
  if (key === 'giants') {
    const {paint} = await import('/vent/sea/neighborhoods/mouth/giants/scene.mjs');
    const {grow} = await import('/vent/sea/neighborhoods/mouth/giants/model.mjs');
    const canvas = plate(1150,1300), tower = grow();
    paint(canvas, tower, tower.points[240], true);
    main.append(canvas);
    return;
  }
  if (key === 'couriers') {
    main.append(await load('/vent/sea/neighborhoods/mouth/couriers/krill.svg'));
    return;
  }
  if (key === 'insulation') {
    main.append(await load('/vent/sea/neighborhoods/mouth/insulation/duct.svg'));
    return;
  }
  if (key === 'feeding') {
    const { world } = await import('/vent/sea/map.mjs');
    main.innerHTML = '<div hidden><input id="reach" value="2000"><i id="rad"></i><i id="local"></i></div><canvas id="world"></canvas>';
    world();
    return;
  }
  if (key === 'living' || key === 'archive') {
    const { raster, renderTube } = await import('/vent/sea/tubes.mjs');
    const { run, replay } = await import('/vent/sea/case.mjs');
    const record = [];
    const g = replay(run().frames[250][19], 976, { record });
    const canvas = plate(1280, 1260);
    main.append(canvas);
    const m = raster(canvas.getContext('2d'), 1280, 1260);
    if (key === 'living') renderTube(m, g, 0, 0, false, 30, 620, 1095);
    else [0, 235, 1095].forEach((day, i) =>
      renderTube(m, record[day], 0, 0, false, 18, 154 + i * 386, 957),
    );
    m.finish();
    return;
  }
  if (key === 'branching') {
    const { raster, renderTube } = await import('/vent/sea/tubes.mjs');
    const { replay } = await import('/vent/sea/case.mjs');
    const { B04 } = (await import('/vent/sea/tubes/stations.mjs')).default;
    const g = replay({ strain: 0, t: B04.T1, feed: B04.Q0 });
    const canvas = plate(1280, 1260);
    main.append(canvas);
    const m = raster(canvas.getContext('2d'), 1280, 1260);
    renderTube(m, g, 0, 174 * Math.PI / 180, false, 17, 700, 1090);
    m.finish();
    return;
  }
  if (key === 'currents') {
    const { run } = await import('/vent/sea/case.mjs');
    const { outlets, experiment } = await import('/vent/sea/flow/model.mjs');
    const { canvasFor } = await import('/vent/sea/flow/paint.mjs');
    for (let i = 0; i < 4; i++) main.append(plate(1800, 600));
    const p = outlets(run(), 250), r = experiment(976, p)[0];
    const v = canvasFor(main, 976);
    v.fill(r, p, -1, false, r.budget[0].peak);
    v.time(2);
    return;
  }
  if (key === 'field' || key === 'sea') {
    const { reef } = await import('/vent/field/reef.mjs');
    const { simulate } = await import('/vent/field/field.mjs');
    const canvas = document.createElement('canvas');
    main.append(canvas);
    const scene = reef(canvas, () => {}, { decorative: key !== 'sea' });
    scene.resize();
    if (key === 'sea') {
      const { run } = await import('/vent/sea/case.mjs');
      scene.set(run());
      scene.update(250, 19);
      scene.focus(19);
      scene.orbit(0.92);
    } else {
      scene.set(simulate());
      scene.update(35, 16);
      scene.focus(16);
    }
    scene.zoom(0.2);
    scene.paint(5);
    return;
  }
  if (key === 'lattice') {
    const { reef } = await import('/vent/descent/builders/reef.mjs');
    const { record, frame } = await import('/vent/descent/builders/crowns/movie.mjs');
    const { fields } = await import('/vent/descent/builders/crowns/life.mjs');
    const canvas = document.createElement('canvas');
    main.append(canvas);
    const m = record(fields.quiet);
    reef(canvas, () => {}).update(frame(m, m.frames.length - 1), 'joins', -1, true);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return;
  }
  if (key === 'wall') {
    const { reef } = await import('/vent/descent/builders/reef.mjs');
    const { record, frame } = await import('/vent/descent/builders/movie.mjs');
    const { base } = await import('/vent/descent/builders/network.mjs');
    const canvas = document.createElement('canvas');
    main.append(canvas);
    reef(canvas, () => {}).update(frame(record(base), base.days), 'living', -1, true);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return;
  }
  if (key === 'descent') {
    const { art, pen } = await import('/vent/descent/art.mjs');
    const { defaults, layout, unpack } = await import('/vent/descent/lineage.mjs');
    const bytes = await (await fetch('/vent/descent/descent.wasm')).arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, { env: { log: Math.log } });
    const m = instance.exports;
    new Float64Array(m.memory.buffer, m.settings(), 8).set(Object.values(defaults));
    m.reset();
    let n;
    for (let g = 0; g <= 84; g++) n = m.advance();
    const data = unpack(new Float64Array(m.memory.buffer, m.tree(), n * 19));
    const c = plate(1680);
    const ctx = c.getContext('2d');
    ctx.translate(840, 840);
    ctx.scale(1.68, 1.68);
    ctx.lineCap = 'round';
    art(pen(ctx), data, layout(data, 84), 'shift');
    main.append(c);
  }
  if (key === 'home') main.append(await load('/europa.jpg'));
  if (key === 'map') await surfaceMap();
  if (key === 'interior') await interior();
  if (key === 'evolution') await evolution();
  if (key === 'ocean') await ocean();
  if (key === 'frost') {
    const { field } = await import('/frost/map.mjs');
    const { locationModel, presets } = await import('/frost/place.mjs');
    const { settings } = await import('/frost/patch.mjs');
    const opts = settings(new URLSearchParams());
    const model = await locationModel(...presets.inset.slice(1), {});
    const worker = new Worker('/frost/worker.mjs', { type: 'module' });
    const out = await new Promise((resolve, reject) => {
      worker.onerror = (e) => reject(Error(e.message));
      worker.onmessage = ({ data }) => {
        if (data.error) reject(Error(data.error));
        if (data.out) resolve(data.out);
      };
      worker.postMessage({ ...model, opts });
    });
    worker.terminate();
    const c = plate(1164);
    field(c, out, 'sun', 84, null, false);
    main.append(c);
  }
  if (key === 'ice') {
    const { map } = await import('/ice/map.mjs');
    const { scenario, select } = await import('/ice/scene.mjs');
    const worlds = await (await fetch('/ice/forcing.json')).json();
    const c = plate(1320);
    map(c, scenario(select(worlds, new URLSearchParams())), 1, 59);
    main.append(c);
  }
  if (key === 'layers') {
    const { tile } = await import('/paper/layers/plot.mjs');
    const data = await (await fetch('/paper/layers/loss.bin')).arrayBuffer();
    const trace = await (await fetch('/paper/layers/trace.json')).json();
    const c = plate(1320, 660);
    const ctx = c.getContext('2d');
    const n = trace.span;
    for (const [i, style] of ['smooth', 'shear'].entries()) {
      const k = trace.cases.findIndex(
        (r) => r.style === style && r.seed === 1 && r.infrared === 1 && r.heat === 0.05,
      );
      const map = tile(new Float32Array(data, k * n * n * 4, n * n), n);
      ctx.drawImage(map, 660 * i, 0, 660, 660);
    }
    main.append(c);
  }
  if (key === 'paper') {
    for (const page of [1, 7, 16]) main.append(await load('/paper/page-' + page + '.svg'));
  }
}
