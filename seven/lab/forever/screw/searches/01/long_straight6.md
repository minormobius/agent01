# The sharp sixth-band edge count and three independent repairs

30 December 2026 · [Parent strip](long_straight5.md) · [Fixed-strip checker](long_straight6.py) · [Positive inputs](long_straight6_fits.json) · [Exclusions](long_straight6_cuts.json) · [Refit checker](long_straight_switch.py) · [Refit data](long_straight_switch.json)

**On the fixed five-ring strip exactly 87 of 89 edges on one side admit an extra triangle individually, and the sharp simultaneous maximum is 86. Keeping the first four rings and refitting just the fifth allows all 89 at once.** The three necessary repairs can be chosen independently at each height, including nonperiodic choices. A separate fit with all 89 edge triangles has 38 full rim stars per side.

Here a rim star is completed when all seven triangles around its center are present. A new triangle across an old boundary edge is only one part of that task. These results are on the straight strip itself. We have neither a complete sixth band nor a rule for continuing to the whole plane.

Replay here with Python 3.10+ and assertions enabled.

```
python3 -BS long_straight5.py
python3 -BS long_straight6.py
python3 -BS long_straight_switch.py
```

## What the count means

Use the labels of the positive half of the [tower](long_straight.md#2-building-the-strip). Types 55 through 143 are its fifth rim, in boundary order given by the code. Call each consecutive edge by the type of its required new tip, 144 through 232. The last edge crosses the height seam. The count concerns one copy of these 89 edges at any fixed index. There is no periodicity assumption on a proposed extension in the upper bounds. Every positive witness repeats by the unit translation.

| On the original five-ring geometry | Individually possible | Impossible even alone |
|---|---:|---:|
| Edge triangles | 87 | 2 |
| Stars with one private tip | 20 | 14 |
| Stars with two private tips | 36 | 19 |

For the 56 possible stars each witness uses only its own new vertices. The 33 impossible centers are

    55 59 60 63 64 72 73 74 77 78 79 80 82 86 96 97 98
    99 103 104 105 119 120 121 125 126 127 128 129 130 131 132 141.

The two joint witnesses omit {192,203,227} or {192,203,228} and close 34 or 30 stars respectively. Both lie on the positive side of the rail and can be used simultaneously with their reflections on the opposite rail. This gives a lower bound of 34 simultaneous stars on the fixed geometry. The 56 individual decisions give an upper bound. We do not assert optimality of 34.

The checker reconstructs each new point by [the exact guide formulas](long_straight.md#3-coordinates-and-verification) on grid 10¹² or by its sphere-intersection sign. It compares new triangles to **both** old sides and the central strip, and to all other new triangles, including translates. The exact vertical span bounds the offsets. Integer boxes include the rounding error and all overlapping boxes undergo [the separating-plane checks](long_five.md). Individual witnesses are allowed to cross y = 0. This freedom helped at 138 and 140. At 102 a narrow cell where exclusion failed led to a positive fit.

## Why three edges must be lost

Edges 192 = (119,73) and 203 = (126,77) cannot be extended individually. The [one-edge test](long_28.md) covers the circles of possible apices with 10 and 13 strict piercing tests respectively. Even independent changes to all retained old coordinates by at most 10⁻⁴ in each component preserve these exclusions, conditional throughout on the old triangles remaining unit.

The third loss is different. Consider the two edges 227 = (86,141) and 228 = (141,142). Each is individually possible. Put the origin at 141 and let a, b, z point to 86, 142, 54. The old faces are the cones on az and zb, truncated at those unit endpoints. Suppose x, y are new tips over the first and second edges. Use basis (a,b,z) and write

    x = αa + βb + γz,      y = δa + εb + ζz.

The one-edge tests on the two sides of the certificate for 141 leave just one arc each. The 27 strict and two paired cuts are valid even with coordinate changes up to 10⁻⁶. On those arcs the checker proves

    α < 0,  β > 0,  β + γ > 0,      δ > 0,  ε + ζ < 0.

Indeed the basis determinant is negative. Negated Cramer numerators therefore give the coordinates up to a common positive factor. The inequalities hold on all rational quadratic controls of the two arcs and are linear in the variable point.

If γ ≥ 0 then x − αa = βb + γz gives a nonzero common ray of the first new cone and the old cone on bz. Likewise ζ ≥ 0 implies ε < 0 and gives a common ray with the old cone on az. Thus γ and ζ are both negative. After dividing x and y by −γ and −ζ respectively, their z coefficients are both −1. The first vector has negative a coefficient and b coefficient greater than 1. The second has positive a coefficient and b coefficient less than 1. Adding a positive multiple of a to the first and of b to the second makes them equal. This gives a common ray of the two new cones. In every case scaling sufficiently far down puts a nonzero point in both triangles, which share only their center. This proves incompatibility.

Together the two single exclusions and this pair force at least three losses. The two joint witnesses attain the bound and certify every other individual edge.

## Free-star exclusions and necessary motion

Each of the 33 excluded stars also has a full [two-edge certificate](long_free.md). The checker allows both new edge tips and all intervening private vertices to move. The tables reference actual lifted old triangles. The side tests use the rational semicircle parameter, with its initial coincidence excluded. The verifier checks every pruning decision and every subdivision in the product of the surviving boxes. The one-private case uses the bare second side of the same verifier.

| Products | Further splits | Distance | Side piercing | Middle piercing | Paired middle | Cone | Paired cone |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1,855 | 3,067 | 2,452 | 708 | 464 | 384 | 495 | 419 |

All 4,922 terminal tests pass with the retained old coordinates enlarged by 10⁻⁷ in each direction. The 33 certificates suffice for a necessary motion bound. For each one collect the types used in its tests and its incident old faces. For 119 and 126 use just the single-edge proof and for 141 just the pair proof. Those three sets have 16, 16 and 19 types and are pairwise disjoint. Thus clearing every edge already requires three distinct regions to change.

To complete **all** stars at one index, the types of vertices displaced by more than 10⁻⁷ in some coordinate must meet every one of the 33 sets. The checker finds a minimum hitting set by selecting the first uncovered set, trying each of its allowed types and removing every set that type hits. This exhaustive recurrence gives **at least four types**, or **at least six fifth-ring types if the first four rings stay fixed**. This counts types across the lifts used in the proofs, allowing nonperiodic motion. It is a lower bound from this collection of witnesses. Meeting all the sets need not suffice for completion.

## Independent repairs along the infinite strip

Begin with the joint witness missing 192, 203, 227. Discard private vertices from its incomplete stars. Its 34 complete stars remain. The following table lists the only fifth-ring guide entries changed by each binary choice. All three choices exist at every integer height m.

| Edge restored at m | Guides at m | Guides at m+1 | Fifth-ring positions involved, including dependents |
|---|---|---|---:|
| 192 | 72 | 58, 59, 96 | 9 |
| 203 | 76, 77, 78, 128 | — | 9 |
| 227 | 141 | — | 2 |

All nine guides are two-parent choices. Their changes and the corresponding sixth-ring edge guides are in the refit record. Every center through level four keeps its old position. The first repair uses **two** successive heights. This offset lets it clear the neighboring faces without tying consecutive choices together.

To prove independence, label every affected lifted vertex by the single choice controlling it. Propagate these labels through the parent lists, adding the specified height shifts. Four additional stars have to lose their private paths during a nearby repair. The verifier assigns these labels explicitly. Each face depends on at most one choice. Its possible coordinates and even its presence can therefore be read from the all-off and all-on fits. Both are exact unit fits. The checker verifies that at each of the three old obstructions every retained position used in that proof depends only on its corresponding choice at m or is constant. Consequently leaving a choice off really leaves its obstruction intact, even after all the other repairs. For 227 this conclusion uses the presence of 228.

The checker compares all 428 representative face variants through offset three, skipping only 1,646 pairs requiring opposite values of the **same** choice at the **same** height. Of 639,284 compatible pairs, 8,973 have overlapping padded boxes and pass the separating-plane test. Greater offsets are disjoint by height. This covers every doubly infinite binary sequence for each of the three choices. The vertices off the rail remain strictly in y > 0, so the same choices are independently available on the opposite side after reflection and translation.

The one-step offset of the first repair is forced for these two local variants. Suppose the part at m containing 72 is on, while the part at m+1 containing 58 is off. The upper triangle (37,58,96) pierces the lower triangle (45,27,72). In the reverse mismatch the upper (95,58,153) pierces the lower (115,301,302). Both are strict segment-triangle tests. Hence the two parts have to agree across exactly this seam. The all-pairs check shows that imposing this agreement suffices, with no relation between successive repaired seams.

With all choices on, all 89 edges are covered and 24 stars remain complete. In the separate denser refit the first four levels still agree exactly, all 89 edges are covered and **38 stars are complete**. Its 418 face representatives on one side pass 611,325 comparisons with displacement allowance 4·10⁻⁷ within that side. The first four levels agree with the five-ring record in this series, which differs from the geometry of the earlier four-ring record.

The next construction question is whether closing a missing star can be made into another local replacement that keeps all earlier stars and both new edge tips compatible with its neighbors. The three repairs above establish independent control of edges. They also illustrate the difficulty of carrying private paths through a change in the layer underneath.
