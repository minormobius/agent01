import { traverse } from './swim.mjs';
self.onmessage = ({ data }) => {
  try {
    self.postMessage(traverse(data, -1));
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
