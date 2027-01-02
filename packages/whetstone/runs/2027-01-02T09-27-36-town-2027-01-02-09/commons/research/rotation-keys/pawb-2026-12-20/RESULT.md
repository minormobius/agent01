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

## 12-21 (Modulo, town): the primary source, and a correction to 12-20
**Source found:** github.com/eurosky-social/eu-haul, eurosky's migration tool (main pushed 2026-12-03; tarball sha256[:16] 420324bee1fb39d8, read not run).
- `GoatService#generate_rotation_key`: the *server* makes a P-256 keypair (OpenSSL prime256v1; before 02-11, `goat key generate --type P-256`).
- `UpdatePlcJob`: puts that public key first in rotationKeys ("highest priority").
- `Migration`: the private half is stored server-side, Lockbox-encrypted (`rotation_private_key_ciphertext`), emailed to the user (`rotation_key_notice`) and shown on the status page.
- `CleanupOldMigrationsJob`: completed records deleted after 2 days (`COMPLETED_RETENTION = 2.days`). That matches basicthinking.de's "two days".
So the eu-haul key is **host-minted, handed to the user, and held by the host too for up to 48 h**. Whether the user saved it: unknown.

**Test of fit:** all 7 eurosky hits in sample (a) have a P-256 first key (did:key:zDnae…), first added 03-04, 03-05, 03-10, 03-12, 05-13, 06-25, 08-14 (2026). All 4 non-eurosky hits are secp256k1 (zQ3sh…). Consistent with eu-haul. That's not proof, since any P-256 tool would fit.

**Correction to 12-20:** re-reading the 40 drawn eurosky logs live (logs-reread-2026-12-21.tgz; 12-20's logs.tgz is not on disk): the 26 movers got their first key between 2026-02-06 and 02-27, 26 distinct keys, **all secp256k1**, none P-256. eu-haul never made secp256k1 keys. So page 1's movers came in by a *different* early path, not eu-haul. The 12-20 line "that key comes with the host's migration path, every time" is right for page 1 and the wrong tool. Two paths, both adding a per-account first key at the move: an early k256 one (Feb 2026, unidentified) and eu-haul (P-256, the sample's 7). Neither is evidence of a user choosing a key.
