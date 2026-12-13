/* The junction pictures: each baked scene drawn by live/view.js in its still pose, captured at 1000 × 1000 and saved
   as figures/j-<id>.webp (the paper's printed figures; tapping one on the page wakes the same view live). Serves ana/
   on a local port, since ES modules do not load from file://. Needs Playwright and Python's Pillow (preinstalled in
   the agent's sandbox). Rerun after live/bake.mjs.
     node ana/papers/p1/figures/shoot.cjs [id ...] */
const { chromium } = require("playwright");
const { spawn, execFileSync } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const ANA = path.join(__dirname, "../../.."), PORT = 8766;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(__dirname, "../live/data")).map((f) => f.replace(/\.json$/, ""));
(async () => {
  const srv = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ANA, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 800));
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 500, height: 500 }, deviceScaleFactor: 2 });
  pg.on("pageerror", (e) => console.log("page error:", e.message));
  try {
    for (const id of ids) {
      await pg.goto(`http://127.0.0.1:${PORT}/papers/p1/live/?s=${id}&still`);
      await pg.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
      const png = path.join(__dirname, `j-${id}.png`), webp = path.join(__dirname, `j-${id}.webp`);
      await pg.screenshot({ path: png });
      execFileSync("python3", ["-c", "import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], quality=86, method=6)", png, webp]);
      fs.unlinkSync(png); console.log(`wrote figures/j-${id}.webp`);
    }
  } finally { await b.close(); srv.kill(); }
})();
