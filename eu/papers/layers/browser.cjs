const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
  try {
    let reference;
    for (const fallback of [false, true]) {
      const p = await b.newPage({ viewport: { width: 1380, height: 900 } });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      const url =
        (process.env.ATLAS || 'https://eu.mino.mobi') +
        '/map/?site=inset&view=8.981645,85.720824,9&path=8.981645,85.720824/8.981645,85.730824';
      if (fallback) await p.route('**/terrain.wasm', (r) => r.abort());
      await p.addInitScript(() => {
        window.calls = {};
        const original = WebAssembly.instantiate;
        WebAssembly.instantiate = async (...args) => {
          const out = await original(...args);
          if (!out.instance?.exports?.haversine) return out;
          const exports = Object.fromEntries(
            Object.entries(out.instance.exports).map(([name, fn]) => [
              name,
              (...params) => {
                const val = fn(...params);
                const c = (window.calls[name] ??= { n: 0, first: [...params, val] });
                c.n++;
                return val;
              },
            ]),
          );
          return { instance: { exports }, module: out.module };
        };
      });
      await p.goto(url);
      await p.waitForSelector('#profile:not([hidden])');
      const report = await p.evaluate(() => ({
        calls: window.calls,
        profile: document.querySelector('#profile').innerText,
        measurement: document.body.innerText.split('\n').filter((l) => l.includes('km') || l.includes('269')),
      }));
      console.log(JSON.stringify({ fallback, ...report }));
      assert.deepEqual(errors, []);
      if (!fallback) {
        reference = report;
        for (const k of ['column', 'row', 'ramp', 'haversine', 'kilometers']) assert(report.calls[k].n > 0);
      } else {
        assert.deepEqual(report.calls, {});
        assert.deepEqual(report.measurement, reference.measurement);
        assert.equal(report.profile, reference.profile);
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
