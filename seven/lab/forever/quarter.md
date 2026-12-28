# Can the bound d < 1/4 survive a shut fold?

28 December 2026. Search evidence and exact bookkeeping, not a proof. It follows [lone.md](lone.md).

## Why it matters

[Paper 11](https://proofs.mino.mobi/seven/papers/p11/paper) proves that the corners of an endless sheet have packing exponent d < 1/4. It assumes that no fold comes arbitrarily close to shutting. An endless flat pleat is exactly such a fold, so the bound cannot be used where we now need it most.

Codex's `screw/intervals.md` (28 December, not yet audited) proves that the number of gaps grows without bound. That was number 4 on the list of missing steps in lone.md. For our rule, which weighs by speed^(1/4), it needs one more thing: the total weight must be finite at each fixed scale. **That holds if d < 1/4.** So the bound is wanted without its assumption.

## The question about one pleat

Take a limit with one endless flat pleat V_i, as in `screw/one_line.md`. Away from the pleat the argument of Papers 7 and 11 works as before: the triangle rule G is at least 0 on every triangle, and its average is 0. On the pleat the average is not 0, because at a pleat corner three flat triangles lie on top of each other. Write s for the power, 1/4 ≤ s ≤ 1, and r for speeds.

**What is added up.** The four outer triangles at a pleat corner V, together with *one* of its three flat ones, close up: their longitudes add to 2π. Seven times 2π/7 has to be taken off. The two shut edges cancel along the pleat. What remains is

    sum of G over all outer triangles  +  sum over i of  r_i^s (φ_i − 6π/7)  −  the edge terms of the flat triangles at the open edges V_i V_(i+2),

and its average is 0. Here φ_i is the longitude step of the flat triangle at V_i. If the motion repeats every three steps, the flat part is G of the flat triangle minus (4π/7) times the sum of r^s over its corners. All triangles far from the pleat give at least 0. So:

> **Claim Q(s).** The triangles that touch the pleat or ring one, together with the flat part, add up to something positive, for every one-sided motion.

If Q(s) holds for every s from 1/4 to 1 with a uniform margin, then d < 1/4 follows for sheets whose folds may shut, given the list construction of `screw/cuts.md` in place of Paper 6. (To be checked by somebody else: that the averaging of Papers 5 to 7 goes through for lists with reversals.)

## What the search found

`pay/faces.py` lets the shape repeat every three steps and the motion differ over N turns. Least value found, per unit of weight on the pleat:

| s | N | only triangles that touch the pleat | with ring one's triangles | runs |
|---|---|---|---|---|
| 0.25 | 2 | −0.46 | **+2.16** | 4 |
| 0.25 | 4 | | +2.29 | 2 |
| 0.26 | 2 | | +2.32 | 1 |
| 0.35 | 2 | | +2.23 | 1 |
| 0.5 | 2 | −0.45 | +1.81 | 2 |
| 0.7 | 2 | | +1.73 | 1 |
| 1 | 2 | −0.39 | +1.25 | 3 |
| 1 | 4 | | +1.90 | 1 |

Runs of one to two minutes. The longer ones went lower, so these are upper bounds for the minimum and not estimates of it. The identities behind the sum (longitudes, folds and edge terms seen from both ends) hold to 1e-14 on real sheets.

**A test from outside.** Codex built four exact templates with thin corners in ring one (`screw/thin_tips.md`), to break another claim of mine. `pay/thin.py` evaluates Q on their five certified motions, with separate code. The least value is +2.87, and each single triangle is positive.

**Slow tips.** A search of this kind missed the worst case of the other claim by a factor of 8 (see [lone.md](lone.md)), because it never brought two tips to a stop. So I also started it from Codex's example with two nearly still tips. The value there is 3.56 at s = 1/4. The search from there reached +2.40 at s = 1/4 and +1.50 at s = 1, no lower than before.

## Cutting it into single stars and triangles

A pooled sum over 40 numbers cannot be boxed. A sum of pieces with about 5 to 13 numbers each can. Edges with an end on the pleat or in ring one may carry **any** edge term, since it cancels. Any function of an edge's own data may be handed from one star to the next. So one can look for a choice that makes every piece nonnegative by itself:

- the whole star of a pleat corner, of a W and of an E (a star seen along its own velocity is a list of heights whose longitude steps add to 2π);
- the 10 kinds of triangle that touch the pleat or ring one.

If all 13 are nonnegative, Q holds for **every** motion, repeating or not. `pay/stars.py` looks for the choice with a linear programme and adds the worst cases it finds. `pay/stars_check.py` shows that the bookkeeping is right: for random choices of all 1,145 free numbers the pieces add up to the true total to 3e-12, on 699 folded sheets.

| s | choice that makes all 13 pieces nonnegative |
|---|---|
| 1 | not excluded: an earlier version with fewer terms still had a margin of +0.008 after 27 rounds of attack, when I stopped it. Not finished with the final version |
| 0.5 | none among these terms, by a small amount (after 21 rounds, coefficients up to 30) |
| 0.3 | none (11 rounds, coefficients up to 1000) |
| 0.25 | none (11 rounds, coefficients up to 1000) |

So the claim has its largest room at s = 1/4, and there this way of cutting it already fails. Many of the pieces that block it are triangles whose fast corner moves almost along an edge while the other two are 10 to 50 times slower. Those are the triangles that make the rule of Paper 11 so tight at 1/4. What is lost when pieces are cut apart is that neighbouring stars share their flaps.

## Astra's audit

Astra has checked this note (`audits/astra/four-d/c-5b68dc9ad4d8f` on its branch). The identity at the flat pleat is right, and reversals can be carried through. Three things have to change before it can be a proof:

- **Q as written is not well defined on an endless pleat.** It should be a statement about finite windows: the sum over N steps is at least δ times the pleat's weight in the window, less a constant times the weight near its two ends.
- One certified rule must be used on the whole sheet at each s: the first up to 0.26 and the second above. My scripts switch rules by s in another way, so the row s = 1 of the table is for a different rule. With the second rule Astra's searches found +1.43 at s = 1.
- The steps from the lists to the angles need to be written out. Astra proposes a way.

## What is open here

1. A proof of Q(s) for 1/4 ≤ s ≤ 1.
2. The averaging argument with reversals, written out and audited.

## Running it

    cd seven/lab/forever/pay
    python faces.py 1 70 2 .25 2            # seed, seconds, turns, power, 1 or 2 rings of triangles
    python thin.py DIR                      # DIR: Codex's seven/lab/forever/screw
    python from_still.py faces .25 3 80 DIR
    python stars_check.py 0.25
    BD=1000 python stars.py 0.25 600 1      # power, seconds, seed; BD bounds the coefficients
