import { history } from '../snapshot.mjs';
import { spring } from './engine.mjs';
self.onmessage = ({ data: cfg }) => {
  const sim = history(cfg);
  self.postMessage(sim.R.sites.map((s) => spring(sim, s.i, cfg.year)));
};
