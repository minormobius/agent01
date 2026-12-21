import { generate } from './fields.mjs';
self.onmessage = ({ data: { world, history } }) => {
  generate(
    world,
    (fields) =>
      self.postMessage(
        fields,
        Object.values(fields).map((a) => a.buffer),
      ),
    history,
  );
};
