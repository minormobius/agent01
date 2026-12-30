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
  // Text and icons can receive a long press even while another finger steers.
  const scale = await page.evaluate(() => visualViewport.scale);
  assert(
    await page.evaluate(() =>
      ['#scene', '#velocity', '#jump', '#camera svg'].every((selector) => {
        const node = document.querySelector(selector);
        const style = getComputedStyle(node);
        return (
          style.userSelect === 'none' &&
          style.touchAction === 'none' &&
          ['selectstart', 'contextmenu', 'dblclick'].every(
            (type) => !node.dispatchEvent(new Event(type, { bubbles: true, cancelable: true })),
          )
        );
      }),
    ),
  );
  await el('#velocity').dblclick();
  assert(await page.evaluate(() => getSelection().isCollapsed));
  if (mobile) {
    const cdp = await page.context().newCDPSession(page);
    const finger = (box, id, u, v) => ({ x: box.x + box.width * u, y: box.y + box.height * v, id });
    const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const value = async (id) => Number(await el(id).getAttribute('aria-valuenow'));
    const stick = await el('#steer').boundingBox(),
      rail = await el('#rail').boundingBox();
    const speed = await el('#velocity').boundingBox();
    await touch('touchStart', [finger(speed, 1, 0.5, 0.5)]);
    await page.waitForTimeout(700);
    await touch('touchEnd', []);
    await el('#velocity').tap();
    await el('#velocity').tap();
    assert(await page.evaluate(() => getSelection().isCollapsed));
    assert.equal(await page.evaluate(() => visualViewport.scale), scale);
    const direction = await el('#bearing').textContent();
    await touch('touchStart', [finger(stick, 1, 0.5, 0.5), finger(rail, 2, 0.5, 0.72)]);
    await touch('touchMove', [finger(stick, 1, 0.71, 0.53), finger(rail, 2, 0.5, 0.33)]);
    await wait(() => +document.querySelector('#velocity').textContent >= 25);
    const power = await value('#throttle');
    assert(power >= 48 && power <= 52);
    assert((await value('#steer')) > 20 && (await value('#steer')) < 80);
    assert.notEqual(await el('#bearing').textContent(), direction);
    await touch('touchEnd', []);
    await wait(() => !document.querySelector('#pedals .pressed'));
    assert.equal(await value('#steer'), 0);
    assert.equal(await value('#throttle'), power);
    await touch('touchStart', [finger(rail, 2, 0.5, 0.72)]);
    await touch('touchEnd', []);
    await wait(() => document.querySelector('#velocity').textContent === '0');
    assert.equal(await value('#throttle'), 0);
    await touch('touchStart', [finger(rail, 2, 0.5, 1)]);
    assert((await value('#throttle')) < -90);
    await touch('touchEnd', []);
    assert.equal(await value('#throttle'), 0);
    // Leaving the hit targets should not drop either thumb. An OS
    // interruption, on the other hand, should release both controls.
    await touch('touchStart', [finger(stick, 1, 0.4, 0.5), finger(rail, 2, 0.5, 0.5)]);
    await touch('touchMove', [finger(stick, 1, 1.3, 0.5), finger(rail, 2, 0.5, -0.15)]);
    assert.equal(await value('#throttle'), 100);
    assert.equal(await value('#steer'), 100);
    await touch('touchCancel', []);
    await wait(() => !document.querySelector('#pedals .pressed'));
    assert.equal(await value('#throttle'), 0);
    assert.equal(await value('#steer'), 0);
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [844, 390],
      [375, 750],
    ]) {
      await page.setViewportSize({ width, height });
      const boxes = await page.evaluate(() =>
        ['steer', 'throttle', 'cluster', 'rideTools'].map((id) =>
          document.getElementById(id).getBoundingClientRect().toJSON(),
        ),
      );
      for (const [i, b] of boxes.entries()) {
        assert(b.width > 0 && b.left >= 0 && b.right <= width && b.top >= 0 && b.bottom <= height);
        for (const a of boxes.slice(0, i))
          assert(
            a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top,
            'overlap at ' + width + 'x' + height,
          );
      }
    }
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
