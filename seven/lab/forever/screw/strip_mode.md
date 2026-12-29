# One finite motion test for the two remaining rings

29 December 2026 · Proof draft for independent review

[The outward argument](outward.md) · [Gap laws](scales.md) ·
[The shape symmetry](one_line.md) · [Integer replay](rim_stop.cpp)

**Follow-up.** [The 15-edge cycle fails at three parents](cycle.md).
The local test excludes the required two-ring motion for all λ,
including simultaneous zero projections. Its application uses
§§1–2 below and does not require the fixed-point argument.

## Scope

Take the selected binary law at D = 0, conditional on the presence
of the unique flat zigzag. Assume the preceding comparison and
[outward results](outward.md). Call a side the wing of one parity
of spine indices. Almost surely the following conclusions hold.

1. On either side rings one and two are **both quiet or both
   entirely active**. At least one side is active. All sites in
   the two active rings on a given side have finite positive
   limiting speed ratios to each other. This concerns any fixed
   pair, with no global bound on the ratios.
2. At least **7/8** of the conditional binary root mass is off
   the spine.
3. On the same limiting geometry there is a nonzero one-sided
   infinitesimal motion U satisfying
   **U(Gv) = λ U(v)** for some λ > 0, where G is the glide by
   three spine indices. It moves every site in rings one and
   two on both sides and vanishes on every farther ring.
   For λ ≠ 1 the spine velocities are perpendicular to the
   central triangle.

The third statement is a necessary linear test. Its field can be
a convex combination or limit of rescaled motions. We do not
identify it with the initial comparison or assert that it
integrates to a flex. The reduction alone leaves the existence of such a mode open.
The follow-up addresses the mode. The positive-exponent moving
tail and the line-free case remain open.

## 1. A whole first rim cannot be active with the next rim quiet

Assume this happens on one side. The argument is pointwise.
Use the [three-flap parametrization](forced.md#checking-all-three-flap-angles)
of [the earlier rim test](five.md#three-shape-variables-suffice).
Write P₀,P₁,P₂ for the central triangle in cyclic order, Wᵢ for
the shared tip above Pᵢ Pᵢ₊₁, and Eᵢ for the unshared tip at Pᵢ.
Read the side in the order

    … E₀ W₀ E₁ W₁ E₂ W₂ E₀ …

Indices in **position equations** are modulo three. This uses
G² on the whole limiting shape, including the second ring. The
two occurrences of E₀ can have different velocities. Choose
the common displacement sign on this rim according to the link
orders below. These orders agree on every shared face.

At Eᵢ put r = Wᵢ − Eᵢ, l = Wᵢ₋₁ − Eᵢ and z = r·l.
The four consecutive rays to quiet children turn through three
positive 60° steps in the plane perpendicular to the unit
displacement U at Eᵢ, by [the equatorial rule](forced.md#equatorial-rays).
Thus the extreme rays are u on the edge to Wᵢ and −u on the
edge to Wᵢ₋₁. The unit triangle equations give

    u·r = 1/2,   u·l = −1/2,   U·u = 0,
    u = ((r−l)/2 + ε (r×l) √((1/2−z)/(1+z))) / (1−z).

Here −0.488 ≤ z ≤ 1/2, using [the spine bound](spokes.md#2-the-projected-area-cannot-collapse)
for the lower end and |r−l| ≥ 1 for the upper. Keep both signs
ε = ±1, including the repeated root. Denote this u by uᵢ.

At Wᵢ the extreme rays of its three quiet children are

    x = Eᵢ − Wᵢ + uᵢ,    y = Eᵢ₊₁ − Wᵢ − uᵢ₊₁.

Two positive 60° turns imply x·y = −1/2. Its signed velocity is
a positive multiple of Nᵢ = x×y. Require Nᵢ to have nonnegative
product with the cross product of every consecutive pair on
the rest of the link, in order

    y, Eᵢ₊₁−Wᵢ, Pᵢ₊₁−Wᵢ, Pᵢ−Wᵢ, Eᵢ−Wᵢ, x.

**The sign test at E.** The common face there has oriented
normal u×r, because (−r)×x = u×r at Wᵢ. Thus U·(u×r) ≥ 0.
Put a = U·r and b = U·l. By [the mean-edge rule](ends.md#1-motion-and-orientation)
these cannot have strict signs opposite to Nᵢ·r and Nᵢ₋₁·l
respectively. This remains true at unequal speed scales.

When −1/4 < z < 1/2, the determinant Δ = u·(r×l) has sign ε
and a,b cannot both vanish. Resolving U in the dual basis gives

    Δ U = a(l×u) + b(u×r),
    Δ U·(u×r) = (−1/4−z) a + (3/4) b.

Consequently ε Nᵢ·r > 0 and ε Nᵢ₋₁·l < 0 together are
impossible. The right side would have strict sign −ε.
No such exclusion is used at either endpoint of the open
range. These tests only need the signs at each occurrence,
even when a cyclic test reads across a period boundary.

[Mode −12](rim_stop.cpp) encloses the three flap half-angle
tangents in [0,1]³. It uses the same shape enclosure as modes
−3 and −4, checks all eight choices of the three signs and
uses only the necessary conditions above. With the existing
10⁻⁸ outward grid and integer-checked square roots, the tree
closes after **95,893 splits** at maximum depth **23**.

## 2. Cutting by speed, and the count

[Outward §4](outward.md#4-why-this-cannot-continue-in-a-binary-probability-law)
gives silence beyond ring two. Its §5 is then a deterministic
argument. A side has either two active rings, just one, or
none. Section 1 removes the middle possibility. An active spine
site forces at least one of its W tips active by [the two projections](spokes.md).
Since the root is active, at least one side is active.

Within this one state, cut the active sites at the speed class
of **any** active site. Keep that class and all faster ones.
The total order of classes and separation from every removed
site follow from the [ratio marks](records.md#3-selecting-the-active-classes).
The local proofs only require that a quiet site has ratio zero
to each retained one, along with the common geometry, mean
edges and face signs. They apply to this cut. We do not use
probability reversal at a state-dependent cut. Rings three
and farther are still quiet, so the deterministic part of
outward §5 and §1 above apply again. A cut separating two
active sites of the same wing on rings one and two is therefore
impossible. Each occupied wing has a single speed class there.

For the mass count, group the two rings on each side into
blocks per spine site of its parity. A block has one E and
one W, followed by their 3 + 2 children counting each shared
child once. To avoid choosing a direction, use half of each of
the two assignments obtained by reversing the indexing of the
path. Every active spine site sends seven units to active sites,
and every off-spine site receives at most one. Binary reversal
gives 7 Pr(spine) ≤ Pr(off spine), conditional on the line.

## 3. The glide and the motion

The fastest occupied wing class dominates all sites, since
[the W estimate](spokes.md) bounds each spine speed by a
constant times the larger of its two W speeds. Normalize by
one tip of this class. Every fixed site now has a finite ratio.
Passing to the limit gives a nonzero field F satisfying

    (L(v)−L(w))·(F(v)−F(w)) = 0             on edges vw,
    n_f·F(v) ≥ 0                           on every incident face f,
    F(v) = 0                               beyond ring two.

Here L is the limiting shape and n_f is the physical face
normal signed by the order of the comparison. The equations
follow from the mean edges and the face comparisons.
The glide preserves these normals. Indeed it preserves L, and
all central faces have the same ordered physical normal.
The relative signs continue across ordinary edges, with the
only changes in source orientation along the central zigzag
([sign changes](quotient.md#3-edges-at-which-the-sign-changes)).
This fixes every physical sign starting from the central faces.
Thus the linear constraints are invariant under S F(v) = F(Gv).

For an ordinary site v let h_v(F) be the sum of n_f·F(v)
over its seven incident faces. On this cone h_v is comparable
to |F(v)| for each fixed star. Indeed the normals span space.
If every face plane contained the same axis, the seven link
arcs would lie on great circles through its poles. Without a
pole among the vertices the circle cannot change, and an odd
number of signed 60° steps cannot close. Starting at a pole,
polar distances are integer multiples of 60° and each step
changes the integer by one, again impossible. Spanning and
compactness of the unit sphere give the assertion.

**Local bounds along translates.** At any two fixed sites v,w
in rings one and two of the same wing there is a constant C(v,w)
such that for every integer j

    h_v(SʲF) ≤ C(v,w) h_w(SʲF).

If this fails, choose translates where the ratio tends to
infinity. The translated sites in that wing are both in the
fastest class whenever the numerator is positive. Pass to a
subsequence of fixed parity. Recenter the original marked
comparisons by these glides, retaining the activity bits, unit
directions, face signs and all ordered ratios. Take a diagonal
limit. This operation needs no invariance of the law. For each
finite window one can first choose the translate and then an
original approximating comparison realizing its marks to any
specified accuracy on that window. The geometry is unchanged,
the outer sites are still negligible relative to all active
sites, and the two retained sites now have strictly different
speed classes. This contradicts §2 applied to the diagonal
comparison. This argument uses the pointwise tests only.

Pick one first-rim site on each wing and let H be the sum of
their h functionals. All translates have H > 0. The preceding
bounds and the spine estimate bound every coordinate of

    SʲF / H(SʲF),     j ∈ ℤ,

uniformly in j for that coordinate. They also bound the ratio
H(Sʲ⁺¹F)/H(SʲF) above and away from zero, since G permutes
the two wings. Take the closed convex hull K of these normalized
translates in the product topology. It is compact by the
coordinate bounds. On K the continuous map

    X ↦ S X / H(S X)

is defined everywhere and takes values in K. On finite convex
combinations it reweights the shifted summands by their positive
new normalizations. The claim follows on the closure by continuity.
The Schauder–Tychonoff fixed-point theorem in this locally convex
space gives U ∈ K with SU = λU and λ = H(SU) > 0.

The linear constraints survive this operation. So do the local
bounds between the h functionals on each wing. Since H(U) = 1,
one wing has every h positive, and the glide relation makes
both wings positive. On the spine, the in-plane velocities on
each central triangle form an infinitesimal planar rigid motion.
Neighboring triangles share two distinct points, hence have the
same planar rigid motion. In-plane velocities repeat after three
steps, so they vanish if λ ≠ 1.

## 4. The finite test to run

A glide cell has 3 spine sites, 6 first-ring sites and 15
second-ring sites. The next ring has 39 sites, all stationary.
These counts follow by taking six spine steps on both sides
and dividing by two, using the [collar counts](credit.md#2-a-flow-on-the-whole-tiling).
Positions through the stationary ring, the one-sided signs
and λ remain unknown. Count every edge orbit once.

* At each ring-two site, two consecutive quiet child rays
  fix the velocity axis. They are independent and both
  perpendicular to the velocity. The other child rays must
  be in the same plane. Keep one positive scalar speed there.
* For fixed geometry and λ this leaves 27 + 15 = **42 scalar
  velocity variables** before normalization. The 6 spine
  edges, 9 spine-to-rim edges, 6 lateral rim edges, 21 edges
  to ring two and 15 lateral ring-two edges give **57 scalar
  edge equations**. No independence is claimed. Keep the
  signs and the child-ray tests separately.
* Across a cell boundary the velocity of a translated endpoint
  carries the appropriate power of λ. For λ ≠ 1 the spine
  restriction cuts the count to 36 variables. For λ = 1
  the planar rigid motion cuts it to 39.

There is a further exact elimination. Each W touches two
spine vertices along independent unit rays, so its two edge
equations leave one free component. Then each E is determined
by its parent and its two W neighbors. Indeed the three rays
from E to those neighbors have determinant of absolute value
|(w×t)·e| in [the spine notation](spokes.md#2-the-projected-area-cannot-collapse),
which is strictly positive. Thus for fixed geometry and λ we
need only **21 variables when λ ≠ 1, or 24 when λ = 1**.
In both cases the 21 edges from the first rim to the second
and the 15 lateral edges there still have to match.

**The first test to try.** Write U(v) = s_v m_v on ring two,
where s_v > 0 and m_v is the signed unit direction forced by
the stationary child rays. On a lateral edge from v to Gᵏw,
let d = L(w)−L(v). Then

    s_v (m_v·d) = λᵏ s_w (m_w·d).

Opposite signs or exactly one vanishing projection rule out
the shape. If both vanish, that edge leaves the ratio free.
Otherwise each edge determines the next speed. The
[combinatorial replay](strip_mode.py) follows all 15 edges
in order, returning to G⁻²v. When every projection is nonzero,

    product over those edges of (m_v·d)/(m_w·d) = λ⁻².

So λ and all 15 speeds up to common normalization are then
fixed by geometry. Keep the case of simultaneous zeros separate.

This is a finite necessary feasibility problem over a continuum
of shapes. A full exclusion would settle the binary one-line
branch. A feasible point would need a lift to actual, separated
unit triangles and a compatible continuation.

## 5. What changes at positive D

Here is a useful alternative for the one-line part of
[the positive-power law](scales.md#4-marking-reversibility-and-full-payments).
Call a vertex moving when its speed ratio g to the sampled
root is positive. All such ratios are finite almost surely.
A zero-speed vertex is negligible relative to each moving one,
so the pointwise arguments of outward §§1–3,5 still apply.
If every vertex at depths three and beyond has speed zero,
§§1–4 here still give the finite motion test. This does not
give the binary probability bound on this branch.

Otherwise there must be a moving vertex at some fixed depth
r ≥ 3 with positive probability, hence also a positive chance
of rooting there by reversal. On the event Aᵣ of a line and a
root at depth r, let Cₖ be all vertices at depth r+k with a
depth-r ancestor within 66 lateral steps of the root. Use
empty sets outside Aᵣ. By [outward §4](outward.md#4-why-this-cannot-continue-in-a-binary-probability-law)
every Cₖ contains a moving vertex. Yet

    E Σ(k ≥ 1) Σ(v in Cₖ) gᵥᴰ ≤ 134 Pr(line and root deeper than r).

Indeed, for each fixed k apply (2) of scales §4 to each
possible change of root in the bounded range. Count each
vertex once by averaging over its seven target flags. Each
reverse root at depth r+k has at most 134 possible source
sites, since its ancestors occupy at most two adjacent sites.
Restricting to moving sources can only lower the count.
Sum over the disjoint depth events by monotone convergence.

Thus the total in this widening region is **summable almost
surely**. A proof that every allowed continuation there has
divergent total would exclude the moving tail. Merely finding
one moving descendant at each depth allows geometric decay
and does not suffice. This leaves a concrete search target
for the construction side as well.

## Replay

Run with assertions enabled in this directory.

    g++ -std=c++17 -O3 -ftrapv rim_stop.cpp -o /tmp/seven-rim
    /tmp/seven-rim --uniform
    python3 -BS strip_mode.py

The C++ output is `(-12,0) 95893 splits, maximum depth 23`.
With no arguments the program still runs the earlier covers.
The Python replay checks the cell counts and the signed glide
power in §4. The selection, compactness and fixed-point
arguments require mathematical review.
