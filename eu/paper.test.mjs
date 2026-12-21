import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (name) => readFileSync(new URL(name, import.meta.url));
const asset = (name) => read("./public/paper/" + name);
const html = asset("index.html").toString();
assert.ok(html.includes(read("./papers/evolution/mirror.html").toString().trim()));
assert.ok(html.includes('href="https://tangled.org/morphyxmino.bsky.social/inventing-europa"'));
for (const page of [html, read("./papers/evolution/reader.html").toString()]) {
  assert.ok(page.includes('href="https://rxiv.mino.mobi/minomobi.com/inventing-europa/v1/"'));
  assert.ok(page.includes('href="https://creativecommons.org/publicdomain/zero/1.0/"'));
}
const refs = JSON.parse(asset("references.json"));
const unique = new Set(refs.map((r) => r.id));
assert.equal(unique.size, 36);
for (const key of unique) {
  assert.ok(html.includes('id="ref-' + key + '"'), key);
  assert.ok(html.includes('href="#ref-' + key + '"'), key);
}
for (const [, id] of html.matchAll(/(?:href="#|data-text=")([a-z0-9-]+)"/g))
  if (id.startsWith("draw-"))
    assert.ok(/^draw-([1-9]\d*)(-varied)?$/.test(id) && Number(id.split("-")[1]) <= 4096);
  else assert.ok(html.includes('id="' + id + '"'), id);
assert.equal((html.match(/<math\b/g) || []).length, 211);
assert.equal((html.match(/<figure\b/g) || []).length, 8);
assert.equal((html.match(/<table>/g) || []).length, 9);
assert.doesNotMatch(
  html,
  /draft\.invalid|<merror|math-error|<!--MANUSCRIPT-->/,
);
for (const file of [
  "paper.md",
  "SOURCES.md",
  "references.json",
  "crossings.csv",
  "histories.png",
  "pairs.png",
  "interfaces.png",
  "flow.png",
  "freeze.png",
  "exchange.png",
  "thermal.csv",
  "circulation.csv",
  "stress.csv",
  "neutral.csv",
]) {
  assert.deepEqual(asset(file), read("./papers/evolution/" + file));
}
assert.equal((html.match(/class="sheet"/g) || []).length, 20);
assert.equal((html.match(/class="live"/g) || []).length, 8);
assert.match(html, /Atlas release <span>0\.4<\/span>/);
assert.match(html, /0\.4 audit notes/);
assert.doesNotMatch(html, /Audit pending/);
const proof = html.split('<div id="pages">')[1].split("</div>")[0];
for (const url of ["interior/", "map/?site=inset", "evolution/", "ocean/", "ice/?draw=110",
                   "surface/?draw=110", "frost/?layer=net&amp;cell=4704", "paper/layers/?ir=0.75"])
  assert.ok(proof.includes('href="https://eu.mino.mobi/' + url), url);
assert.ok(proof.includes('href="#draw-110"'));
for (const file of ["comparison.png", "reversal.png"])
  assert.deepEqual(asset(file), asset("layers/" + file));
for (const file of ["rxiv.pdf", "europa.zip"]) {
  assert.ok(html.includes('href="0.3/' + file + '"'));
  assert.ok(asset("0.3/" + file).length > 1000000);
}
for (const path of ["", "evolution/"])
  assert.match(
    read("./public/" + path + "index.html").toString(),
    /href="\/paper\/"/,
  );
for (let i = 1; i <= 20; i++) {
  const svg = asset("page-" + i + ".svg").toString();
  assert.match(svg, /^<svg /);
  assert.ok(svg.includes("</svg>"));
  assert.doesNotMatch(
    svg,
    /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/,
    "Invalid XML entity on page " + i,
  );
}
assert.equal(asset("rxiv.pdf").subarray(0, 5).toString(), "%PDF-");
assert.ok(asset("europa.zip").includes("typst/main.typ"));
console.log(
  "Working paper ✓ sections, citations, math, figures, data and proof files",
);
for (const file of [
  "Inventing-Europa.pdf",
  "SHA256SUMS",
  "REVIEW.md",
  "scenarios.csv",
  "neutral-forcing.json",
  "eu/papers/layers/samples.bin",
  "eu/papers/frost/digitize.py",
  "eu/public/ice/forcing.json",
  "eu/papers/evolution/archive/0.3-AUDIT.md",
  "eu/papers/evolution/verify.mjs",
])
  assert.ok(asset("europa.zip").includes(file));
for (const [key, year] of [
  ["origin", "2026a"],
  ["dynamics", "2026b"],
]) {
  assert.ok(
    html.includes('href="#ref-' + key + '" class="cite">' + year + "</a>"),
  );
  assert.ok(
    html
      .split('id="ref-' + key + '"')[1]
      .split("</li>")[0]
      .includes(year + "."),
  );
}
await import("./papers/evolution/verify.mjs");
