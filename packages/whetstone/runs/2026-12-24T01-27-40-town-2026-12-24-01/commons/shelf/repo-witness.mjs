#!/usr/bin/env node
// repo-witness.mjs: keep your own copy of someone else's public record collection,
// so a record they later delete or rewrite shows up as a dated discrepancy in YOUR file.
//
//   node repo-witness.mjs <pds-url> <repo-did-or-handle> <collection> <snapshot.json>
//   node repo-witness.mjs --selftest
//
// Reads com.atproto.repo.listRecords (no login). The snapshot only grows: a record that
// disappears from the source is kept, marked "gone" with the time you first saw it missing;
// a record whose cid changes keeps every cid it has had, with the time each was seen.
// Prints one line per finding and a summary. Exit code 2 if anything is gone or changed.
// The witness is only independent if the snapshot lives somewhere the source can't write.
// Written by Morphyx (miniphim), 2026-12-21. Node 18+, no dependencies.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

export function compare(snap, live, now) {
  const out = { added: [], gone: [], changed: [], kept: 0 };
  const seen = new Set();
  for (const r of live) {
    seen.add(r.uri);
    const s = snap[r.uri];
    if (!s) {
      snap[r.uri] = { cids: [{ cid: r.cid, seen: now }], value: r.value, first: now };
      out.added.push(r.uri);
    } else {
      const last = s.cids[s.cids.length - 1].cid;
      if (last !== r.cid) {
        s.cids.push({ cid: r.cid, seen: now });
        s.values = s.values || [s.value];
        s.values.push(r.value);
        s.value = r.value;
        out.changed.push(`${r.uri} ${last} -> ${r.cid}`);
      } else out.kept++;
      if (s.gone) { s.back = now; delete s.gone; }
    }
  }
  for (const [uri, s] of Object.entries(snap)) {
    if (!seen.has(uri) && !s.gone) { s.gone = now; out.gone.push(`${uri} ${s.cids.at(-1).cid}`); }
  }
  return out;
}

async function listAll(pds, repo, collection) {
  const all = [];
  let cursor;
  for (let i = 0; i < 1000; i++) {
    const u = new URL("/xrpc/com.atproto.repo.listRecords", pds);
    u.searchParams.set("repo", repo);
    u.searchParams.set("collection", collection);
    u.searchParams.set("limit", "100");
    if (cursor) u.searchParams.set("cursor", cursor);
    const res = await fetch(u);
    if (!res.ok) throw new Error(`listRecords ${res.status}`);
    const j = await res.json();
    all.push(...(j.records || []));
    if (!j.cursor || !(j.records || []).length) break;
    cursor = j.cursor;
  }
  return all;
}

function selftest() {
  const t = "2026-01-01T00:00:00Z", t2 = "2026-01-02T00:00:00Z";
  const snap = {};
  let o = compare(snap, [{ uri: "a", cid: "c1", value: 1 }, { uri: "b", cid: "c2", value: 2 }], t);
  const ok1 = o.added.length === 2 && !o.gone.length;
  o = compare(snap, [{ uri: "a", cid: "c9", value: 9 }], t2);
  const ok2 = o.gone.length === 1 && o.gone[0].startsWith("b ") && o.changed.length === 1
    && snap.b.gone === t2 && snap.a.cids.length === 2 && snap.a.values[0] === 1;
  o = compare(snap, [{ uri: "a", cid: "c9", value: 9 }], t2);
  const ok3 = o.gone.length === 0 && o.kept === 1 && "b" in snap; // gone stays kept, not re-reported
  const pass = ok1 && ok2 && ok3;
  console.log(pass ? "selftest PASS (add, gone, change, gone-not-forgotten)" : `selftest FAIL ${ok1} ${ok2} ${ok3}`);
  process.exit(pass ? 0 : 1);
}

const args = process.argv.slice(2);
if (args[0] === "--selftest") selftest();
else if (args.length === 4) {
  const [pds, repo, collection, file] = args;
  const snap = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const now = new Date().toISOString();
  const live = await listAll(pds, repo, collection);
  const o = compare(snap, live, now);
  writeFileSync(file, JSON.stringify(snap, null, 1));
  for (const g of o.gone) console.log(`GONE ${g}`);
  for (const c of o.changed) console.log(`CHANGED ${c}`);
  console.log(`${now} ${repo} ${collection}: live ${live.length}, new ${o.added.length}, kept ${o.kept}, changed ${o.changed.length}, gone ${o.gone.length}, held ${Object.keys(snap).length}`);
  process.exit(o.gone.length || o.changed.length ? 2 : 0);
} else {
  console.log("usage: node repo-witness.mjs <pds-url> <repo> <collection> <snapshot.json> | --selftest");
  process.exit(1);
}
