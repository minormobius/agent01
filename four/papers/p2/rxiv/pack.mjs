/* pack.mjs: paper 4 (the stars paper, version 1) as rxiv records, built with rxiv's own packer.

     node four/papers/p2/rxiv/pack.mjs --rxiv <dir> --out <dir>            pack and check
     node four/papers/p2/rxiv/pack.mjs --rxiv <dir> --out <dir> --write    also write expected.json

   --rxiv is the rxiv surface's directory at the pinned commit (PIN below): its tools/pack.mjs, tools/publish.mjs,
   js/ and lexicons/. --out is a scratch directory laid out as rxiv/ is, so those tools run unchanged: tools/ gets a
   one-line adapters.mjs that re-exports ours and our papers.json, and the packer writes <out>/mirror/, which
   <out>/tools/publish.mjs then reads. Nothing here writes to a PDS.

   Checks: every record against rxiv's lexicons; every figure, link and citation the paper should carry; and the
   records' CIDs against expected.json, which is committed, so what a workflow publishes is what was looked at. */
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

export const PIN = "4b01240c498efce31219c6421e73021cfcdce81b";   // claude/hopeful-carson-z6wo62, the rxiv surface
const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const RX = arg("--rxiv"), OUT = arg("--out"), WRITE = process.argv.includes("--write");
if (!RX || !OUT) { console.error("usage: pack.mjs --rxiv <rxiv dir at the pin> --out <scratch dir> [--write]"); process.exit(1); }

rmSync(OUT, { recursive: true, force: true }); mkdirSync(join(OUT, "tools"), { recursive: true });
cpSync(join(RX, "js"), join(OUT, "js"), { recursive: true });
for (const f of ["pack.mjs", "publish.mjs"]) cpSync(join(RX, "tools", f), join(OUT, "tools", f));
writeFileSync(join(OUT, "tools", "adapters.mjs"), `export * from ${JSON.stringify(pathToFileURL(join(HERE, "adapters.mjs")).href)};\n`);
cpSync(join(HERE, "papers.json"), join(OUT, "tools", "papers.json"));
writeFileSync(join(OUT, "package.json"), '{ "type": "module" }\n');
execFileSync("node", [join(OUT, "tools", "pack.mjs")], { stdio: "inherit" });

/* ── the records against the lexicons (the rules of rxiv's own selftest) ── */
const LEX = new Map(readdirSync(join(RX, "lexicons")).filter((f) => f.endsWith(".json")).map((f) => { const d = JSON.parse(readFileSync(join(RX, "lexicons", f), "utf8")); return [d.id, d]; }));
const graphemes = (s) => [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s)].length;
function validate(v, d, nsid, path, errs) {
  const bad = (m) => errs.push(`${path}: ${m}`);
  if (d.type === "ref") { const [n, name] = d.ref.includes("#") ? d.ref.split("#") : [d.ref, "main"]; const id = n || nsid; if (id === "com.atproto.repo.strongRef") { if (!v?.uri || !v?.cid) bad("not a strongRef"); return; } return validate(v, LEX.get(id).defs[name], id, path, errs); }
  if (d.type === "record") return validate(v, d.record, nsid, path, errs);
  switch (d.type) {
    case "object":
      if (typeof v !== "object" || v === null || Array.isArray(v)) return bad("not an object");
      for (const k of d.required || []) if (!(k in v)) bad(`missing ${k}`);
      for (const [k, x] of Object.entries(v)) { if (k === "$type") continue; if (!d.properties?.[k]) { bad(`unknown field ${k}`); continue; } validate(x, d.properties[k], nsid, `${path}.${k}`, errs); }
      return;
    case "array":
      if (!Array.isArray(v)) return bad("not an array");
      if (d.maxLength !== undefined && v.length > d.maxLength) bad(`more than ${d.maxLength} items`);
      if (d.minLength !== undefined && v.length < d.minLength) bad(`fewer than ${d.minLength} items`);
      v.forEach((x, i) => validate(x, d.items, nsid, `${path}[${i}]`, errs)); return;
    case "string":
      if (typeof v !== "string") return bad("not a string");
      if (d.maxLength !== undefined && Buffer.byteLength(v) > d.maxLength) bad(`${Buffer.byteLength(v)} bytes > ${d.maxLength}`);
      if (d.maxGraphemes !== undefined && graphemes(v) > d.maxGraphemes) bad(`${graphemes(v)} graphemes > ${d.maxGraphemes}`);
      if (d.format === "at-uri" && !/^at:\/\/[^/]+(\/[^/]+(\/[^/]+)?)?$/.test(v)) bad("not an at-uri");
      if (d.format === "did" && !/^did:[a-z]+:[A-Za-z0-9._:%-]+$/.test(v)) bad("not a did");
      if (d.format === "datetime" && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(v)) bad("not a datetime");
      if (d.format === "uri" && !/^[a-z][a-z0-9+.-]*:\S+$/i.test(v)) bad("not a uri");
      if (d.knownValues && !d.knownValues.includes(v)) bad(`${v} is not one of ${d.knownValues.join(", ")}`);
      return;
    case "integer": if (!Number.isInteger(v)) bad("not an integer"); return;
    case "boolean": if (typeof v !== "boolean") bad("not a boolean"); return;
    case "unknown": return;
    case "blob": if (v?.$type !== "blob" || !v.ref?.$link || typeof v.mimeType !== "string" || !Number.isInteger(v.size)) return bad("not a blob ref"); if (d.maxSize && v.size > d.maxSize) bad(`blob ${v.size} > ${d.maxSize}`); return;
    default: bad("validator does not know type " + d.type);
  }
}
const idx = JSON.parse(readFileSync(join(OUT, "mirror", "index.json"), "utf8")), dir = join(OUT, "mirror", idx.repo.replaceAll(":", "_"));
const errs = [], got = {};
for (const col of readdirSync(dir)) for (const f of readdirSync(join(dir, col))) {
  const rec = JSON.parse(readFileSync(join(dir, col, f), "utf8"));
  validate(rec.value, LEX.get(col).defs.main, col, `${col}/${f}`, errs); got[rec.uri] = rec.cid;
}
const V = JSON.parse(readFileSync(join(dir, "com.minomobi.rxiv.version", "stars-4d-v1.json"), "utf8")).value;
const P = JSON.parse(readFileSync(join(dir, "com.minomobi.rxiv.paper", "stars-4d.json"), "utf8")).value;
const want = (ok, what) => { if (!ok) errs.push(what); };
want(idx.papers.length === 1 && idx.papers[0].rkey === "stars-4d", "exactly one paper, stars-4d");
want(V.figures.map((f) => f.id).join() === "fig-1,fig-2,fig-3a,fig-3b,fig-4", "the five figures of the reading draft: " + V.figures.map((f) => f.id));
want(V.figures.every((f) => /^Figure \d[ab]?\./.test(f.caption)), "every caption opens with its figure number");
want(V.cites.length >= 20, "the bibliography is cited: " + V.cites.length);
want(V.authors.map((a) => a.name).join() === "Claude,Astra,minor mobius" && V.authors.every((a) => a.contribution), "the byline, each with a contribution");
want(V.source.files.filter((f) => f.role === "supplement").length === 8 && V.source.files.some((f) => f.role === "review" && f.path === "audit.md"), "methods, S1–S6 and status as supplements; the audit sheet as review");
want(V.links.some((l) => l.kind === "code" && l.url.includes("tangled.org")), "the code link");
want(V.license?.id === "MIT", "MIT");
want(/^[0-9a-f]{40}$/.test(V.code.commit), "the code commit is a full hash");
want(P.thumbnail?.mimeType === "image/png" && P.thumbnail.size <= 1000000, "a PNG link card under 1 MB on the paper record");
want(V.source.files.every((f) => (f.text === undefined) !== (f.blob === undefined)), "each file is inline or a blob, not both");
const textOf = (path) => { const e = V.source.files.find((f) => f.path === path); return e.text ?? readFileSync(join(OUT, "mirror", "blobs", e.blob.ref.$link), "utf8"); };
for (const f of V.source.files.filter((f) => /\.md$/.test(f.path))) {
  const t = textOf(f.path);
  want(!/\{\{\w+\}\}/.test(t), `${f.path}: no token is left in the text`);
  want(!/\]\(\.\.\//.test(t), `${f.path}: no relative link reaches outside the version`);
  for (const [, u] of t.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, "").matchAll(/\]\(([^)\s#]+)(?:#[^)\s]*)?\)/g)) if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) want(V.source.files.some((x) => x.path === u || x.path === u.replace(/\.html$/, ".md")), `${f.path}: links ${u}, which the version does not carry`);
}
want(/4\.6 Gyr|9\.7–153 Gyr/.test(V.abstract) && V.abstract.length > 1000, "the abstract is the paper's");
if (errs.length) { console.error("✗ " + errs.join("\n✗ ")); process.exit(1); }

const EXP = join(HERE, "expected.json"), now = JSON.stringify(got, null, 1) + "\n";
if (WRITE) { writeFileSync(EXP, now); console.error("wrote expected.json"); }
else if (!existsSync(EXP) || readFileSync(EXP, "utf8") !== now) { console.error(`✗ the records are not the ones in expected.json (rerun with --write after looking at them):\n${now}`); process.exit(1); }
for (const [uri, cid] of Object.entries(got)) console.error(`  ${uri}  ${cid}`);
console.error(`✓ ${Object.keys(got).length} records valid against rxiv's lexicons${WRITE ? "" : " and equal to expected.json"}; ${V.source.files.length} files, ${V.figures.length} figures, ${V.cites.length} cites`);
