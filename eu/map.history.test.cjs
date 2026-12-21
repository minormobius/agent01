// Run with a local server for public/. Optional first argument is a deployed origin.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const origin = process.argv[2] || 'http://127.0.0.1:8126';
async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 375, height: 667 } : { width: 1280, height: 800 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(18000);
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
  async function ready() {
    await page.waitForFunction(
      () =>
        document.querySelector('#todayIce').textContent &&
        getComputedStyle(document.querySelector('#waterHistory')).visibility !== 'hidden' &&
        document.querySelector('#loadingLayer').hidden,
    );
    await el('#field').waitFor();
  }
  async function copy() {
    await page.evaluate(() => (window.shared = null));
    await press('#share');
    await page.waitForFunction(() => window.shared);
    return new URL(await page.evaluate(() => window.shared));
  }
  await page.goto(origin + '/map/');
  await press('#historyHome');
  await ready();
  const bounds = await el('#map').boundingBox();
  const seed = await el('#reliefSeed').inputValue();
  assert.equal(await el('#draw').inputValue(), '110');
  assert.equal(await el('#draw option').count(), 540);
  assert(await el('#historyBack').isDisabled());
  await press('#reroll');
  await ready();
  const draw = await el('#draw').inputValue();
  assert.notEqual(draw, '110');
  await press('#historyBack');
  await ready();
  assert.equal(await el('#draw').inputValue(), '110');
  await press('#historyForward');
  await ready();
  assert.equal(await el('#draw').inputValue(), draw);
  await press('#historyBack');
  await ready();
  const chart = await el('#waterArea').getAttribute('d');
  await press('#rerollRelief');
  await ready();
  assert.equal(await el('#waterArea').getAttribute('d'), chart);
  assert.notEqual(await el('#reliefSeed').inputValue(), seed);
  assert(await el('#historyForward').isDisabled());
  await press('#revertHistory');
  await ready();
  assert.equal(await el('#reliefSeed').inputValue(), seed);
  await el('#history-water').evaluate((e) => {
    e.value = 7.6;
    e.dispatchEvent(new Event('input'));
    e.dispatchEvent(new Event('change'));
  });
  await ready();
  assert.notEqual(await el('#waterArea').getAttribute('d'), chart);
  assert(await el('#historyNotice').isVisible());
  await el('#onset').selectOption('3.5');
  await ready();
  assert.equal(await el('#history-water').inputValue(), '7.6');
  await press('#reroll');
  await ready();
  assert.equal(await el('#onset').inputValue(), '3.5');
  assert(await el('#revertHistory').isDisabled());
  await press('#resetHistory');
  await ready();
  assert.deepEqual(await el('#map').boundingBox(), bounds);
  assert.equal(await el('#waterArea').getAttribute('d'), chart);
  assert(await el('#controls').evaluate((e) => e.scrollWidth <= e.clientWidth + 1));
  await page.goto(
    origin + '/map/?layer=heat&edit=1&level=bed&t=2000&motion=0&pin=9,87&view=9,87,4&water=7.6',
  );
  await ready();
  if (mobile) {
    const tray = await el('#controls').boundingBox();
    const bar = await el('#historyBar').boundingBox();
    assert(Math.abs(bar.y - tray.y - 8) < 3, 'Pin readings shifted the editor');
  }
  const before = await copy();
  await press('#rerollRelief');
  await ready();
  const reading = await el('#probe .pointData').textContent();
  const url = await copy();
  const q = url.searchParams;
  for (const k of ['draw', 'onset', 'level', 'motion', 't', 'view', 'pin', 'layer', 'water', 'edit']) {
    assert(q.has(k), k);
    assert.equal(q.get(k), before.searchParams.get(k), k);
  }
  assert.equal(q.get('reliefSeed'), await el('#reliefSeed').inputValue());
  const ocean = new URL(await el('#probe a[href^="/ocean/"]').getAttribute('href'), origin);
  assert.equal(ocean.searchParams.get('seed'), q.get('reliefSeed'));
  assert.equal(ocean.searchParams.get('water'), '7.6');
  await page.goto(url.href);
  await ready();
  assert.equal(await el('#probe .pointData').textContent(), reading);
  assert(await el('#historyPanel').isVisible());
  await page.goto(origin + '/map/?layer=motion&pin=9,87&draw=110&reliefSeed=1234&start=410');
  await ready();
  const ice = await el('#probe a[href^="/ice/"]').getAttribute('href');
  const walk = await el('#probe a[href^="/surface/"]').first().getAttribute('href');
  for (const href of [ice, walk]) {
    assert.equal(new URL(href, origin).searchParams.get('reliefSeed'), '1234');
    assert.equal(new URL(href, origin).searchParams.get('start'), '410');
  }
  await page.goto(origin + ice);
  await el('#customHistory').waitFor();
  assert(await el('#walk').evaluate((a) => new URL(a.href).searchParams.get('reliefSeed') === '1234'));
  await page.goto(origin + '/map/?edit=1&water=3&bound=90&radio=.25&start=180');
  await ready();
  assert.match(await el('#historyNotice').textContent(), /1 km/);
  assert(await el('#historyBack').isDisabled());
  assert.equal(await el('#waterArea').getAttribute('d'), chart);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    mobile ? 'Mobile' : 'Desktop',
    'history editor, linked models, sharing, undo and recovery passed',
  );
}
(async () => {
  const engine = process.env.WEBKIT ? webkit : chromium;
  const browser = await engine.launch({ executablePath: process.env.WEBKIT || process.env.CHROMIUM });
  try {
    await check(browser, true);
    await check(browser, false);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
