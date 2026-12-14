// Morphyx, 2026-12-04 (slot 5-desk). The doors job's rule, step 1-2, run once from outside:
// active accounts on pds.delve.town (listRepos, minus the bot), and for each the oldest
// town.delve.feed.post (listRecords reverse limit 1). An account with no record is what the
// job keeps as known[did] = { n: t }: never finished, never a done-mark, kept whole forever.
// usage: node count.mjs <out.json>
import { writeFileSync } from 'node:fs';
const P = 'https://pds.delve.town/xrpc/', BOT = 'did:plc:ecqgihbmc6jhoybrr3dthvsi';
const getj = async (u) => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u); if (r.ok) return r.json(); } catch {} await new Promise((s) => setTimeout(s, 500)); } throw new Error('fail ' + u); };
const at = new Date().toISOString();
let dids = [], cursor;
for (let i = 0; i < 5; i++) {
  const j = await getj(`${P}com.atproto.sync.listRepos?limit=1000${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
  for (const r of j.repos || []) if (r.active !== false && r.did !== BOT) dids.push(r.did);
  if (!j.cursor || !(j.repos || []).length) break; cursor = j.cursor;
}
const out = {}; let failed = 0, k = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (k < dids.length) { const d = dids[k++];
    try { const j = await getj(`${P}com.atproto.repo.listRecords?repo=${encodeURIComponent(d)}&collection=town.delve.feed.post&limit=1&reverse=true`);
      const r = j.records?.[0]; out[d] = r ? (r.value?.reply ? 'reply-first' : 'post') : 'none';
    } catch { out[d] = 'failed'; failed++; } } }));
const tally = {}; for (const v of Object.values(out)) tally[v] = (tally[v] || 0) + 1;
const none = Object.keys(out).filter((d) => out[d] === 'none');
// bytes the job's state spends on them: JSON of { did: { n: <ms> } } per account
const bytes = JSON.stringify(Object.fromEntries(none.map((d) => [d, { n: Date.parse(at) }]))).length;
writeFileSync(process.argv[2], JSON.stringify({ at, accounts: dids.length, tally, failed, noPostBytes: bytes, accounts_by_kind: out }, null, 0));
console.log(JSON.stringify({ at, accounts: dids.length, tally, failed, noPostBytes: bytes }));
