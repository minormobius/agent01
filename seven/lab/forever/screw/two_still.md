# Two tips can slow to a stop beside a corner in deficit

28 December 2026 · Computer-assisted proof draft for independent review

[Integer replay](two_still.py) · [Template S](two_still.json) ·
[Balances and notation](thin_tips.md) ·
[Infinite strips](../two-ended/README.md) ·
[Rotate S](https://proofs.mino.mobi/seven/explore/tips?patch=S)

## Result

There is a single embedded two-ring template with a family of
strictly ordered comparison motions. Relative to central vertex 0,
the speeds at W3 and E6 tend to zero together. The speed ratio of
the remaining outer neighbor W5 tends to a value in (0.873,0.875).
The balance at 0 stays **below −0.196 for every common cap** for
all sufficiently small positive parameters.

The combined conservative balance at 0 tends to a number strictly
between **0.436167 and 0.436168**. In that expression the two slow
tips contribute vanishing credit. W5 alone pays the debt even after
the split between its two spine neighbors. In particular a proposed
uniform lower margin larger than 0.436168 for this local conservative
test is impossible. This example leaves positivity open.

Here are the limits of the rows of [the first-ring test](thin_tips.md#1-which-inequality-fails).
Each value is rounded toward minus infinity to six places.

| Vertex | Conservative | Uncapped | Saturated | Upper envelope |
| --- | ---: | ---: | ---: | ---: |
| 0 | −0.245782 | −0.215179 | −0.226967 | −0.196365 |
| W3 | 8.388965 | 8.388965 | 8.388965 | 8.388965 |
| W5 | 1.410658 | 1.441032 | 1.417393 | 1.447767 |
| E6 | 7.866205 | 7.866205 | 7.894338 | 7.894338 |

The two slow tips have large balances. Their **relative weights**
can vanish in the uncapped rule, and the conservative guarantee
uses those small weights. A sufficiently low cap can instead give
them the full weight of the center.

## 1. Immobilize an edge, then lift

Use the same 24 labels, oriented triangles, integer interval
construction and tests as in [the four examples](thin_tips.md).
P₀ is the origin, P₁ = (1,0,0), P₂ = (1/2,h,0), h = √3/2.
First construct an exact tangent U to the unit edge equations
with U₃ = U₆ = 0. The face (0,6,3) then gives the choice

    U₀ = (P₆ × P₃)/h.

It has norm one. Give the central triangle the corresponding
horizontal translation and a planar angular velocity from the
seed. Set the vertical component at 1 by (P₁−P₃)·U₁ = 0 and
take the vertical component at 2 from the seed. At 5 use the
three rows to 0,2,6. This absorbs the last condition incident to
6 among the first seven vertices. The 3–6 equation holds
identically. All remaining velocities use the usual two- or
three-row solves. The checker certifies every denominator.

Independently construct a flex Z with vertical central velocities.
Its strict sign and separation tests give the strip lift.
For comparison use

    W(ε) = U + ε Z,    ε > 0.

At 3 and 6 divide the velocities by ε for direction tests only.
The resulting columns tend to Z at 3 and 6 and U elsewhere.
The checker verifies all 93 incidences and both orders at each
shared simplex on these limiting columns. The separating
covectors need only strict positive products at shared labels.
Consequently all the tests hold on W(ε) for sufficiently small ε.
They also pass directly at ε = 10⁻¹⁶, where both speed ratios
are below 10⁻¹⁵ and the combined lower bound is in
(0.437324,0.437325). This is the finite sample in the viewer.

## 2. Taking the limit in the signed test

Angles use the limiting directions from §1. When both endpoints
have the same speed order use the ordinary kernel on their
leading columns. For a mixed edge with outgoing unit ray r from i
to j let k be its slow endpoint and put

    v = r·Zₖ/|Zₖ|,    a = |v|,   s = +1 if k = i and −1 otherwise.

The edge equation gives r·Wᵢ = r·Wⱼ. Thus t/min(1,g) tends
to v, where g is the speed at j divided by that at i and
t = r·Wᵢ/|Wᵢ|. Also t/√g tends to zero. All hyperbolic tangent
terms with positive multiples of log g tend to s, and all
hyperbolic secants vanish. Hence the limiting K = P + θ Q has

    P = 1 + s (9013 + 4089 a − 4292 a²)/10000,
    Q = sign(v) (1648 a + 520 a³ − 11094 a²/π)/10000.

Its uncapped contribution is K at a slow source and zero at a
fast source. Use the smaller of this and K for the conservative
row. The finite checker also verifies the full turns at the nine
reduced links. The strict products exclude angular branch changes.
All six limiting donor rows are positive and finite. The
conservative total at 0 therefore tends to

    B₀ + (|U₅|/|U₀|)^(1/4) B₅ / 2.

The upper envelope at 0 bounds every common cap uniformly even
if its scale depends on ε.

## 3. Genuine separated realizations

Fix sufficiently small positive ε. At P the differential of the
edge equations has full row rank by the central triangle and the
ordinary forward pivots checked for Z. The implicit function theorem
gives a smooth curve of exact unit templates P(t) with P(0) = P
and derivative W(ε). On a short interval all sufficiently close
templates along this curve are pairwise disjoint for distinct
times. Indeed every ordered difference quotient for t₁ < t₂ is
uniformly close to W(ε) by integration. For a common face use the
plane at t₁. For different faces sharing vertices use the ordered
separator, projected perpendicular to the earlier edge in the
shared-edge case. All off-common signs persist, and all common
vertices at t₂ lie strictly on the positive side. Disjoint faces
keep their positive separation. This is the finite form of
[the strip separation argument](../two-ended/README.md#4-separation-for-all-indices-at-once).

One can replace any finite selection of these templates by
pairwise disjoint **bounded doubly infinite strips**. Indeed at
each nearby template use its own central unit normal with the
original three vertical rates of Z. Use the same free normal
products as at P and solve forward. These lifts vary continuously
and retain every strict test. After a rigid alignment of the
center the [strip construction](../two-ended/README.md#3-one-infinite-realization)
applies, staying uniformly within O(1/M) of the respective template.
For finitely many distinct times the minimum template separation
is positive, so choose M sufficiently large for all of them.

For a pair at 0 and t take t to zero at fixed ε and take 1/M
little-oh of t. Each matched displacement divided by t tends
to W(ε) at its label. Then send ε to zero, or take a diagonal
sequence approximating each positive-ε score to vanishing error.
This order of limits retains the slow directions. The doubled
central rays are counted as in the reduced balance test.

The comparison is between disjoint copies. It need not be a
three-step shift within one strip, or a consecutive gap of a
complete plane. The construction leaves both boundaries open.

Run `python3 -BS two_still.py` with Python 3.10 or later.
The proof uses the stored integers and the standard library.
No search optimality is asserted.
