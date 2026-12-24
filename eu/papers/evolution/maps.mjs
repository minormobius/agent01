// Five fields per onset in row-major order, northwest corner first.
import { evolve } from '../../public/evolution/history.mjs';
import { basin, flow, integrate, settings } from '../../public/ocean/model.mjs';
const fields = basin(settings.seed);
for (const onset of [0.5, 3.5]) {
  const frames = evolve({ onset });
  const { speed, east, north } = flow(frames.at(-1), fields, settings);
  const { bed, lid } = integrate(frames, fields, settings).at(-1);
  for (const grid of [speed, east, north, bed, lid])
    process.stdout.write(Buffer.from(new Float32Array(grid).buffer));
}
