// Add complete fans to a patch containing the apex over every layer-seven
// rim edge. Input on stdin from search8.py. Candidates are only proposals.
import { Fold, V3, trianglesCollide } from '../fold.js';
import fs from 'node:fs';

const { add, sub, dot, cross, mul, unit } = V3;
const { P, T, fans, trials } = JSON.parse(fs.readFileSync(0, 'utf8'));
const sheet = new Fold();
for (const p of P) sheet.addVertex(p);
for (const t of T) sheet.addTriangle(...t);

function close(fan) {
  const v = fan[0][0], a = fan[0][1], b = fan.at(-1)[2];
  const o = P[v], left = sub(P[a], o), right = sub(P[b], o);
  const u = unit(cross(left, right)), w = cross(left, u);
  function attempt(directions) {
    const id = sheet.P.length;
    for (const d of directions) sheet.P.push(add(o, d));
    const faces = fan.map((_, i) => [v, i ? id + i - 1 : a, i === fan.length - 1 ? b : id + i]);
    const pts = t => t.map(j => sheet.P[j]);
    if (faces.some(t => sheet.blocker(...t) >= 0) ||
        (faces.length === 3 && trianglesCollide(pts(faces[0]), pts(faces[2]), 1))) {
      sheet.P.length = id;
      return false;
    }
    for (const t of faces) sheet.addTriangle(...t);
    return true;
  }
  // In a three-step link choose the first step on a circle. In either
  // case the last two steps have at most two nondegenerate solutions.
  const three = fan.length === 3;
  for (let j = 0; j < (three ? trials : 1); j++) {
    const angle = j * 2.399963229728653;
    const p = three ? add(mul(left, .5),
      mul(add(mul(u, Math.cos(angle)), mul(w, Math.sin(angle))), Math.sqrt(.75))) : left;
    const h = dot(p, right);
    if (h < -.499999 || h > .999999) continue;
    const d = mul(add(p, right), .5 / (1 + h));
    const s = mul(unit(cross(p, right)), Math.sqrt(1 - dot(d, d)));
    for (const q of [add(d, s), sub(d, s)]) if (attempt(three ? [p, q] : [q])) return;
  }
}

for (const fan of fans) close(fan);
process.stdout.write(JSON.stringify({ P: sheet.P, T: sheet.T }));
