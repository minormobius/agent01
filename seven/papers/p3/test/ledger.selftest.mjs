// A dependency-free check of what the reader displays. Use verify.py for the exact bounds.
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const file = name => new URL("../" + name, import.meta.url);
const read = name => readFileSync(file(name), "utf8");
const load = name => JSON.parse(read(name + ".json"));
const before = load("before"), frame = load("frame");
const page = read("paper.html");
const data = JSON.parse(page.match(/^const data=(.+)$/m)[1]);
assert.deepEqual(frame.T.slice(0, 2544), before.T);
assert.deepEqual(data.t, frame.T);
assert.equal(frame.T.length, 2642);
assert.equal(frame.ids.length, 2041);
for (const [vertices, witness] of [[data.x, frame], [data.prev, before]]) {
  assert.equal(vertices.length, witness.X.length);
  vertices.forEach((p, i) => {
    assert.equal(p.length, 3);
    p.forEach((q, k) => assert.ok(Math.abs(q - witness.X[i][k] / witness.Q) < 6e-13));
  });
}
assert.equal(data.bands.length, frame.T.length);
assert.deepEqual([-1, 1, 2, 3, 4, 5, 6].map(j => data.bands.filter(k => k === j).length),
  [635, 7, 28, 77, 203, 532, 1160]);
assert.equal(data.strips.length, 69);
assert.equal(data.pure.length, 21);
assert.deepEqual([...data.ring].sort((a,b) => a-b), Array.from({length: 385}, (_, i) => i+232));
const rows = read("rim.csv").trim().split(/\r?\n/).slice(1);
assert.equal(rows.length, 385);
const degree = (faces, i) => faces.filter(t => t.includes(i)).length;
let closed = [];
data.ring.forEach((i, j) => {
  const a = degree(before.T, i), b = degree(frame.T, i);
  assert.equal(data.old[j], a);
  assert.equal(data.counts[j], b);
  if (a < 7 && b === 7) closed.push(i);
  const row = rows[j].split(",");
  assert.deepEqual(row.slice(3,9).map(Number),
    [i, a, b, +(a < 7 && b === 7), +data.pure.includes(i), 7-b]);
  assert.equal(row[13], frame.T.flatMap((t,k) => k >= 2544 && t.includes(i) ? [k] : []).join(" "));
});
assert.equal(closed.length, 32);
assert.equal(data.counts.filter(n => n === 7).length, 233);
assert.deepEqual(closed.filter(i => data.pure.includes(i)).sort((a,b) => a-b),
  [241, 270, 297, 340, 360, 370]);
for (const name of ["paper.pdf", "earlier.pdf", "paper.tex", "rim.csv", "frame.json", "checks.zip"]) {
  assert.ok(page.includes('href="' + name + '"') && existsSync(file(name)), name);
}
assert.doesNotMatch(page, /@[A-Z]+@/);
console.log("Refit viewer matches both witnesses and the 385-site table.");
