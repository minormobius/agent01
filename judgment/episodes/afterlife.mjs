// afterlife.mjs — who else linked to each site on Bluesky, and when: word of mouth after launch.
//
//   node afterlife.mjs <OUT>   # reads ../scene/data.json; writes <OUT>/afterlife.json and afterlife.txt
//
// Source: Constellation (constellation.microcosm.blue), a public index of every link in every ATProto
// record since January 2025. It matches a URL exactly, so each site is asked for under every form it
// could be posted as (http/https, trailing slash or not, mino.mobi or minomobi.com, www, each alias).
// Every link is a real post by a real account; the record key is a TID, which carries its creation
// time. The person's own posts are set aside; norvid-studies' are counted separately from everyone
// else's. What this measures is sharing, not use: someone thought the site worth a post.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2];
const HERE = new URL('.', import.meta.url).pathname;
const SCENE = JSON.parse(readFileSync(join(HERE, '..', 'scene', 'data.json'), 'utf8'));
const API = 'https://constellation.microcosm.blue';
const PERSON = 'did:plc:7zre4plmd5jllccww575j6sb'; // minormobius.bsky.social
const NORVID = 'did:plc:mssgex5rqek4wc66wgvzztbc'; // norvid-studies.bsky.social
const DAY = 864e5;

// TID: 13 chars of sortable base32; the top 53 bits after the sign bit are microseconds since 1970.
const B32 = '234567abcdefghijklmnopqrstuvwxyz';
const tidTime = (k) => { if (!/^[2-7a-z]{13}$/.test(k)) return null; let n = 0n; for (const c of k) n = n * 32n + BigInt(B32.indexOf(c)); return Number((n >> 10n) / 1000n); };

function forms(u) {
  const out = new Set();
  let x; try { x = new URL(u.startsWith('http') ? u : 'https://' + u); } catch { return []; }
  const hosts = new Set([x.host]);
  for (const h of [...hosts]) { if (h.endsWith('mino.mobi')) hosts.add(h.replace(/mino\.mobi$/, 'minomobi.com')); if (h.endsWith('minomobi.com')) hosts.add(h.replace(/minomobi\.com$/, 'mino.mobi')); }
  for (const h of [...hosts]) if (!h.startsWith('www.') && h.split('.').length === 2) hosts.add('www.' + h);
  const p = x.pathname.replace(/index\.html$/, '').replace(/\/+$/, '');
  for (const h of hosts) for (const proto of ['https://', 'http://']) { out.add(proto + h + p); out.add(proto + h + p + '/'); if (p) out.add(proto + h + p + '/index.html'); }
  return [...out];
}

async function get(path, params, tries = 4) {
  const url = API + path + '?' + new URLSearchParams(params);
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'judge-afterlife (research; low rate)' } }); if (r.ok) return r.json(); if (r.status === 404) return null; } catch { /* retry */ }
    await new Promise((res) => setTimeout(res, 1000 * 2 ** i));
  }
  return null;
}

async function linksTo(target) {
  const all = await get('/links/all', { target });
  const paths = Object.keys(all?.links?.['app.bsky.feed.post'] || {});
  const recs = [];
  for (const path of paths) {
    let cursor;
    do {
      const page = await get('/links', { target, collection: 'app.bsky.feed.post', path, limit: '100', ...(cursor ? { cursor } : {}) });
      if (!page) break;
      for (const l of page.linking_records || []) recs.push({ did: l.did, rkey: l.rkey, path });
      cursor = page.cursor;
    } while (cursor);
  }
  return recs;
}

const sites = SCENE.rows.filter((r) => !r.hub && r.first_post >= '2026-02');
const out = [];
let i = 0;
async function worker() {
  while (i < sites.length) {
    const r = sites[i++];
    const targets = new Set([...forms(r.url), ...(r.aliases || []).flatMap(forms)]);
    const seen = new Map();
    for (const t of targets) for (const l of await linksTo(t)) seen.set(l.did + '/' + l.rkey, l);
    const recs = [...seen.values()].map((l) => ({ ...l, t: tidTime(l.rkey) }));
    const launch = Date.parse(r.first_post);
    const others = recs.filter((l) => l.did !== PERSON && l.did !== NORVID);
    const late = others.filter((l) => l.t && l.t - launch > 30 * DAY);
    out.push({
      key: r.key, launch: r.first_post,
      person_links: recs.filter((l) => l.did === PERSON).length,
      norvid_links: recs.filter((l) => l.did === NORVID).length,
      other_links: others.length,
      other_accounts: new Set(others.map((l) => l.did)).size,
      other_accounts_late: new Set(late.map((l) => l.did)).size, // linked more than 30 days after launch
      last_other_link: others.map((l) => l.t).filter(Boolean).sort((a, b) => b - a)[0] ? new Date(others.map((l) => l.t).filter(Boolean).sort((a, b) => b - a)[0]).toISOString().slice(0, 10) : null,
      before_launch: others.filter((l) => l.t && l.t < launch - DAY).length, // a sanity check: should be ~0
    });
    if (out.length % 50 === 0) console.error(`afterlife: ${out.length}/${sites.length}`);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
out.sort((a, b) => b.other_accounts - a.other_accounts);
writeFileSync(join(OUT, 'afterlife.json'), JSON.stringify(out, null, 1));
const n = (f) => out.filter(f).length;
const L = [
  `afterlife: ${out.length} sites; linked by the person ${n((r) => r.person_links)}, by norvid-studies ${n((r) => r.norvid_links)}, by anyone else ${n((r) => r.other_accounts)} (late, 30+ days after launch: ${n((r) => r.other_accounts_late)})`,
  `links from anyone else: ${out.reduce((s, r) => s + r.other_links, 0)} posts; dated before launch (should be ~0): ${out.reduce((s, r) => s + r.before_launch, 0)}`,
  'most linked by others (accounts, of which late):',
  ...out.slice(0, 25).map((r) => `  ${String(r.other_accounts).padStart(3)} (${r.other_accounts_late} late)  ${r.key}  last ${r.last_other_link}`),
];
writeFileSync(join(OUT, 'afterlife.txt'), L.join('\n') + '\n');
console.log(L.join('\n'));
