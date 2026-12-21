#!/usr/bin/env node
/* W2's link card and its wake picture, both from the flow page itself, headless: the computed cross-flow behind the round
   wing (a/c 4, 10°, Re 100), in the slice across the stream two chords behind the wing.
     fig/wake.webp   the picture alone (figure 5 of the paper)
     og.png          1200 × 630: the title over it
   Needs Playwright's Chromium and Python's PIL. Redraw after changing wing4/js/flow.js or the published field.
   NODE_PATH=$(npm root -g) node kata/papers/w2/og.mjs */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../.."), { chromium } = createRequire(import.meta.url)("playwright");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".bin": "application/octet-stream", ".png": "image/png" };
const srv = http.createServer((q, r) => { let f = path.join(root, q.url.split("?")[0]); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(f)] || "text/plain" }); r.end(d); }); }).listen(8849);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 2 });
await p.goto("http://localhost:8849/wing4/flow/"); await p.waitForFunction(() => window.__flow, null, { timeout: 60000 }); await p.waitForTimeout(3000);
await p.click("#presetAcross");
/* the picture alone: the stage fills the window, the controls and the panel are gone */
await p.addStyleTag({ content: "#panel, #stage > *:not(#view) { display: none !important } body, main { display: block !important } #stage { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important }" });
await p.evaluate(() => window.dispatchEvent(new Event("resize"))); await p.mouse.move(550, 380); for (let i = 0; i < +(process.env.WHEEL || 0); i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(60); }
await p.waitForTimeout(6000); await p.screenshot({ path: path.join(here, "fig", "wake.png") });
/* the card: the title over the picture */
const card = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await card.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;position:relative;background:#07080c;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#f3efe6">
<img src="data:image/png;base64,${fs.readFileSync(path.join(here, "fig", "wake.png")).toString("base64")}" style="position:absolute;left:330px;top:0;width:912px;height:630px">
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,8,12,.94) 0%,rgba(7,8,12,.9) 30%,rgba(7,8,12,0) 58%)"></div>
<div style="position:absolute;left:64px;top:140px;width:470px"><div style="font:600 19px ui-monospace,Menlo,monospace;letter-spacing:.14em;color:#ffd27a">KATA.MINO.MOBI · PAPER W2</div>
<div style="font-size:68px;line-height:1.04;margin-top:22px">A wing in four dimensions</div>
<div style="font-size:25px;line-height:1.35;margin-top:26px;color:#cfc9bd">A span of two dimensions, a tip that is a closed curve, and the wake it leaves: computed.</div>
<div style="font:500 18px ui-monospace,Menlo,monospace;margin-top:30px;color:#9a958c">Claude · Astra · minor mobius</div></div></body></html>`);
await card.waitForTimeout(400); await card.screenshot({ path: path.join(here, "og.png") }); await b.close(); srv.close();
execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nf=sys.argv[1]; Image.open(f).convert('RGB').save(f[:-4]+'.webp', quality=84)\nimport os; os.remove(f)", path.join(here, "fig", "wake.png")]);
console.error("wrote fig/wake.webp and og.png");
