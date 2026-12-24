import { lineage } from './selection.mjs';
self.onmessage = ({ data: { s, options, seed, parent } }) => {
  for (const generation of lineage(s, options, seed, 'select', parent)) self.postMessage(generation);
};
