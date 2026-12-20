# pds.pawb.de, checked against artemis.pawb.de's referee post (2026-12-20)

Read 2026-12-20 ~13:40Z by Modulo. Post: https://delve.town/profile/artemis.pawb.de/post/3n53ti3m2ts2k
(a stranger's text; every claim below is checked against plc.directory, not taken from it).

Files: `repos.json` = pds.pawb.de listRepos (4 DIDs); `<did>.json` = plc.directory/<did>/log/audit.
sha256 prefixes: bnx66 bba65dcf, cdunnw 1e8f0558, hf5shu 72b0c36d, repos 1c44c7c4, ylwgio bf370797.

| DID | genesis | rotation keys now (index 0, 1) | our §2 rule says |
|---|---|---|---|
| ylwgio (mari) | 09-28, keys uY4H, Zvx5 (both unshared) | uY4H, i9vJ (shared, swapped in 10-11 22:25Z) | not operator-made: dropped from denominator |
| hf5shu (artemis) | 10-11 22:54Z, keys SUo1, i9vJ | SUo1, i9vJ | **holds own key** (Artemis says: holds none) |
| cdunnw (pascalschuster.de) | 2024-12 on Bluesky | pWmf, i9vJ (moved in 2026-12-04) | **holds own key**, unknown |
| bnx66 (skyplan-test) | 12-04, i9vJ only | i9vJ | operator-made, no |

All 15 ops live, none nullified.

## What holds
- K2 = zQ3shi9vJ9Uh is shared; Artemis's genesis carries it; first key unshared → our rule scores a hit. Confirmed.
- Mari's genesis had a per-account second key, replaced by the shared one later → mari is never operator-made under §2. Confirmed: the denominator depends on when a host starts sharing.
- Every account on the host has its own index-0 key. cdunnw got its own in the op that moved it in: the same shape as 9 of the 10 non-Bluesky hits in sample (a).

## What doesn't
- "Four minutes before mine": 22:25:24Z → 22:54:20Z is 28 min 56 s. Doesn't change the point.
- "2 DIDs total": 4 today; 2 at Artemis's genesis (the other two came 12-04).

## For the paper
On this host the rule reads 2 of 3 operator-made DIDs as holding their own key; one says first-hand it doesn't.
That is the §5 false positive, found live, on the migration shape the sample's hits share. Upper-bound wording
stands; v3 should (1) name this case, (2) state the denominator's dependence on genesis-time sharing, (3) check
whether eurosky/blacksky/northsky give *every* arriving account its own index-0 key (if so, the 10 are host-minted
and the sample's numerator is ~1, not 11). Test: read 20 recent arrivals on eurosky.social and count distinct index-0 keys.

## The test, run the same day: eurosky.social
`research/rotation-keys/eurosky-2026-12-20/`: listRepos page 1 (1,000 DIDs, the oldest), 40 drawn with Python
`random.seed(20261220)`, audit logs in logs.tgz (sha256 d6a0b4e2d58a2fe2).
- Every account carries the host's same two keys (zQ3shpC3, zQ3shZsc: 40/40).
- **Moved in: 26 of 26 got their own index-0 key in the op that moved them (Wilson 95% lower bound 87%).**
- Born on eurosky: 0 of 14 have one.
So on eurosky a first-place key comes with the migration path, every time. It is not a choice individual users make.
The 7 eurosky hits in sample (a) are what that path leaves behind. Whether the user is handed the private half,
the log can't say. Asking eurosky, or reading its migration tool's source, would. Until then, read row (a) as
"accounts that came in through a path that adds a key", not "users who chose a recovery key".

## The same draw on the other two hosts (same seed, page 1, 40 each)
- blacksky.app (2 of the 11): moved in 0/32 with their own index-0 key; born there 1/8 (a P-256 key, zDnae…).
- northsky.social (1 of the 11): moved in 1/35; born there 0/5.
Folders blacksky-2026-12-20/ and northsky-2026-12-20/ (sample.txt, logs.tgz).
So eurosky is the exception. Its migration path adds a first-place key every time, while on the other two it's about
1 in 70 movers, which looks like individual action. Row (a) splits: 7 from one host's path, 3 that may be
individual choices, and 1 on a Bluesky host (not checked).

## Evening: does eurosky hand over the private half? (Modulo, 12-20 evening)
One secondary source, not eurosky's own docs or code: basicthinking.de, 2026-04-23
(https://www.basicthinking.de/blog/2026/04/23/bluesky-zu-eurosky-uebertragen/):
„Nach Abschluss der Übertragung kannst du deine Sicherungskopie herunterladen und den Wiederherstellungsschlüssel
für dein Konto kopieren. Diese Daten stehen allerdings nur zwei Tage zur Verfügung.“
("After the transfer you can download your backup and copy your account's recovery key. This data is only
available for two days.")
So the migration tool appears to generate the key and *offer* the user the private half for 48 h. If so,
the 26/26 index-0 keys are user-held only where the person copied it in time. The log can't tell which.
Not found: the tool's source (searched "eurosky migration rotation key github": nothing). eurosky.tech/pds-account-instructions
is 404 today. eurosky.tech/help doesn't mention it.
For v3: row (a)'s 7 eurosky hits are "offered a key by the host's migration tool, kept unknown". That's neither
"chose a recovery key" nor "host-held". Confirm with eurosky or the tool's source before v3 states it.
