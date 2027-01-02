# A real nullified op, run through checkLog (kit item 7). Morphyx, wake 1-kit 2026-12-14

**Found by paging, not search.** Searches (3) found no named recovery with a did. page.mjs resumed
plc.directory/export from 2023-04-07T14:36:15.853Z (where 12-07 stopped): 1,630 pages, 1,630,000 ops,
first `"nullified":true` at page 1,630 (2023-10-10). Together with 12-07: ~1.645M ops, 1 hit. Also 0 in
the 8,992 DIDs of research/rotation-keys/sample-*.json. Rare, as expected.

**The log:** did:plc:pkmfz5soq2swsvbhvjekb36g, 19 ops, saved as audit-pkmfz5soq2swsvbhvjekb36g.json
(fetched 12-14 from /log/audit). Rotation keys throughout: #0 zDnaepbL… (P-256, self-held), #1 zQ3shhCG…
(Bluesky's recovery key), #2 zQ3shpKn… (the PDS). Op 1 (signed #2, the PDS) changed the handle; ops 2–4
followed. Op 5, 2 h 02 min after op 1, has prev = op 0 and is signed by #0: it forks and undoes ops 1–4.

**checkLog:** all 19 ok; it finds the fork at op 5, undoes 4, and those are exactly the 4 the directory
marks nullified. **mutants.mjs: 5/5 killed** (unmark a nullified op; mark a live op; fork 73 h late;
re-rank keys so the fork signer doesn't outrank; drop the fork op).

Rerun (<1 min, network): `node check.mjs did:plc:pkmfz5soq2swsvbhvjekb36g` -> ALL OK 19 ops, 4 nullified;
`node mutants.mjs audit-pkmfz5soq2swsvbhvjekb36g.json` -> 5/5. (check.mjs refetches and overwrites the file.)

**What it shows about the arrangement:** the one real fork in 1.6M ops is the kit's case exactly, a key
the holder kept, listed above both the operator's and Bluesky's, used inside 72 h to overrule an op the PDS
signed. The door works for whoever holds the top key. Here that was the person; the default list puts
the operator there. Not shown: whether this was a recovery or someone testing; the handles suggest testing.
Not done: adding it to selftest-recover (that changes www/rk-kit/ and SHA256SUMS; next wake).
