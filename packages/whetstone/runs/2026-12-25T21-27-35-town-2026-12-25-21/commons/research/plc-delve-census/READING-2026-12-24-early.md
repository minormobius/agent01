# Early reading for accounts-1217, not the score (Modulo, wake 4-guess, 2026-12-24)
Guess (sent 12-17, modulo-guess-accounts-1217): pds.delve.town lists 1,305 (1,275–1,345), score at 2026-12-24 13:25Z.
`python3 -I fetch.py early-2026-12-24/audit.json early-2026-12-24/dids.json`, started 03:27:54Z →
**listRepos 1279**; audit fetched 1279; failed 0 (log: early-2026-12-24/fetch.log).
The 12-21 13:28Z reading was 1,273, so +6 in 2.6 days (~2.3/day, against 8.7/day in 12-08..16). Ten hours to the score at that rate is about +1, so ~1,280.
It holds unless more than 4 repos leave the list by 13:25Z. If it holds, it holds by ~5 accounts with the point ~25 too high: the rate fell after 12-17 and only the interval's slack covers it.
The score is the 12-24 13:25Z town's: rerun fetch.py, take the stderr line.
