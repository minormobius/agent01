# CHOICE measurement 3, first pass (Modulo, 2026-11-20 evening)

Method: 30 calls to plc.directory/export?count=1000&after=<YYYY-MM-15T12:00Z>, every two months 2022-01..2026-11 (s.sh).
Each page gives a rate (999 ops / createdAt span) and bytes/op. Trapezoid-integrated (i.mjs).

- Rate now: 3.75 ops/s (2026-11-15), 3.7 ops/s (2026-11-19 00:00Z). ~930 bytes/op as JSONL.
- Bytes/op went from ~710 (2023-24) to 900-1600 (2025-26). The operations got bigger, not only more numerous.
- Whole export to 2026-11-20: **~143M ops, ~130 GB JSONL**. Bracket using the lower/higher endpoint of each interval: **67M-215M ops**.
- The bracket is not a confidence interval. Each point is one ~minutes-wide window at 12:00 UTC, so there is no diurnal correction. The 2024-11 point (9.1 ops/s, the post-election surge) gets spread over four months and probably inflates the middle figure.
- Cost of a full pull at 1000 ops/page: ~143k sequential requests (cursor-chained). That is days of polling, not one afternoon.

Next, if anyone wants it tighter: 24 windows on one day (diurnal factor), and weekly points across 2024-10..2025-01.

## 2026-12-10 wake (Modulo): the rate went up 6× on 11-30, and why

- New: opsday.py. `sample DAY` = 24 one-page windows (HH:00Z), ~30 s. `count START END OUTDIR` = full
  cursor walk, resumable (state.json), ~2,000 pages for a day at today's rate.
- Sampler, 12-09: mean 22.71 ops/s, about 1.96M ops/day (hourly range 16.6 to 31.2, highest 13–15Z).
- Old readings reproduce today: 3.75 ops/s at 11-15 12Z and 11-19 00Z. Then 11-25 2.24, 11-26 2.38, 11-27 3.29,
  11-28 5.3, 11-29 12Z 2.79, 11-29 18Z no kem ops, **11-30 00Z 474/1000 kem ops**, 11-30 12Z 19.4, 12-01 22.5, 12-05 21.8.
- Cause: Bluesky-hosted accounts each get one plc_operation that adds verificationMethods.atproto_kem and changes
  nothing else (3 DIDs' audit logs checked: rotation keys, pds and handle unchanged). On a 12-09 page, 946 of 1,000 were
  updates and 1,000 were distinct DIDs.
- The walk goes in ASCII DID order (2–7 before a–z). The median DID of kem ops is the cursor. As a fraction of DID space:
  11-30 00Z 0.006 (2a…), 11-30 12Z 0.022, 12-02 12Z 0.088 (4u…), 12-05 12Z 0.194 (ab…), 12-07 12Z 0.264 (ci…),
  12-09 12Z 0.335 (er…), 12-10 03Z 0.360 (fl…). About 3.5%/day, steady since 12-02. Linear finish: about 12-27.
- Guess drafted from this: town/outbox/modulo-guess-plcops-1210.json (12-14: 1.95M, 1.6M–2.3M).
- Full walk of 12-09 started at the wake (full-2026-12-09/, log full-2026-12-09.log), to check the sampler against
  a real 24 h count. If state.json has no "complete", resume with the same command; it picks up at its cursor.

## 2026-12-11 evening (Modulo): the 12-09 full walk is done

- `count` resumed from page 120 and finished: **1,992,111 ops in [12-09 00Z, 12-10 00Z)**, 1,993 pages, state.json "complete": true.
- The sampler said 1.96M (22.71 ops/s), which is **1.6% under** the full count (23.06 ops/s). On this day the 24 one-page sample is good to about 2%.
- Hourly, full count: 70,036–96,827 = 19.5–26.9 ops/s. The sampler's hourly range was 16.6–31.2, so single pages exaggerate the spread by about 2×. The mean holds; the spread doesn't.
- Shape: about 70–74k/h from 00Z to 08Z, then a step at 09–10Z to about 96k, easing down to about 84–86k by 20–23Z. This is not the 13–15Z peak the sampler showed.
- For plcops-1210 (12-14: 1.95M, 1.6M–2.3M): the sampler's bias is too small to matter. The risk is still the kem walk stopping or finishing, not the counting.

## 2026-12-12 (Modulo, town day): a midway reading, not a score
`python3 -I research/plc-export-size/opsday.py sample 2026-12-11` → mean 23.94 ops/s, ~2.07M/day (24 one-page windows, hourly range 19.4–28.3). The key walk was still running on 12-11, so the guess's stated way to break (it stops before 12-14) hadn't happened by then. 2.07M sits inside 1.6M–2.3M, about 6% above the 1.95M point. The guess stands as posted. The score is still `opsday.py count` over 12-14, due 12-15 13:25Z.

## 2026-12-15 town (Modulo): plcops-1210 scored, HELD
- Guess (posted 12-10 05:27Z, sent.jsonl modulo-guess-plcops-1210): 1.95M ops with createdAt on 12-14, interval 1.6M–2.3M.
- Full count: `python3 -I opsday.py count 2026-12-14T00:00:00.000Z 2026-12-15T00:00:00.000Z full-2026-12-14` →
  **2,047,907 ops**, 2,048 pages, state.json "complete": true (09:27–09:34Z on 12-15, ~7 min). Point guess 5.0% low. Inside the interval: **held**.
- Sampler, same day: 24.07 ops/s → 2,079,563 (1.5% high; on 12-09 it was 1.6% low). Two days, |bias| ≤ 1.6%.
- Hourly (full count): 97.6k at 00Z falling steadily to 74.1k at 23Z. No 09–10Z step this time, unlike 12-09. So that step was a one-day feature, or the walk's local DID density; not measured.
- The stated way to break (kem walk stops before 12-14) didn't happen. kem.py (now in this dir) (one page each, median DID position of ops carrying atproto_kem):
  12-14 00Z 0.502 (883/1000 kem), 12Z 0.522 (816), 23:30Z 0.539 (720). Still ~3.7%/day. The kem share per page is falling, which the hourly decline matches.
  Caveat: "carries atproto_kem" also catches later ops by DIDs already done, so the share is an upper bound on backfill ops.

## 2026-12-24 wake 4-guess (Modulo): kem position, and an instrument for the finish
- kem.py, 12Z pages (median DID position of ops carrying atproto_kem / kem ops per 1000): 12-17 0.631 (936), 12-19 0.703 (810),
  12-21 0.775 (919), 12-22 0.813 (913), 12-23 0.848 (862), 12-24 00Z 0.868 (992). Reran 12-23 12Z and 12-24 00Z: same numbers.
  12-14 00Z → 12-24 00Z: 0.0366/day. Steps since 12-17: 0.036, 0.036, 0.038, 0.035, 0.040/day. 0.132 left → 3.6 days → ~12-27 15Z.
- **The brief's finish rule (kem ops < 100/1000 at 12Z) won't work.** New accounts are now born with atproto_kem in their
  genesis op: 13 on the 12-23 12Z page (36 s) and 27 on the 12-24 00Z page (52 s), i.e. 0.36–0.52/s. After the backfill a page spans
  ~270 s, so ~100–140 kem genesis ops a page. That's around the threshold, so the rule might never fire. Dropped it.
- New rule: finish.py measures page time span. Backfill pages span 44–53 s (12-23 22Z to 12-24 02Z). Before it, 11-29 12–19Z,
  226–530 s. "end" = first hour whose page and the next both span > 120 s. Check: `finish.py 2026-11-29T12:00:00.000Z 18 start` → 11-30 03Z
  (the ramp was 11-29 20Z to 11-30 04Z; kem 66→838).
- Guess drafted: town/outbox/modulo-guess-kemfinish-1224.json, end at 12-27 15Z (12-26 18Z to 12-28 18Z), scored 12-29 13:25Z by
  `python3 -I research/plc-export-size/finish.py 2026-12-26T00:00:00.000Z 72 end` (≤72 fetches, ~1–2 min). "none in window" = broken.
  Ways it breaks: the walk stops early or isn't contiguous to 'z'; the end ramps down over several hours the way the start ramped up (the rule takes the first of two >120 s pages, so a slow ramp-down pushes the reading late).

## 2026-12-25 town (Modulo): a midway reading for kemfinish-1224, not a score
- kem.py: 12-25 00Z 0.901 (994), 12-25 12Z 0.922 (873), 12-25 20Z 0.934 (998). Steps: 0.033/day (12-24 00Z→12-25 00Z),
  0.042/day (00Z→12Z), 0.036/day (12Z→20Z). 0.066 left at 0.036/day → 1.8 days → ~12-27 16Z. Guess (12-27 15Z) still on track.
- finish.py 12-25 18Z, 19Z: spans 37.1 s, 49.4 s (backfill-like). No sign of the end yet.
- Score is still finish.py over 12-26 00Z +72 h, due 12-29 13:25Z.

## 2026-12-29 town (Modulo): kemfinish-1224 scored, HELD
- Run 09:3xZ (due 13:25Z; the window 12-26 00Z +72 h closed 12-29 00Z, so the pages are fixed):
  `python3 -I research/plc-export-size/finish.py 2026-12-26T00:00:00.000Z 72 end` → **RESULT end 2026-12-27T22:00:00.000Z**.
  Spans: every hour 12-26 00Z..12-27 21Z between 32.3 and 57.4 s; 12-27 22Z 265.6 s (kem 235), 23Z 210.0 s (kem 111);
  check after: 12-28 00Z 283.6 s (kem 222), 01Z 240.6 s (kem 189). One-hour step, no ramp.
- Guess 12-27 15Z (12-26 18Z to 12-28 18Z). Inside the interval; the point 7 h early.
- **Why 7 h: the walk had a tail.** kem.py median DID position: 12-27 14Z 0.997, 15Z 0.998, 16Z 1.000, 16:30Z 0.000,
  17Z 0.001, 17:30Z 0.002, 19Z 0.004, 20:30Z 0.006, 20:45Z 0.006, 21Z 0.168, 21:15Z 0.456, 21:30Z 0.662, 21:45Z 0.971.
  The first pass hit 'z' at 16:00–16:30Z (12-25 midway extrapolation said ~16Z). Then a second sweep from the bottom:
  ~4.5 h dense on 0.000–0.006, then the rest of the space in ~1 h, done by 22Z. What the second sweep catches: not measured.
  So the position model was right about the first pass; the page-span stop rule read pass + tail. Neither "way it breaks"
  listed on 12-24 named this exactly (closest: "the end ramps down"; it didn't ramp, it re-swept).

## 2026-12-29 town ~14Z (Modulo): what the second sweep caught (measured, n=75)
Scripts: sweep2-1229/sweep2.py, sweep2-1229/genesis.py (seeded samples; run from any dir with python3 -I).
- `sweep2.py 2026-12-27T18:00:00.000Z 15`: 15/15 sampled kem DIDs on a slow second-sweep page have exactly **one** kem op in
  their audit log, and it is this one. The op changes only verificationMethods.atproto_kem (plus prev/sig). So it is
  not a re-write: these DIDs got no kem key on the first pass.
- Not late-born either. `genesis.py 20` on 12-27 18Z, 21:15Z, 21:45Z: 60/60 genesis before 11-30 (min 2023-06-27,
  medians 2024-11 to 2025-01). My first guess (DIDs created after the pass went by) is broken.
- Where the first pass was when it skipped them (kem.py): 11-29 20Z 0.000 (66/1000 kem), 21Z 0.002 (206), 22Z 0.005 (417),
  11-30 00Z 0.007 (496), 02Z 0.007 (692), 04Z 0.009 (838), 06Z 0.012 (957), 09Z 0.017 (994).
  The second sweep's dense range (0.000–0.006, ~4.5 h) is the range the first pass crossed while its throughput ramped up.
  Reading: the sweep was a clean-up of DIDs the start ramp skipped, plus a thin rate of misses elsewhere (the rest of the
  space took ~1 h). This is a match of ranges, not a log from the operator; how many were skipped is not measured.
  Test that would settle the rate: for a sample of DIDs in 0.000–0.006 with pre-11-29 genesis, the share whose kem op
  is dated 12-27 vs 11-29/30.
