/* print.mjs: rxiv's own PDF of a static paper page, beside it as rxiv.pdf, printed by a browser.

     node rxiv/tools/print.mjs              print every page prerender.mjs baked for a version (papers and their documents)
     node rxiv/tools/print.mjs rope-4d      only these papers
     node rxiv/tools/print.mjs --missing    only the pages that have no rxiv.pdf yet

   The deploy's second printer. typeset.mjs (Typst) runs first and prints what it can; this prints what it left
   (--missing): a page Typst failed on, or one with a formula mitex cannot set, which the reader's own math (Temml,
   MathML) does show.

   Each page is printed by headless Chromium with JavaScript off, so what is printed is exactly the static page: the
   source rendered by the reader's own code, math as MathML, figures from the author's PDS. The look is the print rules
   in css/rxiv.css, the same a browser's "Save as PDF" uses on any paper. Every page carries its URL, at-uri and CID,
   and every sheet a footer with the title and page number.

   These PDFs are the reader's rendering, not part of the record: a published version never changes, and a Chromium PDF
   is not byte-for-byte reproducible (it stamps the time), so it could not be pinned by CID anyway. An author's own PDF
   is a file of the version with role `rendering`, and the page links both. The deploy runs this before uploading;
   the PDFs are not committed (.gitignore). Needs Playwright with Chromium. */

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { createServer } from "node:http";
import { createRequire } from "node:module";

const HERE = dirname(new URL(import.meta.url).pathname);
const SITE = join(HERE, "..");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const MISSING = process.argv.includes("--missing");
const idx = JSON.parse(readFileSync(join(SITE, "mirror", "index.json"), "utf8"));
const { chromium } = createRequire(import.meta.url)("playwright");

// the pages to print: every version page and document page under the author's directory, not the paper's own
// address (a copy of its latest version, which has its print already)
const pages = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n === "index.html") pages.push(p); } };
walk(join(SITE, idx.handle));
const targets = pages.map((p) => "/" + relative(SITE, dirname(p)) + "/")
  .filter((u) => /\/v\d+\/(doc\/.+\/)?$/.test(u) && (!only.length || only.some((s) => u.startsWith(`/${idx.handle}/${s}/`))))
  .sort();
if (!targets.length) { console.error("print: no pages to print"); process.exit(1); }
if (MISSING) {
  const left = targets.filter((u) => !existsSync(join(SITE, u, "rxiv.pdf")));
  console.error(`print: ${targets.length - left.length} of ${targets.length} pages already have a PDF; printing ${left.length}`);
  if (!left.length) process.exit(0);
  targets.splice(0, targets.length, ...left);
}

// a static server for the site directory (absolute paths in the pages need one)
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".json": "application/json" };
const server = createServer((req, res) => {
  let f = join(SITE, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(SITE)) { res.writeHead(403).end(); return; }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[f.slice(f.lastIndexOf("."))] || "application/octet-stream" }).end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ javaScriptEnabled: false });
let failed = 0;
for (const u of targets) {
  const out = join(SITE, u, "rxiv.pdf");
  for (let attempt = 1; attempt <= 3; attempt++) {
    const page = await ctx.newPage();
    try {
      await page.goto(origin + u, { waitUntil: "load", timeout: 90000 });
      await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
      // every figure drawn (they come from the author's PDS)
      await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 60000 });
      const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute("src")));
      if (broken.length) throw new Error(`${broken.length} figure(s) did not load: ${broken[0]}`);
      await page.evaluate(() => document.fonts.ready);
      const title = await page.evaluate(() => document.querySelector(".paper-head h1")?.textContent.trim() || document.title);
      await page.pdf({
        path: out, format: "A4", printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
        headerTemplate: "<span></span>",
        footerTemplate: `<div style="font: 7.5pt Helvetica, Arial, sans-serif; color: #666; width: 100%; padding: 0 17mm; display: flex; justify-content: space-between;"><span style="max-width: 80%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;">${title.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])} · rxiv.mino.mobi</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
      });
      const bytes = readFileSync(out);
      const n = (bytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
      console.error(`  ${u}rxiv.pdf  ${n} pages, ${Math.round(bytes.length / 1024)} kB`);
      await page.close();
      break;
    } catch (e) {
      await page.close();
      if (attempt === 3) { console.error(`✗ ${u}: ${e.message}`); failed++; }
      else console.error(`  ${u}: ${e.message}; retrying`);
    }
  }
}
await browser.close();
server.close();
if (failed) { console.error(`print: ${failed} of ${targets.length} failed`); process.exit(1); }
console.error(`print: ${targets.length} PDFs`);
