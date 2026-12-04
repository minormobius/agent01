// Refresh ana/fly/vendor/kata/law.js from kata's branch, byte for byte, and record where it came from.
//   node ana/fly/tools/vendor-law.mjs            fetch claude/kata-lean-track and copy kata/wing4/js/law.js
//   node ana/fly/tools/vendor-law.mjs --check    exit 1 if the copy differs from kata's current file
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const BRANCH = 'claude/kata-lean-track', FROM = 'kata/wing4/js/law.js';
const dir = new URL('../vendor/kata/', import.meta.url);
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 26 });
git('fetch', '-q', '--depth=1', 'origin', BRANCH);
const commit = git('rev-parse', 'FETCH_HEAD').trim(), src = git('show', `FETCH_HEAD:${FROM}`);
const mine = readFileSync(new URL('law.js', dir), 'utf8');
if (process.argv.includes('--check')) {
  console.log(src === mine ? `law.js matches kata's at ${commit.slice(0, 12)}` : `law.js differs from kata's at ${commit.slice(0, 12)}: re-vendor`);
  process.exit(src === mine ? 0 : 1);
}
writeFileSync(new URL('law.js', dir), src);
const sha256 = createHash('sha256').update(src).digest('hex');
writeFileSync(new URL('SOURCE.json', dir), JSON.stringify({ file: 'law.js', from: FROM, branch: BRANCH, commit, sha256,
  note: "kata's generated W2 lift and drag law, byte for byte. Refresh with node ana/fly/tools/vendor-law.mjs; never edit the copy." }, null, 2) + '\n');
console.log(`${src === mine ? 'unchanged' : 'updated'}: law.js from ${BRANCH} ${commit.slice(0, 12)}`);
