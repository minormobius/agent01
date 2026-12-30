# A translating strip with full sectors of 2, 5, 13 and 34 stars

30 December 2026 · [Previous two states](long_straight_sites.md) · [Fixed and refitted eighth band](long_straight8_joint.py) · [Sector replay](long_straight9.py) · [Integer guides and cuts](long_straight9.json)

**At any set of integer heights separated by at least four, complete all 34 consecutive stars of a ninth-band sector.** The same infinite strip through band six is present at every height. Its 43 complete fifth-level stars per height include the consecutive pair 123, 124. At selected heights all the interior descendants of that pair close for three further steps, with counts 5, 13, 34. The tips at the two ends of a new row also meet a parent outside the selected interval. We keep those tips but omit them from the next list of centers. This is a finite-depth construction repeated along an infinite line. The two side boundaries and the continuation to unbounded depth remain open.

All numbers refer to one side of the [straight ladder](long_straight.md). Its positive side stays in y > 0 off the rail, so the reflected construction on the opposite rail is available as before. All coordinates come from exact circle and sphere constructions. The integer triples divided by a billion are guides for choosing a direction.

## The first obstruction and its repair

Start from state 2 at every height, including its original seventh band. The 13 centers, in order, are

    843 844 521 845 846 522 847 523 848 849 524 850 851

**Exactly nine can be completed together.** The [joint guides](long_straight8_joint.json) retain the 422 old face orbits and all 14 new edge triangles. They reach 462 face orbits. Conversely 522, 523, 524 and 850 each fail in isolation. The upper bound permits arbitrary new coordinates at just one height. The old geometry includes the translated neighbors. The [exclusion checker](long_straight8_cuts.py) reads [four certificates](long_straight8_cuts.json) for the [free-tip test](long_free.md). It checks 99 strict and nine paired edge exclusions, 32 side cuts, 20 extra side cells described below, and 87 products with 125 splits and 212 terminal tests. The allowed coordinate errors for the old unit data in the stated order are 10⁻⁷, 10⁻⁵, 10⁻⁶ and 10⁻⁵.

One can reach **eleven together at every height** by changing the two sixth-band guides 200 and 322 and refitting the seventh band. The only sixth-level positions that move are 200, 322, 323 and 325. The fit retains the full 43 and five preceding stars and reaches 467 face orbits. It leaves 523 and 851 open. This is a lower bound with refitting allowed.

### The double coincidence at 522

This side test also applies to other fans satisfying the same sign and size conditions. Translate the center C to zero. Name the old neighbors in order A, P, Z, B (846, 323, 199, 847) and put H = 523. The new path runs from A through u, x, w to B. All these neighbors have length one. The three old triangles used below are CPZ, CZB and ZBH. Ordinary strict tests lose their margins as u tends to P and x tends to Z.

Use the basis P, B, Z. On each extra side cell the rational controls show that u has all three coordinates positive and u·Z > 1/2, except at the forbidden endpoint u = P. The first control there gives nonnegative coordinates and equality in the dot product. Every other control is strict and every noninitial parameter gives positive weight to one of them. Write x = aP + bB + cZ. The checker proves c > 0.

If a or b is nonpositive, add the least nonnegative multiple of u that makes both coordinates nonnegative. At least one is then zero. The Z coordinate remains positive. A sufficiently short positive multiple of this vector lies in Cux and in CPZ or CZB, contradicting injectivity. This eliminates entire side cells. On the others we may assume a,b > 0.

Write F = P − Z/2, G = B − Z/2, t = |x−Z|²/2. Then

    x − Z = aF + bG − tZ.

This follows by dotting with Z and using P·Z = B·Z = 1/2. The checker gives |x−Z|² < 1/2000. As |F|, |G| < 1 we have 2t ≤ |x−Z|(a+b+t), hence t ≤ (a+b)/80. The bounds u·F > 13/20 and u·G > −1/20 and the relation u·x = 1/2 < u·Z give

    13a/20 < b/20 + t,     a/b < 1/10,     t/b < 1/70.

Now the edge xu must pierce the interior of ZBH. In [the five Cramer numerators](long_edge.py) for code 5 on old ZBH and new Cux, two are strictly negative directly. The other three contain x−Z. Divide them by b > 0 and replace this difference by G + rF − sZ. All three are strictly negative at all four corners of the rectangle 0 ≤ r ≤ 1/10, 0 ≤ s ≤ 1/70. They are affine in (r,s), proving the strict piercing even arbitrarily near the singular limit. This argument never uses the second free tip w.

## Changing the spacing

Return to the original state 2 **through band six**. Keep its whole 402-face block at every height. At each height choose a truncation depth 6, 7, 8 or 9 from a single guide set. Every triangle added above six uses height-zero labels in the representative copy, and the parent lookups have offset zero. Thus the different choices never disagree on the coordinates of a shared vertex.

| Guide set | Faces at depths 7, 8, 9 including the base | Newly full stars | Forbidden minimum depths (lower, upper) at distances 1, 2, 3 |
|---|---|---|---|
| First | 422, 471, 591 | 5, 13, 32 | (7,7), (7,9), none |
| Complete | 422, 471, 596 | 5, 13, 34 | (7,7), (7,8), (8,9) |

Use one row throughout. For example with the first fit a depth-nine sector may be followed two heights later by a depth-eight sector. Reversing these depths causes a strict crossing. For the complete fit the minimum spacing between two depth-nine sectors is four.

The table is necessary and sufficient for these guides. A forbidden pair persists if either depth increases. Each entry has a strict edge piercing verified on the indicated two heights. For every remaining pair of triangles, the replay checks padded integer boxes and separating planes after canceling the common barycentric weights. It handles the largest state at offset zero. At positive offsets it skips only the forbidden products, checking offsets through three and four respectively. Larger offsets are separated by vertical span. The two checks cover 1,163,787 and 1,505,032 compatible pairs, including 9,698 and 9,746 overlapping boxes respectively. Pairwise intersection only in the shared simplex gives injectivity for arbitrary allowed sequences.

For the first fit, even with all ninth-band faces removed, neither 2215 nor 1368 can close on its fixed eighth band. The proof uses the repeated base and just one sector through depth eight, with a coordinate allowance of 10⁻¹⁰ under the unit constraints. The shared edge would need tip 3583. The two individual proofs use four and 454 product leaves. Together with the construction this makes **32 sharp** there. Releasing the earlier position at 522 and rebuilding dependent positions led to the complete fit. The higher capacity costs extra spacing for these particular coordinates.

## Replay

Run from this directory with assertions enabled. The first command retains the original individual positive controls. No search or numerical optimizer is needed.

```sh
python3 -BS long_straight8.py
python3 -BS long_straight8_cuts.py
python3 -BS long_straight8_joint.py
python3 -BS long_straight9.py
```

The [next replay](long_straight10.md) closes exactly 82 of the 89 interior children on a refitted ninth band. The test for an induction would have to control the shared edge tips at both ends of each sector and all encounters with older faces through arbitrarily many steps. The spacing table alone supplies neither condition.
