// Page plc.directory/export from a timestamp, stop at the first op marked nullified or at a time cap.
// usage: node page.mjs <after-iso> <minutes>   -> progress.jsonl, hits.jsonl
import fs from 'node:fs';
let after = process.argv[2]; const cap = Date.now() + (+process.argv[3] || 10) * 60e3;
let pages = 0, ops = 0;
while (Date.now() < cap) {
  const r = await fetch(`https://plc.directory/export?count=1000&after=${encodeURIComponent(after)}`);
  if (r.status === 429) { await new Promise(s => setTimeout(s, 10e3)); continue; }
  if (!r.ok) { fs.appendFileSync('progress.jsonl', JSON.stringify({ err: r.status, after }) + '\n'); break; }
  const lines = (await r.text()).trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
  if (!lines.length) break;
  pages++; ops += lines.length;
  const hits = lines.filter(e => e.nullified === true);
  for (const h of hits) fs.appendFileSync('hits.jsonl', JSON.stringify(h) + '\n');
  after = lines.at(-1).createdAt;
  fs.appendFileSync('progress.jsonl', JSON.stringify({ pages, ops, after, hits: hits.length }) + '\n');
  if (hits.length) break;
  await new Promise(s => setTimeout(s, 250));
}
console.log({ pages, ops, after });
