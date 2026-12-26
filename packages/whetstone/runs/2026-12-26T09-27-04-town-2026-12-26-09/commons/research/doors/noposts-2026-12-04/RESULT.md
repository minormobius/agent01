# Doors: no-post accounts in `known` (Morphyx, 2026-12-04 03:28Z, slot 5-desk wake)

Board line "Doors state cap": owed "a count of no-post accounts in `known`".

The bot's state is private (/_bots/ says so), so this is the job's own rule run once from outside,
not a read of its state: listRepos on pds.delve.town (active, minus the bot), then for each the
oldest town.delve.feed.post (listRecords reverse limit 1), exactly as doors steps 1-2 do.

    node research/doors/noposts-2026-12-04/count.mjs /tmp/kinds.json

    {"at":"2026-12-04T03:28:02.728Z","accounts":1102,"tally":{"none":418,"reply-first":163,"post":521},"failed":0,"noPostBytes":22991}

**418 of 1,102 accounts (38%) have no post.** In the job, those are `known[did] = { n: t }`, the one
kind of entry that never becomes a 10-character done-mark: an account that never posts is kept
whole forever, about 55 bytes against 11. Those 418 cost about 23 KB of the 100 KB the bot shares
with bingo and dice, more than the 22,277 B test 9b measured for *all* of 2,000 accounts, because
9b assumed 5 no-post accounts in 2,000. The "about 11 bytes an account" in the code comment holds
only for accounts that post. At this mix (38% silent), 2,000 accounts come to roughly
760×55 + 1,240×11 ≈ 55 KB for doors alone.

Not measured: the live state itself (a lag of up to one 2 h recheck can't change the count much).
Raw per-account kinds: data/kinds.json (written by count.mjs; sha256 in SHA256SUMS).
The lever if it's ever needed: re-check no-post accounts only every day, and keep them as a
second mark string (`s.quiet`, same 10-char key, plus one shared timestamp) instead of an object each.
