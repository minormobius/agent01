# Seven 07 · Which corner sets the gap on the shut-hinge motion?

31 December 2026 · Draft for independent review ·
[Construction](bridge.md) · [Shared replay](bridge.py)

On the motion of bridge, the distance between two copies has a
first-order formula uniform as δ = f(r)−w tends to zero. It also
determines the optimal ratio between successive times and the
packing count up to a bounded additive error **on this motion**.
Other motions and other limiting links are outside this estimate.

## 1. Formula

Use [bridge §§1–2](bridge.md) including its time normalization
D₀ = 1. Write K(s) for the image at time s, X−sY+O(s²), and
K(0) for the whole limit image. Evaluate X,Y at the given positive δ
throughout.
Let

    N = b × c,     H₁ = c × p,     p = X_P,     h = |N| = |H₁| = √3/2,
    α = H₁·Y_C,     β = H₁·N,     ε = δ/100.

Here p is a position. The CLVC slack in bridge is no longer
needed as a variable. Define M to be the largest H₁·Yᵢ at an
occurrence of the limiting position c. The candidates are

| Label | Product |
| --- | --- |
| Z | ε |
| C | α |
| E | α + εβ |
| Y on the left path | α + (ε+1/4)β |
| w on the right path | α + 3/16 |
| x on the right path | α + 3/8 |

Use only labels present in the chosen restriction. These values
follow from the differences at the auxiliary tips in fan.extend.
The replay proves α > .8 and 0 < β < 1/3. Thus the maximum for
Base and A alone is at E. For one deletion we get

| Missing triangle | Left prefix length | Right prefix length | Maximizer |
| --- | ---: | ---: | --- |
| DEX | 0 | 3 | x |
| DXY | 1 | 2 | w |
| DYW | 2 | 1 | w |
| DWI | 3 | 0 | Y |

For all sufficiently small δ > 0 and 0 ≤ s′ < s ≤ a₀δ,
uniformly in r and the choice of restriction, the gap satisfies

    dist(K(s), K(s′)) = (ε s − M s′)₊ / h + O(s²),                     (1)

where the subscript denotes positive part. More strongly, if the
sets are disjoint, then

    s′ ≤ q₀ s + O(s²),                 q₀ = ε/M.                        (2)

Conversely s′ < q₀ s − C s² ensures disjointness for sufficiently
large uniform C. The coefficient q₀ is proportional to δ.
It is distinct from the CE velocity coordinate of bridge.

## 2. Upper bound from UZP

Write τ = s′/s and suppose the sets are disjoint. We first show
that s′ is small enough compared to s for
the E corner to give a projected comparison. In the rest of the
proof a height along a vector v means its dot product with
position. A height difference gives a distance upper bound after
division by |v| when projections along v coincide.

Set aᵢ = N·Yᵢ. By the replay,

    a_B, a_U, a_E > 0,        a_D = a_U + 3/4,
    a_D a_Z − a_U a_E > 0,    N·p > 0,      H₁·Y_P > 0.                (3)

All strict margins here are uniform. View UBC(s) and BDC(s′)
as graphs along N. Their slopes are O(s), since both limits
lie in the same plane. B(s′) is higher than B(s) by

    (s−s′)(a_B + O(s)).

There is a common interior projection within O(s−s′) of both
B vertices. Indeed their projected positions differ by O(s−s′)
and both projected sectors contain a fixed smaller sector of
the limiting one. Move a sufficiently large multiple of s−s′
along its bisector. The height correction is O(s(s−s′)).
This proves the order even for arbitrarily close times. The
order persists over the convex common projection by disjointness.
At the U,D corner use a common projection within O(s) of both
vertices in the same way. It gives

    τ a_D ≤ a_U + O(s),          a_Z − τ a_E ≥ c₁ > 0                  (4)

by (3), decreasing the time range as necessary.

### A point near E

Compare UZP(s) with BED(s′), projecting along H₁. At E relative
to Z the position difference is s v + O(s²), where

    v = Y_Z − τ Y_E,              H₁·v = ε − τ H₁·Y_E.

Let π be orthogonal projection onto the plane of c,p. The
projected difference points inward across the UZ line since

    N·πv = a_Z − τ a_E − β (H₁·v)/h² ≥ c₁ − β ε/h² > c₁/2.

Indeed N annihilates c and N·p > 0. To move inward from the
other edge too, take the point of ED at fraction K s from E
toward D, for a fixed large K. In the independent basis
−c,p−c at c its projected first-order displacement relative
to Z has strictly positive coordinates, since the added term
is −Kc. Thus its projection is interior to UZP(s). The signed
height above that triangle is

    s (ε − τ H₁·Y_E) + O(s²),                                         (5)

as H₁ annihilates c and UZP(s) has slope O(s) in this projection.

To prove that the second triangle lies above the first, keep
the weight K s at D and move weight Ls from E to B. This
adds L(b−c) to the first-order displacement. Write t = H₁·v
and choose a fixed small c₂ > 0 with ε < c₂. Set

    L = (c₂−t)/(H₁·b).

This is positive and uniformly bounded since H₁·b = N·p > 0.
The projected difference still points inward since

    N·π(v+L(b−c)) = a_Z − τ a_E − β c₂/h² > c₁/2.

Choose K large enough for both endpoints. Both
projections, hence the projected segment between them, lie
inside UZP(s). At the second point the height is positive.
Disjointness forces the same order at the first. It follows
that τ = O(δ+s) and the gap is at most (5) divided by h.

### The other occurrences of c

If Y occurs on the left path, one of its triangles is DXY or
DYW. Replace E by Y and B by X or W in the last comparison.
Their limiting positions are the same. Now τ = O(δ+s) so
a_Z − τ a_Y stays uniformly positive by (3)–(4) and bounded
velocities. The same proof gives (5) with Y in place of E.

For either right tip w or x, take an incident right triangle.
It limits to the same triangle as UZP. At P the height of the
other triangle above UZP(s) is s(H₁·Y_P + O(τ+s)) > 0 at a
common projection within O(s) of the two tips. Both slopes
are O(s). As in (4) the order extends to a common projection
within O(s) of Z and the chosen right tip. This gives (5)
with that tip. Taking the largest product proves (2) and
the upper bound in (1). When the sets meet, the upper bound
in (1) holds automatically.

## 3. Matching lower bound

It suffices to treat 0 ≤ τ ≤ q₀. For an ordered face pair take
the axes of [bridge §3](bridge.md#3-separation-with-a-linear-margin)
before the small tilts. Each matched i,j now requires a product
against Yᵢ−τ Yⱼ. On any direct strict test the margin stays
uniformly positive for small δ, since τ = O(δ) and all the
velocity bounds are uniform. Only symbolic products on the
supporting planes need attention.

For an individual supporting normal of length h the unscaled
product at each match is at least ε−τ M. Indeed at a literal
match a symbolic product at least ε is multiplied by 1−τ and
M > ε. At the Z occurrence of UZP the result is immediate by
definition of M. For every other symbolic split match, here are
all possible later tips. The replay bounds the later products
strictly below .8 in every row.

| Earlier corner | Later tips |
| --- | --- |
| UOAU | D |
| UZPU | D |
| UPOP | I, y |
| BGFB | S, X, W |
| BGFF | V |
| CLVC | Z, E, Y, w, x |

The last normal is reversed. All other symbolic corners have
only literal matches. For the sum of the two normals at A both
products satisfy the bound and the norm is at most 2h. Thus a
unit supporting axis has matched products at least (ε−τ M)/h.

For the sharp estimate scale the tilt with s. Add a large constant
times s of a uniform strict position separator on any weak
rays, preserving perpendicularity to the common limiting edge
or triangle. Such separators are available as in bridge §3.
Normalize and, where needed, project off the first moving
edge or take the first moving normal. These last operations
change the already normalized axis by O(s) with a bound
independent of the tilt coefficient, since the tilted axis
still respects the limiting simplex. Uniform strict position
margins on the weak rays before scaling the tilt allow the
coefficient to be chosen so all unmatched gaps exceed s.
At matched positions every change of axis costs only O(s²).

All matched first corners have equal height on the resulting
axis. The second matched corners are higher by at least
s(ε−τ M)/h − O(s²). Unmatched corners have the required
strict sides with sufficient room. Convexity gives this lower
bound on distance, proving (1).

## 4. Optimal counts on this path

Fix a small uniform c > 0 and put S = c min(η,δ). All copies
for 0 < s ≤ S obey the mark bounds and embed. Let n be the
maximum count at gap d > 0 on **this interval of times**. Then

    n = 1 + log⁺(S/d) / log(1/q₀) + O(1),                             (6)

with an absolute additive error for all sufficiently small
δ,η > 0. Here log⁺ x = max(0,log x). In particular for fixed
small δ and η the coefficient of log(1/d) is exact.

Order times decreasingly. For separation at least d, (1)–(2)
imply for consecutive times

    s′ ≤ q₀ s + C s² − c₃ d

for uniform positive C,c₃. Indeed when the positive part in
(1) vanishes use d = O(s²) and (2). Choose c small so S/q₀
is small and successive times contract by at least a factor
of two. Iteration gives sⱼ ≤ C₄ q₀ʲ S from index 0, since
the product of 1+C sᵢ/q₀ is bounded by exp(2C S/q₀).
Every step requires d ≤ C₅ q₀ sᵢ. This proves the upper bound.

Conversely start at S and take s′ = q₀ s − C₆(s²+d) as long
as positive, with C₆ uniformly large. The lower bound in (1)
guarantees gap d also to every subsequent smaller time.
Through the first nonpositive candidate, iteration gives

    sⱼ ≥ q₀ʲ S (1 − C₆ S/(q₀(1−q₀))) − C₆ d/(1−q₀),

using sᵢ ≤ q₀ⁱ S for the squared errors. Choose c so the
parenthesis is at least 1/2. Every index with q₀ʲ S above a
fixed multiple of d is therefore reached. Together with a
single copy this proves (6).
