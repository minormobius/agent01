/* publish.mjs: put rxiv/mirror/'s records and blobs to the author's repository.

     node rxiv/tools/publish.mjs [rkey …]            dry run: what is on the PDS already, what would be written
     node rxiv/tools/publish.mjs --apply [rkey …]    upload the blobs, write the versions, then the papers

   Needs RXIV_HANDLE and RXIV_APP_PASSWORD (an app password of the account papers.json names as `repo`). Refuses to
   write to any other account. Runs in .github/workflows/rxiv-publish.yml, by hand only.

   Guards:
     - every CID the PDS returns (each blob's, each record's) must equal the mirror's, or it stops: the mirror is
       what was reviewed, and the network must hold exactly that;
     - a version already on the PDS with a different CID is never overwritten: versions are immutable, so a change
       is a new version in papers.json;
     - a record already there with the same CID is skipped.

   DANGER ZONE: writes public records to a PDS. They are replicated by the firehose; deleting one later does not
   unpublish it. */

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { blobCid } from "../js/cid.js";

const HERE = dirname(new URL(import.meta.url).pathname);
const MIRROR = join(HERE, "..", "mirror");
const NS = "com.minomobi.rxiv";
const APPLY = process.argv.includes("--apply");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const idx = JSON.parse(readFileSync(join(MIRROR, "index.json"), "utf8"));
const papers = idx.papers.filter((p) => !only.length || only.includes(p.rkey));
if (!papers.length) { console.error(`no such paper: ${only.join(", ")} (have ${idx.papers.map((p) => p.rkey).join(", ")})`); process.exit(1); }

const j = async (r) => { const t = await r.text(); try { return JSON.parse(t); } catch { return { raw: t }; } };
async function resolvePds(did) {
  const doc = await (await fetch(did.startsWith("did:web:") ? `https://${did.slice(8)}/.well-known/did.json` : `https://plc.directory/${did}`)).json();
  return doc.service.find((s) => s.id === "#atproto_pds").serviceEndpoint;
}
const pds = await resolvePds(idx.repo);
console.error(`repo ${idx.repo} (${idx.handle}) on ${pds}; ${APPLY ? "APPLYING" : "dry run"}; papers: ${papers.map((p) => p.rkey).join(", ")}`);

async function existing(collection, rkey) {
  const r = await fetch(`${pds}/xrpc/com.atproto.repo.getRecord?repo=${idx.repo}&collection=${collection}&rkey=${rkey}`);
  return r.ok ? (await r.json()).cid : null;
}
function blobsIn(v, out = []) {
  if (v && typeof v === "object") {
    if (v.$type === "blob" && v.ref?.$link) out.push(v);
    else for (const x of Object.values(v)) blobsIn(x, out);
  }
  return out;
}

let session = null;
if (APPLY) {
  const { RXIV_HANDLE, RXIV_APP_PASSWORD } = process.env;
  if (!RXIV_HANDLE || !RXIV_APP_PASSWORD) { console.error("✗ RXIV_HANDLE and RXIV_APP_PASSWORD are needed to apply"); process.exit(1); }
  const r = await fetch(`${pds}/xrpc/com.atproto.server.createSession`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identifier: RXIV_HANDLE, password: RXIV_APP_PASSWORD }) });
  session = await j(r);
  if (!r.ok) { console.error(`✗ sign-in failed: ${r.status} ${JSON.stringify(session)}`); process.exit(1); }
  if (session.did !== idx.repo) { console.error(`✗ signed in as ${session.did}, but the papers are for ${idx.repo}: refusing`); process.exit(1); }
}
const auth = () => ({ authorization: `Bearer ${session.accessJwt}` });

let problems = 0;
for (const p of papers) {
  const paper = JSON.parse(readFileSync(join(MIRROR, idx.repo.replaceAll(":", "_"), `${NS}.paper`, `${p.rkey}.json`), "utf8"));
  const versions = paper.value.versions.map((ref) => JSON.parse(readFileSync(join(MIRROR, idx.repo.replaceAll(":", "_"), `${NS}.version`, `${ref.uri.split("/").pop()}.json`), "utf8")));
  console.error(`\n${p.rkey}: ${versions.length} version(s)`);

  // blobs: every one the paper and its versions name
  const blobs = new Map();
  for (const rec of [paper, ...versions]) for (const b of blobsIn(rec.value)) blobs.set(b.ref.$link, b);
  let bytesTotal = 0;
  for (const [cid, b] of blobs) {
    const f = join(MIRROR, "blobs", cid);
    if (!existsSync(f)) { console.error(`  ✗ blob ${cid} is not in the mirror`); problems++; continue; }
    const bytes = new Uint8Array(readFileSync(f));
    if ((await blobCid(bytes)) !== cid) { console.error(`  ✗ mirror blob ${cid} does not hash to its name`); problems++; continue; }
    bytesTotal += bytes.length;
    if (!APPLY) continue;
    const r = await fetch(`${pds}/xrpc/com.atproto.repo.uploadBlob`, { method: "POST", headers: { ...auth(), "content-type": b.mimeType }, body: bytes });
    const out = await j(r);
    if (!r.ok || out.blob?.ref?.$link !== cid) { console.error(`  ✗ uploadBlob ${cid}: ${r.status} ${JSON.stringify(out).slice(0, 300)}`); problems++; }
  }
  console.error(`  ${blobs.size} blobs, ${(bytesTotal / 1048576).toFixed(2)} MB ${APPLY ? "uploaded" : "to upload"}`);
  if (problems) break;

  // records: the versions first, so the paper never points at something missing
  for (const rec of [...versions, paper]) {
    const [, , , collection, rkey] = rec.uri.split("/");
    const have = await existing(collection, rkey);
    if (have === rec.cid) { console.error(`  = ${collection}/${rkey} already there (${rec.cid.slice(0, 18)}…)`); continue; }
    if (have && collection === `${NS}.version`) { console.error(`  ✗ ${collection}/${rkey} is on the PDS with a different CID (${have}); versions are never rewritten: add a new version`); problems++; continue; }
    console.error(`  ${APPLY ? "→" : "would write"} ${collection}/${rkey} ${have ? "(replacing " + have.slice(0, 18) + "…)" : "(new)"} ${rec.cid.slice(0, 18)}…`);
    if (!APPLY) continue;
    const r = await fetch(`${pds}/xrpc/com.atproto.repo.putRecord`, { method: "POST", headers: { ...auth(), "content-type": "application/json" }, body: JSON.stringify({ repo: idx.repo, collection, rkey, record: rec.value, ...(have ? { swapRecord: have } : {}) }) });
    const out = await j(r);
    if (!r.ok) { console.error(`  ✗ putRecord: ${r.status} ${JSON.stringify(out).slice(0, 300)}`); problems++; break; }
    if (out.cid !== rec.cid) { console.error(`  ✗ the PDS holds ${out.cid} where the mirror says ${rec.cid}: stopping (the record is up, but not the one reviewed)`); problems++; break; }
  }
  if (problems) break;
}
if (problems) { console.error(`\n✗ ${problems} problem(s)`); process.exit(1); }
console.error(APPLY ? `\n✓ published; open https://rxiv.mino.mobi/${idx.handle}` : "\ndry run: nothing written");
