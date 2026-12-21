// Serve public/ locally as for map.mobile.test.cjs. Pass the deployed origin
// as the first argument and optionally set ALL_LAYERS=1 for the full sweep.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const origin = process.argv[2] || 'http://127.0.0.1:8126';
const engine = process.env.WEBKIT ? webkit : chromium;
async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 375, height: 667 } : { width: 1280, height: 800 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(30000);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.shared = text;
        },
      },
    }),
  );
  const el = (s) => page.locator(s);
  const press = (s) => (mobile ? el(s).tap() : el(s).click());
  async function copy() {
    await page.evaluate(() => (window.shared = null));
    await press('#share');
    await page.waitForFunction(() => window.shared);
    return new URL(await page.evaluate(() => window.shared));
  }
  async function drawn(selector = '#sphere') {
    await page.waitForFunction((sel) => {
      const c = document.querySelector(sel);
      return (
        c &&
        !c.hidden &&
        c.width &&
        c
          .getContext('2d')
          .getImageData(0, 0, c.width, c.height)
          .data.some((v, k) => k % 4 === 3 && v > 150)
      );
    }, selector);
  }
  const visit = (q) => page.goto(origin + '/map/?' + q);
  // The load event can precede the data that initializes the map.
  let resume;
  const delay = new Promise((resolve) => {
    resume = resolve;
  });
  await page.route(
    '**/data/sites.json',
    async (route) => {
      await delay;
      await route.continue();
    },
    { times: 1 },
  );
  await visit('view=10,359,0&names=0&markers=0&jovian=0');
  assert(await el('#projection').isDisabled());
  resume();
  await press('#projection');
  await drawn();
  const start = (await copy()).searchParams.get('view').split(',').map(Number);
  const globe = el('#globe');
  const box = await globe.boundingBox();
  assert.deepEqual(box, await el('#map').boundingBox());
  if (mobile) assert(Math.abs(box.y + box.height - (667 * 2) / 3) < 1);
  const x = box.width / 2,
    y = box.y + box.height / 2 - (mobile ? 11 : 73.5);
  const click = (x, y) => (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  await click(8, box.y + 9);
  assert(await el('#probePanel').isHidden(), 'space should not produce a pin');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 76, y + 14, { steps: 6 });
  await page.mouse.up();
  assert(await el('#probePanel').isHidden(), 'drag must not add a pin');
  const rotation = (await copy()).searchParams.get('view').split(',').map(Number);
  assert(rotation[1] > 0 && rotation[1] < 60, 'crossed 360° longitude');
  assert(rotation[0] > start[0], 'northward rotation');
  await press('#plus');
  assert(+(await copy()).searchParams.get('view').split(',')[2] > 0);
  await press('#reset');
  await click(x, y);
  await el('#probePanel').waitFor();
  const pin = (await copy()).searchParams.get('pin').split(',').map(Number);
  assert(Math.abs(pin[0] - 8) < 0.5 && Math.abs(pin[1] - 98) < 0.5, JSON.stringify(pin));
  await press('#unpin');
  await visit(
    'globe=1&view=9,87,0&pin=9,87&layer=heat&level=bed&motion=1&t=2000&draw=110&start=410&reliefSeed=1234',
  );
  await drawn('#globeFlow');
  const read = await el('#probe .pointData').innerText();
  await press('#streamToggle');
  await el('#globeFlow').waitFor({ state: 'hidden' });
  await press('#projection');
  await el('#field').waitFor();
  assert.equal(await el('#probe .pointData').innerText(), read);
  assert(!(await copy()).searchParams.has('globe'));
  await press('#projection');
  const link = await copy();
  for (const [k, v] of Object.entries({
    globe: 1,
    level: 'bed',
    layer: 'heat',
    motion: 0,
    t: 2000,
    draw: 110,
    start: 410,
    reliefSeed: 1234,
    pin: '9,87',
  }))
    assert.equal(link.searchParams.get(k), String(v), k);
  await page.goto(link.href);
  await drawn();
  assert.equal(await el('#probe .pointData').innerText(), read);
  await press('#historyToggle');
  await press('#rerollRelief');
  await page.waitForFunction(() => document.querySelector('#loadingLayer').hidden);
  const rerolled = await copy();
  assert.notEqual(rerolled.searchParams.get('reliefSeed'), '1234');
  assert.equal(rerolled.searchParams.get('view'), link.searchParams.get('view'));
  await visit('globe=1&site=inset&pin=8.981645,85.720824');
  await el('#probe .reading').waitFor();
  await drawn();
  await press('#unpin');
  await press('#photo');
  await press('#relief');
  await press('#closeSite');
  await press('#findJupiter');
  await el('#probePanel').waitFor();
  assert.equal((await copy()).searchParams.get('pin'), '0,0');
  await press('#unpin');
  await press('#measure');
  await click(x - 24, y);
  await click(x + 30, y);
  assert.match(await el('#total').textContent(), /km · 2 points/);
  assert((await copy()).searchParams.has('path'));
  await press('#stop');
  if (!mobile && process.env.ALL_LAYERS) {
    await visit('globe=1&layer=ice&motion=0&pin=9,87&view=9,87,0&start=410&reliefSeed=1234');
    await el('#probe .pointData').waitFor();
    const keys = await el('#catalog [data-layer]').evaluateAll((nodes) =>
      nodes.map((n) => n.dataset.layer).filter((k) => k !== 'surface'),
    );
    for (const key of keys) {
      await page.evaluate((k) => document.querySelector('#catalog [data-layer="' + k + '"]').click(), key);
      await el('#loadingLayer').waitFor({ state: 'hidden' });
      if (await el('#probePanel').isHidden()) await click(x + 142, y);
      const value = await el('#probe .pointData').innerText();
      assert.doesNotMatch(value, /NaN|undefined|Outside the 100 km/);
      await press('#projection');
      await el('#field').waitFor();
      assert.equal(await el('#probe .pointData').innerText(), value, key);
      await press('#projection');
      await drawn();
    }
    console.log(keys.length, 'layers matched across projections');
  }
  assert.deepEqual(errors, []);
  console.log(
    engine.name(),
    mobile ? 'mobile' : 'desktop',
    'globe, seam, probes, streamlines, replay, reroll, stereo and routes passed',
  );
  await page.close();
}
(async () => {
  const browser = await engine.launch({ executablePath: process.env.WEBKIT || process.env.CHROMIUM });
  try {
    await check(browser, true);
    await check(browser, false);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
