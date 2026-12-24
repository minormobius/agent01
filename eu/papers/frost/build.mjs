import { readFileSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { build, area, size, destroyed, survival, intact } from '../../public/frost/globe.mjs';
import { track, flat, steps } from '../../public/frost/thermal.mjs';
const path = (file) => new URL('../../public/frost/' + file, import.meta.url);
const check = process.argv.includes('--check');
function save(name, bytes) {
  if (check) assert(readFileSync(path(name)).equals(bytes), name);
  else writeFileSync(path(name), bytes);
}
const data = JSON.parse(readFileSync(path('galileo.json')));
const all = Array.from({ length: size }, (_, i) => i);
const total = (fn) => all.reduce((s, k) => s + area(k) * fn(k), 0);
const avg = (fn) => total(fn) / total(() => 1);
const cases = {};
for (const eclipse of [true, false]) {
  const key = eclipse ? 'orbit' : 'clear';
  console.time(key);
  const { w, series } = build(data, eclipse);
  save(key + '.bin', Buffer.from(w.buffer));
  save(key + '.u8', Buffer.from(series));
  const loss = avg((k) => w.loss[k]),
    arrival = avg((k) => w.arrival[k]);
  assert(Math.abs(avg((k) => w.dose[k]) - 1) < 1e-7);
  assert(Math.abs(arrival - survival * loss - intact * 0.5) < 1e-7);
  const summary = {
    loss,
    arrival,
    destroyed,
    intact,
    net: avg((k) => w.net[k]),
    gainArea: avg((k) => +(w.net[k] > 0)),
    max: Math.max(...w.high),
    min: Math.min(...w.low),
    maxError: Math.max(...w.err.map(Math.abs)),
  };
  console.log(summary);
  cases[key] = summary;
  console.timeEnd(key);
}
const test = flat(track(0.1, 330), 0.715, 47);
const points = data.check.map(([hour, measured]) => {
  const k = (((hour - 12) / 24 - 330 / 360 + 2) % 1) * steps,
    f = k % 1;
  const model = test.series[Math.floor(k)] * (1 - f) + test.series[Math.ceil(k) % steps] * f;
  return { hour, measured, model };
});
console.log(points);
save('budget.json', Buffer.from(JSON.stringify({ ...cases, points }, null, 2) + '\n'));
