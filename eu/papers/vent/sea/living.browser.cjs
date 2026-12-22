// Run against a local copy of public or pass a deployed Atlas origin.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = process.argv[2] || 'http://127.0.0.1:4321';
async function check(browser, width) {
  const mobile = width < 500;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 812 : 950 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const issues = [];
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('response', (r) => {
    if (r.url().startsWith(origin + '/vent') && r.status() >= 400) issues.push([r.status(), r.url()]);
  });
  const click = (s) => (mobile ? page.tap(s) : page.click(s));
  const read = (s) => page.locator(s).innerText();
  const current = async () => {
    await page.waitForFunction(() => document.querySelector('#play')?.disabled === false);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  await page.goto(origin + '/vent/');
  await current();
  assert.equal(await read('#height'), '35.1 mm');
  await click('#steps button:first-child');
  assert.equal(await read('#height'), '9.0 mm');
  await click('#play');
  await page.waitForFunction(() => document.querySelector('#day').innerText !== 'Day 0');
  await click('#play');
  await click('#steps button:text("Fork")');
  assert.equal(await read('#day'), 'Day 306');
  await click('#bore');
  assert.equal(await read('#bore'), 'Show wall');
  await page.selectOption('#site', 'E02');
  assert.equal(await read('#height'), '23.3 mm');
  await click('#steps button:text("Fuse")');
  assert.equal(await read('#day'), 'Day 364');
  await click('#compare');
  await page.waitForSelector('.big');
  assert.equal(await page.inputValue('#site'), 'E02');
  assert.equal(await read('#data3 .big'), '3 forks');
  await page.selectOption('#seed', '8895');
  await page.waitForFunction(() => document.querySelector('#key').textContent === 'Living tissue');
  await click('#returnTube');
  await current();
  const height = await read('#height');
  assert.match(await read('#identity'), /8895/);
  await click('[data-section="sea"]');
  await page.waitForFunction(() => document.querySelector('#outlet').options.length === 96);
  assert.equal(await page.inputValue('#outlet'), '65');
  assert.equal(await read('#size'), height + ' · Seed 8895');
  const bare = await page
    .locator('#outlet option')
    .evaluateAll((os) => os.find((o) => o.textContent.includes('Bare')).value);
  await page.selectOption('#outlet', bare);
  await click('#grow');
  await page.waitForFunction(() => document.querySelector('#status').innerText === 'Bare outlet');
  assert(await page.isDisabled('#play'));
  assert(await page.isHidden('[data-section="tubes"]'));
  await click('[data-section="archive"]');
  await page.waitForSelector('.record article section');
  assert.equal(await page.locator('.record article section').count(), 6);
  assert.deepEqual(issues, []);
  console.log(
    width,
    'px: starter, growth, fork, fusion, paired inlet, transferred seed and height, bare mineral and archive passed.',
  );
  await page.close();
}
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    for (const w of [1380, 375]) await check(b, w);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
