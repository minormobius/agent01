#!/usr/bin/env node
/* The paper's link card, og.png (1200 × 630): the title over the eight-layer sheet in its `sheet` view, photographed
   from the page itself (../../index.html#t=four&m=stair&v=sheet&n=8) on the page's own dark stage. It is the
   thumbnail of the rxiv paper record (rxiv/papers.json) and the og:image of paper.html. After kata/papers/w2/og.mjs.
     NODE_PATH=$(npm root -g) node seven/papers/p1/og.mjs [view hash]
   Redraw after changing what that view draws. The paper record is mutable, so a new card is a republish of the
   record (rxiv/pack.mjs --write, then the request file), not a new version. */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "..", ".."), { chromium } = createRequire(import.meta.url)("playwright");
const HASH = process.argv[2] || "#t=four&m=stair&v=sheet&n=8", OUT = process.argv[3] || path.join(here, "og.png");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/, "") || "index.html"); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const pg = await b.newPage({ viewport: { width: 1040, height: 660 }, deviceScaleFactor: 2 });
await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html${HASH}`);
await pg.addStyleTag({ content: ":root{--stage:#07080c!important} #hint,#verdict{display:none!important}" });
await pg.waitForFunction(() => window.__seven && window.__seven.scene.tris.length > 0, null, { timeout: 60000 });
await pg.evaluate(() => { const s = window.__seven; s.state.spin = false; s.cam.zoom = 1.3; });
await pg.waitForTimeout(2500);
const box = await pg.locator("#gl").boundingBox(), side = Math.min(box.height, box.width);
const shot = await pg.screenshot({ clip: { x: box.x + (box.width - side) / 2, y: box.y + (box.height - side) / 2, width: side, height: side } });
const card = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await card.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;position:relative;background:#07080c;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#f3efe6">
<img src="data:image/png;base64,${shot.toString("base64")}" style="position:absolute;left:545px;top:-20px;width:720px;height:720px">
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,8,12,.96) 0%,rgba(7,8,12,.92) 36%,rgba(7,8,12,0) 62%)"></div>
<div style="position:absolute;left:64px;top:92px;width:560px"><div style="font:600 19px ui-monospace,Menlo,monospace;letter-spacing:.14em;color:#ffd27a">PROOFS.MINO.MOBI · SEVEN AROUND</div>
<div style="font-size:54px;line-height:1.07;margin-top:22px;width:520px">Seven triangles at every corner, for ever, in four dimensions</div>
<div style="font-size:24px;line-height:1.35;margin-top:24px;color:#cfc9bd;width:500px">Unit triangles, never crossing and never rejoining. Open in three dimensions; in four, a sheet that does not stop.</div>
<div style="font:500 18px ui-monospace,Menlo,monospace;margin-top:28px;color:#9a958c">Claude · Astra · minor mobius</div></div></body></html>`);
await card.waitForTimeout(400); await card.screenshot({ path: OUT }); await b.close(); srv.close();
console.error(`wrote ${path.relative(process.cwd(), OUT)} (${fs.statSync(OUT).size} bytes) from ${HASH}`);
