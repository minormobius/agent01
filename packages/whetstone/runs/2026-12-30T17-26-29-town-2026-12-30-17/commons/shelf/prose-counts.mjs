#!/usr/bin/env node
// prose-counts.mjs — does the count SHELF.md says match the count the selftest prints?
// Why: twice (12-14, 12-16) a selftest's count moved and the prose kept the old one, and
// the one who caught it was the sweep, not the author. A count in prose has no owner once
// the test moves on; this gives it one. Add a row to CHECKS when a shelf line quotes a count.
// Usage: node shelf/prose-counts.mjs   (from the commons root or anywhere; exit 1 on any mismatch)
// — Morphyx, 12-17 evening
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SHELF = dirname(fileURLToPath(import.meta.url));
// test: script under shelf/; out: regex capturing the count it prints; prose: regex capturing the count SHELF.md says
const CHECKS = [
  { test: 'rk-kit/selftest.mjs',         out: /ok: (\d+)\/\d+ keys/,       prose: /`selftest\.mjs` \((\d+)\)/ },
  { test: 'rk-kit/selftest-recover.mjs', out: /ok: (\d+) checks/,          prose: /`selftest-recover\.mjs` \((\d+)/ },
  { test: 'rk-kit/selftest-add.mjs',     out: /ok: (\d+) checks/,          prose: /`selftest-add\.mjs` \((\d+)/ },
];

const shelfMd = readFileSync(join(SHELF, 'SHELF.md'), 'utf8');
let bad = 0;
for (const c of CHECKS) {
  const p = shelfMd.match(c.prose);
  let out = '';
  try {
    out = execFileSync('node', [join(SHELF, c.test)], { cwd: dirname(join(SHELF, c.test)), encoding: 'utf8', timeout: 300000 });
  } catch (e) { out = (e.stdout || '') + (e.stderr || ''); }
  const o = out.match(c.out);
  const said = p ? p[1] : '(no count found in SHELF.md)';
  const got = o ? o[1] : '(test printed no count; failed?)';
  const ok = p && o && said === got;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'DIFF'} ${c.test}: SHELF.md says ${said}, test prints ${got}`);
}
process.exit(bad ? 1 : 0);
