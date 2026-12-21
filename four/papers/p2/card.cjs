/* Paper 4's link card: draft/og.png (1200 × 630, og:image and the rxiv paper record's thumbnail). Figure 1, the map of
   the strong and weak forces with the star where ours sit, beside the title, byline and one line of what was found. The
   line's numbers are read from the filled abstract (draft/paper.md), so the card says what the paper says. Needs
   Playwright (sandbox). Rerun after figure 1, the title or the abstract's lives change.
     node four/papers/p2/card.cjs        → draft/og.png */
const { chromium } = require("playwright");
const fs = require("node:fs"), path = require("node:path");
const md = fs.readFileSync(path.join(__dirname, "draft/paper.md"), "utf8");
const title = (md.match(/^# (.+?)(\s*\{[^}]*\})?$/m) || [])[1], byline = (md.match(/::: p-authors\n(.+)\n:::/) || [])[1];
const lives = (md.match(/burn half their central hydrogen in\s+([\d.]+–[\d.]+ Gyr)/) || [])[1];
if (!title || !byline || !lives) throw new Error("card: the title, byline or the analogues' lives not found in draft/paper.md");
const svg = fs.readFileSync(path.join(__dirname, "figures/windows.svg"), "utf8").replace(/width="[^"]*" height="[^"]*"/, 'width="676" height="462"');
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
(async () => {
  const b = await chromium.launch(), card = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await card.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;background:#fff;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#1a1a1a;overflow:hidden">
<div style="display:flex;height:630px;align-items:center">
 <div style="width:440px;padding:0 18px 0 48px">
  <div style="font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#1f6fb4;font-weight:600">four.mino.mobi · paper 4</div>
  <div style="font-size:33px;font-weight:700;line-height:1.17;margin-top:12px">${esc(title)}</div>
  <div style="font-size:18px;color:#555;margin-top:12px">${esc(byline)}</div>
  <div style="font-size:20px;line-height:1.38;color:#333;margin-top:24px">Which forces let a four-dimensional world's stars burn hydrogen; Sun-like stars that take ${esc(lives)} to burn half of it; and ash from element 8 up that stays unlit below the cold limit.</div>
 </div>
 <div style="flex:1;display:flex;justify-content:center;padding-right:28px">${svg}</div>
</div></body></html>`);
  await card.waitForTimeout(300); await card.screenshot({ path: path.join(__dirname, "draft/og.png") }); console.log("wrote draft/og.png");
  await b.close();
})();
