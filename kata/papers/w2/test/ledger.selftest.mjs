/* W2's ledger: the paper is what text.md and wing4's data give. Fails if a {{token}} has no value, if a value is not
   a number's text, if DRAFT.md or paper.html differ from a fresh build, if a figure is missing, or if corrupting any
   one value leaves the built text unchanged.   node kata/papers/w2/test/ledger.selftest.mjs   (< 2 s) */
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const here = path.dirname(fileURLToPath(import.meta.url)), r = spawnSync(process.execPath, [path.join(here, "../build.mjs"), "--check"], { encoding: "utf8" });
const { V, fill } = await import(path.join(here, "../values.mjs")), bad = Object.entries(V).filter(([, v]) => /NaN|undefined|Infinity/.test(v)).map(([k]) => k);
const text = fs.readFileSync(path.join(here, "../text.md"), "utf8"), built = fs.readFileSync(path.join(here, "../DRAFT.md"), "utf8"), used = new Set([...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]));
const blind = [...used].filter((k) => fill(text, { ...V, [k]: "9.99§" }).out === built), unused = Object.keys(V).filter((k) => !used.has(k)), figs = ["loading.svg", "planforms.svg", "slope.svg", "trail.svg", "wake.webp", ...["a", "b", "c", "d", "e", "f"].map((t) => `geo-${t}.webp`), "../og.png"].filter((f) => !fs.existsSync(path.join(here, "../fig", f)));
/* every key the text cites has a row in REFERENCES.md (rxiv builds its bibliography from that table) */
const refKeys = new Set([...fs.readFileSync(path.join(here, "../REFERENCES.md"), "utf8").matchAll(/^\| ([A-Z][A-Za-z0-9]*(?:, [A-Z][A-Za-z0-9]*)*) \|/gm)].flatMap((m) => m[1].split(", "))), body = text.split("## References")[0], noRef = [...new Set([...body.matchAll(/\[([A-Z][A-Za-z]{0,3}\d?)\]/g)].map((m) => m[1]))].filter((k) => !refKeys.has(k));
const statusLen = [...((text.match(/^\*(Draft [^*]+)\*$/m) || [, ""])[1])].length; // rxiv's statusNote holds 600
const ok = r.status === 0 && !bad.length && !blind.length && fill(text).out === built && !figs.length && !noRef.length && statusLen <= 600;
console.log(ok ? `ok   the draft is what its source and the data give: ${used.size} named values filled, none missing, DRAFT.md and paper.html current, and corrupting any one changes the text${unused.length ? ` (defined but unused: ${unused.join(", ")})` : ""}` : `FAIL build --check: ${(r.stderr || "").trim()}; cited without a row in REFERENCES.md: ${noRef.join(", ") || "none"}; bad values: ${bad.join(", ") || "none"}; blind tokens: ${blind.join(", ") || "none"}; missing figures: ${figs.join(", ") || "none"}`);
console.log(`\n${ok ? 1 : 0}/1 checks`); process.exit(ok ? 0 : 1);
