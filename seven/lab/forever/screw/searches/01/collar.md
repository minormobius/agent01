# Which corners of a four-edge collar can close?

30 December 2026 · Computer-assisted proof draft for independent review · [Cover](collar.cpp) · [Integer arithmetic](band.hpp) · [Examples](collar_control.cpp)

Consider the eight equilateral unit triangles of [07's four-edge band](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/fourchain.md). Write the two circuits O and M in the same cyclic order. The triangles, with coherent orientations, are

    Oᵢ Oᵢ₊₁ Mᵢ,     Mᵢ Oᵢ₊₁ Mᵢ₊₁,     i modulo four.

Each vertex has three sectors in this band. Completing a star adds four more sectors on the other side of its rim. We ask for one plane onto which each individual fan projects injectively. Different fans may overlap. Even the new fans can be tested individually, without imposing additional equations between them.

**Result.** In such a view the two rims project to nested simple quadrilaterals. The outer one is convex. On the inner one **two adjacent corners cannot both take their four remaining sectors**. Thus at least two opposite inner corners are blocked. Here “blocked” means impossible even with all three internal spokes of that fan free. There is no restriction on the spatial shape of either quadrilateral. This removes the midpoint bound in [the earlier result](rhombus.md).

This is sharp for the local projection question. In §6 we close two opposite corners in the same example while retaining injective projection at every individual vertex. A distant edge pierces a face. In fact for **every exact outer square** at most one inner star can close in a spatial embedding with this local projection property. With just the first corner closed we verify an actual embedding in space.

**Consequences for Seven.** No embedding of this band with all eight stars complete admits arbitrarily close disjoint translates. Even the directions of translation may vary. Also the oriented face normals of the completed neighborhood cannot all lie in an open hemisphere. The argument applies to refits of the entire band and allows overlaps in projection between distant faces. It leaves open varying displacement fields, degenerating limits and other loop types. A four-cycle in this argument is a loop on a proposed base for lifting. No such essential loop is presumed to exist in the simply connected tiling.

## 1. A view bound independent of bending

Write P for the total unsigned area of the eight projected triangles, with multiplicity. For a unit direction w and a unit vector e use [the spherical map](../../shadow.md)

    F(e) = (4(e·w)²−1)e − 2(e·w)w.

For either circuit take its four directed unit edges eᵢ and put zᵢ = F(eᵢ). Let L be the spherical perimeter of the four zᵢ in order. We claim

    L ≥ √272 / 9.

Indeed the half-sums of one edge with each of the other three are mutually perpendicular by closure and equal lengths. In an orthonormal frame the edges are therefore (±a,±b,±c) with the four sign choices of product +1, where a²+b²+c²=1. Zero axes cause no difficulty. Summing the cubic gives

    Σzᵢ = 32abc (w₂w₃, w₃w₁, w₁w₂).

Its norm is at most 32/9 by a²b²c² ≤ 1/27 and Σ wᵢ²wⱼ² ≤ 1/3 over the three pairs. Each side of the spherical circuit has length at most L/2, so the sum of squared side lengths is at most L²/2. The two diagonals each have length at most L/2 too. Euclidean chords are no longer than spherical distances. Hence

    L² ≥ Σᵢ<ⱼ |zᵢ−zⱼ|² = 16 − |Σzᵢ|² ≥ 272/81.

At a three-sector fan the sum of the three angular charges is at least the distance between the F images of the incoming and outgoing directed edges. This follows by alternating signs as in [the boundary calculation](quad_shadow.md#1-count-the-angles-at-the-boundary-too). Count **both** rims. Each triangle pays for exactly its three corners, at a joint cost of at most 9.1 times its double projected area by [Shadow](../../shadow.md#charging-all-three-corners-together). Therefore in every view, including those with overlaps,

    18.2 P ≥ L(O) + L(M) ≥ 2√272 / 9 > 18.2 / 5.

## 2. The nine cases

The faces have compatible strict projected signs because neighboring faces belong to an injectively projected fan. These finite local conditions persist under a small perturbation of the view. We may assume generic projection within each rim. In particular its vertices are distinct and no three collinear. Indeed two equal opposite vertices or three consecutive collinear spatial vertices on a unit quadrilateral would force a repeated spoke somewhere on that rim. At the end one can perturb back as explained below.

The circuits have equal turning numbers. At O the projected fan angle is π minus the signed exterior turn, at M it is π plus this turn, using positive projected faces and boundary O−M. Add all eight angles to obtain 8π. A crossed quadrilateral has turning number zero and a simple one has turning number ±1. Thus either both are crossed or both are simple.

Write B for signed projected area. With compatible orientation,

    P = B(O) − B(M).

* **Both simple.** Exchange the rims and reverse the circuit orders if needed to make both counterclockwise. The difference of their winding numbers counts the projected triangles off their edges. It is nonnegative, so M is contained in the closed polygon O and B(O) ≥ P > 1/5. We only need closed containment. Cases 4–7 specify the unique reflex corner on O. Case 8 has O convex.
* **Both crossed.** Use the larger of the two contributions B(O), −B(M) as B(O), exchanging the rims and reversing the circuit orders if necessary. Thus B(O) ≥ P/2 > 1/10 and B(O)+B(M) ≥ 0. Two consecutive corners on O turn negatively and two positively, seen by splitting at the crossing into oppositely directed triangles. Cases 0–3 specify the first negative corner.

Use the coordinates of [the rhombus calculation](rhombus.md#2-coordinates-and-view-bound), now with unrestricted midpoint separation |k|. Let U = √A, V = √(1−A), D = √(1−k²), a = DU and b = DV. Put

    O = ((a,0,k/2), (0,b,−k/2), (−a,0,k/2), (0,−b,−k/2)).
    M₀ = (U(D/2−kh)+Vs, V(D/2+kh)+Us, Dh),     s²+h² = 3/4.

Change the signs of the horizontal coordinates to (−,+), (−,−), (+,−) for the next three tips with their own s,h. The axes are the perpendicular diagonals and their perpendicular midpoint difference. The tip formula parametrizes the equilateral circle on each edge in an orthonormal basis. Choose a tip with maximum |h| first, read in the direction that puts the longer diagonal at O₀ and flip the vertical axis to make h ≥ 0. Thus A ≥ 1/2 and both signs of k are required. Reversing the reading also reverses the plane orientation for signed areas.

Write W = (−u,−v,1), w = W/|W|. Since B(O) is positive, this choice is possible and B(O) = 2ab/|W|. It follows from 2ab ≤ 1−k² that

| Cases | Absolute k at most | Each slope in | 2UV exceeds |
|---|---:|---:|---:|
| 0–3 | .95 | [−10,10] | .1 |
| 4–8 | .90 | [−5,5] | .2 |

For example .95² > .90 and .90² > .80. This eliminates any need to search near a collapsed spatial diagonal.

## 3. Testing the band

Here are the details of the [integer cover](collar.cpp). The first tip uses s in [−.867,.867], h the nonnegative square root. Fix a tip (s,h) and consider its neighbor (t,j). At a shared O vertex on the y axis take C=A, K=k. At one on the x axis take C=1−A, K=−k. Put g=UV. Taking the scalar product of the tips relative to their shared vertex gives the line

    m t + n j = d,
    m = (2C−1)s + g(2Kh−D),
    n = 2gKs + (1−2CK²)h + CDK,
    d = (1+2CD²)/4 + D(gs−CKh).

In fact the fixed unit spoke has component 1−2d along the next O edge and components m,n along its tip frame. Thus m²+n² = 4d(1−d). The circle intersection requires 0 ≤ d ≤ 3/4 and for d > 0 gives both roots

    (t,j) = ((m,n) ± (−n,m)√(3/d−4)) / (4(1−d)).

If d can be very small take the entire permitted box instead. Clip each height to the maximum set by the first tip. Normally solve both neighbors first, then the last tip from whichever incident line has the larger lower bound for m²+n². Check both line equations. If a first line has d bounded above by 1/64, start in the other direction around the rim, again checking both equations at the last step. These choices only affect sharpness.

All face signs and corner turns are linear in u,v. Write [p,q] = W·(p×q). Use weak inequalities in the cover. At each positively turning O corner the three-sector fan is inside the convex angle, so both adjacent tips are on the inside of both incident directed lines. In the simple cases we also have the following tests.

* Every edge not incident to the reflex vertex supports the convex hull. At a reflex vertex the chord skipping it does too. All tips must be on their inside.
* Every point in O is on the inside of at least one of the two lines incident to a reflex vertex. For instance split O along the diagonal from that vertex. Each of the resulting triangles lies on the inside of its own incident line.
* M has positive signed area.

In the crossed cases use the two area tests from §2. In code, the vector `both` dotted with W gives 2|W|(B(O)+B(M)), and `twice` encloses 2|W|P.

Each linear test has form x u + y v ≤ z. The [shared arithmetic](band.hpp) narrows either slope by isolating it if its coefficient has fixed strict sign, rounding outwards. The comparison before division skips quotients that cannot narrow the interval. The cover uses signed integer intervals scaled by 2³⁰, products in 128 bits, and square roots corrected in integers. Every split retains both closed halves. Shape variables are A,s,k. A view split that fails to reject both children returns uncertainty to the shape search. Any unresolved shape at the final limit fails the replay.

## 4. Two simultaneous near contacts

Some boxes contain singular bands in which two pairs of tips meet the opposite vertices. For these write

    R = O₀,   P₁ = O₁,   S = O₂,   Q₁ = O₃,
    E,F,G,H = M₀,M₁,M₂,M₃,   λ = (1−|P₁−Q₁|²)/2.

As in [the contact calculation](rhombus.md#near-a-coincident-pair-of-tips), when the denominators are separated from zero we have

    H−P₁ = λd,     F−Q₁ = λe,
    n = (E−R) × (H+P₁−2R),     d = n / (n·(R−Q₁)).

For e replace (P₁,H,R,E,Q₁) by (Q₁,F,S,G,P₁). To see the first identity, H and P₁ are each unit from R and E, so their difference is orthogonal to both factors of n. Its dot product with R−Q₁ equals λ by the distances to R and Q₁. No division by the possibly tiny λ occurs.

**Crossed rims.** Add the two positive double areas at the common edge RE. Also do this at SG. In units scaled by |W| these sums are respectively

    [P₁−H,E−R] = −λ[d,E−R],     [Q₁−F,G−S] = −λ[e,G−S].

Hence the two bracket factors cannot have strictly opposite signs. This test is what resolves a pinched limit at A=2/3, k=−1/2, s=0 where testing the eight faces separately leaves uncertainty.

**Simple rims.** In coordinates (x+uz,y+vz), either P₁ is highest or Q₁ is lowest, since R and S have equal second coordinates. More precisely P₁ is highest unless P₁ itself is reflex, in which case Q₁ is lowest. This follows by taking the turn at P₁ against the horizontal chord RS. Thus a positive lower bound on dᵧ+v d_z in the first case, or on −(eᵧ+v e_z) in the second, gives λ ≤ 0 by containment. Yet the sum of the signed double area of M and the double areas of P₁FE and Q₁HG, in the same scaled units, is

    [F−Q₁,G−P₁] + [H−P₁,E−Q₁] = λ ([e,G−P₁]+[d,E−Q₁]).

This is strictly positive, so a positive lower bound on the parenthesis rejects that view.

## 5. Which corners fail

The crossed and concave checks use no angle rejections. For a simple inner circuit, let unit spokes p,q go to the next and previous M vertices at a convex corner. Let θ be their spatial angle and α the projected interior angle. Write d = |p−q|. If four more sectors fit in this gap, one of the following must hold.

    cos α ≤ 1−d²/4,      or      θ ≥ 2π/3−α.                       (1)

Indeed use the viewing direction as pole. As in [the four-sector argument](square_fan.md#1-four-sectors-need-angular-room), successive longitudes increase by angles summing to α. Each step has spatial angle π/3, so the absolute latitude change lies between π/3 minus the longitude change and π/3. The signed total latitude change Δ is within α of an even multiple of π/3. For a nonzero multiple we obtain the second alternative. Otherwise |Δ| ≤ α. If the endpoint latitudes are β,γ then

    cos θ = cos Δ − cos β cos γ (1−cos α) ≥ 2 cos α−1.

This gives the first alternative. Compared with the earlier θ ≤ 2α estimate, keeping this cosine term matters for an asymmetric band.

The code uses x = |W| times the projected dot product, y = |[p,q]|. For x > 0 and 0 < d² < 3, strict failure of both alternatives is certified by

    d²(8−d²)x² > (4−d²)² y²,
    x + 2(1−d²/2)√(x²+y²) > √3 y.

Indeed at a convex corner cos α = x/√(x²+y²), sin α = y/√(x²+y²). The second test is cos θ > cos(2π/3−α) with α acute. For each adjacent pair the checker requires either one such failure with a certified convex sign, or failures at both corners allowing unknown signs. In the latter case at most one can be reflex. The code also rejects two certified reflex corners immediately. One certified reflex corner proves convexity at all the others, even if interval arithmetic cannot yet decide their signs. The test therefore rules out every adjacent pair, without needing a fixed choice of blocked vertices throughout a box.

For completeness the generic-view simplification in §2 loses no exceptions. A transverse crossing would persist. A projected nonadjacent vertex on an edge would cause two incident spokes at one endpoint to point in the same direction, impossible for the local fan. Repeated opposite vertices are ruled out the same way. A straight corner is harmless for simplicity. A negative turn of the outer polygon would persist in nearby generic views, and a straight outer corner could be perturbed to a negative one because the spatial triple is noncollinear. The two simple circuits cannot touch. Near any touching point the M fan or incident edge face fills a small neighborhood on the exterior side of M, including points outside O, contrary to the winding count. This count also proves injectivity on the band since the projected interior is locally open with multiplicity one. Any two proposed extra complete fans at adjacent inner vertices would remain injective in a nearby generic view.

## 6. Attainment and the spatial obstruction in one example

[collar_control.cpp](collar_control.cpp) starts with the [square family](square_fan.md#6-controls-and-scope) at r = 12/25, view (x−z/2,y). The outer square in order is (1/2,−1/2), (1/2,1/2), (−1/2,1/2), (−1/2,−1/2) at z=0. Interleave these as vertices 0,2,4,6 with inner vertices

    1 = (R,0,(r+R)/(2h)),   3 = (0,r,h),
    5 = (−S,0,(r+S)/(2h)),  7 = (0,−r,h).

Here H(t) = 1/2+t−t², h = √H(r), and R > S solve (r+t)² = 4h² H(t). Substitution gives unit edges. At vertex 1 or 5 take the spoke b toward the next inner vertex. To construct a unit spoke with scalar product 1/2 against b and prescribed second component y, set

    L = bₓ² + b_z²,   t = 1/2−bᵧ y,
    (qₓ,q_z) = (t (bₓ,b_z) ± √(L(1−y²)−t²) (−b_z,bₓ)) / L.

Use y = 47/125 at 1, y = −1/125 at 5, taking the minus sign in both. Apply the same step to q with y = 0, using plus at 1 and minus at 5. The third new spoke is the reflection of q in y=0. This constructs exact equilateral sectors by reflection and scalar products.

The checker proves positive radical arguments, positive projected face orientations and one turn at every vertex. It counts crossings of the ray (5,1) in projected coordinates, adding the counterclockwise closing arc for an open link. For this arc the ray is crossed exactly when the start precedes the end of the link in angular order from the ray. All actual link steps are strictly between zero and π.

* Closing vertex 1 alone gives **12 embedded faces**. All 28 pairs without a common vertex admit strict separating planes, using triangle normals or cross products of edges. The individual projections handle every shared vertex.
* Closing 5 as well gives **16 locally projecting faces**. The edge from its middle tip 12 to 5 passes through the interior of face (2,1,0), verified by strict barycentric inequalities. Therefore local projection alone cannot rule out two opposite completions. This particular placement fails the global spatial test.

### The piercing is forced for every exact outer square

**Theorem.** If the outer rim is an exact spatial unit square and all individual fans keep a common injective projection, **at most one inner corner can close in an embedded patch**. The 12-face example realizes one. Here both the viewing direction and the entire band inside the square are free.

Use the sharper spatial conclusion only for an exact square. The earlier [square argument](square_fan.md#2-parametrizing-the-band) handles the reduction. In its notation the exact alternating identity (k−g)(h₁−h₂)=0 permits a quarter turn to make h₁=h₂=h and thus r₁=r₂=r. Take h positive by reflection. A half turn puts the positive root R on the right. Hence every candidate has the form of §6, with A,B,C,D denoting 1,3,5,7 and k,g the heights of A,C. The [bounds there](square_fan.md#5-two-corners-fail-independently) and strict containment in the square give

    .45 < r < .5,     −.581 < u < −.455,     |v| < .060,
    X(A) > X(C) > X(B) = X(D),     Y(D) < Y(A),Y(C) < Y(B),

where X(p)=pₓ+u p_z, Y(p)=pᵧ+v p_z. In particular r+|v|h < .5, uh > −.5. The earlier proof already blocks B,D. We prove that **every** completion at C keeping the individual fans at B,C,D injective in this view has a middle edge piercing face (2,1,0). It does not require any new triangle at A.

**The two bounding rays.** Take b=D−C and let q be the first new unit spoke at C following b. Its tip must enter the narrow wedge at D between A−D and C−D. Thus X(q−b),Y(q−b) are both positive and, with the brackets of §3,

    [b,q] > 0,     [A−D,q−b] > 0.

For the first, [q−b,−b] = [b,q]. The [additional checker](pierce.cpp) proves that every such q lies in the outward-rounded box

    [.46,.55] × [−.08,.08] × [.82,.90]

and satisfies F = Y(q) + 1.4 X(q) > 0. This implies X(q)>0, since X(b),Y(b)<0 and [b,q]>0. Reflection in y=0 sends the last new spoke to a first spoke for the view u,−v, which the same cover includes. Thus the last spoke also projects right and satisfies the reflected inequality.

To check the bounds, bisect r,u,v in the displayed ranges. Enforce containment of A,B,D, the four face signs along inner edges and X(A) ≥ X(C). After these tests the checker may try a separate bisection of y=qᵧ over [−1,1]. For each y use both roots from §6 with b=(S,−r,h−g), retaining possible tangencies. An unresolved y box at depth 18 requests further subdivision of r,u,v. Failure at the final depth aborts the replay.

**Two limiting cases.** Near r=1/2 a tip may project arbitrarily close to C or D. The checker uses monotonicity on .498 ≤ r ≤ .5, u ≤ −.53, within the previous view bounds. Write x=qₓ, z=q_z, j=h−g and δ=.5−r. The derivatives at fixed r,u,v solve

    x x′ + z z′ = −y,      S x′ + j z′ = r.

The determinant xj−Sz is positive for the minus sign of §6 and negative for the plus sign. The checker bounds it away from zero on the respective intervals and checks the following derivative signs. Here Y′ = 1+v z′ and X′ = x′+u z′.

* On |y| ≤ .003, minus root, Y′ > 0 and F′ < 0. The root passes through q=(.5,δ,h) at y=δ. This follows from |q|=|q−b|=1, using h²=H(r) and g²=H(S), and the positive determinant. There X(q)=.5+uh and Y(q)=δ+vh are both strictly positive by containment. For y ≤ δ this proves F>0. For y ≥ δ we have Y(q)>0, so [b,q]>0 forces X(q)>0 as well. The derivative check includes the coordinate bounds on this whole interval.
* On |y+.5| ≤ .003, plus root, Y′ > 0 and X′ < 0. At y=−.5 the root is q=(S−.5,−.5,−g), so q−b=(−.5,−δ,−h). Again both lengths are one and the determinant selects the branch. Both projected coordinates of q−b are strictly negative at this value. At smaller y its second coordinate stays negative and at larger y its first stays negative. No such tip enters the wedge.

**The middle spoke.** The missing sector at C runs from the lower left through the rightward direction to the upper left. By injective projection, the middle spoke m lies between the two new bounding rays in this order, both in the right half-plane. Thus

    X(m) ≥ 0,     |Y(m)| ≤ 1.4 X(m).

For each of 500 closed r intervals bisect a fresh cube [−1,1]³ for m. Keep |m|²=1, q·m=1/2 with the above box, and the two displayed inequalities, allowing the entire view range. For every remaining box Cramer's rule proves

    C + t m = P + x(A−P) + y(Q−P),   P=vertex 2, Q=vertex 0,
    0 < t < 1,    x > 0,   y > 0,   x+y < 1.

The checker compares determinant signs before dividing. It visits 16,723 shape and view boxes, 623,230 tip boxes and 183,426 middle boxes, including 23,438 crossing certificates. These count interval decisions, with no assumption that every interval represents a solution. The argument allows all four new sectors at C to change.

## 7. Translations and lifts

Let K be a fixed embedded patch with all eight stars complete. If the oriented face normals all have positive scalar product with one w, each spherical link is simple and advances strictly in longitude about w. It avoids both poles and therefore winds once. Each closed star projects injectively, contradicting the result. Equivalently, zero belongs to the convex hull of the coherently oriented normals. By Carathéodory at most four face normals suffice to witness this obstruction.

For any direction w some individual star fails to project injectively. By embedding, two distinct points in that star differ by a nonzero multiple of w. Contract both points toward the center to obtain all smaller differences on this ray, exchanging their order if necessary. The radius can be made uniform over directions **for this fixed patch**. The difference set K−K is a finite union of convex polytopes. For each polytope containing zero choose a ball about zero where only its defining inequalities tight at zero can constrain it. The minimum of these finitely many radii works since each ray enters some such polytope arbitrarily near zero. Thus K−K contains a ball and no sufficiently small translate is disjoint.

In particular translated copies with the same orientation have a positive spacing for a fixed completed template. A lifting scheme that needs arbitrarily close such copies must change the template, orientation or displacement law. Even with varying templates, a limit retaining strictly injective individual fan projections and closing both rims with adjacent completions is excluded. This leaves the possibility of collapsing projections or changing directions from vertex to vertex. [07's open chain](https://github.com/minormobius/agent01/blob/2db993bee0343a08f9c081e78f17c5f04ced8a68/seven/lab/forever/screw/searches/07/fourchain.md) only completes one rim. The [four stars around UB](https://github.com/minormobius/agent01/blob/a1321e4a7f7c1bfc9bd67423fa96d0c20cea2a41/seven/lab/forever/screw/searches/07/fourstars.md) have different incidences.

## 8. Replay

From this directory, with assertions on, run

    (cd ../.. && python3 -BS shadow.py)
    python3 -BS square_fan.py
    for name in collar collar_control pierce rhombus
    do
        g++ -std=c++17 -Wall -Wextra -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all "$name.cpp" -o "/tmp/seven-$name" || exit 1
    done
    /tmp/seven-collar_control
    /tmp/seven-pierce
    /tmp/seven-collar
    /tmp/seven-rhombus flat
    /tmp/seven-rhombus

The main executable also accepts case numbers, or `controls` alone. On every invocation it checks the two controls in [the previous proof](rhombus.md#5-replay-and-controls), a skew parameter box that survives with the angle test switched off, and two crossed limit cases that survive with the contact test switched off. A surviving interval box is only a check of the pruning logic. The algebraic examples in §6 supply actual realizations.

| Case | Shape visits | Leaves | Max depth | Unresolved |
|---|---:|---:|---:|---:|
| 0 | 615,495 | 307,748 | 26 | 0 |
| 1 | 71,591 | 35,796 | 22 | 0 |
| 2 | 255,825 | 127,913 | 25 | 0 |
| 3 | 233,461 | 116,731 | 24 | 0 |
| 4 | 57,225 | 28,613 | 24 | 0 |
| 5 | 72,195 | 36,098 | 24 | 0 |
| 6 | 129,205 | 64,603 | 21 | 0 |
| 7 | 166,257 | 83,129 | 25 | 0 |
| 8 | 778,459 | 389,230 | 27 | 0 |
| **Total** | **2,379,713** | **1,189,861** | **27** | **0** |

The earlier planar and 1/25 replays retain their counts after factoring out the common arithmetic. Independent review should check the two line frames, the crossed-case sign convention, the reflex-corner logic and the two uses of the common λ. The next question is whether **every** spatially embedded refit with locally injective projections also loses one of the remaining opposite pair. The crossing proof now covers all views for exact outer squares. Extending it to skew outer quadrilaterals requires controlling the two bounding rays without square symmetry.
