import { run } from '../case.mjs';
import { outlets, experiment } from './model.mjs';
let sim;
self.onmessage = ({ data: { seed, year, opts, job } }) => {
  try {
    if (sim?.o.seed !== seed) sim = run(seed);
    const sites = outlets(sim, year);
    const runs = experiment(seed, sites, opts);
    self.postMessage(
      { job, runs, sites },
      runs.flatMap((r) => [r.U.buffer, r.V.buffer, r.history.buffer]),
    );
  } catch (e) {
    self.postMessage({ job, error: e.message });
  }
};
