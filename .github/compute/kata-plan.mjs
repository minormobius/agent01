// The compute queue's planner for kata's wing solvers (.github/workflows/kata-compute.yml), the sibling of plan.mjs
// (ATOM⁴'s) and ana-plan.mjs. Reads the queue, refuses anything that isn't `python kata/wing4/<tool>.py <plain words>`,
// and prints the job matrix for GITHUB_OUTPUT. kata-run.mjs spawns python3 with the words as arguments: no shell.
// At most two commands a group: a solve holds 4-5 GB and a runner has 16.
//   node .github/compute/kata-plan.mjs [queue]   # default .github/compute/kata.json
import { readFileSync } from "node:fs";

const file = process.argv[2] ?? new URL("./kata.json", import.meta.url).pathname, q = JSON.parse(readFileSync(file, "utf8"));
const fail = (m) => { console.error(`kata-plan: ${m}`); process.exit(1); };
const CMD = /^python kata\/wing4\/[a-z0-9]+\.py( [A-Za-z0-9._=-]+)*$/; // a wing4 solver and plain words: no shell syntax, no paths
if (typeof q.run !== "string" || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(q.run)) fail("run: a slug, 3–61 of [a-z0-9-]");
if (typeof q.why !== "string" || q.why.length < 10) fail("why: say what this run is for");
const minutes = q.minutes ?? 330; if (!(minutes >= 1 && minutes <= 340)) fail("minutes: 1–340 (a job is cut at 360)");
if (!Array.isArray(q.groups) || q.groups.length < 1 || q.groups.length > 64) fail("groups: 1–64 of them, one runner each");
const names = new Set();
for (const g of q.groups) {
  if (!/^[a-z0-9][a-z0-9.-]{0,40}$/.test(g.name ?? "") || names.has(g.name)) fail(`group name ${JSON.stringify(g.name)}: unique, [a-z0-9.-]`); names.add(g.name);
  if (!Array.isArray(g.cmds) || g.cmds.length < 1 || g.cmds.length > 2) fail(`${g.name}: 1–2 commands (a solve holds 4–5 GB)`);
  for (const c of g.cmds) if (!CMD.test(c)) fail(`${g.name}: not a wing4 solver run: ${c}`);
}
const enabled = q.enabled !== false;
console.log(`run=${q.run}`);
console.log(`enabled=${enabled}`);
console.log(`minutes=${minutes}`);
console.log(`matrix=${JSON.stringify(q.groups.map((g) => ({ name: g.name, cmds: g.cmds })))}`);
console.error(`kata-plan: ${q.run}: ${q.groups.length} group(s), ${q.groups.reduce((t, g) => t + g.cmds.length, 0)} command(s), ${minutes} min${enabled ? "" : " (disabled)"}`);
