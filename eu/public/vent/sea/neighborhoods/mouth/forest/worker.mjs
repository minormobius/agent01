import { forest, feed, designs, hunger } from './model.mjs';
let previous, wood;
self.onmessage = ({ data: { id, key, want, depth, k, line, ...config } }) => {
  try {
    const stand = key === 'dense' ? { ...designs.singles, stop: 0 } : designs[key];
    const token = [key, k, line].join('-');
    if (token !== previous) {
      wood = forest({ ...stand, k, line });
      previous = token;
    }
    const target = want === 'cold' ? hunger : want === 'double' ? 2 * hunger : Number(want);
    const frames = feed(wood, config, target, depth);
    postMessage({ id, frames });
  } catch (e) {
    postMessage({ id, error: String(e) });
  }
};
