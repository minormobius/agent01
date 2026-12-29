import { simulate } from './model.mjs';
self.onmessage = ({ data: { id, params } }) => {
  try {
    postMessage({ id, run: simulate(params) });
  } catch (e) {
    postMessage({ id, error: String(e) });
  }
};
