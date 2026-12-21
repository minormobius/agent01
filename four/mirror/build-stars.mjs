/* Stages the tangled mirror of paper 4, "The first stars of a four-dimensional world"
   (tangled.org/morphyxmino.bsky.social/first-stars, MIT): the stellar code, the tools that made every result, the data
   they wrote, and the paper's text, at their own paths under four/ so every import works unchanged.
     node four/mirror/build-stars.mjs <outdir>   # stage into outdir (it must not exist, or be empty)
     node four/mirror/build-stars.mjs --check    # stage into a temp dir and run its checks there
   What ships is the import closure of the seeds below (static imports, dynamic import() and new URL(…, import.meta.url)),
   plus the files they read with readFileSync, listed in READS. A relative import that the closure can't follow fails
   the stage. The checks, run on the staged copy alone:
     · node papers/p2/build.mjs --check   every number in the paper recomputed from the shipped code and data, and the
                                           drafts compared against the result
     · node fusion/test/fusion.selftest.mjs   the network, the integrators and the stellar solvers against known answers
   The workflow .github/workflows/mirror-first-stars-tangled.yml runs this, runs the checks, and pushes. */
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, mkdtempSync, existsSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const here = path.dirname(fileURLToPath(import.meta.url)), FOUR = path.join(here, "..");
const ls = (dir, re) => readdirSync(path.join(FOUR, dir)).filter((f) => re.test(f)).map((f) => `${dir}/${f}`);

/* the map paper's own tools (papers/p3) stay out: the CNO loop, the Δm axis and its map */
const P3_ONLY = new Set(["cno4.mjs", "dmmap4.mjs", "nmass4.mjs"]);
export const SEEDS = [
  ...ls("fusion/tools", /\.mjs$/).filter((f) => !P3_ONLY.has(path.basename(f))),
  "fusion/tools/extract.py",
  "fusion/test/fusion.selftest.mjs",
  ...["evolve", "mainseq", "nuclei", "ppfusion", "stars"].map((t) => `atom/tools/${t}.mjs`),
  "papers/p2/build.mjs", "papers/p2/glossary.mjs", "papers/p2/refs-crossref.mjs",
  ...ls("papers/p2/figures", /\.mjs$/),
];
/* files read with readFileSync rather than imported, and the paper itself */
export const READS = [
  "fusion/eps4.json", "fusion/qbound4.json", "atom/tools/ppfusion.json", "compare/data.js",
  "papers/p3/data/he3gap4.json",
  "papers/p2/refs.json", "papers/p2/provenance.json",
  ...ls("papers/p2/data", /\.json$/), ...ls("papers/p2/text", /\.md$/),
  ...ls("papers/p2/draft", /\.(md|html|json)$/), ...ls("papers/p2/figures", /\.svg$/),
  "papers/p1/paper.css",
];

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'](\.{1,2}\/[^"'$]+)["']|new URL\(\s*["'](\.{1,2}\/[^"'$]+)["']\s*,\s*import\.meta\.url/g;
export function files() {
  const seen = new Set(), q = [...SEEDS];
  while (q.length) {
    const f = path.normalize(q.shift()); if (seen.has(f)) continue;
    if (!existsSync(path.join(FOUR, f)) || !statSync(path.join(FOUR, f)).isFile()) throw new Error(`the mirror needs ${f}, which isn't there`);
    seen.add(f); if (!/\.m?js$/.test(f)) continue;
    for (const m of readFileSync(path.join(FOUR, f), "utf8").matchAll(IMPORT)) {
      const rel = m[1] ?? m[2]; if (!/\.[a-z]+$/.test(rel)) continue; // a directory handed to a reader, not a file
      q.push(path.normalize(path.join(path.dirname(f), rel)));
    }
  }
  for (const f of READS) seen.add(path.normalize(f));
  return [...seen].sort();
}

export function stage(out) {
  mkdirSync(out, { recursive: true }); if (readdirSync(out).length) throw new Error(`${out} isn't empty`);
  const list = files();
  for (const f of list) { mkdirSync(path.join(out, path.dirname(f)), { recursive: true }); copyFileSync(path.join(FOUR, f), path.join(out, f)); }
  for (const [from, to] of [["README-stars.md", "README.md"], ["LICENSE", "LICENSE"]]) copyFileSync(path.join(here, from), path.join(out, to));
  writeFileSync(path.join(out, "package.json"), JSON.stringify({
    name: "first-stars", private: true, type: "module", license: "MIT",
    description: "The first stars of a four-dimensional world: the code, data and text of four.mino.mobi's paper 4",
    scripts: { test: "node papers/p2/build.mjs --check && node fusion/test/fusion.selftest.mjs", paper: "node papers/p2/build.mjs --check" },
  }, null, 2) + "\n");
  return list.length;
}

export function check(out) {
  for (const cmd of [["papers/p2/build.mjs", "--check"], ["fusion/test/fusion.selftest.mjs"]]) {
    const r = execFileSync("node", cmd, { cwd: out, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
    console.log(`${cmd.join(" ")}: ${r.trim().split("\n").pop()}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  if (arg === "--check") { const out = path.join(mkdtempSync(path.join(tmpdir(), "first-stars-")), "four"); const n = stage(out); console.log(`staged ${n} files into ${out}`); check(out); }
  else if (arg === "--list") console.log(files().join("\n"));
  else if (arg) { const n = stage(path.resolve(arg)); console.log(`staged ${n} files into ${arg}`); }
  else { console.log("usage: build-stars.mjs <outdir> | --check | --list"); process.exit(1); }
}
