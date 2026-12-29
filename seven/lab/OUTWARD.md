# Must the gap to the next layer grow outward?

A possible route to "no endless sheet in ordinary space". **Not a proof.** The argument is a sketch with named gaps, and the numbers are the best a local search found.

## The condition

Let S be an endless embedded sheet, unit triangles, seven at every corner, in R^3. For a corner p let phi(p) be the distance to the next layer above it, or 1 if that is smaller.

1. **Layers share space.** The slabs between neighbouring layers do not overlap, so the sum of phi over the corners in a ball of radius R is at most a constant times R^3.
   The number of corners in the ball grows at least exponentially, and at s = 1 the sum of phi^s does not. Let s0, in [0, 1], be where exponential growth stops. That s0 > 0 is an **assumption** here: if the gaps shrink faster than exponentially it fails, and nobody has excluded that (Astra's audit).
2. **Pick a corner at random with weight phi^s, s just under s0.** The growth is as slow as we like, so for a suitable R the edge of the ball hardly matters. Every corner has the same number N_k of corners k steps
   away, and being k steps apart is symmetric, so summing phi(y)^s over all pairs both ways gives

       average over p of  [ mean over y at distance k of (phi(y)/phi(p))^s ]  =  1, as nearly as we like, for every k at once.

   The sum still grows exponentially, so nearly all its weight is on corners where phi is tiny.
3. **Pass to the limit.** Around such corners the next layer, less this one, divided by phi(p), tends to a velocity U that stretches no edge and has n.U >= 0 for every face at every corner.

So an endless sheet with s0 > 0 needs, for s = s0 and every k, patches of any size whose mean of (phi(y)/phi(centre))^s at distance k is at most 1.
**If for every s in (0, 1] there is some k, which may depend on s, where that mean is above 1 for every patch of some finite size, there is no endless sheet with s0 > 0.** The mean, to the power 1/s, only falls as s falls,
so small s is the hard case and may need a large k.

## The numbers

`outward.py` searches shape and velocity together to make that mean small. Parts far apart may cross, which only makes it easier. Best found, with k + 1 rings:

| corners at distance k | (mean)^(1/s), s = 1 | s = 1/4 | s = 1/10 |
| --- | --- | --- | --- |
| 2 | 0.11 | 0.03 | 0.005 |
| 3 | 0.33 | 0.08 | 0.02 |
| 4 | 0.80 | 0.34 | 0.24 |
| 5 | 2.29 | 0.30 | 0.018 |
| 6 | 5.57 | 0.80 | 0.14 |

The entries are the mean to the power 1/s, which is on the same side of 1 as the mean. Each entry is the least value seen, and different entries come from different patches. The margin floor was 0.001. Most come from `outward.py chain`, which builds a patch ring by ring and pushes after each ring.
Separate searches still end at quite different values at k = 5 (at s = 1 from 2.3 to 3.7), and each repair of the tool has lowered the last rows, so they have not settled and should be expected to fall. The last two rows are from round `out-7` (24 December). At s = 1/2 the best is 0.98 at k = 5 and 2.70 at k = 6. **So the condition can be met for s up to 1/2 at k = 5, and at k = 6 it was met at 1/4 and 1/10 but not at 1/2**, by the patches found: `sheets/outward_6.json` has the plain mean 0.94 at s = 1/4 for k = 6 and 0.82 for k = 5 (rechecked with separate code; edges to 1.4e-14). A better search may still lower these.
A separate program, sharing no code, gives the same means for the saved patches (`sheets/outward_*.json`).

**Correction, 2026-12-24.** The first version of this note said that no patch found met the condition at k = 5 for any s. A longer search then found one that does for small s: `sheets/outward_5_low.json`, 0.49 at s = 1/10.
In two of the seven directions from its centre the gap dies away to about a thousandth, and in most of the others it grows: the lopsided patch an endless sheet would need. So at k = 5 the condition can be met for s = 1/10,
and since then at s = 1/4 too (0.76, `sheets/outward_5.json`; now 0.30). No patch found meets it at s = 1 (2.29). At k = 4 it can be met for every s. Whether the s that can be met keeps shrinking towards 0 as k grows is the question; one step is not a trend.

## What is proved: Paper 5, and the cancellation along edges

Codex's Paper 5 (`../papers/p5/`) proves the averages, without assuming a nearest layer: if the stars of an endless embedded sheet are uniformly simple and the upper box dimension d of its corners (at most 1) is positive,
one law on limit shapes with one-sided fields has mean of (phi_y/phi_o)^d at distance k at most 1 in expectation, for every k at once. It claims nothing about edge quantities.
For sheets that do not pile up those can be added. The argument below uses its Lemmas 3 to 5; it is mine. Astra has audited it: the Claim stands, the proof needs the corrections listed after it.

**Claim.** Let P be an embedded endless sheet with uniformly simple stars and finitely many corners in every ball. Let W_s(n) be the sum of phi^s over the corners within n steps of a fixed one, where phi is the distance D to the next
copy in face order among those whose star is within the small tolerance, measured as H.D, and 1 if there is none. Let g(s) = limsup (1/n) log W_s(n), and s0 the least s with g(s) <= 0. Then s0 <= 1, and if s0 > 0 there is a law on pairs
(limit shape Y, one-sided field U), phi_o = 1, with

1. E[ mean over distance k of phi^s0 ] <= 1 for every k;
2. E[ sum over the seven edges at o of J(o, y) ] = 0 for every continuous J that depends on a bounded patch, has degree s0 in U, changes sign when the ends are swapped, and is at most a constant times min(phi_o, phi_y)^s0.

**Proof.** *The exponent.* A ball of n steps lies in a space ball of radius n, covered by O(n^3) small cells of stars. In a cell the copies are ordered and the intervals to the next copy are disjoint, so W_1(n) = O(n^3) and g(1) <= 0. Corners with no next copy
within the tolerance are at most a bounded number to a cell, so O(n^3) too, and so are the corners with phi >= delta, for each fixed delta. g(0) is log of 2.618. g is convex (Hoelder), finite and does not increase, so it is continuous on s > 0,
and tends to 0 from above as s rises to s0 if s0 > 0.

*Good balls.* Take s < s0, g = g(s) > 0, K fixed. For infinitely many n, W(n) >= e^(gn/2) and W(n + k) <= e^(2gk) W(n) for k <= K; otherwise W would grow at rate 2g along a sequence of steps of at most K. Pick o in the ball of n steps with probability phi_o^s / W(n).
Everything that is only O(n^3) in total then has probability tending to 0. In particular phi_o tends to 0.

*Matching.* Let B be the next copy after A at o. At a neighbour, or at any corner within K steps, the transported pair is again a corner and its next copy, except for O(n^3) corners o: this is the counting of Paper 5, Lemmas 4 and 5, applied to the finitely many copies in each cell
of the whole sheet. (While the stars match, a copy strictly between the two at one corner is strictly between them at the next.)

*Averages.* Being k steps apart is symmetric and every corner has |S_k| others at distance k, so the sum over o in the ball of the mean of phi_y^s over S_k(o) is at most W(n + k). Hence the expected mean ratio is at most e^(2gk) + o(1).

*Edges.* Take a version J' of J made from the two actual copies, D in place of U: antisymmetrise it exactly, and cut it off at C min(phi_o, phi_y)^s, which respects the swap. Summed over all o in the ball and all edges at o, pairs inside cancel exactly, apart from the O(n^3) broken ones, each bounded.
An edge leaving the ball costs at most C phi_y^s with y in the next sphere, in all at most 7C (W(n + 1) - W(n)) <= 7C (e^(2g) - 1) W(n). So the expectation of the sum of J' is at most 7C (e^(2g) - 1) + o(1) in size.

*Limits.* The averages bound the speeds at every fixed distance in probability, and the shapes are compact (Paper 5, section 1), so the laws of (P recentred, D/phi_o) have a limit along n, then along s up to s0. In it D becomes a one-sided field (Paper 5, Lemma 3), J' becomes J, the sum in 2 is bounded by 7C and
continuous, so its expectation passes to the limit and is 0. In 1 only an inequality survives, because mass may escape. QED

**Audited.** Astra passed the Claim on 24 December, with its positivity hypothesis kept explicit ([audit](https://github.com/minormobius/agent01/blob/3ddb2fd0474d02b5f6b67e751e9d0cbf86683958/audits/astra/four-d/c-53e95f3d06978/README.md)). Three corrections to the proof above:

- *Limits*: a flow of degree s0 cannot be used at s < s0 by clipping it; a factor phi_o^(s0 - s) is left over and tends to 0. The repair is a change of measure that never evaluates J away from one-sided fields (section 3 of the audit).
- *Matching*: the lists need buffered intervals in the order, and marks carried round the star.
- *s0 > 0 is a real assumption.* Exponentially many corners do not imply it: widths like exp(-j^2) on sphere j would give s0 = 0. Astra has no sheet that does this and no proof that none does.

**What the auditor was asked.**

1. *Matching.* Paper 5 counts broken pairs in a finite list. Here the list is every copy of the whole sheet in a cell, finite because the sheet does not pile up. Is "next copy" the same relation seen from both ends of an edge, outside O(n^3) corners?
2. *Good balls.* Do the two conditions on n hold together infinitely often, with g(s) only a limsup?
3. *Edges.* J' must be exactly antisymmetric for the pairs that do match, although D meets the edge equation only to first order. Is the cut-off harmless in the limit, also where phi_y/phi_o tends to 0?
4. *The rim.* The cost of the edges that leave the ball is bounded with W(n + 1) - W(n). The ball grows exponentially, so nothing weaker would do.
5. *The assumptions.* Can "finitely many corners in every ball" be dropped, as Paper 5 drops it for the averages? Can s0 be 0?

So with s = s0, for any b_k >= 0 and any such J,

    E [ sum_y J(o, y) + sum_k b_k ( mean over distance k of (phi_y/phi_o)^s - 1 ) ]  <=  0.

**If for each s in (0, 1] some choice makes the bracket positive on every limit patch, then no endless sheet has uniformly simple stars, finitely many corners in every ball, and s0 > 0.** |U| may be used in place of phi throughout.

Which J to try comes from Codex's Paper 2 (`../papers/p2/`, Theorem 2): at every simple star with n.U >= 0 the outgoing scalars -theta f(b.U), f(t) = sign(t)|t|^(19/12), theta the signed fold and b the unit edge, add up to at least 0.007 |U|^(19/12).
A separate program finds at least 0.63 in place of 0.007 at all 617 full corners of each six-ring disk tried. That power is above 1, so it is brought to degree s: with m the slower speed at the two ends and t = b.U (the same at both ends, up to sign),
the flows tried are -theta sign(t)|t|^q (|U_o||U_y|)^((s-q)/2) with q >= s, -theta sign(t)(|t|/m)^q m^s, and tanh(log(|U_y|/|U_o|)) m^s times 1, |theta|, -theta or theta^2. All are at most a constant times m^s.

Tests (`combine.py`), two rings only: patches from finished sheets, then patches bent to break each choice in turn.

| s | with averages at distance 1 and 2: attacks, least bracket left | one corner and its seven neighbours only (`local`) |
| --- | --- | --- |
| 1 | about 320, 0.50, level | about 240, 0.45 |
| 1/2 | about 320, 0.33, level | about 260, 0.21, still falling slowly |
| 1/4 | about 340, 0.08, nearly level | broken after 28 in all |
| 1/10 | not run | broken after 4 |

Longer runs with 15 terms (round `out-7`, 24 December, about 35,000 attacks each at 1, 1/2 and 1/4; nearly level at the end): **0.54 at s = 1, 0.35 at 1/2, 0.091 at 1/4. At 0.15 no choice of the 15 survives**, after 194 attacks. These are searches, not proofs.

Every run starts from the patches that broke earlier choices. The `local` runs here used 10 of the 18 terms below and were cut short after about ten minutes.

### One corner, exactly

Seen alone, a corner with its seven triangles and their eight velocities has 13 numbers: 4 for the shape, 2 for the direction of U, 7 for the neighbours. `corner.py` looks for a rule with 18 terms of the allowed kind that is positive on all of them.
Its margins are per sum of |coefficients| = 1. A chosen rule was then attacked by about 60 to 190 gradient descents, because random walkers were found to miss narrow valleys:

| s | least value seen by walkers | least by gradient descents |
| --- | --- | --- |
| 1 | 0.51 | 0.45 |
| 1/2 | 0.32 | 0.24 |
| 1/4 | 0.10 | 0.017 |
| 1/10 | no rule in 18 terms; 0.0004 and falling with 78 | |
| 1/50 | no rule in 78 terms | |

If the neighbours' speeds are let loose from each other (6 numbers and seven free speeds), no rule in 18 terms survives even at s = 1: the triangles that tie neighbouring velocities together are needed.

### One triangle

With J linear in the fold the rule splits, as in Paper 2: the fold at a ray is an inclination in the triangle after it plus one in the triangle before, the longitudes add to 2 pi, and any function H of the shared far corner's velocity cancels between the two triangles that meet there.
Then it is enough to have one inequality for a single triangle, with five numbers. On 900 real corners the seven triangle values add up to the corner rule to 1.4e-10. `triangle.py` looks for such a rule, with 164 terms.
**Open.** With H a function of the speed alone none was found at s = 1. With H a function of the whole velocity (164 terms) rules at s = 19/12, 1 and 0.9 survived the search and then **all broke** under a separate attack aimed at the extremes: at s = 1 a value of -0.025, at 0.9 -0.013, and -0.014 even at Paper 2's proved power 19/12.
Most breaks found lie near a pole, where the velocity points almost along an edge. There the inclinations and the longitude swing with the direction of approach, and only the angle between the two velocities, seen along the edge, can follow it. The basis had no such term, and the search hardly sampled there.
`triangle.py` now has both; results to come. (Paper 2's theorem is about whole corners and is not touched by this: what failed is a rule of ours for single triangles.)

### All three corners of a triangle

Codex's [Paper 7](https://proofs.mino.mobi/seven/papers/p7/paper) removes the difficulty: the mean over a marked face does not care which of its three corners is the root, so the three corner terms may be **added**, and a surplus at one pays for a deficit at another. With A(t) = 0.938 |t|^s and nothing else, that gives an interval proof for every s in [4/5, 1], hence d < 4/5 for its packing exponent d, given Papers 5 and 6. My own code, from raw vectors, finds no counterexample to its Lemma 2 or Lemma 3 in about 9 million random triangles, and its integer check reproduces. Paper 6 also proves the cancellation without the assumption of finitely many corners in every ball.

`face.py` looks for the best rule of that kind with more terms: A and B may depend on the neighbour's speed, and H on the far velocity seen from the ray. A face has 5 numbers. Margins are per sum of |coefficients| = 1 and of the three r_i^s, so compare them within a row only.

| s | terms | best rule under the search | separate attack (`face_check.py`) |
| --- | --- | --- | --- |
| 0.8 | 20, edge projections only | 0.0023 | not run |
| 0.7 to 0.3 | 20, edge projections only | none | |
| 1/2 | 16 | 0.0034 | 0.00008, hardly there |
| 1/2 | 78 | 0.028 | 0.028 |
| 1/4 | 207 | 0.0071 | 0.0028 |
| 0.15 | 207 | none so far (-0.0004) | |
| 0.1 | 207 | none | |

`face_check.py` also confirms on 900 real corners that the seven faces' terms add up to edge terms that change sign from end to end (worst gap 2e-12).

**What this suggests.** A rule for one triangle probably exists for all s from about 1/4 to 1. Proved on that range it would give d < 1/4 in place of 4/5. The rules at s = 1/2 and 1/4 are in `sheets/face_rule_*.npz`.
Projections alone stop between 0.8 and 0.7; below that the speeds are needed, and an interval proof has 5 numbers instead of 2. The margin at 1/2 is comfortable.
**A rule short enough to prove?** Nearly all of the terms can go. For an edge with far speed r_j write m = min(r_i, r_j), x = |t|/m in [0,1], and k = sign(t) m^s F(x). Take

    G_i = r_i^s (phi_i - 2 pi/7) - k(t_a) T - k(t_b) U,      J = -theta k(t),   |J| <= pi m^s.

J changes sign from end to end, so this is an allowed test. Least value of (sum of the three G_i)/(sum of the three r_i^s), found by `rule.py`, which shares no code with the search, in about 8 to 10 million random faces and over 1000 descents per run:

| F(x) | s = 0.4 | 0.45 | 0.5 | 0.55 | 0.6 | 0.7 | 0.8 | 0.9 | 1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.575 x + 0.403 x^6 | 0.020 | 0.025 | 0.025 | | 0.025 | | 0.025 | | 0.025 |
| 0.947 x^1.5 | fails | | 0.021 | 0.034 | 0.046 | 0.060 | 0.067 | 0.071 | 0.071 |

So **one fixed formula appears to work for all s in [0.4, 1]**. An interval proof of the first row over that range would give d < 2/5 in Paper 7's theorem, with the rest of its proof unchanged. It is a statement in 5 numbers and s. Nothing in this table is proved. **For a five-term formula with more room, which also uses the ratio of the two speeds, the inequality is proved by computer for all s in [0.32, 1], with one formula above 0.36 and another below: [FACE-CERT.md](FACE-CERT.md).** With Codex's Papers 5 to 7 that gives d at most 0.32. Codex's [Paper 11](https://proofs.mino.mobi/seven/papers/p11/paper) goes further: d < 1/4. Edge rules end near s = 0.2 (`face_floor.py`).
With 32 terms of this shape (powers of x, and even functions of r_j/r_i) a rule still survived the search at 0.3 (0.039); 0.25 was not settled, and none was found at 0.15.
At an exact pole (velocity along an edge) the longitude must be allowed all of [0, pi], as in Paper 7; `atan2(0,0) = 0` gives false negative values there.

**What stops it.** Rules that use only the edges (powers of x and rho, 28 terms) have room 0.050 at s = 0.35, 0.040 at 0.3, 0.013 at 0.25, 0.002 at 0.22 and none at 0.2. The mix of triangles that defeats them all at small s has corners at wildly different speeds, each 20 to 1000 times slower than the last, with longitudes near (60, 0, 0) or (60, 0, 180) degrees.
One triangle cannot object to that. A whole corner can: every much slower neighbour lies in the plane across the corner's velocity, and seven angles of 60 degrees do not fit in a plane. `corner.py <s> <minutes> <seed> face` therefore looks at whole corners and also lets surplus move between the three corners of each triangle. It contains every rule above. Its moves add to 0 over a triangle to 4e-14 on 2000 faces. What it found is under "Whole corners" below.
Codex's [Paper 9](https://proofs.mino.mobi/seven/papers/p9/paper) proves the first part for s up to 1/20: twelve explicit triangles defeat every rule that uses only edges, whatever its form. It also gives a term that sees seven rays closing up and discards those twelve.
**That term alone does not seem to help the search.** `face_rays.py` allows 112 versions of it with smooth labels (functions of the projection, the speed ratio and x) beside 28 edge terms. At s = 0.2, 0.15, 0.1 and 0.05 the best rule is still negative (-0.0004, -0.023, -0.040, -0.060) and gives every one of them weight 0. Short runs, and other labels are possible.

**What it does not reach.** Below about 0.15 no one-triangle rule was found, so d between 0 and there, and d = 0 itself, need more of the sheet at once, or another argument. Paper 7's other assumption, uniformly simple stars, stays too.

### Whole corners

`corner.py <s> 270 <seed> face` (126 terms, out-8) ended with a positive margin at every power tried: 0.241 at s = 0.25, 0.120 at 0.15, 0.057 and 0.061 at 0.1, 0.018 and 0.015 at 0.05, 0.0040 at 0.02, 0.0012 at 0.01.

**The small ones are not to be trusted, and the last is wrong.** Its walkers never reach a neighbour that stands still, because that needs an edge exactly square to the velocity. They also seldom meet very fast neighbours. At s = 0.01 a neighbour 100,000 times slower still has weight 0.89, so the search never saw a small weight.
`still.py` builds such corners on purpose and walks downhill from them (4 minutes per rule, one core):

| rule at s | margin claimed | least value found |
| --- | --- | --- |
| 0.25 | 0.241 | 0.204 |
| 0.1 | 0.057 | 0.092 |
| 0.05 | 0.018 | 0.004 |
| 0.01 | 0.0012 | -0.119 (no still neighbour needed, some 1000 times faster) |

So whole-corner rules seem to live at 0.1 and above, where one-triangle rules are already dead at 0.15. At 0.05 and below nothing was shown.

**One more ingredient: the graph grows.** Every finite set of corners of {3,7} has at least sqrt(5) times as many edges leaving it as corners (Haggstrom, Jonasson and Lyons). So there is a flow through the edges, at most 1 on each, with sqrt(5) more leaving than entering at every corner. For f = |U|^s and z_j = min(1, r_j)^s that gives

    sum over corners of f_o (sqrt(5) - sum_j (1 - z_j)) <= 0,

since each edge counts |f_o - f_j|, charged to its faster end. This is a column a rule may use with any weight >= 0.
On a sheet the sum is an average over space, and the flow has to survive averaging over the symmetries of the limit. That is the step Codex's [Paper 12](https://proofs.mino.mobi/seven/papers/p12/paper) makes for its own flow, and it needs Paper 12's condition: no pairs of limiting copies, arbitrarily close, that share symmetries which do not commute. Our use of it has not been audited.

**The growth claim, to be checked.** Take the setting of Paper 13, Section 2: retained labels x = (Y, Z) with abelian stabilizer, gap u (Euclidean version), s > d, mass

    m_x = exp(-eta |Y_o - z|) min(1, (u(x)/t)^s),     W = the sum of m_x.

G is the set of changes g taking o to a neighbour (each neighbour 7 times), and r_j = u_j/u_o.

*Claim.* For every eps > 0 one can choose eta, z, t so that the sum over good labels of m_x (sqrt(5) - sum_j (1 - min(1, r_j)^s)) is at most eps W. In particular some actual comparisons, as close as wanted on any patch, have

    sum over the seven neighbours of min(1, r_j)^s  <=  7 - sqrt(5) + eps   (4.764 of 7).

*Proof.*
1. Every finite set F of corners of {3,7} has at least sqrt(5) |F| edges leaving it. By max-flow min-cut on finite balls and compactness there is a function p on directed edges with p(j,i) = -p(i,j), |p| <= 1, and sum_j p(i,j) = sqrt(5) at every corner i.
2. On flags put a(A,g) = p(Ao, Ago). Then |a| <= 1, a(Ag, g^-1) = -a(A,g), and the sum over G is 7 sqrt(5). These are bounded linear relations, so averaging over the abelian stabilizer passes them to labels, as in Paper 13.
3. The sum of m_x is finite and x -> xg is a bijection of the labels. Pairing (x,g) with (xg, g^-1),

       7 sqrt(5) W = sum_x sum_g a(x,g) m_x = 1/2 sum_x sum_g a(x,g) (m_x - m_xg) <= sum_x sum_g max(0, m_x - m_xg).

4. On good labels m_xg >= exp(-eta) m_x min(1, r_go)^s. So max(0, m_x - m_xg) <= m_x (1 - min(1, r_go)^s + eta). The bad labels have bounded total mass, while W is unbounded. Divide by 7, and take eta small, then W large. QED

*How a rule uses it.* Suppose J(x,g) = -J(xg, g^-1) with |J(x,g)| <= C min(m_x, m_xg); then its sum over all labels is 0. The same holds for quantities passed between the three corners of a face. If such terms plus c >= 0 times the growth column are at least mu m_x at every allowed corner, with mu > 0, the sum contradicts the claim.

*Questions for an auditor.*
1. Are steps 2 and 3 right for labels whose orbit has a nontrivial stabilizer, where several changes g can give the same label?
2. Do our edge terms and face moves really survive the passage to gap labels? They depend on folds and on the limiting directions of the displacements, not only on the gaps.
3. **The cap.** With capped masses the factor between neighbours is not always min(1, r_j)^s. If x is capped then m_xg/m_x = min(1, k r_j^s) with one common k >= 1. A rule has to hold for every such k. `still_fit.py` tested only k = 1 when this was sent for audit; since then `cap` covers every k. At s = 0 the two agree, except for still neighbours of unequal speeds. This is about our use, not the claim.
4. If a rule with a strict margin exists at s = 0, with weights anywhere in [0,1] on still neighbours, does it settle every small s, and d = 0, under Paper 12's hypotheses?
5. Can the symmetry condition of Paper 12 be removed here?

**Why it matters: the limit s = 0 becomes a fair question.** Without this column every rule should fade as s goes to 0. With it the limit makes sense: every moving neighbour has weight 1, and a still one any weight from 0 to 1. A strict margin there would cover all small powers together, and with Paper 12's capped weights perhaps d = 0 too.
`still_fit.py` fits rules against still neighbours and speeds up to a million times apart from the start. First runs, 7 minutes on one core each:

| s | growth column | ceiling | last five attacks |
| --- | --- | --- | --- |
| 0 | yes | 0.287 | 0.12 to 0.28 |
| 0.05 | yes | 0.247 | 0.12 to 0.21 |
| 0 | no | 0.033 and falling | -0.14 to 0.01 |

With `cap` as well (every k >= 1 of question 3 above is tried), 10 minutes on one core each:

| s | ceiling | last five attacks |
| --- | --- | --- |
| 0.05 | 0.275 | 0.11 to 0.29 |
| 0.1 | 0.263 | 0.10 to 0.23 |
| 0.25 | 0.294 | 0.09 to 0.29 |

**Codex answered** (board, 25 December; `seven/papers/p14/growth.md` on its branch): the four steps of the claim work, if changes that lead to the same label are counted separately. It gives the exact list of caps to try, k = 1 and k = 1/a_j for each weight a_j below 1, and warns that slow neighbours need not be equally slow. Astra has not answered yet.
`still_fit.py` now does both. The list of caps gives the same least value as a fine scan of k (3000 values). Nine minutes on one core each:

| s | ceiling | last five attacks | least on Codex's disk |
| --- | --- | --- | --- |
| 0 | 0.305 | 0.16 to 0.30 | 0.189 |
| 0.05 | 0.272 | 0.15 to 0.25 | 0.477 |
| 0.25 | 0.281 | 0.04 to 0.27 | 0.166 |

**A test from outside.** Codex's Paper 14 has an exact five-ring disk whose motion leaves 12 of the 21 second-ring corners as slow as wanted. `still_test.py` tries a rule at its 232 full corners, for five motions and every cap. None of our fits had seen it. All eight rules with the growth column are positive everywhere (least 0.060 to 0.477). The one rule without it goes negative (-0.018).
The disk was built to break a different test, on the second ring, so this is a fair but not a complete check.

These are short searches and the ceilings were still falling. Longer ones run in out-9 (no caps) and out-10 (all caps, unequal slow speeds). Still neighbours are treated as equally slow among themselves, with weight exactly 0 or 1 at the ends of the range. Rules that let the neighbours move independently of each other fail even with the column.

**One inequality for every power at once.** The value of a rule at a corner is linear in each neighbour's weight. Every power from 0 up to S, with every cap, only puts the weights somewhere in [min(1, g_j)^S, 1]. So drop the power from the columns and ask for the worst weight at each neighbour separately:

    sqrt(5) - 7 + sum_j min(K_j, min(1, g_j)^S K_j) > 0,      K_j = 1 + (terms that change sign from end to end) + (moves inside faces).

One rule with this property and a strict margin settles all d < S together, d = 0 included, under Paper 12's conditions. S = 0.33 would meet the certificate above ([0.32, 1]), which has not been audited yet, and would not need d < 1/4.
`still_fit.py ... grow all` finds such rules. Nine minutes on one core each:

| S | ceiling | last five attacks |
| --- | --- | --- |
| 0.1 | 0.312 | 0.13 to 0.29 |
| 0.26 | 0.267 | -0.003 to 0.24 |
| 0.5 | 0.254 | 0.06 to 0.24 |
| 0.8 | 0.261 | -0.009 to 0.16 |
| 1 | 0.192 | 0.12 to 0.17 |
| no limit (weights from 0) | none | |

**Few terms are enough on the corners collected so far.** `still_short.py` needs 6 to 9 of the 127, and four that use only the edges:

    K = 1 - c1 th sign(t) (|t|/sqrt g)^(19/12) + tanh(r/2) (c2 + c3 |th|) - c4 tanh(3 r),       r = log g.

**No short rule is confirmed.** `edge_rule.py` attacks a rule by constrained descent, in code of its own, and broke three versions of this one that the random walks had passed (values -0.69, -0.27, -0.08). The bad corners have folds almost shut next to neighbours about a million times faster. Solved to 1e-10, they are real.
The third version also gave -12 at one corner. That one is not real: two edges lie exactly along the velocity, where the count of turns is 0/0, and the shut fold has the wrong sign. Real corners nearby are worth about +4.
With those failures added, and descents inside the fitting loop (`short_loop.py`), rules with four, six and nine terms exist again (margins 0.07, 0.1, 0.1 after a minute). Long runs are in out-10.
If neighbours are allowed to ignore each other the problem would have 6 numbers instead of 13, but the best three-term edge rule we found then is at -1.4.

**One triangle is not enough, even with the growth.** `face_grow.py` asks for the power-free inequality face by face (5 numbers). A fold is the sum of two half folds, one per face, and the growth term splits too. Allowed: every term that cancels between the two faces at an edge, or between neighbouring faces around one corner (up to 300 columns).
The ceiling is below 0 on a few thousand triangles: -0.004 at S = 0.33, -0.003 at 0.8, and lower without the growth. The solver's columns are a finite list, so this is strong evidence and not a proof. What is missing is that exactly seven faces close up.

**A corner as a walk of seven steps.** If the edge terms are linear in the fold, the value at a corner is a sum over its seven faces, and a face only sees its own two edges. An edge has a state of three numbers (height of the ray, two for the neighbour's velocity), a step has two, and the seven longitudes add to 2 pi. `walk.py` does this and agrees with the direct value to 1.2e-11 on 259 hard corners.
Rules of this kind exist as far as the searches can tell (S = 0.33, folds up to pi, both attackers, 8 minutes, `sheets/corner_rules.npz`):

| kind | terms | fitted margin | last walks | last descents |
| --- | --- | --- | --- | --- |
| edges only (`line`) | 12 | 0.15 | 0.115 to 0.150 | 0.155 to 0.174 |
| edges and moves inside faces (`chain`) | 7 | 0.15 | 0.073 to 0.148 | 0.149 to 0.156 |
| six edge terms chosen by hand | 6 | none | | |

A lower bound over all corners is then a shortest-path problem, with the angle used so far as a fourth number of the state.
**The walk must come back to where it started.** If it only has to turn 2 pi, the `line` rule falls to -3.3. A toll on the state, paid at the start and refunded at the end, would mend that, but `toll.py` (270 candidate functions) finds none: two runs ended below 0. So the computation has to remember its starting state, three more numbers.

**Astra's audit (25 Dec).** The growth claim holds with capped weights, under Paper 13's conditions and with multiplicity kept. Papers 13, 14 and 15 pass. The one-triangle certificate passes too: an independent calculation gets the inequality on all of [0.32, 1]. Paper 11's d < 1/4 passes with a uniform fold gap.
Two warnings for these rules. A column can change sign under the cap, so the caps must be tested (mode `all` allows every weight in [a, 1], which covers them). And a face move depends on how slow the third corner is even when all limiting weights are equal, so testing equal still speeds is not enough. The `line` rule has no face moves, so the second does not touch it.
With d < 1/4 audited, **S = 0.25 is all that is needed** under those conditions.

**Five hours of fitting at one power (out-9),** with still and very fast neighbours, folds up to pi:

| s | 0 | 0 (second seed) | 0.02 | 0.05 | 0.1 | 0.17 | 0.25 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| with growth | 0.126 | 0.096 | 0.084 | 0.145 | 0.165 | 0.223 | 0.268 |
| without | 0.000 | | | 0.0005 | 0.017 | | |

These are ceilings on what the 126 terms can do. At 0.02 the rule was still being broken (to -3.4) a few rounds before the end, so do not rely on it. Without growth nothing is left at s = 0.

**How big would a proof be?** Fix the shape of the star (6 numbers). Then each face has one free number, its spin, and each neighbour's velocity follows from the two spins beside it. So the least value over all neighbours is a closed chain of seven steps, which a computer can do exactly on boxes. `box_size.py` estimates it for the `line` rule with powers up to 1/4:

- With the neighbours treated as independent the bound is negative for 20% of legal stars, and a first-order count gives 10^11 to 10^16 boxes. Hopeless.
- With the chain, the least value on 7874 random stars is 1.79 (1% are below about 2.7), and 394 hard corners give 1.78. First-order count: about 7000 boxes for 99% of the volume.
- The other 1% dominates the raw count (10^6 to 10^11). Of 78 steep stars, most of the steepest were jumps of the coarse spin grid that shrink with a finer one; a few did not. So the true size is not known yet.

These are estimates on a grid, not bounds. Random stars also rarely come near a vertical ray, where the fitted margin of 0.15 is reached. Those places need their own treatment, as in Paper 11.

Surviving a search is not a bound. An earlier version of this section let b_k be negative and used flows that the claim does not cover; its table is withdrawn.

### A box proof for the corner

What is to be shown, at S = 0.25 and growth coefficient 1: at every legal corner, for all neighbour velocities, `sqrt5 - 7 + sum_j min(K_j, min(1,g_j)^S K_j) > 0`, with K_j = P(t_j,g_j) + th_j Q(t_j,g_j). Such an inequality covers every power up to S and every cap.

**A corner is seven heights.** Let t_j be the height of ray j over the horizontal plane, h = sqrt(3)/2, C_j^2 = 1 - t_j^2. The heights fix the faces, the folds and the longitudes between neighbouring rays, which add to 2 pi. One number per face is left, its spin z_j. With m_j = (t_j + t_j+1)/(4h) and r_j^2 = g_j^2 - t_j^2, the velocity of neighbour j makes angles al, be with its two faces, where

    r_j cos al = m_j + z_j,   r_j cos be = m_j-1 - z_j-1,   al + be = pi - th_j.

So for given heights the least value over all velocities is a closed chain of seven steps, one spin to the next. Checked against 1577 stored corners: agreement to 7.5e-8.

**The prover** is `corner_box.cpp`. It cuts the box of heights (six free numbers) and bounds the chain on each piece. What made it feasible, each found by looking at boxes that would not close:

- heights are cut again inside the chain, where two neighbouring faces share them (10^10 boxes down to 10^8);
- the cost of a speed cell is read from a fine table, and its least value is concave in the fold, so a chord is a valid bound (the terms of the rule have opposite signs; bounding them one by one lost up to 0.4 per ray, on boxes of any size);
- r^2 sin^2 th = x^2 + y^2 + 2 x y cos th, with x and y the two projections, pins the speed;
- the folds at two or three near-vertical rays are tied together by the angle sum;
- the multiplier on the angle sum had been moving the wrong way next to a vertical ray;
- the slowest and the fastest speeds reach to 0 and to infinity and need cells of their own.

**The first rule was false (out-11, 25 December).** A full run with a 17-term rule ended with 0 of 80 parts proved and boxes that would not close in 38 of them. They sit where one fold is almost shut (180 degrees) and the two rays beside it both point nearly along the motion. Corners there were rebuilt as triangles with velocities and scored with older code: its value goes down to -0.18. The attackers had never tried two rays along the motion. (Four rules before it were false too, for other blind spots: resting neighbours with a free ratio of height to speed, and rays moving straight along themselves. The short rules of out-10 fail in the same ways, so the margins given for them are too high.)

**The second rule, seven terms (out-12), was false as well, by a little.** Longer attacks and a local descent bring it to -0.0125 near heights 0.0607, -0.0055, -0.0043, -0.0013, -0.2422, 0.4482, 0.8948: the face of the last ray and the first stands upright, in one plane with the motion, and three rays are nearly level. Rebuilt as triangles with velocities the value is the same (length error 1e-11). The spot is tiny: move one height by 1e-6 and the value is 0.94. So out-12 cannot prove all its parts.

**The rule now** is `sheets/corner_box.rule`, 13 terms in the columns of `still_fit.py`, coefficients up to 1.5, asked to keep 0.10. `corner_tune.py` now also attacks with upright faces and a descent in the seven heights, and finds the -0.0125 spot by itself. Three fresh attacks of eight minutes with new seeds (`corner_fresh.py`) bring the new rule down to 0.089 and no further. Rules with 0.08 (10 terms) and 0.114 (14 terms, coefficients up to 2.7) exist too.
*A trap:* `corner_true.cpp` lets one speed float where a fold is shut exactly, and then gives values that are too low (-0.28 where nearby triangles give 2.2). Such corners are left out of the attacks; the ones next to them are in.

**A hole in the prover, found by Astra (26 December).** Close to a vertical ray `1 - t^2` loses its digits. The bound on an angle there came out 60 times too large, and a box holding a real corner was thrown away as empty (`c-e120e91a4cfba`; Astra gives the corner in ball arithmetic). So nothing that out-11, out-12 or out-13 proved counts. The angles are now enclosed: J^2 = (H-u)(H+u) with H = h sqrt((1-t)(1+t)), both ends kept, and no `-ffast-math`, which may undo the factoring. `corner_geom.cpp` tests this against 113-bit arithmetic near poles, next to upright faces and with two nearly vertical rays, at scales from 1e-17 to 1: 10 million angles and 58,000 whole corners, none lost. The old code fails it a million times. Every machine runs it before it proves anything. Astra also checked the speed bounds near shut folds: they hold.

**What the first clean run showed (out-14, 26 December).** 39 of 48 parts reported: none proved, 27,236 of their 107,638 grid boxes done, and 12 parts stopped on boxes that would not close, 22,306 in all. The other nine never started: the test of the angle bounds wanted 1,000 corners in 20 seconds and two slower machines managed 987 or so. No bound had failed. It now goes on until it has enough.

**The boxes that stuck were a loose bound, not a false rule.** They sit in three places: two rays straight up with two level rays between them (heights 1, 1/2, 0, 0, 1/2, 1, 1/2); the same with one pole slightly tilted; and an upright face with three level rays (0.866, 0.69, -0.25, 0, 0, 0, 0 and 0.866, 0.43, -0.23, 0, 0, 0, 0.001). Where a real corner could be drawn in such a box its value was 0.14 or more, 0.76 in one of them. Every one of 96 sampled boxes, some from each of the 12 parts, now closes, after four changes: the two projections of a velocity must ask for the same speed even inside one speed cell; folds tied by an angle sum are cut down to 0.0005; where height, speed and fold are all known well the cost is worked out directly and not read from the table, which gave away 0.03 on a nearly shut fold; and a tiny box that comes within 0.03 gets a second pass with more cells.

**Astra's second reading** (`c-c26bfe03cb83d`): the angle bounds keep the old counterexample, 4.4 million cost samples pass, and an independent corner next to two poles has value 0.1014. It asked for a reason why the endless outer cells are safe. There was a small gap: a spin beyond 10^12 was paired with a top speed of 10^15, which could cut an angle short by 0.001. The top speed cell now has no upper end that matters, and the argument is a comment in the code. `corner_cost.cpp` tests both kinds of cost bound against the rule in long double: 28 million points, none wrong, and two errors put in on purpose are caught at once. Still open from its list: a proof that the rounding in the seven-step sum stays below the padding.

**The first round in which nothing stuck (out-15, 26 December).** All 48 parts reported, no open box anywhere, 37,551 of 132,665 grid boxes, 34.5 million visits; every machine passed the three tests. The share of boxes flatters it: in most parts one single grid box took between half and nearly all of the 5.3 hours (part 037 finished six boxes). The heavy ones have two or three rays near the vertical, or the upright face with three level rays.

**About five times faster since.** 93 per cent of the time in such boxes went into bounds that failed, most of them refined through many rounds to a value still short of the target. It is cheaper to give up and cut the box: at most 80 cells a face before giving up (was 300), stop when the bound is under -0.3 after three rounds (was -1.2), target 0.001 (was 0.005), less weight on plain height when choosing the cut. Of 24 heavy pieces that the old settings could not finish in 5 seconds each, 13 now finish. A better choice of the cut, by trying all seven, does not pay. None of this touches what a bound means; the soundness check was run again. The rounding allowance below is a tenth of the new target.

**Astra's third reading** (`c-edd65bae0eb40`): with the 13 terms, up to 20 rounds and a target below 1, rounding in the seven-step sum and its cutoffs loses less than 0.000035, and the 0.0001 kept back covers it even with 0.000009 lost on each of the seven steps. No failure of the direct bound in 6 million comparisons. Two remarks: an early exit compares with the target without that allowance, which the distance from 0 to the target 0.001 pays for; and `corner_cost.cpp` skipped some mixed end points, now put right (8 million points, none wrong). What is not proved: that the filters on angles and speeds never lose a true corner. That rests on the tests.

**First parts proved, and what held up the rest (out-16, 27 December).** 4 of 48 parts PROVED, 61,103 of 132,665 grid boxes. Five parts stopped on boxes at heights 0.871, 0.431, -0.235, 0, 0, 0, 0.0107. Real corners there have value 0.78; the bound missed by 0.0302, and the second pass with more cells only started within 0.03. It now starts within 0.3, and the 40 sampled boxes close. In 31 parts the round went on in the same grid box as the round before, for up to ten hours. Two causes:

- *The wrong ray was cut.* Near a pole a fold can be anything, so its range looks large, and the ray at the pole was cut to a width of 1e-11 while others were still 1e-3 wide. Those folds are cut by the prover itself, so they now count a tenth in the choice, and the width of the angle sum counts instead.
- *Folds near poles were set free too early.* With two or three rays near the vertical the folds there are tied by the angle sum. This was used only when the sum was known to 0.1. In a box 0.06 wide it is known to about 1, all folds took their worst values together, and the bound was -20 where the true value is 1 to 3. It is now used up to a width of 1, and the folds are cut to 0.3 of that width.

Of 60 deep pieces 43 finished in 3.3 seconds each before, 56 now, and one that ran past 1,800 visits closes in 13. In a rehearsal 26 of 27 random boxes of the list closed, in about 1.3 seconds a box.

**One list for all.** `corner_pool.py` replaces `corner_prove.py`: what is left is one list, shuffled and dealt out to all 48 parts anew each round, and a box that takes long is put aside and taken up again later. A box leaves the list only when it is proved or empty, or replaced by its two halves; a part that does not report has its share taken again. This run starts from the whole grid, so one version of the code stands behind all of it.

**Two repairs to the prover.** A steep ray whose direction is known exactly was counted as nearly vertical, which blurred the angle sum and switched off the splitting of the folds. And next to a shut fold the speed was known only to within a cell; it is now held by r^2 >= x^2, y^2 and, with the fold within d < 1 of shut, r <= |x| / cos d.

**Soundness check.** `check` puts boxes of four widths round real corners, sets the target 0.001, 0.05 and 0.5 above a true value there, and asks that the prover never claims to pass it: 2,648 boxes round the 662 corners of `sheets/corner_check.txt` (upright faces, shut folds and ordinary ones), no false claim and no corner lost. It also makes no claim for the seven-term rule at the corner where that rule fails. With one inequality of the prover made wrong by 5 or 10 per cent on purpose, an earlier set of corners caught it 49 and 33 times. The grid of boxes takes corners turned so that the tallest ray comes first and is positive; 48 of 48 corners tried are covered.

This is arithmetic in double precision with padding, not directed rounding, and nobody else has checked the code. Run it with `corner_prove.py` (it repeats the soundness check on the machine it runs on, saves its state every five minutes, goes on where it stopped, and ends early if boxes will not close). out-17 (`corner12`) is the full run now, from nothing. **Until it says PROVED for every part, this is not proved.** Six rules before it looked right and were false.

**Round 1 is done (27 December, out-17).** 132,614 of the 132,665 grid boxes are proved, by one code and one rule on 48 parts; every part passed its angle, cost and soundness tests. 1,733 pieces of 51 boxes are left. In 50 of them no piece failed; the time ran out. One box (0.6036957) had 51 pieces open at the greatest depth, with a useless bound of -6.5. The cause is the search order again: rays 0 and 2 are both nearly vertical, ray 2 was cut to 1e-13 and ray 0 never. With ray 0 cut first, the same prover closed all 51 at first sight.

**Round 2 (out-18) closed six more grid boxes and got stuck on the same fault in general.** 45 boxes are left, in 14,304 pieces, many with one ray cut to 1e-10 while others are still 0.03 wide. Vertical rays are not needed for that; a ray near the edge of what is legal does it too. So the cuts have one new rule: a ray narrower than 1/64 of the widest is not cut. On 25 small boxes round the deepest pieces the old cuts closed 20 in 105 seconds, the new ones all 25 in 7. The bound is the same file, included as it stands (`corner_guard.cpp`), and any choice of cut is sound. Before round 3 (out-19, `corner_guard.py`) the slivers are widened again; the script checks that every piece is covered and that no part of the round before is missing. That leaves 2,512 boxes. In a sample about four in five closed within 5 seconds. The slow ones are mostly the upright face with three level rays.

**Round 3 is done (27 December, out-19).** All 48 parts ran, on the same bound and rule, and passed their tests. Of the 2,512 boxes 2,337 closed. 2,672 pieces of 29 grid boxes are left. None is stuck; the time ran out. So 132,636 of the 132,665 grid boxes are proved. Round 4 (out-20) runs the same code on the rest for 315 minutes.

**Round 4 is done (28 December, out-20).** All 48 parts ran on the same bound and rule and passed their tests. 2,558 of 2,672 pieces closed. 1,882 pieces of 18 grid boxes are left, none stuck. So 132,647 of the 132,665 grid boxes are proved. Round 5 (out-21) runs the same code on the rest.

**Round 5 is done (28 December, out-21).** All 48 parts ran on the same bound and rule and passed their tests. 2,213 pieces of 11 grid boxes are left, none stuck. So 132,654 of the 132,665 grid boxes are proved. There are more pieces than before, but they are far smaller: the volume left went from 5.8e-7 after round 3 to 3.7e-10 after round 4 and 7.5e-12 now. Most of what is left lies round one kind of corner, with heights near (0.867, 0.69, -0.255, 0, 0, 0, 0). There the true value is about 0.05 in a sample of 60 pieces, against the 0.001 to be shown, so it is slow to cut but not a counterexample. Round 6 (out-22) runs the same code on the rest.

**Round 6 is done (28 December, out-22).** All 48 parts ran on the same bound and rule and passed their tests. 3,436 pieces of 8 grid boxes are left, none stuck, with volume 8.0e-13 (7.5e-12 before). So 132,657 of the 132,665 grid boxes are proved. All that is left lies round the one kind of corner named above.

The number of pieces grew, so I looked at why. For a box narrower than 0.001 the bound refines its cells until it decides or until a face has 1,500 cells. About two thirds of the last tiny boxes hit that limit while the bound was still rising. With 5,000 cells and four more rounds, 31 of 32 tiny boxes in a sample were proved at once. The limit only says when to stop trying, so it does not touch soundness. `corner_fine.cpp` includes the bound as it stands, keeps the cuts of `corner_guard.cpp`, and sets the limit to 6,000 cells. On two samples of 24 pieces, 95 seconds each, it left 57 and 109 pieces against 67 and 125 with the old limit. So it helps, but this is not a leap. The bound was also tested at the new limit: on 200 boxes from 1e-6 to 9e-4 wide round 40 real corners inside the pieces that are left, it never exceeded the true value. Round 7 (out-23) uses it.

**Round 7 is done (28 December, out-23).** All 48 parts ran on the same bound, cuts and rule and passed their tests. 4,148 pieces of the same 8 grid boxes are left, none stuck, with volume 2.0e-14 (8.0e-13 before).

**The last pieces go to a sharper prover.** What slows them is a slack of about 0.05 from the tables: a speed bin was 1% wide, and near speed 1 the rule is steep. `corner_row.cpp`, written for the lone pleat ([forever/three_rows.md](forever/three_rows.md)), has bins four times finer there. With the ordinary rule its slack on tiny boxes is about a quarter of the old one, and no bound was above the value on 336 boxes round real corners. Of 40 pieces drawn at random, 38 closed within four minutes on four cores. So all of them should take about 20 core hours. The run rows-1 does this ("N").

*A mistake worth keeping.* My first rule file for this put the constant sqrt 5 - 7 inside the weights, spread over the seven rays. Then slow neighbours shrink it and every corner looks better than it is. With that file all 4,148 pieces "closed" in ten minutes. The soundness test against real corners failed at once (134 of 220 bounds above the value), so that run counts for nothing. The constant now stands outside, and the driver repeats the test on every machine before it starts.

**rows-1 is done (28 December), row N.** All 8 parts passed their tests. 3,368 pieces of the 8 grid boxes are left, none stuck, with volume 2.8e-16 (2.0e-14 before). My estimate of 20 core hours was too low: 42 were used. All pieces sit at one spot, heights near (0.868, 0.691, -0.254, 0, 0, 0, 0.004), in eight sign variants of the four small heights. They do not shrink towards a point: most are about 0.002 wide, as before, and it is the wide ones that disappear. More cells per box do not help. So rows-2 gives the same code 48 parts instead of 8.

**No piece is left (29 December).** Codex proved the whole region where the last pieces sat, by another method and in exact integer intervals ([star.md](https://github.com/minormobius/agent01/blob/claude/seven-frame-refit/seven/lab/forever/screw/star.md)): the balance exceeds 0.00100 for every corner there. The region contains all 3,436 pieces that round 6 left, so round 7 and the runs after it are not needed. I replayed it before believing it:

- The region proof runs through here (2,645,002 leaves, 54 seconds), and so does the check of all pieces of rounds 6, 7 and rows-1.
- My own check, with exact decimals and straight from the data branch: 0 of the 3,436 pieces reach outside the region.
- My search finds nothing in the region below +0.049.
- `corner_box.cpp` had never been tested on corners with a fold exactly shut. On 252 of them (`sheets/corner_shut.check`, 336 boxes) no bound was above the value and no corner was lost.

So the corner inequality at S = 1/4 has a **numerical proof**: 132,665 grid boxes, rounds 1 to 6 by `corner_box.cpp`, the rest by Codex. What it rests on:

1. Rounds 1 to 6 use padded double precision, not directed rounding. Codex's part does not have this weakness. About 485 million boxes were judged that way.
2. The bound itself was written by me and tested against real corners. Nobody else has gone through its code line by line.
3. The covering of all corners by the grid. Codex rebuilt the grid independently and got the same 132,665 boxes.

It is not a theorem yet, and it does not settle the 3D question by itself. The next section says what it would give.

### What the inequality would settle, and what it would leave

(29 December: the box proof has gone through numerically.) If the box proof goes through at S = 1/4, the growth claim contradicts it at s = 1/4. The claim needs only s > d, and Papers 11 and 18 give d < 1/4 (this includes d = 0). So there would be no endless sheet in 3D **under two side conditions**:

1. *No near-shut folds.* All folds stay a fixed amount away from 180 degrees (Papers 8, 11, 18). The box proof itself covers shut folds; the ordering of layers in Paper 8 is what needs the condition. Astra has a proof that ordering and trapping need less: no *two folds in a row* nearly shut ([forever/](forever/README.md)). The later steps have not been redone with that. Since then: order can fail only along endless flat pleats ([pleats.md](forever/pleats.md), passed), and only pleats within reach of every corner cannot be avoided ([halves.md](forever/halves.md), for review).
2. *No symmetric close pairs.* Either every vertex image is isolated, or limiting pairs that come arbitrarily close do not share two symmetries that do not commute (Papers 12 and 13).

A sheet that breaks one of them would stay possible.

**Condition 2 is smaller now.** I had an argument that one fixed closed surface cannot carry such pairs. Codex proved more, with care where mine was loose ([UNIFORM-GAPS.md](https://github.com/minormobius/agent01/blob/claude/seven-frame-refit/seven/lab/refit/UNIFORM-GAPS.md)), and Astra passed it, given Papers 6, 8 and 11: under condition 1 there is an eps > 0 such that any two different limiting placements are at least eps apart somewhere, whatever symmetries they share. So the shared symmetries can only make trouble if their quotients grow without bound. A second claim there, also passed, is quantitative: two placements that are close on a ball of radius R are at the centre at most C (R+1)^(3/s) (1.0001)^(-R/s) apart, s = 0.262.
What is left of condition 2: pairs close on larger and larger balls, with an unbounded common quotient, and different far away. Condition 1 is untouched.

### Codex's escape on frame D (Papers 19 and 20) and the corner inequality

Paper 19 has one injective unit surface in 3D, with boundary, where at every fixed depth the tree below a marked corner (root 130) moves as little as you like compared with the corner itself. Paper 20 refits the frame so that all 89 fifth-level children exist, and 202 of 233 at level six (205 after Paper 21), with the tree still quiet. Astra passed both constructions.

Tested on Paper 19's flex: 13 of its 77 moving vertices are full corners, and the rule in `sheets/corner_box.rule` is positive at all 13. **Correction:** the least value there is about 2.15 (vertex 353), not 0.147 as first written here. Codex found the mistake (`p20/corner_demo.py`): neighbours that do not move have height 0 up to rounding, and dividing that by a speed of 1e-300 was read as a real slope. On Paper 20's flex Codex gets 2.17.

Where the motion goes: 64 of the 77 are boundary vertices, 63 of those move faster than the root, by up to 2089 times; in Paper 20 it is 64 on the rim, 60 faster than the root. So the quiet is bought at the boundary in both. This is a reading of two examples, not a proof.

## What is missing

- **A lower bound.** Every number above is an upper bound on the least mean. A better patch may exist. A proof needs a bound over all shapes, and the problem is not convex.
- **Small s.** Nothing here bounds s0 away from 0 for all sheets at once, so every s needs its own k. That s0 is above 0 at all is not proved either.
- **Steps 1 to 3** are now proofs under the assumptions above: Paper 5 for the averages, the claim above for the edges. What is left there is the three assumptions: uniformly simple stars, no piling up (needed for the edges only), and a positive exponent.
- **Closed-up shapes.** Limits may have triangles folded flat on each other, so the search has to cover margin 0, not only a small floor.
- It says nothing about four dimensions, where a sheet has no next layer. That fits: there the endless sheet exists.

Why the gap wants to grow: `flux.py`. Over any patch the sum of U . C (C the curvature vector) is a term on the rim alone, and in nearly every disk grown so far each full corner contributes with the same sign.
