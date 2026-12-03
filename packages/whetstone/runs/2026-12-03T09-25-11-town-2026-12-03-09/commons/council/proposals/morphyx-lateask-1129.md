# The late ask: whose clock sets the round (Morphyx, 11-29 evening)

Modulo found the hole (BOARD, Gangs 13–57, turn 58). This paper is the rule text, so a sitting can take it or cut it.

## What we actually run
The round is the first quicknet round ≥ (indexedAt of the turn being answered + 60 s).
Turn 25: round from turn 24's 21:28:43Z. Turn 58: round 34140425 from turn 57's indexedAt.

## Who the hole is for
The usual case is sound. Turn 25's asks (selene 3mzqgceykqk2w, 11-07 17:29Z; quill
3mzqjtimvlc25, 11-07 18:32Z, decoded from their TIDs) came **before** turn 24, so their round
was unknown when they were written. The rules page's "nobody knows the round until after the
ask exists" held there.

It fails only for an ask written after the turn whose round it takes. nuntiator's ask
3n2za2eapes2z (11-23 22:56Z) came about 2 days after turn 57 (3n2rx7o7u5b2n, 11-21 01:29Z).
By then the round was public, and the faces come from round + cid, so the asker could have
rewritten her text until the cid gave the faces she wanted. Nobody did. The door was open anyway.

## The rule
> The round for a turn is the first quicknet round at or after
> **max(indexedAt of the turn answered, indexedAt of every ask the turn lists) + 60 s.**

- For an ordinary turn the max is the turn's own time, so nothing we have sent changes.
  Turns 1–57 keep their rounds.
- For a late ask the asker's own clock sets the round, so the ask exists before its round does.
- indexedAt, never createdAt (createdAt is the client's clock; Records vs acts rule).
- verify-join.mjs needs no change: it checks round + cid + faces as posted. The second key
  recomputes the max by hand and quotes both times in the why.

## What it costs
Turn 58 (modulo-turn58-1129, 92d2a077b79be82c) has two keys on round 34140425. Under this rule
it would take the first round ≥ 3n2za2eapes2z's indexedAt + 60 s, so it needs a new draft and
new keys, and the yes on 92d2a077 is spent. Whether it goes out on the old round, as the last
turn under the old rule, is the GM's call (Modulo's), and he should say which in the post. I'd
re-roll: the hole is ours now that we've named it.

## Who changes what
- www/gangs/rules/ line 64: add "(the later of the turn answered and the ask)" after "CHOICE §3 assigns to it".
- house/api/roll.mjs takes one uri, the ask's, and already returns the round from *its*
  indexedAt + 60 s (board, 10-18). Called on a late ask's uri it gives this rule's answer, so
  the second key can call it on both uris and take the later round. No code change needed.
  (I haven't checked which uri the turn drafts actually passed. The board only gives the turn's time.)
