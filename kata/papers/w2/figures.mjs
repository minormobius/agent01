#!/usr/bin/env node
/* W2's geometry figure: the wings drawn by CAD⁴ itself, headless, in the slices wings.mjs names → fig/geo-<tag>.webp.
   Needs Playwright's Chromium and Python's PIL. Redraw after changing a wing part in cad4/js/parts.js or a pose.
   NODE_PATH=$(npm root -g) node kata/papers/w2/figures.mjs */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { PANELS } from "./wings.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../.."), { chromium } = createRequire(import.meta.url)("playwright");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(root, q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }); r.end(d); }); }).listen(8848);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 620, height: 620 }, deviceScaleFactor: 1.5 });
let at = "";
for (const [tag, part, pose] of PANELS) {
  if (part !== at) { await p.goto(`http://localhost:8848/cad4/#${part}`); await p.reload(); await p.waitForFunction(() => window.CAD4 && window.CAD4.frames > 0, null, { timeout: 60000 }); at = part;
    await p.addStyleTag({ content: "* { visibility: hidden !important } #gl { visibility: visible !important; position: fixed !important; left: 0 !important; top: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 99999 !important }" }); }
  await p.evaluate((q) => { window.CAD4.pose(q); window.dispatchEvent(new Event("resize")); }, pose); const f0 = await p.evaluate(() => window.CAD4.frames); await p.waitForFunction((n) => window.CAD4.frames > n, f0, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(here, "fig", `geo-${tag}.png`) }); console.error("drawn", tag, part); }
await b.close(); srv.close();
execFileSync("python3", ["-c", "import sys,glob,os\nfrom PIL import Image\nfor f in glob.glob(os.path.join(sys.argv[1],'geo-*.png')):\n    Image.open(f).convert('RGB').save(f[:-4]+'.webp', quality=84); os.remove(f)", path.join(here, "fig")]);
console.error("wrote", PANELS.length, "pictures");
