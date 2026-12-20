import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { evolve, events, presets, defaults, version } from '../../public/evolution/history.mjs';
import { relief, templates } from '../../public/evolution/terrain.mjs';
const here = (path) => new URL(path, import.meta.url);
if (process.argv.includes('--fields')) {
  const { floor, roof } = relief(templates(1610), evolve(defaults).at(-1));
  for (const field of [floor, roof]) process.stdout.write(Buffer.from(field.buffer));
  process.exitCode = 0;
} else {
  const check = process.argv.includes('--check');
  function save(path, text) {
    if (check) assert.equal(readFileSync(here(path), 'utf8') === text, true, 'Rebuild ' + path);
    else writeFileSync(here(path), text);
  }
  function record(file, rows) {
    const keys = Object.keys(rows[0]);
    save(file, [keys.join(','), ...rows.map((r) => keys.map((k) => r[k] ?? '').join(',')), ''].join('\n'));
  }
  const paired = { ...defaults, water: 8.1, bound: 20 };
  const experiments = { ...presets, early: paired, delayed: { ...paired, onset: 3.5 } };
  const end = (frames) => frames.at(-1);
  function metrics(f) {
    return {
      time_Myr: f.time,
      rock_K: f.temperature.toFixed(3),
      ice_km: f.ice.toFixed(3),
      ocean_km: f.ocean.toFixed(3),
      core_radius_km: f.core.toFixed(3),
      inertia: f.moment.toFixed(6),
      Nu: f.nu.toFixed(4),
      melt_proxy: f.melt.toFixed(5),
      Ra_p: f.darcy.toFixed(4),
      radio_GW: f.radio.toFixed(3),
      tide_GW: f.tides.toFixed(3),
    };
  }
  function crossings(a) {
    const onset = Object.fromEntries(events(a).map((e) => [e.id, e.time]));
    return Object.fromEntries(
      ['release', 'ocean', 'core', 'convection', 'flow', 'melt'].map((k) => [k + '_Myr', onset[k]]),
    );
  }
  const runs = [],
    histories = [],
    refinement = [];
  for (const [name, config] of Object.entries(experiments)) {
    const a = evolve(config),
      fine = evolve(config, 0.5),
      s = end(a);
    runs.push({ version, name, ...config, ...metrics(s), ...crossings(a) });
    for (const f of a) if (f.time % 10 === 0) histories.push({ name, ...metrics(f) });
    const error = (k) => Math.abs(s[k] - end(fine)[k]).toFixed(6);
    const shifts = events(a).map((e) => Math.abs(e.time - events(fine).find((j) => j.id === e.id).time));
    refinement.push({
      name,
      abs_K: error('temperature'),
      abs_ice_km: error('ice'),
      abs_ocean_km: error('ocean'),
      abs_core_km: error('core'),
      max_shift_Myr: Math.max(0, ...shifts),
      max_residual: Math.max(...a.map((f) => Math.abs(f.imbalance))).toExponential(2),
    });
    if (name === 'reference') {
      const path = (k) =>
        a
          .filter((f) => f.time % 30 === 0)
          .map((f) => f.time / 30 + 5 + ' ' + (98 - f[k]).toFixed(2))
          .join(' L');
      const paths = [
        ['ice', '#e3f2ff'],
        ['ocean', '#49bdff'],
      ]
        .map(
          ([k, color]) =>
            '<path d="M' + path(k) + '" stroke="' + color + '" stroke-width="2.2" fill="none"/>',
        )
        .join('');
      save(
        '../../public/evolution/preview.svg',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110"><path d="M5 98H155M5 68H155M5 38H155M28 8V98" stroke="#354452"/>' +
          paths +
          '<circle cx="28" cy="96" r="3.5" fill="#ff875c"/></svg>\n',
      );
    }
  }
  record('experiments.csv', runs);
  record('histories.csv', histories);
  record('refinement.csv', refinement);
  const grid = [];
  const thresholds = [0.1, 1, 10, 50];
  const depthResults = [];
  for (const water of [7, 7.5, 8, 8.1, 8.3, 8.5])
    for (const bound of [15, 20, 25, 30, 35, 40])
      for (const onset of [0.5, 3.5]) {
        const frames = evolve({ water, bound, onset }),
          s = end(frames);
        depthResults.push(thresholds.map((km) => frames.find((f) => f.ocean >= km)?.time));
        grid.push({
          water,
          bound,
          onset,
          ...metrics(s),
          ...crossings(frames),
          screen: +(s.ocean > 0 && Math.abs(s.ice - 29) <= 10 && Math.abs(s.moment - 0.3547) <= 0.0024),
        });
      }
  record('sensitivity.csv', grid);
  const pairs = grid.filter((row, i) => i % 2 === 0 && row.screen && grid[i + 1].screen);
  const delays = [];
  for (let i = 0; i < grid.length; i += 2) {
    const a = grid[i],
      b = grid[i + 1];
    if (!a.screen || !b.screen) continue;
    assert.equal(a.water, b.water);
    assert.equal(a.bound, b.bound);
    assert.ok(b.ocean_Myr < b.onset * 1000);
    for (const [j, depth_km] of thresholds.entries()) {
      const early_Myr = depthResults[i][j],
        late_Myr = depthResults[i + 1][j];
      assert.ok(Number.isFinite(early_Myr) && Number.isFinite(late_Myr));
      delays.push({
        water: a.water,
        bound: a.bound,
        depth_km,
        early_Myr,
        late_Myr,
        delay_Myr: late_Myr - early_Myr,
      });
    }
  }
  record('crossings.csv', delays);
  assert.equal(pairs.length, 11);
  const manuscript = readFileSync(here('paper.md'), 'utf8');
  for (const depth of thresholds) {
    const diff = delays.filter((x) => x.depth_km === depth).map((x) => x.delay_Myr);
    assert.equal(diff.length, pairs.length);
    const extrema = [Math.min(...diff), Math.max(...diff)].map((t) => (t / 1000).toFixed(3));
    assert.ok(
      manuscript.includes('| ' + depth + ' km | ' + extrema.join(' | ') + ' |'),
      'Update Table 4 for ' + depth + ' km',
    );
  }
  console.log('Controlled grid:', grid.length, 'runs,', pairs.length, 'pairs inside both intervals');
  console.log(check ? 'Verified paper data and home preview.' : 'Wrote paper data and home preview.');
}
