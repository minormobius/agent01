import { basin, integrate, step } from '../ocean/model.mjs';
import { summary } from './history.mjs';
import { customForcing } from '../ice/history.mjs';
import { evolve } from '../evolution/history.mjs';
import { circulation, geometry } from './fields.mjs';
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
let frames, fields, config, deposits;
self.onmessage = ({ data: { world, history, te = defaultElastic, epoch } }) => {
  if (world) {
    config = { ...world.input, onset: world.onset };
    frames = evolve(config);
    const end = frames.at(-1);
    if (end.ocean < 1) {
      self.postMessage({ dryEndpoint: true });
      self.onmessage = null;
      return;
    }
    self.postMessage({ summary: summary(frames) });
    const grid = geometry(end, config.seed);
    reference = { freeboard: grid.freeboard.slice(), roof: grid.roof.slice(), ocean: grid.ocean.slice() };
    send(grid);
    bend(te);
    fields = basin(config.seed);
    if (world.edits) self.postMessage({ forcing: customForcing(world, end, fields) });
  }
  if (epoch == null) return bend(te);
  if (history) {
    deposits ??= integrate(frames, fields, config);
    const { bed, lid, gross } = deposits[epoch / step];
    send({ bed: bed.slice(), shift: lid.slice(), gross: gross.slice() }, { epoch });
  } else {
    const frame = frames[epoch];
    send(circulation(frame, fields, config), { epoch, wet: frame.ocean >= 1 });
  }
};
