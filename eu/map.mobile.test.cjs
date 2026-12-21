// Serve public/ locally and pass the origin as the first argument.
// Use explicit screen coordinates so offscreen controls cannot pass via
// Playwright's automatic scroll into view.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');

async function check(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
  const tray = page.locator('#controls');
  const top = (2 * height) / 3;
  async function tap(selector) {
    const button = page.locator(selector);
    await button.waitFor();
    const box = await button.boundingBox();
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    assert(y >= top && y < height, selector + ' outside the tray at ' + y);
    assert(
      await button.evaluate((b, [x, y]) => b.contains(document.elementFromPoint(x, y)), [x, y]),
      selector + ' covered',
    );
    await page.touchscreen.tap(x, y);
  }

  const origin = process.argv[2] || 'http://127.0.0.1:8126';
  await page.goto(new URL('/map/?site=inset&pin=8.981645,85.720824', origin).href);
  await page.locator('#probe .reading').waitFor();
  assert(Math.abs((await tray.boundingBox()).y - top) < 1);
  const pin = await page.locator('#probePanel').boundingBox();
  const widget = await page.locator('#widget').boundingBox();
  assert(Math.abs(pin.y - top) < 2, 'Survey pin shifted out of the controls');
  assert(Math.abs(pin.y + pin.height - widget.y) < 2, 'Gap before survey controls');
  await tap('#unpin');
  await page.locator('#probePanel').waitFor({ state: 'hidden' });
  await tap('#photo');
  await page.locator('#legend').waitFor({ state: 'hidden' });
  await tap('#relief');
  await page.locator('#legend').waitFor();
  await tap('#closeSite');
  await page.locator('#widget').waitFor({ state: 'hidden' });

  await page.goto(new URL('/map/?layer=heat&motion=0&pin=9,87', origin).href);
  await page.locator('#probe .pointData').waitFor();
  await page.locator('#flowTools').waitFor();
  const map = await page.locator('#map').boundingBox();
  await tray.evaluate((e) => (e.scrollTop = e.scrollHeight));
  await page.waitForFunction(() => document.getElementById('controls').scrollTop > 0);
  assert.deepEqual(await page.locator('#map').boundingBox(), map);
  await tap('#surveys');
  await page.locator('#sites').waitFor();
  await tap('#sites button:first-of-type');
  await page.locator('#widget').waitFor();
  await page.touchscreen.tap(width / 2, (map.y + top) / 2);
  await tap('#unpin');
  await page.locator('#probePanel').waitFor({ state: 'hidden' });
  await page.close();
}

(async () => {
  const engine = process.env.WEBKIT ? webkit : chromium;
  const browser = await engine.launch({ executablePath: process.env.WEBKIT || process.env.CHROMIUM });
  try {
    for (const [w, h] of [
      [390, 844],
      [375, 667],
      [844, 390],
    ])
      await check(browser, w, h);
    console.log(engine.name(), 'mobile survey controls and pinned layer legend passed');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
