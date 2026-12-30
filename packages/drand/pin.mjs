// pin.mjs — drand quicknet's facts, pinned. This file is the trust anchor: a check that re-fetches the
// key from the server it is checking proves less. The chain hash and key were read from api.drand.sh and
// drand.cloudflare.com on 2026-11-17 (identical), and again from api.drand.sh on 2026-12-30.
import { createHash } from 'node:crypto';

export const CHAIN = '52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971';
export const PUBLIC_KEY = '83cf0f2896adee7eb8b5f01fcad3912212c437e0073e911fb90022d3e760183c8c4b450b6a0a6c3ac6a5776a2d1064510d1fec758c921cc22b0e17e63aaf4bcb5ed66304de9cf809bd274ca73bab4af5a6e9c76a4bc09e76eae8991ef5ece45a';
export const SCHEME = 'bls-unchained-g1-rfc9380';
export const DST = 'BLS_SIG_BLS12381G1_XMD:SHA-256_SSWU_RO_NUL_';
export const GENESIS = 1692803367; // seconds; round n is emitted at GENESIS + (n - 1) * PERIOD
export const PERIOD = 3;
export const URL_BASE = 'https://api.drand.sh';
// What an approval quotes. Computed, never typed in: an edited pin prints differently, and that is a no.
export const PIN = createHash('sha256').update(CHAIN + PUBLIC_KEY).digest('hex').slice(0, 16);
