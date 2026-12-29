# A chord shorter than the edge

29 December 2026 · [Ordinary rule](star.md#1-exact-rule-and-domain) ·
[Height reductions](star_range.md) · [Verifier](star_short.py)

**Claim.** Suppose an ordinary star has B ≤ .0010079. Orient a
maximum absolute height positively. For **each** such maximum
there is a ray two positions away with height strictly above
3/4 whose tip lies strictly less than one unit from the tip of
the maximum ray.

The intermediate fold θ satisfies **cos θ < −1/3**. Both velocity
projections there are at least a third of the transverse speed.
This gives a necessary condition on a nonconsecutive pair.
Only consecutive tips are required to be at unit distance.

## Reducing the question to three products

Let t₀=x=M, t₁=y and t₂=z ≥ 3/4, with unit directions u,b,v.
The [spacing result](star_patterns.md#no-isolated-steep-ray)
allows this choice with z>3/4, reversing order if needed.
The [projection identity](star_range.md#an-obtuse-fold-at-every-maximum)
gives

    (1−3 cos θ)/4 = u·v ≥ xz − √((1−x²)(1−z²)) = D(x,z).

It suffices to prove u·v > 1/2 since the squared chord is 2−2u·v.
The projection bound D increases in both positive arguments.
We use 29/32 < M < .999. All comparisons with radicals below
are verified by rational squaring.

* If four rays are steep, each maximum can choose a partner
  across y ≤ 1/4 in the two [listed words](star_patterns.md).
  The inclination comparison below gives the result already.
  This observation also works independently of the later full
  exclusions of those words.
* If M ≤ 15/16, [three steep rays are excluded](star_range.md#three-steep-rays-force-m-above-1516).
  For a double the longitude lemma below gives z > .82, and
  D(29/32,.82) > 1/2.
* Otherwise suppose u·v ≤ 1/2. The two comparisons
  D(.948,3/4) > 1/2 and D(15/16,.771) > 1/2 force
  x < .948 and z < .771. Also y > .46 by inclination.

For the inclination comparisons use θ = T(y,x) + T(y,z), where

    T(y,s) = arcsin((s−y/2)/√(3(1−y²)/4)).

For 0 ≤ y ≤ .46 and s ≥ 3/4 this is positive, increasing in s
and decreasing in y on the legal interval. The sign of the latter
derivative is that of ys−1/2. Lowering s to its comparison value
keeps the pair legal, as does then increasing y to the stated cut.
At (x,z,y) = (29/32,3/4,1/4) and (15/16,3/4,.46) the cosine is
below −1/3. In the verifier `shared` checks this by multiplying
by r=3(1−y²)/4 and using the cosine addition formula.

It remains to check the following three products with the common
first coordinates

    15/16 ≤ t₀ ≤ .948,   .46 ≤ t₁ ≤ .75,   .75 ≤ t₂ ≤ .771.

| Steep positions | Remaining coordinates | Visits | Depth |
|---|---|---:|---:|
| 0,2 | t₃,t₆ in [0,.75], t₄,t₅ in [−.25,.25] | 7 | 5 |
| 0,2,4 | t₄ in [.75,.948], others in [0,.75] | 186 | 13 |
| 0,2,5 | t₅ in [.75,.948], others in [0,.75] | 410 | 19 |

These ranges follow directly from the gaps and sign bounds of
the [classification](star_patterns.md#reading-the-remaining-words).
The three-way split costs **603 visits** in mode 14 with limit
120,000 per product, 64 cells, 16 passes and switch 500.

## Longitude lemma for the lower band

Suppose now that 29/32 < x ≤ 15/16 and the star has exactly
two steep rays. The [band tests](star_range.md#three-steep-rays-force-m-above-1516)
give y ≥ 1/2, t₃,t₆ in [0,1/4] and |t₄|,|t₅| ≤ 1/4. We prove
z > .82 using only longitude after this reduction.

Write φ(a,b) for the [ordinary face longitude](star.md#1-exact-rule-and-domain).
Suppose z ≤ .82 and put w=1/4, h=1/2 and
L(x)=(x−√(3−3x²))/2. The seven longitudes sum to at least

    φ(x,h) + φ(z,h) + φ(z,0) + φ(0,w) + φ(w,−w) + φ(−w,L(x)).

To verify the lower bound use the [derivative](star_charge.md#1-a-differential-identity)
φₐ=(b−a/2)/((1−a²)J). First decrease y to h. For each outside
height a=t₃ or t₆, one neighbour has height at least 3/4 and
the other has magnitude at most w. The sum of their two longitudes
increases with a. After multiplication by 1−a² the positive term
is at least (5/8)/(√3/2) and the other is at least −(3/8)/(3/4)
since J ≥ 3/4 on the small square. Extend by continuity to J=0
on the steep side. Thus decrease t₃ to 0 and t₆ to L(x), the
respective legal lower endpoints in [0,w]. Here φ(x,L(x))=0.
On the three remaining faces the cosine formula gives the stated
minima by taking t₄=w and t₅=−w.

The sum φ(z,h)+φ(z,0) decreases with z on [3/4,.82], since
J(z,h) ≥ J(z,0) and 1−z < z. Substitute .82. On each of the
16 intervals [a,A] of width 1/512 covering [29/32,15/16],
use φ(a,h) and φ(−w,L(A)) for the two terms involving x.
The first increases with x and the second decreases. For the
latter round L(A) upward by rounding the square root down at
scale 10⁹.

All six resulting lower angles have positive real and imaginary
parts in the representation (1/2−ab)+iJ(a,b). Round J down at
scale 10⁹ and clear denominators with positive factors. The
verifier multiplies these complex integers in order. On every
interval a partial product has negative imaginary part and the
final product has positive imaginary part. All arguments added
are positive and smaller than π/2. Their sum has therefore passed
2π, contradicting the longitude condition. This proves the lemma.

## Reproduction

The first command checks the rational estimates, including the
longitude lemma. The second also runs the three payment tests.
The [underlying band and spacing proofs](star_range.md#signed-tests)
are separate.

    python3 -BS star_short.py --inventory
    python3 -BS star_short.py

## Squared chord below 7/8

A second, independent choice of products gives **u·v > 9/16**,
so the squared chord is below 7/8 and **cos θ < −5/12**.
This also puts both intervening velocity projections at or
above 5/12 of the transverse speed. In the four-steep case
the same comparison at (29/32,3/4,1/4) suffices for the chosen
partner. Both four-steep words have since been excluded in full.

* In the lower band use D(29/32,.86) > 9/16. To cover z ≤ .86
  retain 29/32 ≤ x ≤ 15/16, 1/2 ≤ y ≤ 3/4 and 3/4 ≤ z ≤ .86
  with the same outside and remote intervals as in the longitude
  lemma. This is a single test. It replaces the use of the lemma.
* In the upper band use D(.969,3/4) > 9/16 and D(15/16,.816) > 9/16.
  The common first coordinates can now be taken as
  x in [15/16,.969], y in [0,.75] and z in [.75,.816]. Use the
  same three completions as above with .969 in place of .948
  throughout. This covers both possible orders of the three
  steep rays relative to the chosen pair.

| Product | Visits | Depth |
|---|---:|---:|
| Lower double | 201 | 13 |
| Upper double | 1,964 | 18 |
| Upper triple at positions 0, 2, 4 | 3,578 | 19 |
| Upper triple at positions 0, 2, 5 | 10,635 | 30 |

The total is **16,378 visits** with budget 125,000 per product.
The other settings are unchanged. Replay with

    python3 -BS star_short.py --strong

## Fold beyond 120 degrees

**For any maximum and any steep partner two positions away,
the intervening fold has θ > 2π/3.** More precisely

    u·v > 5/8,     |u−v|² < 3/4,      cos θ < −1/2.

Both velocity projections there are at least half of the
transverse speed. The [no-adjacency result](star_patterns.md#no-adjacent-steep-rays)
excludes the four-steep case. Thus the partner is separated
from the maximum by one nonsteep ray. The procedure of the
preceding section now uses D(29/32,.897), D(.986,3/4) and
D(15/16,.858), each strictly above 5/8.

| Product | x | z | Visits | Depth |
|---|---|---|---:|---:|
| Lower double | [29/32,15/16] | [.75,.897] | 31,225 | 33 |
| Upper double | [15/16,.986] | [.75,.858] | 10,045 | 26 |
| Upper triple at 0,2,4 | [15/16,.986] | [.75,.858] | 14,824 | 29 |
| Upper triple at 0,2,5 | [15/16,.986] | [.75,.858] | 45,891 | 32 |

In the upper products the shared height y ranges over [0,.75].
Use the same three completions as in the first table, capping
the third steep height at .986. In the lower product use y in
[.5,.75] and the bounds on t₃ through t₆ from the longitude lemma.
This last test is redundant given the [full lower band](star_range.md#closing-the-band-through-1516).
With it the total is **101,985 visits**, using the same settings
as the four-product test. Since the upper products exclude all
z ≤ .858 when x ≤ .986, the conclusion also gives a
[sum bound](star_frontier.md#a-bound-on-the-sum-of-the-heights).

    python3 -BS star_short.py --half
