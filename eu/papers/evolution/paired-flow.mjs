// Both arms of a pair share the same topography seed and ocean parameters.
import assert from 'node:assert/strict';
import { evolve } from '../../public/evolution/history.mjs';
import { basin, flow, integrate, settings, mean } from '../../public/ocean/model.mjs';

export function oceanPair(c, mode = 'flow') {
  const fields = basin(c.seed);
  const arms = [0.5, 3.5].map((onset) => evolve({ ...c, onset }));
  const { seed, memory, contrast, mobility, burst, grain } = c;
  const runs = [
    { ...settings, seed },
    { seed, memory, contrast, mobility, burst, grain },
  ];
  if (mode === 'neutral') {
    // Disable the imprint of past tidal power on the roof, at every epoch.
    // This field is diagnostic and absent from the underlying thermal ODEs.
    for (const frames of arms) for (const f of frames) f.heatDose = 0;
    runs.pop();
  }
  return runs.flatMap((config, i) =>
    arms.map((frames, arm) => {
      const today = frames.at(-1);
      const field = flow(today, fields, config);
      // Change only the final cumulative tidal dose used for ice topography.
      // This tests an imposed link between geography and the time of onset.
      const matched = arm ? flow({ ...today, heatDose: arms[0].at(-1).heatDose }, fields, config) : field;
      const history = integrate(frames, fields, config);
      const end = history.at(-1);
      const residual = Math.abs(mean(end.bed));
      assert(residual < 1e-6);
      const capped = history.some((s) => s.bed.some((x) => x >= 89.9999));
      return {
        id: c.id,
        law: mode === 'neutral' ? 'neutral' : i ? 'varied' : 'fixed',
        onset: arm ? 3.5 : 0.5,
        ...config,
        rms_cm_s: 100 * field.rms,
        peak_cm_s: 100 * field.peak,
        active_pct: 100 * field.active,
        matched_rms_cm_s: 100 * matched.rms,
        matched_active_pct: 100 * matched.active,
        export_m: mean(end.gross),
        relocated_m: mean(end.bed.map((v) => Math.max(0, -v))),
        first_export_by_Myr: history.find((s) => s.gross.some((x) => x > 0))?.time ?? '',
        scour1_pct: 100 * mean(end.bed.map((x) => +(x < -1))),
        cap_hit: +capped,
        bed_residual_m: residual,
        rms_basal_shift_m: Math.sqrt(mean(end.lid.map((x) => x * x))),
      };
    }),
  );
}
