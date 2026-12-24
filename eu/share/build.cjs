// Offline renderer. CSS, fonts, images, map tiles, modules and paper pages all come from this checkout.
const { chromium } = require('playwright');
const { mkdirSync, writeFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const root = resolve(__dirname, '../public');
const write = join(root, 'share');
const origin = 'http://localhost:4000';
const { cards, sync } = require('./metadata.cjs');
const assets =
  `<canvas id="back" width="1080" height="540"></canvas>
  <canvas id="trails" width="1440" height="720"></canvas>
  <canvas id="field" width="540" height="270"></canvas>` +
  'legend scale low high grid cross empty ramp min max'
    .split(' ')
    .map((id) => '<i id="' + id + '"></i>')
    .join('');
async function render(browser, key) {
  const { heading: title, caption } = cards[key];
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const path = decodeURIComponent(url.pathname);
    if (path === '/card')
      return route.fulfill({
        contentType: 'text/html',
        body:
          '<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/base.css"></head><body><div hidden>' +
          assets +
          '</div><main></main></body></html>',
      });
    const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + '/')) return route.abort();
    return route.fulfill({ path: file });
  });
  try {
    if (key === 'swim' || key === 'mouth') {
      await page.goto(origin + '/vent/sea/neighborhoods/swim/?site=B04' + (key==='mouth'?'&mouth=1&weather=swift&day=1095&form=web':''));
      await page.waitForSelector('#macro:enabled', {timeout:60000});
      await page.addStyleTag({ content: 'main > :not(#sea) {display:none !important}' });
    } else if (key === 'neighborhoods') {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(origin + '/vent/sea/neighborhoods/');
      await page.waitForSelector('body[data-ready]');
      await page.evaluate(async () => {
        await document.fonts.ready;
        const region = document.querySelector('#map1');
        const square = document.createElement('canvas');
        square.width = square.height = 500;
        square.getContext('2d').drawImage(region,190,36,500,500,0,0,500,500);
        document.body.replaceChildren(document.createElement('main'));
        document.querySelector('main').append(region);
        window.ring = square.toDataURL('image/jpeg', 0.94);
      });
      const jpg = await page.evaluate(() => window.ring.split(',')[1]);
      writeFileSync(join(root, 'vent/sea/neighborhoods/preview.jpg'),Buffer.from(jpg, 'base64'));
    } else if (key === 'surface') {
      await page.goto(origin + '/surface/?h=252&p=-4&fov=55');
      await page.waitForSelector('#scene[data-ready][data-weather="ready"]');
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      await page.addStyleTag({ content: 'body > :not(#scene):not(#card){display:none!important;}' });
    } else await page.goto(origin + '/card');
    await page.addStyleTag({ path: join(__dirname, 'card.css') });
    await page.addScriptTag({ path: join(__dirname, 'art.js') });
    await page.evaluate(
      async ({ key, title, caption }) => {
        document.body.className = key;
        document.body.insertAdjacentHTML(
          'beforeend',
          '<section id="card"><div class="brand"><img src="/mark.svg">Europa Atlas</div><h1>' +
            title +
            '</h1><footer>' +
            caption +
            '</footer></section>',
        );
        await document.querySelector('.brand img').decode();
        await document.fonts.ready;
        if (key !== 'neighborhoods' && key !== 'swim' && key !== 'mouth') await art(key);
        await document.fonts.ready;
      },
      { key, title, caption },
    );
    if (errors.length) throw errors[0];
    const data = await page.screenshot({ path: join(write, key + '.jpg'), type: 'jpeg', quality: 93 });
    if (key === 'living') {
      await page.screenshot({
        path: join(root, 'vent/preview.jpg'), type: 'jpeg', quality: 95,
        clip: { x: 590, y: 35, width: 560, height: 560 },
      });
    }
    if (key === 'sea') {
      await page.screenshot({
        path: join(root, 'vent/sea/preview.jpg'), type: 'jpeg', quality: 93,
        clip: { x: 675, y: 82, width: 460, height: 460 },
      });
    }
    if (key === 'ice' || key === 'frost') {
      const preview = await page.evaluate(() => {
        const c = document.createElement('canvas');
        c.width = c.height = 430;
        c.getContext('2d').drawImage(document.querySelector('main canvas'), 260, 355, 580, 580, 0, 0, 430, 430);
        return c.toDataURL('image/jpeg', 0.93).split(',')[1];
      });
      writeFileSync(join(root, key + '/preview.jpg'), Buffer.from(preview, 'base64'));
    }
    if (key === 'descent') {
      const preview = await page.evaluate(() => {
        const c = document.createElement('canvas');
        c.width = c.height = 460;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#06171e';
        ctx.fillRect(0, 0, 460, 460);
        ctx.drawImage(document.querySelector('main canvas'), 0, 0, 460, 460);
        return c.toDataURL('image/jpeg', 0.95).split(',')[1];
      });
      writeFileSync(join(root, 'vent/descent/preview.jpg'), Buffer.from(preview, 'base64'));
    }
    sync(key, true);
    console.log(key, data.length);
  } finally {
    await page.close();
  }
}
(async () => {
  mkdirSync(write, { recursive: true });
  const executablePath = process.env.CHROMIUM || '/usr/bin/chromium';
  const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });
  try {
    const names = process.argv.slice(2);
    for (const key of names.length ? names : Object.keys(cards)) await render(browser, key);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
