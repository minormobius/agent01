/* Stages the tangled mirror of the wing paper's code (tangled.org/morphyxmino.bsky.social/wing-four, MIT): the study
   scripts, the law, every result file the paper reads, the paper's source and its audit trail, all at their own
   paths (so their imports work unchanged), with a README, the licence and a check that needs only node.
     node kata/wing4/mirror/build.mjs <outdir>   # stage into outdir (it must not exist, or be empty)
     node kata/wing4/mirror/build.mjs --check    # stage into a temp dir and run its checks there
   The workflow .github/workflows/mirror-wing-tangled.yml runs this, runs the staged checks, and pushes. */
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const here = path.dirname(fileURLToPath(import.meta.url)), KATA = path.join(here, "../..");
const ls = (dir, re) => readdirSync(path.join(KATA, dir)).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`);
/* what ships. Not the sampled field the flow page draws (5 MB, wing4/data/field-*.bin) nor the saved flow states
   (hundreds of MB, on the monorepo's kata-data branch): the README says where they are. */
export const FILES = () => [
  ...ls("wing4", /\.py$/), "wing4/mklaw.mjs", "wing4/js/law.js", "wing4/test/law.selftest.mjs", "wing4/README.md",
  ...ls("wing4/data", /\.json$/),
  ...["text.md", "values.mjs", "DRAFT.md", "audit.src.md", "AUDIT.md", "REVIEW.md", "REFERENCES.md", "PRIOR-ART.md"].map((f) => `papers/w2/${f}`),
];

export function stage(out) {
  mkdirSync(out, { recursive: true }); if (readdirSync(out).length) throw new Error(`${out} isn't empty`);
  const files = FILES();
  for (const f of files) { mkdirSync(path.join(out, path.dirname(f)), { recursive: true }); copyFileSync(path.join(KATA, f), path.join(out, f)); }
  // every relative import of a shipped node module must land inside the mirror
  for (const f of files.filter((x) => /\.m?js$/.test(x))) for (const [, imp] of readFileSync(path.join(KATA, f), "utf8").matchAll(/from "(\.[^"]+)"/g)) {
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), imp)); if (!files.includes(target)) throw new Error(`${f} imports ${imp}, which the mirror doesn't carry`);
  }
  // and every python module one of the scripts imports from beside itself
  const py = files.filter((x) => x.endsWith(".py")).map((x) => path.basename(x, ".py"));
  for (const f of files.filter((x) => x.endsWith(".py"))) for (const [, mod] of readFileSync(path.join(KATA, f), "utf8").matchAll(/^import (\w+4) as/gm)) if (!py.includes(mod)) throw new Error(`${f} imports ${mod}, which the mirror doesn't carry`);
  for (const f of ["README.md", "LICENSE", "check.mjs", "requirements.txt"]) copyFileSync(path.join(here, f), path.join(out, f));
  writeFileSync(path.join(out, "package.json"), JSON.stringify({ name: "wing-four", private: true, type: "module", license: "MIT", description: "A wing in four dimensions: the code, data and source of the paper at kata.mino.mobi/papers/w2/", scripts: { test: "node wing4/test/law.selftest.mjs && node check.mjs" } }, null, 2) + "\n");
  return { out, n: files.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  if (arg === "--check") { const { out, n } = stage(path.join(mkdtempSync(path.join(tmpdir(), "wing-mirror-")), "wing-four")); for (const t of ["wing4/test/law.selftest.mjs", "check.mjs"]) execFileSync("node", [path.join(out, t)], { stdio: "inherit", cwd: out }); console.log(`staged ${n} files into ${out}; its checks pass there`); }
  else if (arg) { const { n } = stage(path.resolve(arg)); console.log(`staged ${n} files into ${arg}`); }
  else { console.log("usage: build.mjs <outdir> | --check"); process.exit(1); }
}
