import { historyEditor } from './history.mjs';
import { worldParams } from '../ice/history.mjs';
import { groups, layers, shortcuts, layerTitle, format } from './catalog.mjs';
import { defaultElastic, elasticOptions, halfWave } from './flexure.mjs';
import { plateGuide } from './guide.mjs';
import { regional, skyGrid, regionBounds, createRaster, overlay } from './raster.mjs';
import { jupiter, location } from './fields.mjs';
import { globe as frostGrid } from '../frost/globe.mjs';
import { skin } from '../frost/patch.mjs';

const $ = (id) => document.getElementById(id);
const bearing = (a) => (a == null ? '' : (Math.round(a) % 360) + '°');
const caption = ({ bearing: b, altitude: a }) =>
  Math.abs(a) > 89.95
    ? a > 0
      ? 'Overhead'
      : 'Directly below'
    : (a < -0.05
        ? Math.abs(a).toFixed(1) + '° below horizon'
        : a < 0.05
          ? 'On the horizon'
          : a.toFixed(1) + '° above horizon') + (b == null ? '' : ' · bearing ' + bearing(b));
const climateLinks = ['high', 'albedo', 'net', 'fresh', 'crystal', 'loss', 'mapped'];
function control(title, key) {
  const button = document.createElement('button');
  button.dataset.layer = key;
  button.append(document.createElement('i'), title);
  button.title = layerTitle(key);
  return button;
}

export function atlas({
  map,
  globe,
  L,
  params,
  closeMenus,
  closeProbe,
  leaveSite,
  visitSites,
  refresh,
  redraw,
  restorePin,
  panelTop,
  toast,
  mobile,
}) {
  const drawing = overlay(map, L, globe);
  const fields = { jupiter: skyGrid() },
    rasters = new Map();
  let frostError = false,
    modelError = false,
    models = {},
    editor,
    world,
    grid,
    key = 'surface',
    worker,
    historyRequested = false,
    spot;
  let draw = +params.get('draw') || 110,
    onset = params.get('onset') === '3.5' ? 3.5 : 0.5;
  let epoch = Math.max(0, Math.min(4500, Math.round(+(params.get('t') ?? 4500) / 25) * 25));
  if (!Number.isFinite(epoch)) epoch = 4500;
  let level = params.get('level') === 'bed' ? 'bed' : 'ice';
  let animate = params.has('motion')
    ? params.get('motion') !== '0'
    : !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const initialTe = params.get('te');
  let te = initialTe && elasticOptions.includes(+initialTe) ? +initialTe : defaultElastic;
  const fixed = (k) => layers[k]?.climate || layers[k]?.sky;
  const source = (k) => (fixed(k) ? fields : models);
  function options() {
    return world ? worldParams(world) : { draw, onset };
  }
  function modelLink(p) {
    if (key === 'surface' || Math.abs(p.lat) > 90) return;
    const info = layers[key],
      lat = +p.lat.toFixed(6),
      lon = +(((p.lng % 360) + 360) % 360).toFixed(6);
    const q = new URLSearchParams({ lat, lon });
    if (info.plate) return ['isostasy.pdf', 'Model & stereo test'];
    if (info.sky) return ['/map/?layer=jupiter&view=0,0,1&pin=0,0', 'Sub-Jovian point'];
    if (info.climate) {
      q.set('scope', 'world');
      q.set('layer', climateLinks.includes(key) ? key : 'high');
      return ['/frost/?' + q, 'Frost model'];
    }
    if (!world) return;
    if (info.regional)
      return ['/ice/?' + new URLSearchParams({ ...options(), pressure: 0.06, eta: 14.5 }), 'Conamara blocks'];
    const i = location(lat, lon, 540);
    const input = { ...world.input, onset, x: i % 540, y: Math.floor(i / 540) };
    if (info.structure) {
      input.layer = ['rock', 'floor'].includes(key) ? 'floor' : 'roof';
      return ['/evolution/?' + new URLSearchParams(input) + '#geography', 'Boundary model'];
    }
    input.level = level;
    input.t = epoch;
    input.motion = +animate;
    input.view =
      { heat: 'heat', tide: 'heat', tidalHeat: 'heat', shift: 'lid', bed: 'bed', gross: 'bed', melt: 'lid' }[
        key
      ] || 'current';
    return ['/ocean/?' + new URLSearchParams(input), 'Ocean model'];
  }
  function updateLink() {
    const dest = modelLink(spot || (globe.active ? globe.center : map.getCenter()));
    $('sourceModel').hidden = !dest;
    if (dest) [$('sourceModel').href, $('sourceModel').textContent] = [dest[0], dest[1] + ' →'];
  }
  function hover(p) {
    spot = p;
    const a = jupiter(p.lat, p.lng).altitude;
    $('alt').textContent = Math.abs(p.lat) > 90 ? '' : 'Jupiter ' + (a > 0 ? '+' : '') + a.toFixed(1) + '°';
    if (!grid) return;
    const { value, bearing: b } = grid.sample(p.lat, p.lng);
    $('reading').textContent =
      value == null ? '—' : format(key, value) + (b == null ? '' : ' · ' + bearing(b));
  }
  function details(open) {
    $('explain').setAttribute('aria-expanded', open);
    $('facts').hidden = !open;
    if (open && mobile.matches) closeProbe();
    if (open) {
      updateLink();
      if (mobile.matches) $('controls').scrollTop = $('key').offsetTop;
    } else panelTop();
  }
  function available(k) {
    return !!source(k)[k === 'bottom' ? 'current' : k];
  }
  function raster(k) {
    if (!rasters.has(k)) rasters.set(k, createRaster(k, source(k)));
    return rasters.get(k);
  }
  function previews() {
    for (const [k] of shortcuts) {
      const icon = $('favorites').querySelector('[data-layer="' + k + '"] i');
      if (k === 'surface' || icon.childElementCount || !available(k)) continue;
      const preview = document.createElement('canvas');
      preview.width = 180;
      preview.height = 90;
      preview.getContext('2d').drawImage(raster(k).canvas, 0, 0, 180, 90);
      icon.append(preview);
    }
  }
  function update() {
    if (key === 'surface') return;
    const info = layers[key];
    $('fieldName').textContent = info.name;
    $('worldChoice').hidden = fixed(key);
    $('flowTools').hidden = !info.flow;
    $('flowLevel').value = level;
    $('epoch').value = epoch;
    $('epochText').textContent = epoch === 4500 ? 'Present' : (epoch / 1000).toFixed(3) + ' Gyr';
    $('streamToggle').textContent = animate ? 'Pause' : 'Play';
    $('streamToggle').setAttribute('aria-pressed', animate);
    $('dry').hidden = models.wet !== false;
    $('streamToggle').disabled = models.wet === false;
    $('plate').hidden = !info.plate;
    $('elastic').value = te;
    $('wavelength').textContent = te
      ? 'Half response · ' + Math.round(halfWave(te)) + ' km'
      : 'Local flotation';
    $('tryPlate').hidden = info.plate;
    $('definition').textContent =
      info.description + (info.regional ? ' Load 6%, log viscosity 14.5. Dots are synthetic centers.' : '');
    $('scenario').textContent = info.sky
      ? 'Mean orbit'
      : info.climate
        ? 'Equinox · fixed'
        : world?.edits
          ? 'Custom history'
          : 'Paper draw';
    $('sourceTag').textContent = info.sky
      ? 'Geometry'
      : info.group === 'Galileo inputs'
        ? 'Figure + prior · 2°'
        : 'Simulated · ' + (info.regional ? 'Conamara' : info.structure ? '0.67°' : '2°');
    $('credit').textContent = fixed(key)
      ? info.sky
        ? 'Mean geometry'
        : 'Thermal model'
      : 'Synthetic interior';
    $('credit').href = 'methods.md';
    $('buoyancy').hidden = !(
      info.plate ||
      info.group === 'Flotation & tides' ||
      info.regional ||
      key === 'ice'
    );
    const ready = available(key);
    $('loadingLayer').hidden = ready;
    $('reading').hidden = !ready;
    // Reserve the scale while a new draw loads so controls stay under the pointer.
    $('scaleBar').style.visibility = $('key').querySelector('.ticks').style.visibility = ready
      ? ''
      : 'hidden';
    if (!ready) {
      $('loadingLayer').textContent = info.history
        ? 'Integrating transport history…'
        : info.climate
          ? 'Loading frost grid…'
          : 'Computing regional fields…';
      drawing.set(null);
      grid = null;
      if (!$('distance').hidden) redraw();
      if (fixed(key) ? frostError : modelError) failed('Field unavailable. Reload the map to retry.');
      restorePin();
      updateLink();
      return;
    }
    grid = raster(key);
    const { low, mid, high } = grid.limits;
    $('scaleBar').style.background =
      key === 'mapped'
        ? 'linear-gradient(90deg,#13273a 50%,#83f3d7 50%)'
        : 'linear-gradient(90deg,' + info.colors.join(',') + ')';
    const [l, m, h] = $('key').querySelectorAll('.ticks span');
    l.textContent = (['loss', 'net'].includes(key) ? '≤ ' : '') + format(key, low, false);
    m.textContent = key === 'mapped' ? '' : format(key, mid, false);
    h.textContent = (['loss', 'net'].includes(key) ? '≥ ' : '') + format(key, high);
    drawing.set(grid, info.flow && animate ? level : null);
    hover(spot || (globe.active ? globe.center : map.getCenter()));
    updateLink();
    if (!$('distance').hidden) redraw();
    restorePin();
  }
  function failed(text) {
    $('loadingLayer').hidden = false;
    $('loadingLayer').textContent = text;
  }
  function chooseWorld(next) {
    world = next;
    draw = world.id;
    onset = world.onset;
    worker?.terminate();
    models = {};
    historyRequested = false;
    for (const k of rasters.keys()) if (!fixed(k)) rasters.delete(k);
    for (const [k] of shortcuts)
      if (!fixed(k) && k !== 'surface')
        $('favorites')
          .querySelector('[data-layer="' + k + '"] i')
          .replaceChildren();
    modelError = false;
    worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
    worker.onerror = () => {
      modelError = true;
      if (key !== 'surface' && !fixed(key)) failed('Calculation failed. Reload to retry.');
    };
    worker.onmessage = ({ target, data }) => {
      if (target !== worker || (data.epoch != null && data.epoch !== epoch) || (data.flex && data.te !== te))
        return;
      if (data.dryEndpoint) {
        toast(editor.reject(), 5000);
        return;
      }
      if (data.summary) return editor.accept(data.summary);
      if (data.forcing) {
        world = data.forcing;
        if (layers[key]?.regional) {
          prepare();
          update();
        }
        return;
      }
      Object.assign(models, data);
      previews();
      if (Object.hasOwn(data, key === 'bottom' ? 'current' : key) || (layers[key]?.regional && data.ice))
        update();
    };
    worker.postMessage({ world, te, epoch });
    if (key !== 'surface' && !fixed(key)) {
      prepare();
      update();
    }
  }
  function prepare() {
    if (!world) return;
    if (layers[key].regional && world.cells && !models.points) Object.assign(models, regional(world));
    if (layers[key].history && !historyRequested) {
      worker.postMessage({ epoch, history: true });
      historyRequested = true;
    }
  }
  const buttons = [];
  function activate(next, fit = true, sharedLevel = false) {
    if (!Object.hasOwn(layers, next)) next = 'surface';
    if (fit && next !== key) {
      details(false);
      toggleHistory(false);
    }
    closeMenus();
    $('library').close();
    panelTop();
    const wasRegion = layers[key]?.regional;
    if (layers[next]?.regional && !wasRegion) closeProbe();
    key = next;
    if (key === 'bottom' || (!sharedLevel && ['bed', 'gross'].includes(key))) level = 'bed';
    if (key === 'current' || (!sharedLevel && ['drag', 'shift', 'melt'].includes(key))) level = 'ice';
    if (key !== 'surface') leaveSite();
    document.querySelector('main').classList.toggle('modeled', key !== 'surface');
    $('key').hidden = key === 'surface';
    const shortcut = layers[key]?.plate ? 'flex' : key;
    for (const b of buttons)
      b.setAttribute('aria-pressed', b.dataset.layer === (b.closest('#favorites') ? shortcut : key));
    const fav = $('favorites').querySelector('[data-layer="' + shortcut + '"]');
    $('browse').classList.toggle('selected', !fav);
    if (fav) $('favorites').scrollLeft = fav.offsetLeft - ($('favorites').clientWidth - fav.offsetWidth) / 2;
    if (key === 'surface') {
      drawing.set(null);
      grid = null;
      restorePin();
      $('credit').textContent = 'NASA · USGS · IAU';
      $('credit').href = '/#data';
    } else {
      if (
        fit &&
        layers[key].regional &&
        (!wasRegion || (!globe.active && !map.getBounds().contains([9, 87])))
      )
        focusRegion();
      prepare();
      update();
    }
    refresh();
    redraw();
  }
  function focusRegion() {
    if (globe.active) return globe.focus(regionBounds);
    map.fitBounds(regionBounds, {
      paddingTopLeft: mobile.matches ? [18, 20] : [300, 85],
      paddingBottomRight: mobile.matches ? [58, 44] : [60, 135],
      animate: false,
    });
  }
  for (const [k, title] of shortcuts) $('favorites').append(control(title, k));
  for (const [name, items] of groups) {
    const section = document.createElement('section'),
      heading = document.createElement('h3'),
      list = document.createElement('div');
    heading.textContent = name;
    for (const [k, title, , colors] of items) {
      const btn = control(title, k);
      btn.firstChild.style.background = 'linear-gradient(130deg,' + colors.join(',') + ')';
      list.append(btn);
    }
    section.append(heading, list);
    $('catalog').append(section);
  }
  for (const b of document.querySelectorAll('button[data-layer]')) {
    buttons.push(b);
    b.onclick = () => activate(b.dataset.layer);
  }
  $('browse').onclick = () => {
    closeMenus();
    if (mobile.matches) {
      $('library').show();
      panelTop();
    } else $('library').showModal();
  };
  $('library').addEventListener('close', panelTop);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobile.matches && $('library').open) $('library').close();
  });
  $('dismiss').onclick = () => $('library').close();
  $('library').onclick = (e) => {
    if (e.target !== $('library')) return;
    const r = $('library').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      $('library').close();
  };
  $('pickSite').onclick = () => {
    activate('surface');
    visitSites();
  };
  $('closeLayer').onclick = () => activate('surface');
  $('explain').onclick = () => details($('facts').hidden);
  function toggleHistory(open) {
    $('historyToggle').setAttribute('aria-expanded', open);
    $('historyPanel').hidden = !open;
    if (open) {
      const scroller = mobile.matches ? $('controls') : $('key');
      const start = $('worldChoice').getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      scroller.scrollTop += start - 8;
    } else {
      $('key').scrollTop = 0;
      panelTop();
    }
  }
  $('historyHome').onclick = () => {
    activate('ice');
    toggleHistory(true);
  };
  $('historyToggle').onclick = () => toggleHistory($('historyPanel').hidden);
  for (const value of elasticOptions)
    $('elastic').append(new Option(value ? value + ' km' : '0 · Free', value));
  function setElastic(value) {
    te = value;
    for (const k in layers)
      if (layers[k].plate) {
        delete models[k];
        rasters.delete(k);
      }
    $('favorites').querySelector('[data-layer="flex"] i').replaceChildren();
    worker?.postMessage({ te });
    update();
  }
  $('elastic').onchange = () => setElastic(+$('elastic').value);
  $('flowLevel').onchange = () => {
    level = $('flowLevel').value;
    if (['current', 'bottom'].includes(key)) activate(level === 'bed' ? 'bottom' : 'current', false);
    else update();
  };
  $('streamToggle').onclick = () => {
    animate = !animate;
    update();
  };
  let timer;
  function requestEpoch() {
    clearTimeout(timer);
    const value = +$('epoch').value;
    if (value === epoch) return;
    epoch = value;
    // Scrubbing should not queue an entire transport history per tick.
    for (const k in layers)
      if (layers[k].flow) {
        delete models[k];
        rasters.delete(k);
      }
    delete models.wet;
    historyRequested = false;
    for (const [k] of shortcuts)
      if (layers[k]?.flow)
        $('favorites')
          .querySelector('[data-layer="' + k + '"] i')
          .replaceChildren();
    worker?.postMessage({ epoch });
    prepare();
    update();
  }
  $('epoch').oninput = () => {
    const value = +$('epoch').value;
    $('epochText').textContent = value === 4500 ? 'Present' : (value / 1000).toFixed(3) + ' Gyr';
    clearTimeout(timer);
    timer = setTimeout(requestEpoch, 80);
  };
  $('epoch').onchange = requestEpoch;
  const guide = plateGuide(() => te, setElastic);
  $('openPlate').onclick = guide;
  $('blend').oninput = () => drawing.opacity(+$('blend').value / 100);
  if (params.has('opacity')) $('blend').value = Math.min(100, Math.max(0, +params.get('opacity')));
  $('blend').oninput();
  map.on('moveend', () => {
    if (grid) updateLink();
  });
  function startup() {
    const initial = params.get('layer') || (params.get('edit') === '1' ? 'ice' : 'surface');
    activate(initial, !params.has('view'), ['ice', 'bed'].includes(params.get('level')));
    if (layers[key]?.plate && params.get('guide') === '1') guide();
    fetch('/ice/forcing.json')
      .then((r) => {
        if (!r.ok) throw Error('No ice inputs');
        return r.json();
      })
      .then((all) => {
        editor = historyEditor(all, params, chooseWorld);
        if (params.get('edit') === '1' && key !== 'surface' && !fixed(key)) toggleHistory(true);
        if (key === 'surface' || fixed(key)) restorePin();
      })
      .catch(() => {
        modelError = true;
        if (key !== 'surface' && !fixed(key)) failed('Missing model inputs. Reload to retry.');
      });
    frostGrid()
      .then((w) => {
        for (const k of ['crystal', 'sinter']) w[k] = w[k].map((v) => v * 100);
        w.fresh = w.loss.map((v, k) => skin(v, w.arrival[k], w.dose[k]).fresh * 100);
        Object.assign(fields, w);
        previews();
        if (layers[key]?.climate) update();
      })
      .catch(() => {
        frostError = true;
        if (layers[key]?.climate) failed('Frost grid unavailable. Reload to retry.');
      });
  }
  function describe(p) {
    const info = layers[key],
      { lat, lng } = p;
    let html = '';
    if (!grid && key !== 'surface')
      html += '<p>' + info.name + ' · ' + $('loadingLayer').textContent + '</p>';
    if (grid) {
      const { value, bearing: b, i } = grid.sample(lat, lng);
      html +=
        '<div class="pointData"><div>' +
        info.name +
        '<b>' +
        format(key, value) +
        (b == null ? '' : ' · ' + bearing(b)) +
        '</b></div>';
      if (info.climate) html += '<small>Thermal inputs · ' + format('mapped', fields.mapped[i]) + '</small>';
      else if (info.regional && value == null) html += '<small>Outside the 100 km Conamara patch</small>';
      else if (info.flow && models.current) {
        const sign = level === 'bed' ? -1 : 1;
        const speed = models.current[i];
        const direction =
          speed > 0
            ? ' · ' +
              bearing(
                (360 + (Math.atan2(sign * models.east[i], sign * models.north[i]) * 180) / Math.PI) % 360,
              )
            : '';
        if (!['current', 'bottom'].includes(key) && models.wet)
          html +=
            '<div>' +
            (level === 'bed' ? 'Near bed' : 'Under ice') +
            '<b>' +
            format('current', speed) +
            direction +
            '</b></div>';
        for (const [k, label] of [
          ['iceDepth', 'Ice shell'],
          ['waterDepth', 'Liquid'],
          ['heat', 'Heat anomaly'],
          ['tidalHeat', 'Tidal heating'],
        ]) {
          if (k !== key)
            html +=
              '<div>' +
              label +
              '<b>' +
              format(k === 'iceDepth' ? 'ice' : k === 'waterDepth' ? 'ocean' : k, models[k][i]) +
              '</b></div>';
        }
        html +=
          '<small>' +
          (world.edits ? 'Edited draw ' : 'Draw ') +
          draw +
          ' · ' +
          (epoch / 1000).toFixed(3) +
          ' Gyr · ' +
          (onset === 0.5 ? 'Early' : 'Late') +
          '</small>';
      } else if (!fixed(key) && models.ice) {
        const j = location(lat, lng, 540);
        const readings = info.plate
          ? [
              ['ice', 'Ice shell'],
              ['freeboard', 'Free flotation'],
              ['flex', 'Flexural relief'],
              ['change', 'Bending effect'],
              ['flexBase', 'Ice base Δ'],
              ['flexOcean', 'Liquid'],
            ]
          : [
              ['ice', 'Ice shell'],
              ['ocean', 'Liquid'],
              ['rock', 'Depth to rock'],
              ['freeboard', 'Freeboard Δ'],
            ];
        for (const [k, label] of readings) {
          if (k !== key) html += '<div>' + label + '<b>' + format(k, models[k][j]) + '</b></div>';
        }
        if (info.plate) html += '<div>Elastic thickness<b>' + te + ' km</b></div>';
        html +=
          '<small>Simulated · ' +
          (world.edits ? 'Edited draw ' : 'Draw ') +
          draw +
          (onset === 0.5 ? ' early' : ' late') +
          '</small>';
      }
      html += '</div>';
      const dest = modelLink(p);
      if (dest && !info.sky)
        html += '<a href="' + dest[0].replaceAll('&', '&amp;') + '">' + dest[1] + ' →</a>';
    }
    html += '<p class="jove">Jupiter · ' + caption(jupiter(lat, lng)) + '</p>';
    return html;
  }
  return {
    startup,
    projection: () => drawing.set(grid, grid?.layer.flow && animate ? level : null),
    hover,
    describe,
    collapse: () => details(false),
    focusRegion,
    options,
    surface: () => {
      if (key !== 'surface') activate('surface');
    },
    get layer() {
      return key;
    },
    get grid() {
      return grid;
    },
    get regional() {
      return layers[key]?.regional;
    },
    write: (q) => {
      if (world?.edits || draw !== 110 || onset !== 0.5 || (key !== 'surface' && !fixed(key)))
        for (const [name, value] of Object.entries(options())) q.set(name, value);
      if (key === 'surface') return;
      if (!fixed(key) && !$('historyPanel').hidden) q.set('edit', 1);
      q.set('layer', key);
      if (layers[key].flow) {
        q.set('level', level);
        q.set('motion', +animate);
        q.set('t', epoch);
      }
      if (layers[key].plate || te !== defaultElastic) q.set('te', te);
      if ($('blend').value !== '86') q.set('opacity', $('blend').value);
    },
  };
}
