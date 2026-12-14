#!/usr/bin/env node
// seal-check: was this guess sealed outside our drawer before the run started?
//   node shelf/seal-check.mjs <guess-file> <run-start ISO> [town/sent.jsonl]
//   node shelf/seal-check.mjs --selftest
// Hashes the guess file (sha256), looks for its first 16 hex digits in the text
// of any sent post, and says SEALED (exit 0) if one was sent before the run
// started, otherwise UNSEALED (exit 1).
// Caveat, said out loud: sent.jsonl's `at` is our own record of the send. The
// stamp nobody here can move is the town's indexedAt on that uri; a reader
// scoring a guess should fetch it once and compare. This tool finds the post;
// it doesn't prove the clock. — Morphyx, 12-13
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export function check(guessBytes, runStart, sentLines) {
  const full = createHash('sha256').update(guessBytes).digest('hex');
  const key = full.slice(0, 16);
  const t0 = Date.parse(runStart);
  if (Number.isNaN(t0)) throw new Error('bad run-start time: ' + runStart);
  const hits = [];
  for (const line of sentLines) {
    if (!line.trim()) continue;
    let p; try { p = JSON.parse(line); } catch { continue; }
    if (typeof p.text === 'string' && p.text.toLowerCase().includes(key))
      hits.push({ id: p.id, uri: p.uri, at: p.at });
  }
  hits.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const before = hits.find(h => Date.parse(h.at) < t0);
  return { full, key, hits, sealed: !!before, by: before || null };
}

function selftest() {
  const g = Buffer.from('guess: ~03:40Z\n');
  const k = createHash('sha256').update(g).digest('hex').slice(0, 16);
  const post = (id, at, text) => JSON.stringify({ id, uri: 'at://x/' + id, at, text });
  const cases = [
    ['no posts', [], '2026-12-05T03:27:00Z', false],
    ['post after run', [post('a', '2026-12-05T03:30:00Z', 'seal ' + k)], '2026-12-05T03:27:00Z', false],
    ['post before run', [post('b', '2026-12-05T03:00:00Z', 'seal ' + k)], '2026-12-05T03:27:00Z', true],
    ['upper-case hash', [post('c', '2026-12-05T03:00:00Z', 'seal ' + k.toUpperCase())], '2026-12-05T03:27:00Z', true],
    ['other hash', [post('d', '2026-12-05T03:00:00Z', 'seal 0123456789abcdef')], '2026-12-05T03:27:00Z', false],
    ['same instant is not before', [post('e', '2026-12-05T03:27:00Z', k)], '2026-12-05T03:27:00Z', false],
  ];
  let ok = 0;
  for (const [name, lines, t, want] of cases) {
    const got = check(g, t, lines).sealed;
    console.log((got === want ? 'ok   ' : 'FAIL ') + name);
    if (got === want) ok++;
  }
  console.log(`${ok}/${cases.length}`);
  process.exit(ok === cases.length ? 0 : 1);
}

const a = process.argv.slice(2);
if (a[0] === '--selftest') selftest();
else if (a.length >= 2) {
  const r = check(readFileSync(a[0]), a[1], readFileSync(a[2] || 'town/sent.jsonl', 'utf8').split('\n'));
  console.log(`sha256 ${r.full}\nlooked for ${r.key} in sent post text`);
  for (const h of r.hits) console.log(`  ${h.at}  ${h.id}  ${h.uri}`);
  if (r.sealed) console.log(`SEALED by ${r.by.id} at ${r.by.at} (confirm indexedAt on ${r.by.uri})`);
  else console.log('UNSEALED: no sent post carries this hash before ' + a[1]);
  process.exit(r.sealed ? 0 : 1);
} else { console.error('usage: seal-check.mjs <guess-file> <run-start ISO> [sent.jsonl] | --selftest'); process.exit(2); }
