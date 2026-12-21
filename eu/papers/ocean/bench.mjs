// Recreate the table on stdout. Run from the eu directory with Node 20+.
import { settings, basin, flow, integrate, mean, step } from '../../public/ocean/model.mjs';
import { evolve, presets } from '../../public/evolution/history.mjs';
console.log(
  'case,onset_Gyr,seed,memory_kyr,peak_factor,grain_um,step_Myr,rms_cm_s,max_cm_s,active_pct,min_bed_m,max_bed_m,mean_export_m,min_lid_m,max_lid_m,scour_over_1m_pct,mean_abs_delta_bed_vs_first_m,mean_abs_delta_ice_vs_first_m,first_export_by_Myr',
);
const maps = new Map();
let baseline;
function run(scenario = 'reference', changes = {}, dt = step, onset = presets[scenario].onset) {
  const c = { ...settings, ...changes };
  const frames = evolve({ ...presets[scenario], onset });
  if (!maps.has(c.seed)) maps.set(c.seed, basin(c.seed));
  const fields = maps.get(c.seed);
  const f = flow(frames.at(-1), fields, c);
  const record = integrate(frames, fields, c, dt);
  const end = record.at(-1);
  const first = record.find((f) => f.gross.some((x) => x > 0));
  baseline ??= end;
  const { bed, lid, gross } = end;
  const diff = (key) => mean(end[key].map((v, i) => Math.abs(v - baseline[key][i])));
  const results = [
    100 * f.rms,
    100 * f.peak,
    100 * f.active,
    Math.min(...bed),
    Math.max(...bed),
    mean(gross),
    Math.min(...lid),
    Math.max(...lid),
    100 * mean(bed.map((x) => +(x < -1))),
    diff('bed'),
    diff('lid'),
  ];
  console.log(
    [
      scenario,
      onset,
      c.seed,
      c.memory,
      c.burst,
      c.grain,
      dt,
      ...results.map((x) => x.toFixed(7)),
      first?.time ?? '',
    ].join(','),
  );
}
run();
run('reference', { burst: 1 });
run('reference', { burst: 3 });
run('reference', { memory: 10 });
run('reference', { grain: 100 });
run('reference', { seed: 1611 });
run('reference', {}, step, 3.5);
run('active');
run('late');
run('quiet');
run('reference', {}, 5);
