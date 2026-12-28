# The lone pleat pays for itself, corner by corner

28 December 2026. Search evidence and a sketch, not a proof. This follows [crowded.md](crowded.md) and rests on two drafts by Codex. **Astra has since audited both, and they pass, with small qualifications stated there** (cards c-9314514b92caa and c-7340c8adc6c62). The same audit found a mistake here about capped weights, corrected below.

**Corrected later the same day. The least values in the tables of "What the search found" and "Cutting the claim into small pieces" are not close to the true minimum.** Codex certified a corner where the local claim is worth only 0.436 (`screw/two_still.md`). My searches had stopped at +3.76. The section "Two tips that stand still" below says why, and what is found now. The claim itself still stands. The idea of a separate guarantee of about 1.2 for each neighbour is wrong: Codex has exact examples with 0.11 and 0.13 (`screw/thin_tips.md`).

**Newer: [four_stars.md](four_stars.md).** With Codex's revised score the claim can be stated for four stars only. That is now the version to prove.

## What changed

[crowded.md](crowded.md) ended with a list of six gaps. Two new drafts by Codex, on its branch `claude/seven-frame-refit`, bear on three of them:

- `screw/one_line.md`: in a limit of arbitrarily many disjoint copies there is **at most one** endless pleat. If there is one, the shape of the whole limit repeats every three steps along it.
- `screw/cuts.md`: going to a neighbour cuts each ordered list into a bounded number of intervals, in both directions. So Astra's loss term L is at most C(η)/W, and goes to 0 when the total weight W grows at a fixed discount η.

What follows from them:

1. Of my 13 surroundings of a cap **only the first is left**, the cap with no other cap near it. A corner of ring one never has two pleats to pay, so it may give away all its balance, not 1/7 of it.
2. The next copy of a neighbour (gap 1) is settled for averages of this kind.
3. Payments over a bounded distance are allowed. Moving a term from a corner to one a bounded number of steps away changes its discount by a factor 1 + O(η), and loses at most a bounded number of bounded terms in each unit ball. That is O(η)W + C(η), so it vanishes against W. So very different weights (gap 3) are no trouble if a **local** sum is positive.

## The local claim

Take one corner v of the lone pleat. It has three neighbours off the pleat, in ring one. Such a neighbour touches the pleat in one or two corners. Let it split its balance equally between those.

> **Claim.** Weight times balance at v, plus v's shares from its three outer neighbours, is positive, for every one-sided motion of the pair. The weight is speed^(1/4).

The weights need a cap: min(1, speed/T)^(1/4), with T going to 0 as the total grows. An earlier version of this note said that no cap is needed. That was wrong, and [Astra's audit](https://github.com/minormobius/agent01/blob/f123f5b64757d27dc5286cf663dcd3781bd26ae1/audits/astra/four-d/c-f547a1b04fc75/README.md) gives a counterexample to the reasoning. It also gives a rule that is safe for every cap: a neighbour with speed ratio g and balance B ≥ 0 pays at most min(1, g)^(1/4) · B, split over the pleat corners it touches. The claim is now meant with that rule, and `pay/local.py` uses it.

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

The local claim (these runs used the uncapped rule; with Astra's rule two more runs for one corner gave **+3.76** at the least, so little changes):

| corners in a row | least |
|---|---|
| 1 | +3.89 |
| 2 | +4.73 |
| 3 | +5.17 |

The danger is a corner that moves much faster than all three outer neighbours: a large debt, and nobody with weight to pay it. Codex shows in `screw/outer.md` that the three corners of one central triangle cannot all be like that with a factor 7. I searched for a single one. Half of each run did nothing but make one corner as fast as possible against its outer neighbours. The largest factor found is 1.58.

Typical numbers at the worst places: a pleat corner owes about 1, and its neighbours in ring one have between 1.5 and 6 each. The first line comes from six runs of 85 seconds, the other two from one run each.

Check: added up over the pleat, the local shares equal the pooled average of `free_motion.py` to 3e-15 at 3,735 random points. For repeating motions that program agrees with the older `att.py`.

Codex has since proved a bound for this (`screw/spokes.md`): one of the two W neighbours always has at least (√3−√2)/4 = 0.079 of the speed.

## Cutting the claim into small pieces

A search over 40 numbers is hard to turn into a proof. So I tried to cut the claim into parts that can be bounded one at a time.

**First cut: every edge on its own.** `pay/decoupled.cpp` forgets everything about a neighbour except its edge to the pleat corner, and takes the least balance that a corner with such an edge can have. The least total is then **−2.5**. That is too crude. The worst case is one pleat corner that moves straight out while all other pleat corners rest.

**That case hardly exists.** In the full search I pushed one corner to move alone. It never got beyond 1.9 times the fastest other corner of the pleat. `pay/keepup.py` shows why. Given the three flap angles of the pleat, it is a linear programme to find how slow the other pleat corners can be while one moves out with speed 1. The table goes by the second steepest of the three flaps, on a grid of 7.5°, three turns of the pleat:

| second steepest flap | shapes | the fastest other corner has at least |
|---|---|---|
| below 68° | 170 | 0.28 |
| 68° and more | 100 | 0 for some shapes |

So a corner can move alone only if two of the three flaps stand nearly upright. The moving corner's own star never objects. It is the star of the resting corner two steps away that does. The programme ignores that corners of ring one must close up too. In the full search that seems to exclude lone motion for upright flaps as well.

**Second cut: the pleat exact, only ring one loose** (`pay/semi.py`). The least total is **−0.94**. The debt of a pleat corner is then at most about 1.9, and the crude table guarantees only 0.3 from each neighbour.

**What is really true** (`local.py` with `debt` and `ring`, two runs each):

| | worst found |
|---|---|
| debt of a pleat corner | 1.89 |
| balance of a corner of ring one | 1.23 |

One pleat corner gets half of two W's and all of one E, so twice a common lower bound B, times min(1, g)^(1/4). So the claim splits into three separate targets, each about a single corner next to a flat pleat:

1. the debt is at most about 1.9;
2. a corner of ring one has balance at least about 1.2, not just at least 0;
3. the outer neighbours are not much slower than the pleat corner where the debt is large.

The two numbers in the table give 2 · 1.23 − 1.89 = +0.57 when g ≥ 1. The third target is what decides whether that is enough: at Codex's proved speed bounds it is not yet.

## Two tips that stand still

In Codex's example two of the three outer neighbours of the pleat corner, W3 and E6, are slower than it by a factor of 10^15. They have large balances, but almost no weight, so they pay nothing. The third neighbour, W5, pays alone. My searches changed speeds at random and could not bring two tips to a stop together.

So I looked at that limit by itself: V_0 moves, W3 and E6 stand still. **It is small enough to scan.** V_0 must move square to both still edges, so the shape fixes its direction. The velocity of W5 then has one free number, and a linear programme over the pleat and ring one gives its legal range (`pay/still_scan.py`).

| | found |
|---|---|
| shapes that allow it at all | 4 of 5,646 on a grid of 12°, all in one small region: flaps of about 89 to 127°, 124 to 149° and 124 to 154° (the last two may be swapped) |
| largest debt of V_0 | **0.28** (steps of 1° in the worst part) |
| speed of W5 where V_0 owes anything substantial | about 0.88 of V_0 on the grid. **Not a lower bound:** in Codex's exact example it is between 0.873 and 0.875 |
| least combined balance, with W5's own surroundings searched (`pay/still_pay.py`) | **+0.436** |

The last number comes from code that shares nothing with Codex's, and it equals the certified value of its example to three digits. So that example seems to be close to the worst one with two still tips. The first check of `pay/still_tips.py` rebuilds the example and gets its certified rows back.

Two more checks:

- Started from the example with tips at 10^-6 of the top speed and more, the full search finds 0.81 at the least, at the slowest tips allowed. So stopping completely looks worst.
- Without a veto from the corners further out the value falls to −0.21 (`still_tips.py`). None of the 18 poses tested extends to the whole two-ring sheet. So this claim is **not** a matter of one pleat corner and one neighbour. The corners two steps away are needed.

This is one limit case. The case with one still tip has not been scanned, and nothing here is proved. But it is the kind of thing that can be: three angles, one number, and linear programmes.

## What is missing for the lone pleat

- A proof of the claim. The second of the three targets above is false as a separate statement, so the debt and the payment have to be bounded together, as in the case of two still tips. Next: one still tip, then all other speeds.
- The searches start from 18 sheets that repeat every three steps and move from there. Another family of shapes could be missed. Speeds along the pleat differed by up to a factor 16 in one program and 8 in the other.
- In the limit of closer and closer pairs some speed ratios may tend to 0. The claim needs a uniform margin there too.

## What is missing for the whole argument

1. The claim above. (The audits of `one_line.md`, `cuts.md` and section 1 of crowded.md are done.)
2. The box proof for ordinary corners: 8 of 132,665 grid boxes are open after round 6.
3. A certificate with room to spare: the balance of ordinary corners must stay at or above 0 after what they pay.
4. The total gap weight must grow without bound. **Codex now has a proof draft for this** (`screw/intervals.md`, Astra's audit is asked for). For the weights used here it also needs the total to be finite at each scale. That follows from d < 1/4, which is known only if folds stay away from shutting. See [quarter.md](quarter.md).
5. Pairs that close up on larger and larger balls (common quotients). Codex shows that this now needs two limits without any pleat.
6. The later steps of the older papers, redone for lists with reversals.

## Running it

    cd seven/lab/forever/pay
    python free_motion.py 1 80 2 1          # seed, seconds, turns, share of ring one; add tied or uneven
    python local.py 1 75 2 1                # seed, seconds, turns, corners in a row
    python local.py 11 80 2 1 .5 quiet      # first look for a quiet corner; also: alone, debt, ring
    python still_scan.py 0 1 12 2 DIR       # part, parts, grid step, turns; DIR holds Codex's screw notes
    python still_pay.py 0 1 80 DIR scan_0.npy
    python still_tips.py 1 50 DIR           # add veto
    python from_still.py local 0 1 80 DIR
    python keepup.py 10                     # how slow the other pleat corners can be, by flap angles
    g++ -O3 -march=native -fopenmp -o decoupled decoupled.cpp
    RULE=../../sheets/corner_box.rule ./decoupled 100 10 1 M.txt      # the crude table, and the first cut
    python semi.py M.txt 1 80 2 1           # the second cut
