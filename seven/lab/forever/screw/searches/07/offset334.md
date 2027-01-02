# Seven 07 · The flat back error can stay linear in the diameter

1 January 2027 · Draft for independent review · [Exact replay](offset334.py)

The linear order of [pair334 (2)](pair334.md#1-statements) is sharp.
For any prescribed number of copies ≥ 2, at arbitrarily small
tolerance, the first copy alone can have

    |x′−x| − 1 > 0.3 D,                                                (1)

where D is the maximum distance between corresponding vertices
of different copies. The constants are uniform in the size of
the family. Even countably many work with D a supremum. This
example concentrates the error on one copy.

## 1. Move one tip

Use the [template, scaled coordinates and analytic solves of slide334](slide334.md#1-an-exact-template-and-two-openings)
on the same 17 faces. In the calculations A,V,I,j stand for
A′,B′,X′,x′, and U for unprimed A. The v coordinate is along h k,
h = √3/2. Take small t > 0. Change the prescribed v increment
at j alone from e/9 to

    e/9 + t/2.

Only j and M change. The same nonsingular solves apply. When
e = 0, the derivative of j at t = 0 is (0,0,1/2), by the bars
to A,V. Write R for twice the derivative of M. The bars require

    (A−M)·R = (z−M)·R = 0,     (j−M)·R = (j−M)·(0,0,1)

at the template, in its physical metric. These determine R.
The replay solves by converting a cross product covector with
the inverse metric and retaining a positive denominator.

For 0 < e ≤ t² the modified copy is embedded. Use exactly the
separating covector test of [slide334 §2](slide334.md#2-embedding-and-projection).
The only altered split direction is from N to j, now positive
vertical. The other altered vertex M has no limiting duplicate.
The replay checks all 136 internal pairs with the new direction.

## 2. The other copies still fit

First set e = 0 in every copy. Translate **unmodified** folded
copies by λ(1,0,−t) where

    t ≤ λ ≤ (1+κ)t

for some fixed small κ > 0. They are separated from each other
by at least c t |λ−λ′| by slide334 §3. Every unchanged face of
the first copy is likewise at distance at least c t² from each
translate. For the three altered faces compare to the 12 faces
of the reduced translated disk.

* Against CBy and BNy, all three of AMj, AjV, AzM have v ≥ 0
  while the translated faces have v = −tλ. The same test works
  for AjV against BCY, BYX, BXU, BUx, BxN since X,U have negative
  v before translation, x has strictly negative limiting v, and
  B,C,Y,N have zero v.
* For the remaining 25 pairs the replay finds strict supports
  at λ = t using constant and first-order data. Here are the
  tests. Without a limiting match, all nine corner differences
  from the altered to the translated face must be strictly
  positive on the covector. Otherwise require a common value
  on the matching limiting corners, with each extra corner
  strictly below on the first face or above on the second.
  Require also a positive product on **every** matched difference
  to first order, including equal labels in the two copies.

In scaled coordinates twice the matched derivative starts at
(2,0,0) from translation. Subtract (0,0,1) for j against N,
subtract R at M, and add (0,0,−4) for a match against U.
These are all corrections. As in slide334 move the covector
continuously to stay constant on the matched corners of the
first face. The strict signs on differences divided by t persist.
Since the derivative rows depend continuously on λ/t, the
positive margins persist uniformly for sufficiently small fixed
κ. Thus these 25 distances are at least c′ t. All 36 comparisons
together give a uniform lower bound of order t².

Open the modified copy with e ≤ t³. For a finite family use
distinct parameters and take all openings positive and so small
that the O(e) motion of each copy costs less than a quarter of
its nearest separation bound. For infinitely many, take
λ = t(1+κ 2^(−n)), n ≥ 0. Again take e ≤ t³ separately at each
parameter, which has positive distance from all its neighbors.
The perturbed disks remain disjoint and embedded. For L ≥ 2
finite copies one can space the L−1 translates equally to keep
set distances at least a fixed positive multiple of t²/L.

## 3. Size of the error

The bar xN stays unit. With N−x evaluated at the template, the
modified first copy therefore has

    |j−x| − 1 = (N−x)·(0,0,1/2) t + O(t²) = (√2/4)t + O(t²).

For the translate at λ = t the maximum displacement to first
order is at j. Its speed is √19/4. The speed at M is
|(1,0,0)−R/2| < 1 by the exact test, and every other speed
is one. Translates differ by at most κ t times the norm of
(1,0,−t) before opening. Thus by shrinking κ and t, the ratio
in (1) can be made arbitrarily close to √(2/19) > 0.3. The
O(t³) opening errors are uniform. In the original labels the
three matching errors and D are all below 4t for small t,
and the two side distances stay bounded away from zero.

Run `python3 -BS slide334.py` and `python3 -BS offset334.py`.
The checks cover the finite certificates. The small-parameter
and arbitrary-family arguments use continuity as above.
