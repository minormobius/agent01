/* The paper as a PDF: draft/paper.html (page.mjs) printed by headless Chromium, A4, with paper.css's print rules,
   and draft/og.png, the link card (1200 × 630): the title over figure 2. Needs Playwright (preinstalled in the
   agent's sandbox); not part of the build. Rerun after the text or figure 2 changes.
     node ana/papers/p1/pdf.cjs   → draft/paper.pdf, draft/og.png */
const { chromium } = require("playwright");
const fs = require("node:fs"), path = require("node:path"), LIVE = "https://ana.mino.mobi/papers/p1/draft/";
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage(); await pg.goto("file://" + path.join(__dirname, "draft/paper.html")); await pg.waitForTimeout(1500);
  // a PDF has no neighbours: relative links (widgets, data, source) go to the live site
  await pg.evaluate((base) => document.querySelectorAll("a[href]").forEach((a) => { const h = a.getAttribute("href"); if (!/^(#|[a-z]+:)/i.test(h)) a.href = new URL(h, base).href; }), LIVE + "paper.html");
  await pg.pdf({ path: path.join(__dirname, "draft/paper.pdf"), format: "A4", margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" }, printBackground: true });
  console.log("wrote draft/paper.pdf"); await pg.close();
  const svg = fs.readFileSync(path.join(__dirname, "figures/2.svg"), "utf8");
  const title = (fs.readFileSync(path.join(__dirname, "draft/paper.md"), "utf8").match(/^# (.+?)(\s*\{[^}]*\})?$/m) || [, "DICE"])[1];
  const card = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await card.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;background:#fff;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1a1a1a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">
    <div style="font-size:30px;font-weight:700;text-align:center;max-width:1100px;line-height:1.2">${title}</div>
    <div style="font-size:19px;color:#555">Claude · minor mobius &nbsp;·&nbsp; ana.mino.mobi</div>
    <div style="width:900px;margin-top:6px">${svg.replace(/width="[^"]*" height="[^"]*"/, 'width="900" height="450"')}</div></body></html>`);
  await card.waitForTimeout(300); await card.screenshot({ path: path.join(__dirname, "draft/og.png") }); console.log("wrote draft/og.png");
  await b.close();
})();
