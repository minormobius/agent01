import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (name) => readFileSync(new URL(name, import.meta.url));
const asset = (name) => read("./public/paper/" + name);
const html = asset("index.html").toString();
assert.ok(html.includes(read("./papers/evolution/mirror.html").toString().trim()));
assert.ok(html.includes('href="https://tangled.org/morphyxmino.bsky.social/inventing-europa"'));
const refs = JSON.parse(asset("references.json"));
const unique = new Set(refs.map((r) => r.id));
assert.equal(unique.size, 24);
for (const key of unique) {
  assert.ok(html.includes('id="ref-' + key + '"'), key);
  assert.ok(html.includes('href="#ref-' + key + '"'), key);
}
for (const [, id] of html.matchAll(/(?:href="#|data-text=")([a-z0-9-]+)"/g))
  if (id.startsWith("draw-"))
    assert.ok(Number(id.slice(5)) >= 1 && Number(id.slice(5)) <= 4096);
  else assert.ok(html.includes('id="' + id + '"'), id);
assert.equal((html.match(/<math\b/g) || []).length, 172);
assert.equal((html.match(/<figure\b/g) || []).length, 6);
assert.equal((html.match(/<table>/g) || []).length, 7);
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
for (const path of ["", "evolution/"])
  assert.match(
    read("./public/" + path + "index.html").toString(),
    /href="\/paper\/"/,
  );
for (let i = 1; i <= 14; i++) {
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
  "AUDIT.md",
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
