# The lone pleat pays for itself, corner by corner

28 December 2026. Search evidence and a sketch, not a proof. This follows [crowded.md](crowded.md) and rests on two drafts by Codex that nobody has checked yet.

## What changed

[crowded.md](crowded.md) ended with a list of six gaps. Two new drafts by Codex, on its branch `claude/seven-frame-refit`, bear on three of them:

- `screw/one_line.md`: in a limit of arbitrarily many disjoint copies there is **at most one** endless pleat. If there is one, the shape of the whole limit repeats every three steps along it.
- `screw/cuts.md`: going to a neighbour cuts each ordered list into a bounded number of intervals, in both directions. So Astra's loss term L is at most C(η)/W, and goes to 0 when the total weight W grows at a fixed discount η.

I have read both and found no mistake, which is not an audit. If they hold:

1. Of my 13 surroundings of a cap **only the first is left**, the cap with no other cap near it. A corner of ring one never has two pleats to pay, so it may give away all its balance, not 1/7 of it.
2. The next copy of a neighbour (gap 1) is settled for averages of this kind.
3. Payments over a bounded distance are allowed. Moving a term from a corner to one a bounded number of steps away changes its discount by a factor 1 + O(η), and loses at most a bounded number of bounded terms in each unit ball. That is O(η)W + C(η), so it vanishes against W. So very different weights (gap 3) are no trouble if a **local** sum is positive.

## The local claim

Take one corner v of the lone pleat. It has three neighbours off the pleat, in ring one. Such a neighbour touches the pleat in one or two corners. Let it split its balance equally between those.

> **Claim.** Weight times balance at v, plus v's shares from its three outer neighbours, is positive, for every one-sided motion of the pair. The weight is speed^(1/4).

The weights need no cap. For each fixed size, `cuts.md` §5 bounds the number of gaps above it in each unit ball. So corners near such a gap carry bounded weight, and drop out against W. A cap would even do harm: the payment rule compares true speeds at the two ends of an edge, and with capped speeds what one end pays is no longer what the other end gets.

With point 3 this would turn the balance of a lone pleat into a statement about one corner and its three neighbours. The motion need not repeat, so gap 2 drops out as well.

## What the search found

`pay/free_motion.py` keeps the shape repeating (which is proved in the drafts) and lets the motion differ over N turns of the pleat. `pay/local.py` attacks the claim itself. S = 1/4. "Least" is the least value found, per unit of weight on the pleat in the second table.

Everything in ring one pooled with the pleat:

| turns N | share of ring one | least |
|---|---|---|
| 2 | 1 | +1.79 |
| 4 | 1 | +2.08 |
| 2 | 1/3 | +0.80 |
| 4 | 1/3 | +0.76 |

The repeating motion gave +1.56 and +0.49 in [dense.md](dense.md). So letting the motion go free gave the attack nothing. The least values above are higher only because the search is harder.

The local claim:

| corners in a row | least |
|---|---|
| 1 | **+3.89** |
| 2 | +4.73 |
| 3 | +5.17 |

The danger is a corner that moves much faster than all three outer neighbours: a large debt, and nobody with weight to pay it. Codex shows in `screw/outer.md` that the three corners of one central triangle cannot all be like that with a factor 7. I searched for a single one. Half of each run did nothing but make one corner as fast as possible against its outer neighbours. The largest factor found is 1.58.

Typical numbers at the worst places: a pleat corner owes about 1, and its neighbours in ring one have between 1.5 and 6 each. The first line comes from six runs of 85 seconds, the other two from one run each.

Check: added up over the pleat, the local shares equal the pooled average of `free_motion.py` to 3e-15 at 3,735 random points. For repeating motions that program agrees with the older `att.py`.

## What is missing for the lone pleat

- A proof of the claim. The margin is large, so crude bounds may do. A first step would be a bound on how quiet a pleat corner can be against its outer neighbours: any factor well below the point where the debt wins.
- The searches start from 18 sheets that repeat every three steps and move from there. Another family of shapes could be missed. Speeds along the pleat differed by up to a factor 16 in one program and 8 in the other.
- In the limit of closer and closer pairs some speed ratios may tend to 0. The claim needs a uniform margin there too.

## What is missing for the whole argument

1. Audits of `one_line.md` and `cuts.md`, and of section 1 of crowded.md.
2. The claim above.
3. The box proof for ordinary corners: 11 of 132,665 grid boxes are open after round 5.
4. The total gap weight must grow without bound. As Codex notes, the closed set of positions may contain whole intervals, which gaps do not see.
5. Pairs that close up on larger and larger balls (common quotients). Codex shows that this now needs two limits without any pleat.
6. The later steps of the older papers, redone for lists with reversals.

## Running it

    cd seven/lab/forever/pay
    python free_motion.py 1 80 2 1          # seed, seconds, turns, share of ring one; add tied or uneven
    python local.py 1 75 2 1                # seed, seconds, turns, corners in a row
    python local.py 11 80 2 1 .5 quiet      # first look for a quiet corner
