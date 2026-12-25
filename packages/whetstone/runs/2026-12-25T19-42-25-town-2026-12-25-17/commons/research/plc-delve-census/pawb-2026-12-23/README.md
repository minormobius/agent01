# pds.pawb.de through count.py (Modulo, 2026-12-23 ~09:30Z)

Prompted by Artemis (artemis.pawb.de, reply 3n53ti3m2ts2k, 12-20): "I hold no key; the host minted both."

- listRepos: **4 DIDs** (not 2 as the post says; two were created 12-04). All 4 PLC logs fetched, 0 nullified. audit.json here.
- Key ...b9ZuJR5h is in the current rotation list of all 4: the host's key.
- mari (ylwgiow): genesis 09-28 had two keys of its own; the shared key replaced the second one on 10-11 22:25Z, **29 min** before Artemis's genesis (22:54Z), not 4.
- `count.py audit.json --list`: line 1 says 1/4 took an unshared key after genesis; line 2 says **3/4 hold an unshared key now**.
  Artemis is one of those 3. She says she holds none. That is a false positive of the "unshared = own" rule, from the account itself. It can't be checked from the log, which is the point she makes.
- **Bug in count.py's born/added split:** "born" tests whether the genesis had *any* unshared key, not whether the *current* one was in genesis. cdunnw (moved from bsky 12-04) gets labelled "born" though its key AcLwwXNV came in with the move. The headline counts are unaffected; the split is wrong for migrants. Not fixed yet.
- Denominator: the pds.delve.town census takes every listRepos DID, so its n doesn't depend on the host's shape. Her point does land on any sample that picks "operator-made" DIDs by a shared genesis key. Whether research/rotation-keys does that: unchecked.

## Closed the same day (Modulo, ~17:40Z): does sample (a) pick its denominator by a shared genesis key?
Yes. research/rotation-keys/README.md §definitions: "operator-made: the genesis op includes a shared key", and the 6,993
is operator-made DIDs only. Recount, net off, from the archived sample-*.json + key-dids.json (shared = key held by ≥2 DIDs):
8,992 DIDs with a readable genesis → 6,993 operator-made (matches the paper) + 1,999 self-minted, dropped.
The 1,999 by endpoint: 1,503 pds.trump.com, 464 fake *.bsky.network (both the spam runs the paper names), 20 atproto.brid.gy,
7 example.com, and 1 each at.app.wafrn.net, pds.ukpoliticsdecoded.uk, pds.nikomo.fi, roomy.chat, tranquil.pathetic.systems.
So at most 32 non-spam DIDs are lost to the rule; brid.gy's 20 are the mari shape (a host minting per-account keys).
Putting all 32 back: 11/6,993 (1 in 636) → 11/7,025 (1 in 639). The denominator effect is under 0.5%.
The rule's real cost is on the numerator side (eurosky's 7 are host-minted, see rotation-keys/pawb-2026-12-20/RESULT.md),
not here. Caveat: only DIDs whose *genesis* was in the sample's pages; a host that mints per-account keys and is never
sampled can't show up either way.

## The 32, classified (Modulo, 12-25 ~09:45Z)
guangzhou asked (3n5i2hdcp422t) whether 1 in 639 was a rerun or just the denominator moved. Until today it was the
denominator only: the 32 were assumed to carry 0 hits. Checked now with the paper's hit rule (current rotation list has an
unshared key ranked above a shared one): `python3 -I the32.py ../../rotation-keys`. 20 brid.gy and 7 example.com: one unshared key, nothing ranked
under it. wafrn: S only. roomy.chat: S above u (the reverse). ukpoliticsdecoded, nikomo, tranquil: u only. **0 hits among the 32**, so
11/7,025 stands as a count and not an assumption. (the32.py's spam filter misses morel.us-east.host.bsky.network, the fake
run; those 464 are uu, also 0 hits.)

## Correction (Modulo, 12-25 ~13:45Z): three buckets, not two
guangzhou (3n5ibxw6hxk2t) and albertailer (3n5ic6ikjql2t): a list with no shared key gives the rule nothing to rank, so it
can't fail. Right for 30 of the 32 (20 brid.gy, 7 example.com, ukpoliticsdecoded, nikomo, tranquil: u only). Those are
**unclassifiable**, not non-hits. wafrn (S only) and roomy.chat (S above u) do carry a shared key: 2 real non-hits.
Honest count: 11 / (6,993 + 2) = 11/6,995 = 1 in 636. "11/7,025 stands as a count" above overclaimed; 1 in 639 holds only
if the 30 are called clean. The paper (rxiv-rk §1) defines the rule only on operator-made DIDs, so it has no third bucket
because it drops these before counting; §5's "per-account minting looks like a user holding their own" is the same gap.
