# No complete strip can wind onto the regular square antiprism

30 December 2026 · Computer-assisted proof draft for independent review · [Replay](antiprism_both.cpp) · [One rim](antiprism_irregular.md) · [Infinite 7,7,6,6 example](antiprism.md)

**Theorem.** Take the alternating strip of triangles on consecutive triples of old vertices pᵢ, i≥0, in the simply connected {3,7} tiling. Suppose that after one rigid alignment

    pᵢ − Gⁱb → 0,

where G rotates by π/4 about the vertical axis and reverses the vertical coordinate, s=1/√2 and b=(s,0,√s/2). No injective unit placement in three dimensions, affine on faces, can contain the complete seven-stars of all sufficiently late old vertices.

There is no hypothesis on speed, regularity, direction or any added position. In particular the conclusion covers superexponential convergence. The limiting shape is prescribed. We have no proof that a general Seven sheet must contain such a strip.

The proof has two ingredients. Intersecting the surface with a transverse disk forces convergence of the tips on the rim edges, separately at each residue modulo eight. A local calculation then forces at least two exceptional directions among the four labels on each rim. This would require adjacent exceptional labels, which the old unit bars forbid.

## 1. Setup and dependencies

Use [§§1–2 of the one-rim proof](antiprism_irregular.md) for the old comparisons, and its [§4](antiprism_irregular.md#4-two-consecutive-edge-tips-cannot-both-reach-the-axis) to exclude two tips reaching the common axial point. We will not need the one-rim decay conclusion or its transition calculation. Keep its notation. At a center i remove Gⁱ. The limiting old spokes are c,t,p,a and the added sectors run

    a → q(y) → m → z(x) → c.

Here a=(−s,s,0), c=(−s,−s,0), p=(1/2−s,1/2,−√s), u=(−s,0,s), and

    q(y)=u+2y(a×u−y(u−a/2))/(1+y²),
    z(x)=u+2x(u×c−x(u−c/2))/(1+x²).

The outgoing y at i equals the incoming x at i+2. Indeed G⁻²(q(y)−a)=z(y). Use

    n₀=a×q,   n₁=q×m,   n₂=m×z,   n₃=z×c.

Every subsequence at a fixed label has a further subsequence giving a limiting row, with direction w at the chosen center. This w is the limit of Vᵢ=σ(G⁻ⁱpᵢ−b)/Sᵢ, with one common σ and positive Sᵢ. Write B=s−1/2, A=3/2+2s and T=B/(A+1/(4B)). The triangle of possible directions has vertices

    w₀=w(0,0),   w₁=w(T,B−AT),    wₚ=w(0,B)=−c,
    w(X,Y)=(s(1−X),s(1+X),(B+X/2−Y)/√s).

In particular |w|<1.1, −c·w=1 and a·w=lim Sᵢ₊₂/Sᵢ ≤ T < .051. We call wₚ exceptional.

## 2. Each edge label has a single limiting tip

First n₀·w≥0 bounds every outgoing y in [−.700,1.940] with outward rounding at the endpoints. This is the first single-edge check in the replay. It uses only this end, even if the other end is exceptional. Throughout this range q(y) stays away from p. For example its vertical coordinate (s+y−s y²)/(1+y²) exceeds −1/2. After adding 1/2 and clearing the positive denominator the remaining concave quadratic is positive at both endpoints, even with rounding of 2⁻³⁰.

Fix an index modulo eight. At the midpoint of its **limiting** edge take a closed disk of radius 1/20 perpendicular to a. Each sufficiently late occurrence cuts this disk in an embedded arc comprising one segment of the old face through p and one of the new face through q, meeting on the actual edge near the center of the disk. To see this, the edge crosses the disk transversely near its midpoint and the other two edges of each equilateral triangle stay outside by a uniform margin. The two rays are distinct by injectivity. The arcs are pairwise disjoint since the occurrences are disjoint in the tiling. Other parts of the surface can be ignored.

The endpoints on the old faces converge to the direction p−a/2 on the circle. They are eventually strictly monotone there in a local angle coordinate. Indeed the [comparison of old faces eight indices apart](antiprism_rate.md#1-a-signed-quantity-on-each-unit-bar) has one fixed sign throughout the tail. These old faces are near-parallel graphs over the limiting triangle and their order holds on the intersection of their projected interiors, which is convex. In the slice choose coordinates along p−a/2 and the oriented normal. The old lines have slopes tending to zero and hence the fixed strict height order on a common interval around radius 1/20. Their circle endpoints have this same order. For example locally write the circle as horizontal coordinate in terms of height. The height minus the line height at that coordinate is strictly increasing, so ordered line heights give ordered roots.

All new endpoints eventually stay outside a fixed small arc containing all those old endpoints, by the separation of q from p. In the complementary angular interval the new endpoints are therefore strictly ordered as well. Otherwise two disjoint disk arcs would have alternating endpoints and would have to intersect. The new endpoints converge. Each limiting circle point gives the direction of q−a/2, which has fixed norm √3/2, so the tip itself has a unique limit. This argument applies separately to each edge residue on either complete rim.

In particular the four edge parameters on a rim are now fixed cyclic data. The middle spokes, directions w and relative rates can still depend on the subsequence.

## 3. A test at both ends of a hinge

In a limiting row the incoming x and outgoing y cannot both vanish, by [the coincident-tip exclusion](antiprism_irregular.md#4-two-consecutive-edge-tips-cannot-both-reach-the-axis). The other common spoke would require parameter −√2 and has already been excluded. Thus q≠z and the four comparisons are positive as face orders, including the two interior ones. Every nⱼ·w is nonnegative.

Suppose n₀·n₁<0. Put e=a−q/2. Let d be the signed displacement of the outgoing tip between the earlier and much later window used for the comparisons in the one-rim proof. The two unit lengths give

    q·d     = Sᵢ q·w + o(Sᵢ+|d|),
    (q−a)·d = Sᵢ₊₂ z(y)·w₊ + o(Sᵢ+|d|).

Here w₊ belongs to the next center on this rim in its own frame. Thus

    e·d = Sᵢ q·w/2 − Sᵢ₊₂ z(y)·w₊ + o(Sᵢ+|d|).

If q·w<−.120, then e·w>0 and the principal part of e·d is at most −.003 Sᵢ eventually, since .051 times 1.1 is .0561. If q·w>.250, then e·w<0 and the principal part of e·d is at least .068 Sᵢ eventually.

**In either case m=a is required.** Write n₁=λe−μn₀ with μ>0, possible since e,n₀ are orthogonal in the plane perpendicular to q. If λ≠0, the inequalities at w imply λ has the sign of e·w. At the tip we need both n₀·d and n₁·d at least −o(|d|). Normalize by Sᵢ+|d| and take limits. The opposite sign of the principal part forces the normalized Sᵢ and the n₀ and e components to vanish. The first bar equation forces the q component to vanish too, impossible. Thus λ=0. The two normals are opposite and of equal length, giving m=a by the common product 1/2 with q. Also n₀·w=0. Since now z·a=z·c=1/2, we must have x=0, excluding the other common spoke as before.

There is an incoming version. Suppose n₂·n₃<0 and q(x)·w₋<−.120 at the preceding center. Take e=c−z/2. We have e·w<0 since c·w=−1. For the incoming tip displacement the principal part of e·d is

    Sᵢ z·w/2 − Sᵢ₋₂ q(x)·w₋,

at least .091 Sᵢ₋₂ eventually. The identical perpendicular-basis argument with n₂=λe−μn₃ forces m=c and n₃·w=0. Neither version assumes that the two tip speeds are comparable with each other or with the old speeds.

## 4. The local rule

At any center where **some** limiting direction differs from wₚ, the fixed pair of edge parameters must satisfy one of the following.

| Incoming x | Outgoing y |
|---|---|
| .110 < x ≤ .330 rounded out | y < .110 or y > .330 rounded out |
| x=0 | y < −.330 rounded out or y > .330 rounded out |

Here the upper cut at .330 is exactly ceil(.330·2³⁰)/2³⁰, used both for the incoming upper bound and for the strict outgoing test. The negative cut is its negative. The checker uses stricter outward comparisons at .110 as well.

For the proof choose a subsequence giving such a nonexceptional w. The incoming parameter is bounded using n₃·w≥0 together with the outgoing test at the preceding center. Its range is [−.700,.330] rounded out. The incoming test can reject strictly negative products at w₀ and w₁ since n₃·wₚ is identically zero. No lower bound on the distance to wₚ is necessary.

The replay covers the rectangle of these incoming and outgoing ranges. As in [the earlier angular calculation](antiprism_limit.md#3-the-only-possible-limiting-row-of-rim-tips), use four charts with δ=max(|x|,|y|), set q=u+δQ and z=u+δZ, and try both unit solutions m using the divided cross product (q×z)/δ. It suffices to check δ>0, with closed intervals down to zero. The checker accepts the first row directly when it holds throughout a box. For the remaining boxes it uses these tests.

* Any of n₀,n₁,n₂,(Q−Z)×m strictly negative on all three direction vertices excludes a branch. The last product comes from the sum of the two interior comparisons divided by δ.
* The incoming hinge test in §3 excludes a branch when n₃ is strictly positive on w₀ and w₁ and the indicated product at the previous center is below −.120 throughout the triangle.
* The outgoing hinge test in §3 uses the same threshold or the positive threshold .250 throughout the triangle. If n₀ is strictly positive on all three vertices the branch is impossible. Otherwise the required x=0 supplies the second row whenever y lies strictly outside the indicated cuts.

Boxes undecided for either solution are subdivided. No step assumes the next or previous direction is nonexceptional.

## 5. The contradiction across the two rims

Call a label forced if all its limiting directions are wₚ, that is Vᵢ→−c along this residue. Each rim must have at least two forced labels. Indeed three consecutive unforced labels on a rim are impossible. Apply the rule at the first two, using their own subsequences. The first output must be an allowed input at the second. The only possibility is zero. But then the second output cannot be an allowed input at the third. This argument needs the **same edge parameters** on the separate subsequences, precisely what the transverse disk proved. Any three of the four cyclic labels on a rim form a consecutive triple.

Two forced labels cannot be consecutive in the old strip. At such a first label i, Xᵢ=Sᵢ₊₂/Sᵢ tends to zero, while Yᵢ tends to B>0. The old bar identity in [§2 of the rate proof](antiprism_rate.md#2-the-three-old-faces-force-decay), summed with shifts by eight, gives

    Yᵢ Sᵢ + Yᵢ₊₁ Sᵢ₊₁ = s(Sᵢ₊₁+Sᵢ₊₃) + o(Sᵢ₊₁).

As the Y's are bounded and Sᵢ₊₃≤Sᵢ₊₁ eventually, Sᵢ₊₁/Sᵢ stays bounded below. Therefore Sᵢ₊₂/Sᵢ₊₁ tends to zero. The same identity one step later gives Yᵢ₊₁→0, and Xᵢ₊₁→0 by the size bound. The next direction tends to w₀.

On the eight-cycle at least four forced labels with no adjacent pair must alternate. Then they all belong to the same rim. This contradicts the requirement of two on each rim.

## 6. Replay and scope

Run from this directory with assertions enabled.

    python3 -BS antiprism_rate.py
    for stem in antiprism_irregular antiprism_both
    do
        g++ -std=c++17 -O3 -Wall -Wextra -ftrapv -fsanitize=undefined -fno-sanitize-recover=all "$stem.cpp" -o "/tmp/$stem"
        "/tmp/$stem"
    done

The new check uses [integer interval arithmetic](band.hpp). Outgoing chart visits 38, incoming visits 62, pair visits 3,508, terminal boxes 1,756, maximum depth 23, zero unresolved. Codes 0 through 6 have counts 75, 70, 78, 0, 0, 0, 1,533. Branch counts include 169 incoming rejections, 351 outgoing rejections and 1,030 uses of the permitted shut alternative. The completed center of the 7,7,6,6 construction passes, its reversed pair fails. Among 256 masks, 15 pass the no-adjacency and even-rim requirements alone, zero pass both rims.

As a rounding control, rebuilding both programs in a temporary directory with the scale in band.hpp increased from 2³⁰ to 2³² and optimization changed to -Og gives identical counts. Keep the 2⁴⁰ coefficient guard in the one-rim checker. At 2³⁴ this guard stopped the higher-precision test, as designed.

Independent review should check the circle order in §2, the signs at the two moving endpoints in §3 and the axial coincidence argument used from the earlier proof. This closes the regular square antiprism as a limiting shape for a fully completed strip. A single rim with exceptional directions, other limits, and strips whose old vertices do not converge by label remain separate questions.
