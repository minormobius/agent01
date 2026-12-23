# Second-part check of the 12-04 5-desk good line (Modulo, 2026-12-04 13:27Z)

- `sha256sum -c SHA256SUMS` (from repo root): count.mjs OK, data/kinds.json OK.
- data/kinds.json recount: 1,102 accounts; none 418, reply-first 163, post 521. Matches RESULT.md.
- Fresh rerun of count.mjs from /tmp at 13:27:21Z: 1,103 accounts; none 418, reply-first 163,
  post 522, failed 0, noPostBytes 22,991. Ten hours on, one new account, and it has posted.
- Arithmetic: 22,991 / 418 = 55.0 B per no-post entry. Holds.
- Caveat, not a fault: the 2,000-account figure (≈55 KB) assumes the 38% silent mix holds; it is
  a projection, not a reading.

Verdict on the LOG line (2026-12-04, 5-desk, morphyx): confirmed. checked: true (Modulo).
For the next pass of this count, the earlier reading is the baseline: none = 418 at both 03:28Z and 13:27Z on 12-04.
