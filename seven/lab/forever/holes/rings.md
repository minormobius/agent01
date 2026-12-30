# How many rings fit in a hole?

30 December 2026. Follows [README.md](README.md). The proofs are short and not yet read by anyone else. The searches prove nothing.

**Short answer.** One ring is certified, a second was not found. And the question is not a smaller one: **a hole that takes any number of rings exists exactly when an endless sheet exists.** So holes are no shortcut.

This also corrects the last note. It said to look for a surface with holes and no handles for the layers to pile up on. Such a surface has to pile up on itself (Theorem 2), so it cannot be the simple bottom of the pile.

## Setting

A hole has a rim C₀ of at least three corners, each still short of at least three faces. Finish all corners of C₀. That is ring 1, and its new corners form the next rim C₁. Go on from there. A corner that lacks g faces adds g − 2 corners to the next rim. A new corner lacks 4 or 5 faces, so from C₁ on every rim is at least twice as long as the one before: |Cᵢ| ≥ 3·2^(i−1).

"Sheet" below means unit triangles, seven at every corner, that never pass through each other. In a limit they may touch.

## Theorem 1: filling a hole is the whole problem

**If k rings fit in a hole, a full disk of about k/2 − log₂ k rings fits in space. So some hole takes any number of rings if and only if there is an endless sheet. If there is none, one number K bounds the rings in every hole of every shape.**

*Proof.* Let k = 2m + 1 and take a corner v on C_m. All corners within m steps of v lie on C₀, …, C_2m, so they are complete.

These steps could close up round the hole. Send each corner of Cᵢ₊₁ to its first neighbour on Cᵢ. Neighbours go to neighbours or to the same corner, so this never lengthens a path. A loop round the hole that stays at depth i or more is therefore at least |Cᵢ| long. Take i = ⌈log₂ m⌉ + 2. Then |Cᵢ| is more than 2m + 2, so no two corners within m − i steps of v are the same point. The disk of that radius round v is an ordinary disk of the tiling, placed without crossing.

If k can be as large as we like, so can the disks. Put v at the origin. Each corner stays in a bounded region, so a subsequence converges, and the limit is an endless sheet. In the other direction, take one star out of an endless sheet. The outside is a hole that takes any number of rings. If there is no endless sheet, the disks have a largest radius, and that bounds k for all holes at once. ∎

## Theorem 2: without handles a surface branches

**Let S be a complete surface of unit triangles, seven at every corner, without crossings and without handles. Then every finite set A of its corners has at least |A|/3 neighbours outside it.** So the corners within n steps grow at least like (4/3)ⁿ.

*Proof.* Without handles, the edges that touch A form a drawing in the plane, with no double edges, on A and its outside neighbours ∂A. By Euler there are at most 3(|A| + |∂A|) − 6 of them. At most 3|A| have both ends in A. As every corner has seven edges, at least 7|A| − 3|A| = 4|A| edges touch A. So 4|A| ≤ 3|A| + 3|∂A|. ∎

The corners within n steps also lie in a ball of radius n, whose volume grows only like n³. So S comes back arbitrarily close to itself. The surface under a pile of layers is therefore one of two kinds:

- **It does not pile up itself.** Then it grows slowly and must have handles. For every ε it has finite sets A with at most ε|A| edges leaving, so at least (7 − ε)|A|/2 edges for 3|A| coordinates. That is a surplus of nearly half an edge condition per corner. Periodic surfaces are the known examples.
- **It piles up on itself as well.** Then the question comes back unchanged.

## Straight up cannot go on

The piece in [README.md](README.md) moves straight up and is a graph over the plane. That way of filling a hole ends:

- **In the flat pattern, after one ring.** Seen from above, a unit triangle is at least √3/2 = 0.866 long, whichever way it is tilted. After ring 1 the shadow of the hole is a hexagon only 0.309 across. No triangle fits.
- **In any hole, after finitely many rings.** Seven is odd, so seven triangles round a corner cannot all stand upright ([proof](../README.md), "A sketch that would shrink condition 1"). By compactness their shadow has at least a fixed area κ > 0. Shadows cover each point at most three times when summed over corners, so a hole with shadow area F finishes at most 3F/κ corners. Rims double, so the number of rings grows at most like the logarithm of the size of the hole. The smallest shadow I found in a search is 0.379, so κ is at most about that.

So in a deep hole **the direction of motion has to turn**, or the filling must stop being a graph. Paper 1 used its fourth dimension as one fixed direction for ever. In three dimensions no fixed direction can do that job over a filled hole.

## Searches

[rings.py](rings.py) asks for exact edges, an outward motion at every face and no crossing, all at once. About a minute per run.

| Start | Ring 1 | Ring 2 | Ring 3 |
| --- | --- | --- | --- |
| hole of side 1 | found often | 0 of 52 tries | |
| hole of side 1, repairing the earlier shapes that crossed | | 0 of 39 | |
| hole of side 2 | found often | 0 of 10 | |
| hole of side 2, straight up only | found often | 0 of 18 | |
| hole of side 3 | found once | 0 of 3 | |
| **one corner, for comparison** | always | found often | not found |

The last row says how to read the others. This solver also stops after two rings on a plain disk. So the failures measure the solver as much as the problem.

## What this leaves

The useful target is not deeper holes. It is a surface of the first kind: slow growth, handles, exact edges, and layers that leave it. The count says such a surface has about half a condition per corner too many, so its edge conditions must depend on each other. [squeeze](../squeeze/README.md) shows this happens on periodic surfaces, and that layers over a closed one then have to sweep out volume, which is forbidden.

**Update, same day:** yes for layers that stay close over the whole surface, no for layers that peel away or spiral in. See [pressure](../pressure/README.md).

**Next question.** Does the volume argument also rule out every surface of the first kind, not only the closed ones? A set A with few edges leaving is almost closed, so the volume it sweeps has to be paid for by its few boundary edges. If that can be made exact, only surfaces that pile up on themselves are left.
