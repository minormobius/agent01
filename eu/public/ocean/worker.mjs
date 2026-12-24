import { evolve } from '../evolution/history.mjs';
import { integrate, basin, step } from './model.mjs';

let cached, seed;
self.onmessage = ({ data: { config, thermal, id } }) => {
  if (config.seed !== seed) {
    cached = basin(config.seed);
    seed = config.seed;
  }
  const frames = evolve(thermal);
  self.postMessage({ id, fields: cached, epochs: frames.filter((s) => s.time % step === 0) });
  const history = integrate(frames, cached, config, step, (progress) => self.postMessage({ id, progress }));
  self.postMessage(
    { id, history },
    history.flatMap((h) => [h.bed.buffer, h.gross.buffer, h.lid.buffer]),
  );
};
