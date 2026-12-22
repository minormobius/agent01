// Serve the Atlas public directory, then pass its origin as the first argument.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = process.argv[2] || 'http://127.0.0.1:4321';
const study = origin + '/vent/sea/';
async function test(browser, width) {
  const mobile = width < 500;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 812 : 950 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.url().startsWith(study) && r.status() >= 400) errors.push(r.url());
  });
  const read = (id) => page.locator('#' + id).textContent();
  const click = (sel) => (mobile ? page.tap(sel) : page.click(sel));
  const inside = async () => {
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
  };
  const ready = async () => {
    await page.waitForSelector('#wait[hidden]', { state: 'attached' });
    await inside();
  };
  await page.goto(study);
  await page.waitForFunction(() => document.querySelector('#outlet').options.length === 96);
  await inside();
  assert.equal(await page.inputValue('#outlet'), '19');
  assert.match(await read('place'), /B04/);
  if (!mobile) {
    await click('#dive');
    await page.waitForSelector('#view[open] #sea', { timeout: 8000 });
    await click('#next');
    assert.match(await read('place'), /B05/);
    await click('#close');
    await click('#all');
    await page.waitForSelector('#census', { timeout: 45000 });
    await click('#shut');
  }
  await click('#different');
  await page.locator('#year').fill('221');
  await page.selectOption('#outlet', '36');
  await page.waitForFunction(() => document.querySelector('#openFlow').href.includes('year=221'));
  await click('#openFlow');
  await ready();
  assert.equal(await page.inputValue('#source'), '36');
  assert.match(page.url(), /field=194&year=221&site=C05/);
  await click('#return');
  await page.waitForFunction(() => document.querySelector('#outlet').value === '36');
  assert.equal(await read('yr'), '221');
  await click('#reset');
  await click('[data-section="flow"]');
  await ready();
  assert.equal(await read('left'), '69.8%');
  assert.equal(await read('with'), '33.4%');
  assert.equal(await read('without'), '86.4%');
  await click('#restart');
  await click('#play');
  await page.waitForFunction(() => document.querySelector('#clock').value !== '00:00');
  await page.locator('#time').fill('24');
  assert.equal(await read('left'), '33.4%');
  await click('#off');
  assert.equal(await read('left'), '86.4%');
  await page.selectOption('#speed', 'fast');
  await ready();
  assert.equal(await read('left'), '0.4%');
  if (!mobile) {
    const file = page.waitForEvent('download');
    await click('#csv');
    const download = await file;
    const content = require('node:fs').readFileSync(await download.path(), 'utf8');
    assert.equal(content.trim().split('\n').length, 195);
  }
  await click('#reset');
  await ready();
  assert.equal(await read('left'), '69.8%');
  // Tap an actual vent in the central portion visible on a phone.
  const pt = await page.evaluate(async () => {
    const { run } = await import('/vent/sea/case.mjs');
    const site = run().R.sites[36],
      box = document.querySelector('#dots').getBoundingClientRect();
    return [box.x + box.width * (0.5 + site.x / 600), box.y + box.height * (0.5 + site.z / 200)];
  });
  if (mobile) await page.touchscreen.tap(...pt);
  else await page.mouse.click(...pt);
  await ready();
  assert.equal(await page.inputValue('#source'), '36');
  await page.reload();
  await ready();
  assert.equal(await page.inputValue('#source'), '36');
  await click('[data-section="tubes"]');
  await page.waitForSelector('.big');
  assert.deepEqual(await page.locator('.big').allTextContents(), ['6 forks', '7 forks', '7 forks', '1 fork']);
  await page.selectOption('#site', 'A01');
  await page.waitForFunction(() => document.querySelector('#key').textContent === 'Living tissue');
  assert.equal(await page.locator('.big').first().textContent(), '3 forks');
  await inside();
  await click('[data-section="range"]');
  await page.waitForFunction(() => document.querySelector('#total').textContent === '1,480.45 t');
  await click('#presets button:first-child');
  assert.notEqual(await read('total'), '1,480.45 t');
  await inside();
  console.log(
    width,
    'px: reef, outlet and year transfer, tracer, paired flow, tube forks and feeding presets passed',
  );
  await page.close();
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    for (const w of [1400, 375]) await test(browser, w);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
