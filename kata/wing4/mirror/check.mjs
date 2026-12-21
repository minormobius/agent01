/* The paper's ledger, standing alone: every number in the paper that comes from a computation is a {{token}} in
   papers/w2/text.md, filled by papers/w2/values.mjs from the result files in wing4/data/. This rebuilds the text and
   the audit sheet from those and holds them to the copies here, then corrupts each value in turn and requires the
   text to change (so no token is decoration).     node check.mjs     (< 2 s, node 20+, no dependencies) */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), W2 = path.join(here, "papers/w2"), rd = (f) => fs.readFileSync(path.join(W2, f), "utf8");
const { V, fill } = await import(path.join(W2, "values.mjs"));
const text = rd("text.md"), draft = rd("DRAFT.md"), a = fill(text), b = fill(rd("audit.src.md"));
const used = new Set([...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]));
const bad = Object.entries(V).filter(([, v]) => /NaN|undefined|Infinity/.test(v)).map(([k]) => k);
const blind = [...used].filter((k) => fill(text, { ...V, [k]: "9.99§" }).out === draft);
const fails = [];
if (a.missing.length || b.missing.length) fails.push("no value for " + [...a.missing, ...b.missing].join(", "));
if (bad.length) fails.push("not a number: " + bad.join(", "));
if (a.out !== draft) fails.push("DRAFT.md is not what text.md and the data give");
if (b.out !== rd("AUDIT.md")) fails.push("AUDIT.md is not what audit.src.md and the data give");
if (blind.length) fails.push("corrupting these values leaves the text unchanged: " + blind.join(", "));
console.log(fails.length ? "FAIL " + fails.join("; ") : `ok   the paper and its audit sheet are what their sources and the data give: ${used.size} named values in the text, none missing, and corrupting any one changes it`);
process.exit(fails.length ? 1 : 0);
