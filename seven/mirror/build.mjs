/* Stages the tangled mirror of this directory (tangled.org/morphyxmino.bsky.social/seven-triangles, MIT): the page,
   the lab, the stored sheets, the paper's source and its audit sheets, all at the paths they have under seven/ (so
   every import works unchanged), with a README, the licence and a package.json whose test needs only node.
     node seven/mirror/build.mjs <outdir>   # stage into outdir (it must not exist, or be empty)
     node seven/mirror/build.mjs --check    # stage into a temp dir and run its checks there
   The workflow .github/workflows/mirror-seven-tangled.yml runs this, runs the staged checks, and pushes. */
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const here = path.dirname(fileURLToPath(import.meta.url)), SEVEN = path.join(here, "..");
/* what stays behind: the monorepo's own instructions and plan, this directory, and the rxiv packing (it needs rxiv's
   tools, which live in the monorepo) */
const SKIP = [/^CLAUDE\.md$/, /^mirror\//, /^papers\/p1\/PLAN\.md$/, /^papers\/p1\/rxiv\//];
export const FILES = () => execFileSync("git", ["ls-files", "-z", "."], { cwd: SEVEN, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter((f) => f && !SKIP.some((re) => re.test(f))).sort();
const TESTS = ["seven.selftest.mjs", "papers/p1/test/ledger.selftest.mjs", "papers/p2/test/ledger.selftest.mjs", "papers/p3/test/ledger.selftest.mjs"];

export function stage(out) {
  mkdirSync(out, { recursive: true }); if (readdirSync(out).length) throw new Error(`${out} isn't empty`);
  const files = FILES();
  for (const f of files) { mkdirSync(path.join(out, path.dirname(f)), { recursive: true }); copyFileSync(path.join(SEVEN, f), path.join(out, f)); }
  // every relative import of a shipped module must land inside the mirror
  for (const f of files.filter((x) => /\.m?js$/.test(x))) for (const [, imp] of readFileSync(path.join(SEVEN, f), "utf8").matchAll(/from ['"](\.[^'"]+)['"]/g)) {
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), imp)); if (!files.includes(target)) throw new Error(`${f} imports ${imp}, which the mirror doesn't carry`);
  }
  for (const f of ["README.md", "LICENSE"]) copyFileSync(path.join(here, f), path.join(out, f));
  writeFileSync(path.join(out, "package.json"), JSON.stringify({ name: "seven-triangles", private: true, type: "module", license: "MIT", description: "Seven equilateral triangles at every corner: the page, the lab, the sheets and the source of the paper at rxiv.mino.mobi/minomobi.com/seven-triangles", scripts: { test: TESTS.map((t) => `node ${t}`).join(" && ") } }, null, 2) + "\n");
  return { out, n: files.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  if (arg === "--check") { const { out, n } = stage(path.join(mkdtempSync(path.join(tmpdir(), "seven-mirror-")), "seven-triangles")); for (const t of TESTS) execFileSync("node", [path.join(out, t)], { stdio: "inherit", cwd: out }); console.log(`staged ${n} files into ${out}; its checks pass there`); }
  else if (arg) { const { n } = stage(path.resolve(arg)); console.log(`staged ${n} files into ${arg}`); }
  else { console.log("usage: build.mjs <outdir> | --check"); process.exit(1); }
}
