# All 45 remaining stars require motion

31 December 2026 · [Exact replay](long_straight_fixed.py) · [Crossing data](long_straight_fixed.json) · [188-star state](long_straight_refits.md)

**Local maximality theorem.** Retain the faces and vertices of the 188-star state, including the translating base. For each of the 45 missing centers in the 233-center row, a full star there is impossible even if every retained coordinate may change by up to **0.0001** from its given value. New vertices have no prescribed displacement bound. The claim presumes all unit edges and incidences are maintained. The box is in the given frame. This does not bound the attainable count on a different placement or after larger motions.

## One missing neighbor

In 43 cases the missing point X has three old unit-distance neighbors O,U,V, with O the center. Put u = U−O, v = V−O and c = u·v. The vectors are unit. If c < −1/2 the common sphere intersection is empty. Otherwise the two possibilities, for the nondegenerate ranges verified here, are

    h = 1 / (2(1+c))
    X = O + h(u+v) ± (u × v) sqrt((1−h)/(1−c²)).

Subtracting the squared-distance equations fixes the in-plane component. The squared length of that component is h. The replay verifies strict inequalities on c for each retained coordinate box. It allows all positions of the new tip, with either sign.

| Outcome for the two signs | Centers |
|---|---:|
| No sphere intersection | 4 |
| Both fail a four-face distance test | 5 |
| One fails the distance test and one has a strict piercing | 22 |
| Both have strict piercings | 12 |

The [four-face test](long_straight_six.md) can be used on any cyclic window of the completed link. The replay reconstructs the seven-cycle from the tower before checking those inequalities. For each piercing the certificate names two faces and an edge. The [five Cramer numerators](long_edge.py) must have a common strict sign throughout the enclosure. Normalization gives positive weights on both ends of the edge and all three vertices of the other face. This forces an intersection beyond any shared simplicial face.

## Two missing neighbors

At 15247 even the face on the edge to 24670 with new tip 39918 is impossible. At 15262 the corresponding edge goes to 24693 with new tip 39956. The other new neighbor can be ignored. The latter certificate uses two triangles from the common base two translations below the sector.

For a unit edge AB let Z be the third vertex of its retained incident triangle. Write M = (A+B)/2 and T = (B−A) × (Z−M). All candidate tips occur on these two semicircles for 0 ≤ s ≤ 1, with t = 1−s.

    (t² Z ± 2st T + s² (A+B−Z)) / (t²+s²)

At s = 0 the new point coincides with Z and is forbidden. All other endpoints are included. Every determinant in a piercing test is affine in the new tip. After multiplication by the positive denominator it has three quadratic Bernstein controls. The [edge checker](long_edge.py) bisects those controls and accepts a cell if their signs force a piercing. An exact zero at the first control is allowed only at the excluded repeated tip, with strict signs on the other controls.

A paired test can also cover a cell. In each of two tests the segment weights and two triangle weights have strict signs. The remaining triangle numerators use the same four positions with opposite required signs after orientation is accounted for. At least one test therefore succeeds, including when the determinant vanishes. An interior point of the tested edge still lies on a closed triangle and the edge is not a shared edge. The replay checks the four labels, permutation parity and edge incidence.

| Center | Single-test cells | Paired-test cells |
|---|---:|---:|
| 15247 | 7 | 1 |
| 15262 | 10 | 2 |

Every occurrence of an old coordinate in these tests is enclosed with the same 0.0001 allowance, including the translated base faces. The two routes cover the 43 + 2 gaps.

```sh
python3 -BS long_straight_refits.py
python3 -BS long_straight_fixed.py
```

A useful next test is to change the shared rim triangles first, before growing more private tips. The [distance thresholds](long_straight_lens.md) identify three sites where the necessary change is much larger than the common allowance proved here.
