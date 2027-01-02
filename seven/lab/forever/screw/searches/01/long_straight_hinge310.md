# One triangle at 569 forces three losses

2 January 2027 · Computer-assisted local obstruction for independent audit

[Attaining fit](long_straight_trade534.md) · [Earlier fit and 426 obstruction](long_straight_gate426.md) · [Verifier](long_straight_hinge310.py) · [Cover](long_straight_hinge310.cpp) · [Crossings](long_straight_hinge310.json)

## Statement

On either fifth disk, fix the 617 old positions of the
[all-bridge fit](long_straight_relay568.py) for any 0 < k ≤ 10⁻⁶.
This includes its changes at 309,426,534,573. Write U,V for the two
interior points in the new fan at 569, ordered from the 568 side.
Require just the triangle 569,U′,V′ in the extension, with U′ and V′
each within **0.03 in every coordinate** of U and V respectively
in that same frame. No other new positions are prescribed.

* Center 313 cannot be complete.
* At most one of 310 and 311 can be complete.
* The earlier 426 obstruction still applies, even without the triangle.

Consequently among the original 322 or 317 centers together with 568
and 569, the maximum number simultaneously complete is **321 or 316**.
All four of 310,311,313,426 are original centers. The
[ten-turn fit](long_straight_trade534.py) attains the bound even with
all 385 bridges, retaining 310. It leaves the triangle unchanged.
The earlier fit exhibits the other choice, 311, with one further loss.
These counts concern that specified set of centers. Other additions
elsewhere, moving the fan further, or changing the old disk remain open.

## The decision at the hinge

At 310 write W,A,B,D,C,F for unit rays to 204,530,725,the new interior
point,801,426 respectively. With 203 last this is cyclic link order up
to reversal. We need a test when W and F are very close and an
intersection may pass from one face to the next. Use brackets for scalar
triple products and set

    n = W − A/2,     r = A − W/2,     s = A − B/2.

The test requires all these strict signs.

    n·B < 0 < n·F
    [W,A,D] < 0,   [A,B,D] < 0,   [W,A,F] > 0,   [W,C,F] > 0
    r·C, r·D, s·F, s·C, s·D > 0

Define H on ray space by

    H(X) = [W,A,X] / (n·W)       if n·X ≥ 0
           [A,B,X] / (−n·B)      if n·X ≤ 0.

The formulas agree on the switching plane. Indeed n·W = 3/4, n·A = 0,
and B − (n·B)/(n·W) W, A, X are coplanar there. So along the two
straight segments F to C to D, H goes continuously from positive to
negative. At a zero X with n·X ≤ 0 write X = α A + β B. Then
β = (n·X)/(n·B) ≥ 0 and α = (s·X)/(3/4) > 0. At a zero on the
other side write X = α A + β W, with β = (n·X)/(3/4) ≥ 0. On CD,
α = (r·X)/(3/4) > 0. On FC write X = (1−t)F + t C with t > 0.
Then α [W,A,F] = [W,X,F] = t [W,C,F] > 0.

Thus X is nonzero and a small positive multiple gives a common point
away from the apex of one triangle over WA or AB and one over FC or CD.
Those pairs share only the apex combinatorially. This rules out the
whole branch, including a crossing exactly on the hinge.

To check the two positive determinants, replace F by a positive
multiple of F−W. With u = 310−203, v = 204−203 in position notation,
the exact old turn x = −3/10000 gives

    F−W = |x| ((u−2v)(−x) − 2 u×v) / (1+x²).

The verifier uses the vector inside the outer parentheses.

## Cover and controls

Use the [integer interval tests](long_straight_angles.hpp) with
[three-sphere roots](long_straight_refine.hpp). Each fan has three
old faces. Both tips range over both half-angle charts and the last
point over both sphere signs. Infeasible roots can be discarded,
unresolved ones require refinement or the other center's obstruction.
The Python driver checks that the listed edge and face in each test
are available at that stage. Local labels 613,614 are widened U,V,
610 is B for testing 311, and 617–619 are reused within each trial fan.

1. Exclude 313 by [two-circle subdivision](long_straight_price569.cpp)
   against old faces and the single widened triangle.
2. Take 512 initial closed chart intervals for B, from 204 about
   310–530. For each, try to exclude 310 with C free, using only old
   faces, the candidate fan and the hinge test above.
3. If that fails, try to exclude 311 with both its tips free using old
   faces, the single widened triangle and the bridge 310,530,B over
   the whole interval. If both tests fail, bisect B and repeat.
   A limit reached without covering a band fails verification.

Both grids on both disks gave the same counts. Visits below count
successful covers only.

| Center | Final B bands | Visits |
|---|---:|---:|
| 313 | independent | 852 |
| 310 | 408 | 3,384 |
| 311 | 106 | 43,812 |

The hinge test discharged 299 branches of the successful 310 covers.
As controls, the 311 test fails to exclude the original B and the
313 test fails to cover after removing its rows using the retained
triangle. A failed cover alone gives no existence assertion.

    python3 -BSu long_straight_hinge310.py
    python3 -BSu long_straight_hinge310.py --fine

The next question is whether an *arbitrary* complete fan at 569 on
these old positions can avoid the two exclusions.
