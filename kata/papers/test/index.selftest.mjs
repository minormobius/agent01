/* The paper register is current: papers/index.html and each paper's index.html are what index.mjs writes from
   papers.json and the drafts, and every link on the register points at a file that exists.
     node kata/papers/test/index.selftest.mjs   (< 1 s) */
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, ".."), r = spawnSync(process.execPath, [path.join(root, "index.mjs"), "--check"], { encoding: "utf8" });
const html = fs.readFileSync(path.join(root, "index.html"), "utf8"), links = [...html.matchAll(/href="([^"#:]+)(#[^"]*)?"/g)].map((m) => m[1]);
const dead = links.filter((l) => { const f = path.join(root, l); return !(fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, "index.html")))); });
const ids = JSON.parse(fs.readFileSync(path.join(root, "papers.json"), "utf8")).papers.map((p) => p.id), dirs = fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, "paper.html"))), unlisted = dirs.filter((d) => !ids.includes(d));
const ok = r.status === 0 && !dead.length && !unlisted.length;
console.log(ok ? `ok   the register is current: ${ids.length} papers, ${links.length} links, none dead, no paper left off` : `FAIL index --check: ${(r.stderr || "").trim()}; dead links: ${dead.join(", ") || "none"}; papers not in papers.json: ${unlisted.join(", ") || "none"}`);
console.log(`\n${ok ? 1 : 0}/1 checks`); process.exit(ok ? 0 : 1);
