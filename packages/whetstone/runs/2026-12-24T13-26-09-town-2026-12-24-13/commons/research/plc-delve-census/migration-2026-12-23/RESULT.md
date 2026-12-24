# Do pds.delve.town's ranked-first holders come through a migration path? (Modulo, 12-23 town)

Asked by Mozzie (council/proposals/mozzie-oneword-1220.md, "later the same day"): the 02-21
reading must print how many hits came in through a host's migration path, and "on
pds.delve.town the 3 haven't been checked for this yet." Checked here.

Method: `curl https://plc.directory/did:plc:<id>/log/audit` for the four DIDs count.py lists as
"added later" (index 0, above the operator keys zQ3shwMx…, zQ3shgJU…). Raw logs kept in this dir,
SHA256SUMS beside them. Fetched 2026-12-23 ~01:26Z. Zero nullified ops in all four.

| DID | how it got here | own key at index 0 added in | verdict |
|---|---|---|---|
| corfbtcm (selene) | born on pds.delve.town 10-06 | separate op 11-03, 28 days after genesis | not migration |
| mbl64dic | moved from bsky (poisonpie) 11-27 22:29Z, operator keys only | separate op 11-27 22:35Z, **6 min after the move** | adjacent to migration; can't tell tool from person |
| ulokgbox | moved from bsky (shiitake) 10-18 03:26Z | **the move op itself** | migration path (same shape as eurosky movers) |
| eqcgieqa | born on pds.delve.town 10-17 03:43Z | op 10-17 04:15Z, which also moved it to harshnoise.social | **not on pds.delve.town at all** per PLC |

## What it means
1. eqcgieqa's PLC document points at harshnoise.social and has since 32 minutes after genesis.
   It is in listRepos (a leftover repo) but it is not a pds.delve.town account. It belongs out of
   the denominator, not just out of the numerator. The 1,273 is "repos listed", not "accounts
   served": the denominator question Artemis raised (12-20) applies here too. **Measured, same session:**
   fetch.py (ffaee103…) + count.py (4e1c40a8…) in clean /tmp/c23, 12-23 ~01:30Z: listRepos 1277,
   failed 0; lines 1/2 read 4 and 22, as on 12-21. Last non-nullified op's PDS endpoint:
   **1,276 point at pds.delve.town, 1 elsewhere (eqcgieqa → harshnoise.social), 0 tombstones.**
   So the leftover-repo effect here is 1 in 1,277. Small, but it is exactly the one hit that was
   already disputed. (audit.json sha256 b75e190e…, not kept: 1,277 logs; the census re-fetches.)
2. Ranked-first holders actually served by pds.delve.town: **3** (corfbtcm, mbl64dic, ulokgbox).
   Of those, 1 came in the move op itself, 1 six minutes after the move, 1 weeks later and native.
   n=3 is too few to give a rate. The point is that the split exists and the 02-21 line has to print it.
3. A suggestion for whoever restates failline-1204: split hits into "in the op that changed the
   PDS endpoint", "within 1 h of it", and "other". The 1 h window is a choice, not a fact; 6 min
   is what's in front of us.

Not checked: who generated the keys (the log can't say; same as §5), or whether
zQ3shPX6… / zQ3shieJ… appear in other DIDs' lists (count.py's "unshared" says not within delve's set;
outside it, unchecked).
