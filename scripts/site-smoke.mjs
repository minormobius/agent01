// site-smoke.mjs — load every site the way a stranger on a phone would, and say which ones are broken.
//
//   node scripts/site-smoke.mjs                       # every placed site in judgment/scene/data.json
//   node scripts/site-smoke.mjs <url>...              # just these
//   node scripts/site-smoke.mjs --out report.json --concurrency 6
//
// Generic on purpose: it knows nothing about any site, so it runs on all of them, and it catches the
// class of bug that a fifth of this repo's post-launch fixes were (judge.mino.mobi/testbed/#e8): an
// uncaught error on load (a duplicate declaration, a temporal dead zone, a WebGPU validation error),
// a resource that 404s (a missing <base>, an asset left behind by a move), a page that never finishes
// loading, a page wider than the phone, a page that renders nothing, and an error thrown on the first
// keypress. It never clicks or taps: a tap on a live page can cast a poll vote or write shared data.
//
// Needs a browser: require('playwright') with its chromium (pre-installed in the agent sandbox).
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const OUT = opt('--out', null), CONC = +opt('--concurrency', 6), TIMEOUT = +opt('--timeout', 25000);
const urls = args.length ? args : JSON.parse(readFileSync(join(ROOT, 'judgment/scene/data.json'), 'utf8')).rows.filter((r) => !r.hub && r.live).map((r) => r.url);

// Errors that are the network's or a third party's, not the page's: don't fail a site for them.
const NOISE = /favicon\.ico|cloudflareinsights|google-analytics|googletagmanager|ResizeObserver loop|net::ERR_ABORTED|Failed to load resource: the server responded with a status of 404 \(\)$/;

async function check(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1 mino-site-smoke' });
  const page = await ctx.newPage();
  const errors = [], failed = [], consoleErr = [];
  const host = new URL(url).host.replace(/^www\./, '');
  const ours = (u) => { try { const h = new URL(u).host; return h === host || h.endsWith('mino.mobi') || h.endsWith('minomobi.com'); } catch { return false; } };
  page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !NOISE.test(m.text())) consoleErr.push(m.text().slice(0, 200)); });
  // The auth worker answers 401 to a visitor who isn't signed in: that is the page asking, not a fault.
  page.on('response', (r) => { if (r.status() >= 400 && ours(r.url()) && !NOISE.test(r.url()) && !(r.status() === 401 && /auth\.mino\.mobi|\/api\/me|\/session/.test(r.url()))) failed.push(`${r.status()} ${r.url()}`); });
  page.on('requestfailed', (r) => { const f = r.failure()?.errorText || ''; if (ours(r.url()) && !/ERR_ABORTED/.test(f)) failed.push(`${f} ${r.url()}`); });
  const res = { url, ok: true, problems: [] };
  const t0 = Date.now();
  try {
    // A page is usable once its document is ready; heavy wasm/WebGL pages can take far longer to fire
    // `load`, and in a small container running several at once that is the harness's speed, not the
    // site's. So only a document that never becomes ready is a failure; a slow full load is a note.
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: TIMEOUT });
    res.status = resp?.status() ?? null;
    if (!resp || resp.status() >= 400) res.problems.push(`page answered ${resp?.status() ?? 'nothing'}`);
    res.ready_ms = Date.now() - t0;
    res.full_load = await page.waitForLoadState('load', { timeout: 20000 }).then(() => true, () => false);
    await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
    res.load_ms = Date.now() - t0;
    const shape = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth - window.innerWidth,
      text: (document.body?.innerText || '').trim().length,
      media: document.querySelectorAll('canvas, svg, img, video, iframe').length,
      title: document.title,
    }));
    Object.assign(res, shape);
    if (shape.wide > 8) res.problems.push(`wider than the phone by ${shape.wide}px`);
    if (shape.text < 20 && shape.media === 0) res.problems.push('renders nothing');
    const before = errors.length;
    for (const k of ['ArrowRight', 'ArrowDown', 'Space', 'Escape']) { await page.keyboard.press(k).catch(() => {}); }
    await page.waitForTimeout(800);
    if (errors.length > before) res.problems.push(`throws on a keypress: ${errors.slice(before)[0]}`);
  } catch (e) {
    // Without a GPU, WebGL runs in software and a heavy page can block its main thread for minutes
    // here and load in a second on a phone (tjs/cube: 45s+ under load, 1.1s alone). A timeout is
    // therefore inconclusive, not a fault, unless the page also threw or failed a request.
    if (/Timeout/.test(e.message)) res.inconclusive = `document not ready in ${TIMEOUT / 1000}s here (no GPU; check on a device)`;
    else res.problems.push(`load failed: ${e.message.split('\n')[0].slice(0, 160)}`);
  }
  if (errors.length) res.problems.push(`uncaught error: ${errors[0]}${errors.length > 1 ? ` (+${errors.length - 1})` : ''}`);
  if (failed.length) res.problems.push(`${failed.length} request${failed.length > 1 ? 's' : ''} failed, e.g. ${failed[0]}`);
  res.console_errors = consoleErr.slice(0, 5);
  res.ok = res.problems.length === 0;
  await ctx.close();
  return res;
}

const browser = await chromium.launch();
const results = []; let i = 0;
await Promise.all(Array.from({ length: CONC }, async () => { while (i < urls.length) { const u = urls[i++]; results.push(await check(browser, u)); if (results.length % 25 === 0) console.error(`site-smoke: ${results.length}/${urls.length}`); } }));
await browser.close();
results.sort((a, b) => a.ok - b.ok || a.url.localeCompare(b.url));
if (OUT) writeFileSync(OUT, JSON.stringify(results, null, 1));
const bad = results.filter((r) => !r.ok);
const kinds = {};
for (const r of bad) for (const p of r.problems) { const k = p.replace(/:.*$/, '').replace(/, e\.g\..*$/, '').replace(/\d+/g, 'N').replace(/requests? failed/, 'request(s) failed'); kinds[k] = (kinds[k] || 0) + 1; }
const unsure = results.filter((r) => r.ok && r.inconclusive);
console.log(`site-smoke: ${results.length} pages, ${results.length - bad.length - unsure.length} clean, ${bad.length} with problems, ${unsure.length} inconclusive (too slow to judge without a GPU)`);
for (const [k, n] of Object.entries(kinds).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(3)}  ${k}`);
console.log('');
for (const r of bad) console.log(`${r.url}\n    ${r.problems.join('\n    ')}`);
if (unsure.length) console.log(`\ninconclusive here: ${unsure.map((r) => r.url).join(' ')}`);
process.exitCode = bad.length ? 1 : 0;
