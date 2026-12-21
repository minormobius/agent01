import { generate } from './fields.mjs';
import { columns, plate, defaultElastic } from './flexure.mjs';

const solve = plate();
let reference;
function send(fields, extra = {}) {
  self.postMessage(
    { ...fields, ...extra },
    Object.values(fields).map((a) => a.buffer),
  );
}
function bend(te) {
  const [z] = solve(reference.freeboard, [te]);
  send(columns(reference, z), { te });
}
self.onmessage = ({ data: { world, history, te = defaultElastic } }) => {
  if (!world) return bend(te);
  generate(
    world,
    (fields) => {
      if (!fields.freeboard) return send(fields);
      // Keep only the three reference fields needed for a new stiffness.
      reference = {
        freeboard: fields.freeboard.slice(),
        roof: fields.roof.slice(),
        ocean: fields.ocean.slice(),
      };
      send(fields);
      bend(te);
    },
    history,
  );
};
