// Start a static server in public/ and pass its origin as the first argument.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:3729';
async function run(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 375, height: 750 } : { width: 1080, height: 700 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status());
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.setDefaultTimeout(50000);
  const el = (s) => page.locator(s);
  const click = (s) => (mobile ? el(s).tap() : el(s).click());
  const ready = async () => {
    await el('#scene[data-ready]').waitFor();
    assert.deepEqual(errors, []);
  };
  const wait = (fn) => page.waitForFunction(fn);
  await page.goto(base + '/map/?view=9,86,1&draw=110&reliefSeed=1234' + (mobile ? '&globe=1' : ''), {
    waitUntil: 'domcontentloaded',
  });
  await el(mobile ? '#globe' : '#map .leaflet-tile-loaded')
    .first()
    .waitFor();
  await click('#walk');
  await click('#drive');
  await el('#drive[aria-pressed=true]').waitFor();
  assert.equal(await el('#walk').getAttribute('aria-pressed'), 'false');
  const map = await el(mobile ? '#globe' : '#map').boundingBox();
  const x = map.x + map.width * 0.51,
    y = map.y + map.height * 0.51;
  if (mobile) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await page.waitForURL('**/surface/**');
  await ready();
  const params = new URL(page.url()).searchParams;
  assert.equal(params.get('drive'), '1');
  assert.equal(params.get('reliefSeed'), '1234');
  assert(await el('#cluster').isVisible());
  console.log('Truck from ' + (mobile ? 'globe' : 'flat map'), page.url());
  const pos = await el('#position').textContent();
  if (mobile) {
    const cdp = await page.context().newCDPSession(page);
    const finger = async (key, id) => {
      const s = '[data-key="' + key + '"]';
      const { x, y, width, height } = await el(s).boundingBox();
      return { x: x + width / 2, y: y + height / 2, id };
    };
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const gas = await finger('KeyW', 0),
      right = await finger('KeyD', 1);
    const direction = await el('#bearing').textContent();
    await touch('touchStart', [gas, right]);
    await wait(() => +document.querySelector('#velocity').textContent >= 25);
    await touch('touchEnd', []);
    await wait(() => !document.querySelector('#pedals .pressed'));
    assert.notEqual(await el('#bearing').textContent(), direction);
    await click('#camera');
  } else {
    await page.keyboard.down('w');
    await wait(() => +document.querySelector('#velocity').textContent >= 45);
    await page.keyboard.up('w');
    await page.keyboard.press('c');
  }
  assert.notEqual(await el('#position').textContent(), pos);
  await el('#camera[aria-pressed=true]').waitFor();
  await click('#camera');
  await el('#camera[aria-pressed=false]').waitFor();
  await click('#restart');
  await ready();
  await wait(() => document.querySelector('#velocity').textContent === '0');
  assert.equal(await el('#position').textContent(), pos);
  if (mobile) await click('#jump');
  else await page.keyboard.press('Space');
  await wait(() => document.querySelector('#jump').textContent === 'Drop');
  await click('#jump');
  await wait(() => document.querySelector('#jump').textContent === 'Hop');
  const point = new URL(await el('#backlink').getAttribute('href'), base).searchParams.get('pin');
  assert(point);
  await click('#dismount');
  await page.waitForURL((u) => !u.searchParams.has('drive'));
  await ready();
  assert(await el('#drive').isVisible());
  assert(!(await el('#cluster').isVisible()));
  const here = new URL(page.url());
  assert.equal(here.searchParams.get('reliefSeed'), '1234');
  for (const [i, k] of ['lat', 'lon'].entries())
    assert(Math.abs(+here.searchParams.get(k) - point.split(',')[i]) < 0.000001);
  await click('#drive');
  await page.waitForURL((u) => u.searchParams.get('drive') === '1');
  await ready();
  assert.deepEqual(errors, []);
  console.log(
    mobile ? 'Touch' : 'Desktop',
    'steer, throttle, camera, restart, hop, drop, map link and dismount OK',
  );
  await page.close();
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
  });
  try {
    for (const mobile of [true, false]) await run(browser, mobile);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
