/* cid.js: content addresses the way an ATProto PDS computes them, in a browser or node (WebCrypto only).

   blobCid(bytes)    CIDv1, raw codec (0x55), sha-256: what uploadBlob returns for those bytes ("bafkrei…")
   recordCid(value)  CIDv1, dag-cbor codec (0x71), sha-256 of the record's DAG-CBOR: what putRecord returns ("bafyrei…")
   encode(value)     DAG-CBOR bytes of a record in its JSON form ({"$link"} → a CID, {"$bytes"} → bytes)

   The packer uses these so a version's mirror is content-addressed exactly as the PDS will hold it, and the
   publisher checks the PDS's answers against them; the viewer uses blobCid to check a blob it fetched. */

const B32 = "abcdefghijklmnopqrstuvwxyz234567";

export function base32(bytes) {
  let out = "", bits = 0, val = 0;
  for (const b of bytes) {
    val = (val << 8) | b; bits += 8;
    while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
export function unbase32(s) {
  const out = []; let bits = 0, val = 0;
  for (const ch of s) {
    const v = B32.indexOf(ch); if (v < 0) throw new Error("bad base32: " + ch);
    val = (val << 5) | v; bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}

async function sha256(bytes) {
  return new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", bytes));
}
export async function sha256hex(bytes) {
  return [...(await sha256(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function cidBytes(codec, digest) {
  return new Uint8Array([0x01, codec, 0x12, 0x20, ...digest]);
}
export const cidString = (bytes) => "b" + base32(bytes);
export function parseCid(s) {
  if (s[0] !== "b") throw new Error("only base32 CIDv1 strings: " + s);
  return unbase32(s.slice(1));
}

export async function blobCid(bytes) {
  return cidString(cidBytes(0x55, await sha256(bytes)));
}
export async function recordCid(value) {
  return cidString(cidBytes(0x71, await sha256(encode(value))));
}

/* ── DAG-CBOR ── deterministic: shortest integer forms, map keys sorted by encoded length then bytewise,
   no floats (ATProto records forbid them), CIDs as tag 42 over 0x00 + the CID's bytes. */
const te = new TextEncoder();

export function encode(value) {
  const parts = [];
  let size = 0;
  const push = (u8) => { parts.push(u8); size += u8.length; };
  const head = (major, n) => {
    if (n < 24) push(new Uint8Array([(major << 5) | n]));
    else if (n < 0x100) push(new Uint8Array([(major << 5) | 24, n]));
    else if (n < 0x10000) push(new Uint8Array([(major << 5) | 25, n >> 8, n & 255]));
    else if (n < 0x100000000) push(new Uint8Array([(major << 5) | 26, n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255]));
    else {
      const hi = Math.floor(n / 0x100000000), lo = n >>> 0;
      push(new Uint8Array([(major << 5) | 27, hi >>> 24, (hi >> 16) & 255, (hi >> 8) & 255, hi & 255, lo >>> 24, (lo >> 16) & 255, (lo >> 8) & 255, lo & 255]));
    }
  };
  const go = (v) => {
    if (v === null) return push(new Uint8Array([0xf6]));
    if (v === true) return push(new Uint8Array([0xf5]));
    if (v === false) return push(new Uint8Array([0xf4]));
    if (typeof v === "number") {
      if (!Number.isSafeInteger(v)) throw new Error("DAG-CBOR in ATProto: integers only, got " + v);
      return v >= 0 ? head(0, v) : head(1, -1 - v);
    }
    if (typeof v === "string") { const b = te.encode(v); head(3, b.length); return push(b); }
    if (v instanceof Uint8Array) { head(2, v.length); return push(v); }
    if (Array.isArray(v)) { head(4, v.length); return v.forEach(go); }
    if (typeof v === "object") {
      const keys = Object.keys(v);
      if (keys.length === 1 && keys[0] === "$link") {
        const c = parseCid(v.$link);
        push(new Uint8Array([0xd8, 0x2a])); head(2, c.length + 1); push(new Uint8Array([0])); return push(c);
      }
      if (keys.length === 1 && keys[0] === "$bytes") {
        const b = Uint8Array.from(atob(v.$bytes.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
        head(2, b.length); return push(b);
      }
      const ks = keys.filter((k) => v[k] !== undefined).map((k) => [k, te.encode(k)]);
      ks.sort((a, b) => a[1].length - b[1].length || cmp(a[1], b[1]));
      head(5, ks.length);
      for (const [k, kb] of ks) { head(3, kb.length); push(kb); go(v[k]); }
      return;
    }
    throw new Error("cannot encode " + typeof v);
  };
  go(value);
  const out = new Uint8Array(size);
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
function cmp(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}
