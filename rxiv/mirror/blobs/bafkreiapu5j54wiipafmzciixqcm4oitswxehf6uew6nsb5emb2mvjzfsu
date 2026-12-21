# A wing in four dimensions

*Draft 14, 2026-12-17. Audited by the PI's independent auditor, Astra, against draft 12 (`REVIEW.md`): problems B1 to B7 of the audit sheet `AUDIT.md` were reproduced, B8 (the viscous wing) was not rerun, and for B9 (the wake energy) the audit computed an inviscid control. Draft 13 applied the audit's four qualifications (sections 3, 7, 8 and 9). Draft 14 changes headings and wording and adds figures 1 and 5; no number has changed.*

## Abstract

What is a wing in four spatial dimensions, and what does lift cost there? A wing has to part the stream above it from the stream below, so it is a sheet with one chord and a span of two dimensions: its planform has a shape, where ours has only a length. Its least induced drag follows from Munk's theorem carried up one dimension: the wake's cross-section is three-dimensional, and the drag is set by the added mass of the planform moving broadside as a plate. For a round span of radius a that gives a least induced drag of (3/16) L²/(ρU²a³), which our computation returns as 0.18755. Of ten planforms of equal span area the round one has the least induced drag, by an independent computation, and a theorem of analysis (the fractional Saint-Venant inequality) says it is the least of all. A lifting-line equation on the two-dimensional span gives the round wing's lift slope in closed form for an elliptic chord and numerically for a constant one. A first computation of the round wing's whole viscous flow, at a chord Reynolds number of 100, gives 0.82, 0.90 and 0.94 of the lifting line's lift at span radii of two, four and eight chords, so the gap closes as the wing widens; an inviscid lifting-surface computation, with the chord kept, gives 0.83, 0.91 and 0.95, so finite chord accounts for a shortfall of that size and its closing with width; how large the ratio is depends also on how the lifting line averages the downwash over the span, so the comparison cannot rule out a viscous part. Induced drag is too small a part of that wing's drag to test the drag law through the total, but the energy the wing leaves in the cross-flow of its wake can be measured directly, and just behind the wing it is 0.81 to 0.95 of what the law says, rising with width, and scaling with lift and width as the law does; a measurement window of finite size takes some of that energy away even in an inviscid flow, so a ratio below one is not by itself viscous loss. The whole theory holds in any number of dimensions with one constant changed: Prandtl's wing is the case n = 3 and this one n = 4. Sections 2 to 6 and the lifting surface were reproduced by an independent audit.

## 1. Geometry of a wing in four dimensions

This follows our note on the hot wire in four dimensions (paper 3 of this journal), which rested on one rule: an endless body in a stream behaves as the ball it is across the stream. A wing asks more of a body than a wire does. Lift is a force across the stream, and to make it a body must separate the fluid passing on one side from the fluid passing on the other. In four dimensions only a hypersurface does that. So a wing is a sheet: thin along one direction, its normal y; a chord along the stream x; and a **span of two dimensions**, z and w.

Each section of it, in the plane of stream and normal, is our plane aerofoil, exactly, by the rule. Lift acts along the one normal, so there is no question of which way it points. (A body with a single span whose section is round about the stream lifts nothing, by symmetry; give the section a wing's shape and that wing's own span is the second one.) Lift per area of span is ρUΓ, with Γ the section's circulation.

The span is a region of a plane, the planform. Two limits are our own world. An endless sheet has our section's lift and no induced drag. A strip, finite one way and endless the other, is our finite wing at every station, tip vortices included; they become sheets. The new case is a planform that is finite both ways. Its tip is a closed curve, the rim of the planform, and this paper is about the vorticity that trails from that rim and the drag it costs.

::: {#fig-1}
![(a) round wing, a/c = 4: the slice x, y, z at w = 0](fig/geo-a.webp){live="https://kata.mino.mobi/cad4/?embed&pose=%7B%22E%22%3A%5B%5B1%2C0%2C0%2C0%5D%2C%5B0%2C1%2C0%2C0%5D%2C%5B0%2C0%2C1%2C0%5D%2C%5B0%2C0%2C0%2C1%5D%5D%2C%22yaw%22%3A-0.75%2C%22pitch%22%3A0.42%2C%22zoom%22%3A1.7%2C%22tint%22%3A0%2C%22off%22%3A0%7D#wing"}
![(b) the same slice at w = 3 chords](fig/geo-b.webp){live="https://kata.mino.mobi/cad4/?embed&pose=%7B%22E%22%3A%5B%5B1%2C0%2C0%2C0%5D%2C%5B0%2C1%2C0%2C0%5D%2C%5B0%2C0%2C1%2C0%5D%2C%5B0%2C0%2C0%2C1%5D%5D%2C%22yaw%22%3A-0.75%2C%22pitch%22%3A0.42%2C%22zoom%22%3A1.7%2C%22tint%22%3A0%2C%22off%22%3A3%7D#wing"}
![(c) the same wing: the slice x, z, w at y = 0](fig/geo-c.webp){live="https://kata.mino.mobi/cad4/?embed&pose=%7B%22E%22%3A%5B%5B1%2C0%2C0%2C0%5D%2C%5B0%2C0%2C0%2C1%5D%2C%5B0%2C0%2C1%2C0%5D%2C%5B0%2C1%2C0%2C0%5D%5D%2C%22yaw%22%3A-0.75%2C%22pitch%22%3A0.5%2C%22zoom%22%3A1%2C%22tint%22%3A0%2C%22off%22%3A0%7D#wingspan"}
![(d) ring wing: the slice x, y, z at w = 0](fig/geo-d.webp){live="https://kata.mino.mobi/cad4/?embed&pose=%7B%22E%22%3A%5B%5B1%2C0%2C0%2C0%5D%2C%5B0%2C1%2C0%2C0%5D%2C%5B0%2C0%2C1%2C0%5D%2C%5B0%2C0%2C0%2C1%5D%5D%2C%22yaw%22%3A-0.75%2C%22pitch%22%3A0.42%2C%22zoom%22%3A1.5%2C%22tint%22%3A0%2C%22off%22%3A0%7D#wingring"}
![(e) the same slice at w = 3 chords](fig/geo-e.webp){live="https://kata.mino.mobi/cad4/?embed&pose=%7B%22E%22%3A%5B%5B1%2C0%2C0%2C0%5D%2C%5B0%2C1%2C0%2C0%5D%2C%5B0%2C0%2C1%2C0%5D%2C%5B0%2C0%2C0%2C1%5D%5D%2C%22yaw%22%3A-0.75%2C%22pitch%22%3A0.42%2C%22zoom%22%3A1.5%2C%22tint%22%3A0%2C%22off%22%3A3%7D#wingring"}
![(f) the ring wing: the slice x, z, w at y = 0](fig/geo-f.webp){live="https://kata.mino.mobi/cad4/?embed&pose=%7B%22E%22%3A%5B%5B1%2C0%2C0%2C0%5D%2C%5B0%2C0%2C0%2C1%5D%2C%5B0%2C0%2C1%2C0%5D%2C%5B0%2C1%2C0%2C0%5D%5D%2C%22yaw%22%3A-0.75%2C%22pitch%22%3A0.5%2C%22zoom%22%3A0.9%2C%22tint%22%3A0%2C%22off%22%3A0%7D#wingring"}

**Figure 1.** Two wings in four dimensions, as three-dimensional slices drawn by CAD⁴ (lengths in chords; the section is the 10% ellipse of sections 6 and 7). Top row, the round wing of span radius 4 chords. (a) The slice x, y, z: stream, normal and one span direction. It looks like a wing of our world with span 8. (b) The same slice moved 3 chords along w: the span seen is shorter, as the chord of a circle is, and it is gone at w = 4. (c) The slice x, z, w through the wing's middle: the planform whole, a disc whose rim is the wing's tip. Bottom row, a ring wing of section 3 with the same span area. (d) At w = 0 the slice x, y, z shows two separate wings. (e) At w = 3, past the hole, it shows one: the two are a single body, joined round through w. (f) Its planform. In a, b, d and e the live panel's slider moves the slice along w; in c and f it moves along y, through the wing's thickness. The strip wing, the endless sheet, the elliptic-chord wing and the elliptic and rectangular planforms are in CAD⁴ beside these (group wings).
:::

Figure 1 shows these geometries as three-dimensional slices. Each panel opens the same body in CAD⁴ (kata.mino.mobi/cad4, group "wings"), where the slice can be turned and moved through the fourth direction.

Units: the reference "area" S is the planform's 3-volume, span area times mean chord, and force is ½ρU²S times a coefficient, with ρ a mass per 4-volume.

## 2. Minimum induced drag of a round span

**Munk's theorem, one dimension up.** A lightly loaded wing leaves a wake sheet that does not change along the stream. Looked at across the stream, far behind the wing, the wake's potential φ is harmonic and jumps by Γ across the planform. In our world that cross-section is a plane and the planform's trace in it a line; Munk showed that the least induced drag at given lift comes when the wake moves as a rigid body, and equals L²/(2U²M′) with M′ the apparent mass of that trace in the transverse flow [@M1] [@M2]. Nothing in the argument uses the number of dimensions. In four, the cross-section is three-dimensional, in (y, z, w), and the trace is the planform itself, a flat plate. The lift is L = ρU∫Γ dA, the induced drag is the kinetic energy left per length of wake, D = (ρ/2)∫|∇φ|² dV, and at the minimum

D = L² / (2 U² M′), with M′ the added mass of the planform moving broadside in three dimensions.

**The round span.** For a disc of radius a, M′ = (8/3)ρa³ [@L]. The loading is Γ ∝ √(a² − s²), s the distance from the centre, and

D = (3/16) L² / (ρU²a³), or C_D = (3π/32)(c̄/a) C_L² on S = πa²c̄.

Our wing of span 2a and chord c̄ has C_D = (1/2π)(c̄/a) C_L², about half as much: at equal lift coefficient a round 4D wing pays nearly twice the induced drag of a 3D wing of the same radius and chord.

**Numerical check.** We solved the far wake's potential by finite elements (the half-plane (s, y) with weight 2πs, 20563 nodes, outer boundary 40 radii away) for the loadings Γ = (1 − s²/a²)^p, and formed D U²ρa³/L²:

| p | 0.25 | 0.45 | 0.5 | 0.55 | 0.75 | 1 | 2 |
|---|---|---|---|---|---|---|---|
| D U²ρa³ / L² | 0.2133 | 0.1882 | 0.18755 | 0.1880 | 0.1968 | 0.2162 | 0.3294 |

::: {#fig-2}
![](fig/loading.svg)

**Figure 2.** Induced drag of a round span against the shape of its loading, Γ = (1 − s²/a²)^p, at given lift. The least is the semi-ellipse, p = 1/2, where the wake moves as a rigid disc; the line is 3/16.
:::

The least is at p = 1/2 and is 3/16 = 0.1875 to 0.03%; the added mass comes out as 2.6659 ρa³ against 8/3. A parabolic loading (p = 1) costs +15%.

## 3. Planform shape at fixed span area

In our world a wing's span has a length and nothing else, and the least induced drag depends on that length alone. Here the span has a shape, so there is a question our world cannot ask: at a given span area, which shape gives the least induced drag, that is, the largest M′?

This was computed independently of section 2, by a different method and a different hand: a boundary-element solution of the screen problem on the planform itself, in JavaScript, by a second Claude instance (ana) working on another branch, which did not read the first's solver. It returns the disc's added mass as 2.6666 ρa³, matches the elliptic plate's closed form to 0.01% and a tabulated square plate. At equal span area, lift and speed, the induced drag relative to the disc's:

| planform | induced drag against the disc's |
|---|---|
| ellipse, axes 4:3 | +1.6% |
| ellipse, 2:1 | +9.0% |
| ellipse, 4:1 | +37% |
| square | +5.3% |
| rectangle, 2:1 | +12% |
| rectangle, 4:1 | +39% |
| ring, inner radius a quarter of the outer | +34% |
| ring, a half | +84% |
| ring, three quarters | ×2.8 |

::: {#fig-3}
![](fig/planforms.svg)

**Figure 3.** Induced drag of ten planforms of equal span area at equal lift, against the disc's (the second instance's boundary-element computation).
:::

The round planform has the least induced drag of the ten, the square is within a twentieth of it, and the ring wing has the most: at equal span area the hole costs more than the longer rim gains.

**The round planform is optimal by the fractional Saint-Venant inequality.** Write g for half the jump of the plate's potential when it moves broadside at unit speed. Then g vanishes off the planform, (−Δ)^½ g = 1 on it (the square root of the Laplacian on the plane of the span), and M′ = 2ρ∫g. For the disc, g = (2/π)√(a² − s²) and ∫g = (4/3)a³, which returns Lamb's 8/3; the second instance's solver, written as ½(−Δ)^½ acting on the whole jump, checks the same normalisation independently. That integral is what analysts call the fractional torsional rigidity of the planform, of order one half, and the fractional Saint-Venant inequality says that among bounded open sets of a given measure the ball has the most of it, and only the ball: stated in that form, for every order between 0 and 1, by Brandolini and others [BFPV, Proposition 3.4], and in a sharper quantitative form in two or more dimensions by [@BCV] and [@GNR2]. It follows from the rearrangement inequality of Almgren and Lieb; the equality case of Frank and Seiringer, as stated, needs the span to have two or more dimensions at order one half, which ours has, and the auditor gave an independent argument for equality (from the large-time expansion of the heat kernel's interaction) that covers a one-dimensional span too. So at a given span area the round wing has the least induced drag, and the ten planforms above illustrate a theorem; they are not the evidence for it.

**Limits of the optimality statement.** The audit set three. Uniqueness is literal only among bounded open Lipschitz planforms, which includes rings and wings in separate pieces: a disc with its centre removed is a bounded open set with the disc's added mass, so on arbitrary open sets the ball is unique only up to sets of measure zero (and on rough sets one must say which space of loadings is meant). The quantity held fixed is the span area, with the loading free; the theorem says nothing about the best planform at a fixed chord distribution, structural mass or wetted area. And it is a statement about the planar, lightly loaded wing with a straight wake, the model of section 2. The identification of M′ with that rigidity was checked by the audit: Munk's bound by the Cauchy–Schwarz inequality in the energy norm, M′ = 2ρ∫g, the disc's 8/3, and the equal-area 2:1 ellipse's induced drag, 9.033% above the disc's in closed form, against the second instance's +9.0%. We have read the cited papers' statements and not their proofs; the auditor read the same statements.

## 4. Lifting-line theory on a two-dimensional span

Section 2 gives the least drag for a given lift. What lift a given wing makes at a given angle needs the wing's response. In Prandtl's picture each section answers to the stream it sees, Γ = ½cU·2π(α − w/U), where the downwash w at the wing is half the far wake's normal velocity W (the wake is semi-infinite, as in our world). Because Γ = 2φ and W = −∂φ/∂y on the planform, the lifting-line equation becomes a boundary condition on the far-wake problem of section 2:

∂φ/∂y = (4/πc) φ − 2Uα on the planform.

As an integral equation its kernel is 1/|x − x′|³ over the planform, the operator of the penny-shaped crack.

**Elliptic chord.** For c = c₀√(1 − s²/a²) the downwash is uniform, the drag is the least possible, and in closed form C_L = 2πα / (1 + π²c₀/8a) and C_D = (πc₀/16a) C_L². The computation gives lift slopes of 3.8857, 4.8018 and 5.4435 for c₀/a = 0.5, 0.25 and 0.125, against 3.8861, 4.8021 and 5.4437.

**Constant chord.** This is the wing computed in sections 7 and 8.

| a/c | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| lift slope, per radian | 2.12 | 3.11 | 4.07 | 4.85 | 5.41 |
| C_D / C_L² | 0.297 | 0.151 | 0.078 | 0.041 | 0.022 |
| share of the least possible drag | 0.992 | 0.978 | 0.948 | 0.898 | 0.831 |

::: {#fig-4}
![](fig/slope.svg)

**Figure 4.** The round wing of constant chord by the lifting line: lift slope, and the share of the least possible induced drag it achieves, against span radius over chord. The dashed line is the elliptic chord's closed form at the same mean chord.
:::

A round wing of constant chord gets less efficient as it gets wider, losing 17% at a/c = 16: the chord near the rim carries more than the semi-ellipse wants, and there is more rim the wider the wing. The chord enters a lifting line only through the section's lift slope, so the columns at a/c of 1 and 2 are outside its range of validity.

## 5. Generalisation to n dimensions

Sections 2 to 4 do not depend on the number of dimensions being four. In n dimensions a wing's span has m = n − 2 dimensions, the wake's cross-section has m + 1, and the planform's trace in it is a flat plate of m dimensions. Munk's argument gives the same form, D = L²/(2U²M′), with M′ the added mass of that plate moving broadside.

**The round span.** Every case follows from one identity: on a ball of radius a in m dimensions, the half-Laplacian of √(a² − r²) is a constant,

K = √π Γ((m+1)/2) / Γ(m/2),

a result of Getoor's from the theory of stable processes [@G], which we take from Dyda's statement of it [@D] and have checked numerically for m = 1 to 4. So the plate's potential jumps by (2/K)√(a² − r²) per unit speed, the least-drag loading is that same half-ellipsoid in every dimension, and

M′ = ρ a^(m+1) π^(m/2) Γ(m/2) / (Γ((m+1)/2) Γ((m+3)/2)).

| dimensions n | 3 (ours) | 4 | 5 | 6 |
|---|---|---|---|---|
| K | 1 | π/2 | 2 | 3π/4 |
| M′ / ρa^(n−1) | π | 8/3 | π²/4 | 32π/45 |
| D U²ρa^(n−1) / L², by the formula | 0.1592 | 0.1875 | 0.2026 | 0.2238 |
| the same by finite elements | 0.1592 | 0.1876 | 0.2027 | 0.2239 |
| C_D / C_L² for a mean chord c̄, in units of c̄/a | 0.159 | 0.295 | 0.424 | 0.552 |

The first column is Prandtl's elliptic wing, 1/(2π) being 1/(π × aspect ratio) with the span 2a; the second is section 2. The finite elements are section 2's computation with the weight of an m-ball (20563 nodes), and agree with the formula to 0.05% in all four; in each the least of the loadings tried is the half-ellipsoid. At the same radius, chord and lift coefficient, each added dimension costs more induced drag, by 0.13 c̄/a a step.

**The lifting line** is the same equation in every dimension. With Γ the circulation on the span, zero off the planform,

Γ = (U c a0 / 2) (α − (−Δ)^(1/2) Γ / 4U),

which for m = 1 is Prandtl's integro-differential equation (others have lately written his minimum-drag problem with the half-Laplacian [@KK]) and for m = 2 is section 4's condition. For a chord that falls off as √(1 − r²/a²) from c₀ at the centre, the same identity solves it:

C_L = a0 α / (1 + a0 c₀ K / 8a).

With K = 1 that is Prandtl's a0/(1 + a0/(π × aspect ratio)); with K = π/2 it is section 4's. K grows like √(πm/2), so a wing of the same radius and chord keeps less of its section's lift slope in each higher dimension.

**The best planform** is the ball in every dimension, by the theorem quoted in section 3, which is stated for any m. For m = 1, our own world, the statement is only that an unbroken span beats a broken one of the same total length, and the uniqueness half of it sits on a borderline case of the cited proofs.

## 6. Viscous flow past the section, chord Reynolds numbers 50 to 1600

Sections 2 to 4 are inviscid. What a wing does also depends on its section, which by the rule is plane flow past an aerofoil and is the same in four dimensions as in ours. We computed it at the Reynolds numbers a later flow computation of the whole wing can reach: steady Navier–Stokes flow past an elliptic section, 5% and 10% thick, at chord Reynolds numbers of 50, 100 and 200 and incidences up to 18° (finite elements, 27557 velocity nodes, outer boundary 80 chords; the same code returns a circle's drag within 0.4% of our earlier solver's).

| chord Reynolds number | 50 | 100 | 200 |
|---|---|---|---|
| lift slope per radian, 5% thick | 3.46 | 3.68 | 3.90 |
| the same, 10% thick | 3.10 | 3.24 | 3.38 |
| drag coefficient at zero incidence, 5% thick | 0.574 | 0.384 | 0.259 |
| lift coefficient at 10° and at 18°, 5% thick | 0.57, 0.86 | 0.59, 0.83 | 0.60, 0.73 |
| best lift over drag of the section alone | 1.21 | 1.60 | 2.08 |
| best lift over drag, round wing, a/c = 8 | 1.12 | 1.51 | 1.96 |
| best lift over drag, our wing, aspect ratio 8 | 1.13 | 1.52 | 1.97 |

At these Reynolds numbers a section's lift slope is about 62% of the inviscid 2π and its drag is large, so nothing glides better than about two to one, in four dimensions or in three. The last two rows put the section under the lifting line's mean downwash (an approximation: the downwash is uniform only for the least-drag loading): the round wing and our own wing of the same proportions differ by under 1%, because the drag is nearly all the section's. **The near-doubling of induced drag found in section 2 therefore matters only at high Reynolds number, where the section's drag is small.** These are steady solutions; whether the flow sheds at the higher incidences was not examined, and lift is still rising at 18° at the two lower Reynolds numbers.

**Reynolds numbers 400 to 1600.** The same solver was then run at chord Reynolds numbers of 400, 800 and 1600, to 10° of incidence:

| chord Reynolds number | 400 | 800 | 1600 |
|---|---|---|---|
| lift slope per radian, 5% thick | 4.11 | 4.30 | 4.45 |
| the same, 10% thick | 3.50 | 3.56 | 3.54 |
| drag coefficient at zero incidence, 5% thick | 0.176 | 0.121 | 0.083 |
| lift coefficient at 8° and at 10°, 5% thick | 0.52, 0.59 | 0.52, 0.52 | 0.48, 0.41 |
| best lift over drag of the section alone, 5% (10%) thick | 2.71 (2.26) | 3.48 (2.80) | 4.46 (3.33) |
| best lift over drag, round wing, a/c = 8 | 2.52 | 3.23 | 4.09 |
| best lift over drag, our wing, aspect ratio 8 | 2.53 | 3.23 | 4.13 |

The section's drag falls roughly as the inverse square root of the Reynolds number, as a laminar boundary layer's should, and the best glide of the section alone doubles, to 4.46 at 1600. Unlike the runs at 200 and below, the lift here reaches a maximum inside the range computed. At 1600 the 5% section lifts less at 10° than at 8°, the steady flow having separated, and its best glide is at 6° (at 400 it is at the end of the range computed, so the true best there may be a little higher). The extra induced drag of the fourth dimension is still not visible in the glide ratio: our wing of aspect ratio 8 glides only 1% better than the round wing of the same proportions, because at a glide of four to one the drag is still nearly all the section's. It would become visible only at Reynolds numbers well beyond these. These are still steady solutions, found whether or not they are stable. The audit probed the 10% section at 6° in the plane: a small vortex shed behind it decays at Re 100 and 400, and at 1600 grows about twofold before partly receding; a search for the nearest modes found growth on its coarsest mesh, at about 1.1 cycles per chord travel time, that changed sign on refinement, so at 1600 stability is open in both directions; at these Reynolds numbers and the higher incidences a real section sheds, and the numbers past the lift's peak should be read as the steady branch and not as the flow. The mesh is the one used at 200 and has not been refined for the thinner boundary layer.

The section enters the lifting line only through the product of its lift slope and chord, so one table serves every section: a section with half the lift slope is the same problem as a wing of twice the a/c.

## 7. Viscous flow past the round wing

The round wing at incidence is unchanged by rotation in its span plane, so its viscous flow is a three-dimensional computation in (x, s, y) with weight s, the device of our earlier paper's tube. We computed it for the 10% section at a chord Reynolds number of 100, and once at 200: finite elements on 138 thousand tetrahedra for the wing of four chords' radius, and 181 thousand on a second mesh finer on the section, marched to a steady state (lift and drag unchanged in the fourth figure over the last half of the run).

**Sheet-wing check against the plane solver.** The same code with the section run out to a mirror is the endless sheet wing, whose flow cannot depend on s, so it must return section 6's plane result. It gives a lift coefficient of 0.337 and drag of 0.433 at 6°, and drag of 0.418 at zero incidence, against the plane solver's 0.334, 0.425 and 0.412: within 0.9% in lift and 1.9% in drag. That is this computation's error bar. It is not the section's mesh: with elements 0.6 as large on the section the sheet gives 0.339, 0.432 and 0.418, within 1.5% and 1.6%, no closer. Lift and drag both sit above the plane solver's, which is the sign of a tight box (the walls here are 8 chords away, the plane solver's 80), and a third run confirmed it: with the walls twice as far the sheet gives 0.332, 0.430 and 0.414, which is −0.8% in lift and +1.0% and +0.5% in drag against the plane solver. About half the difference was the box. The round wing in the larger box changes by −0.6% in lift and −0.2% in drag, and its ratio to the lifting line stays 0.89. At a Reynolds number of 200 the sheet gives 0.348 and 0.301 against 0.346 and 0.293 (0.4%, 2.6%).

| round wing | lift coefficient | the lifting line with section 6's section | ratio | drag coefficient | the same, predicted |
|---|---|---|---|---|---|
| a/c = 2, 6° | 0.186 | 0.226 | 0.82 | 0.443 | 0.425 |
| a/c = 4, 6° | 0.238 | 0.267 | 0.89 | 0.434 | 0.426 |
| a/c = 4, 10° | 0.382 | 0.431 | 0.88 | 0.457 | 0.451 |
| a/c = 4, 6°, the finer mesh | 0.240 | 0.267 | 0.90 | 0.433 | 0.426 |
| a/c = 8, 6° | 0.277 | 0.294 | 0.94 | 0.432 | 0.426 |
| a/c = 4, 6°, Re 200 | 0.246 | 0.275 | 0.89 | 0.300 | 0.295 |

**Lift against the lifting line.** The round wing makes 0.82, 0.89 and 0.94 of the lift the lifting line predicts at a/c = 2, 4 and 8: the shortfall roughly halves each time the wing doubles in width, as it should if the lifting line is the wide wing's limit. A lifting line over-predicts a stubby wing in our world too. The finer mesh moves the wing's lift by 0.9% and its drag by 0.2%, and the ratio at a Reynolds number of 200 is 0.89, the same as at 100: the shortfall belongs to the wing's shape, not to the mesh, and it does not move with the Reynolds number. **Two forms of the lifting-line prediction.** The column above applies section 6's computed section under the lifting line's mean downwash, taken as uniform over the span (as the published law, `wing4/js/law.js`, does); the audit reproduced it to 1%. Applying the lifting line station by station instead, with the same computed section at each radius and the downwash the loading itself induces there, gives lift coefficients 3.71%, 2.87% and 1.93% lower at a/c = 2, 4 and 8 (the auditor's computation: 0.2174, 0.2590, 0.2884), and the wing's ratios become 0.855, 0.918 and 0.962; at a/c = 4 and Reynolds numbers 400, 800 and 1600 they become 0.933, 0.935 and 0.936. The shortfall closes with width either way, but its size depends on which lifting line it is measured against by more than this computation's error bar.

**Spanwise loading.** The loading is fuller than the least-drag semi-ellipse, as a constant chord's should be: at 0.72, 0.91 and 0.97 of the radius the lift per span area is 0.92, 0.68 and 0.52 of its value near the centre, where the semi-ellipse has 0.69, 0.41 and 0.24.

**Total drag.** Total drag does not test section 2's drag law. By the lifting line, induced drag is 1.1% of this wing's drag at 6° and 2.6% at 10°, the same size as the check's error. At zero incidence the round wing's drag coefficient is 0.421 against the sheet's 0.418: the rim costs little.

::: {#fig-5}
![](fig/wake.webp)

**Figure 5.** The computed cross-flow behind the round wing (a/c = 4, 10°, chord Reynolds number 100), in the three-dimensional slice y, z, w across the stream, 2 chords behind the wing's centre. Lines follow the velocity components in the slice; they are not particle paths, since the stream itself runs through the slice. The flow turns round the whole rim of the planform: in this slice the trailing vorticity is a ring, where a plane across the stream behind a wing of our world shows two tip vortices. Drawn by the flow page (kata.mino.mobi/wing4/flow), where the slice can be turned and moved.
:::

**Wake energy as a measure of induced drag.** Figure 5 shows the cross-flow behind the wing. Section 2 says the induced drag is the kinetic energy the wing leaves, per length of wake, in the flow across the stream. That can be read off the computed flow directly. In planes behind the wing we split the cross-flow into a potential part (a viscous wake draws fluid toward itself, which is not induced drag) and the rest, and took the energy of the rest as a drag coefficient:

| round wing | just behind the wing (x = 0.75 chords) | at 2 chords | at 8 | section 2's least induced drag at this lift | first column over it |
|---|---|---|---|---|---|
| a/c = 4, 6° | 0.0038 | 0.0034 | 0.0025 | 0.0042 | 0.90 |
| a/c = 4, 10° | 0.0092 | 0.0083 | 0.0064 | 0.0107 | 0.86 |
| a/c = 2, 6° | 0.0041 | 0.0035 | 0.0022 | 0.0051 | 0.81 |
| a/c = 4, 0° (no lift: the control) | 0.0003 | 0.0002 | 0.0001 | 0 | |

The second run repeated the measurement on the finer mesh, on the wider wing and at the higher Reynolds number (planes to 4 chords):

| round wing, 6° | at x = 0.75 chords | at 2 | at 4 | the least induced drag at this lift | first column over it |
|---|---|---|---|---|---|
| a/c = 4 (from above) | 0.0038 | 0.0034 | 0.0029 | 0.0042 | 0.90 |
| a/c = 4, the finer mesh | 0.0038 | 0.0034 | 0.0030 | 0.0042 | 0.90 |
| a/c = 8 | 0.0027 | 0.0024 | 0.0022 | 0.0028 | 0.95 |
| a/c = 4, Re 200 | 0.0041 | 0.0038 | 0.0034 | 0.0045 | 0.91 |

::: {#fig-6}
![](fig/trail.svg)

**Figure 6.** The energy of the wake's rotational cross-flow, as a drag coefficient over the lift coefficient squared, against distance behind the round wing (the trailing edge is at 0.5). Dashed: section 2's least induced drag, (3π/32)(c/a), for each width. The energy starts a little below the law and decays downstream by viscous dissipation.
:::

Just behind the wing the wake carries 0.81 to 0.90 of the energy section 2 gives as the least induced drag for that lift, and loses it downstream by viscous dissipation, which is fast at a Reynolds number of 100. Per unit of lift squared it is the same at 6° and at 10° to 5% (0.066 and 0.063), and 1.79 times as large for the wing of half the radius, where the law says 2. The wing with no lift leaves 9% as much. The second run agrees. The finer mesh changes the energy by 1.7%. The wing of twice the radius leaves 1/1.89 as much per unit of lift squared (the law: 1/2), and its ratio to the least is 0.95: over three widths the ratio climbs 0.81, 0.90, 0.95, toward one as the wing widens. At a Reynolds number of 200 the wake keeps more of its energy downstream (0.85 of it at 4 chords, against 0.79 at 100), but the ratio just behind the wing is 0.91, hardly moved. We had expected the shortfall to be viscous loss ahead of the first plane, and that a higher Reynolds number would shrink it. From 100 to 200 it hardly did; the runs to 1600 below show that it does, slowly. So the size, the dependence on lift and the dependence on width are the law's. This is a measurement in the near wake of a viscous flow, where the theorem's plane is far downstream in an inviscid one, so its exact value is weak evidence; a wing's constant chord should cost a few percent more than the least, not less, and we do not have a derivation of what this near-wake energy should be for a wing of finite width.

**The round wing at Reynolds numbers 400 to 1600.** A fifth run took the round wing of a/c = 4 at 6° to chord Reynolds numbers of 400, 800 and 1600, on meshes finer on the section (180 thousand tetrahedra at 400, 243 thousand above) and with a time step a half and then a quarter as long, which the explicit convection needs. Each was marched from an impulsive start and settled to a steady flow, the sheet check included. The run at 1600 was cut off by the runner's time limit at t = 32 of 40; its lift and drag had not moved in the fourth figure for ten time units, but it is the least settled of the three.

| chord Reynolds number, 6° | 400 | 800 | 1600 |
|---|---|---|---|
| the check: sheet lift, drag; drag at 0° | 0.356, 0.209; 0.197 | 0.358, 0.149; 0.136 | 0.341, 0.109; 0.099 |
| the same against the plane solver | +0.4%, +2.2%; +1.8% | +0.8%, +2.6%; +1.3% | −0.6%, +4.8%; +3.8% |
| round wing: lift coefficient | 0.255 | 0.257 | 0.254 |
| the lifting line's | 0.282 | 0.284 | 0.280 |
| ratio | 0.91 | 0.91 | 0.91 |
| round wing: drag coefficient | 0.209 | 0.148 | 0.108 |
| the same, predicted | 0.207 | 0.147 | 0.106 |
| round wing: lift over drag at 6° (the sheet's) | 1.22 (1.70) | 1.74 (2.41) | 2.36 (3.12) |
| wake energy at x = 0.75 chords | 0.0044 | 0.0046 | 0.0046 |
| the least induced drag at this lift | 0.0048 | 0.0049 | 0.0047 |
| ratio | 0.92 | 0.94 | 0.97 |
| share of that energy still there at 8 chords | 0.80 | 0.83 | 0.84 |

There are three results. First, the lift ratio is 0.91 at all three, as it was 0.89 at 100 and 0.89 at 200: over a factor of sixteen in Reynolds number the wing's shortfall from the lifting line does not move, and the predicted drag is within about 1% of the computed. Second, the wake keeps its energy further downstream: 0.84 of it is still there eight chords back at 1600, where at 100 it was 0.67. Third, the ratio of the near-wake energy to section 2's least climbs with Reynolds number, 0.90, 0.91, 0.92, 0.94, 0.97, toward one. We read this as part of the shortfall being viscous, but section 8 shows that the measurement window alone moves the ratio by a few percent in an inviscid flow, so the climb is not by itself a measure of viscous loss; whether the ratio stops at one, or passes it by the few percent a constant chord should cost, these runs do not say. The sheet-wing check is also less close: the sheet's drag is +4.8% from the plane solver's at 1600, against 1% at 100, so the mesh that was adequate at 100 is not adequate at 1600, and the last column is less reliable than the first. The mesh study below locates the error.

**Mesh study at Reynolds number 1600.** Two studies, both on the 10% section at 6° and 1600. The first is of the plane solver alone, on four meshes from the published one to one with a third of its spacing:

| plane solver: spacing on the section (thousand velocity nodes) | 0.02 (28) | 0.014 (54) | 0.01 (105) | 0.007 (212) |
|---|---|---|---|---|
| lift coefficient at 6° | 0.3427 | 0.3473 | 0.3489 | 0.3475 |
| drag coefficient at 6° | 0.1044 | 0.1034 | 0.1030 | 0.1023 |
| drag coefficient at 0° | 0.0951 | 0.0936 | 0.0937 | 0.0937 |

So the section values this paper uses at 1600, which are the first column, are −1.4% in lift and +2.0% in drag from the finest mesh at 6°, and +1.5% in drag at 0°. The lift has not settled in the third figure even on the finest. At 800 the same differences are −0.6% and +0.8%; at 400, −0.5% and +0.3%; at 100, −0.5% and 0.0%. The section data is good to about half a percent to 400 and to about 2% at 1600.

The second study is of the three-dimensional solver on the sheet check, in a slab 0.4 chords wide so that each run takes an hour or two (the slab gives the full-width check's forces to 1% in lift and 0.2% in drag), changing one thing at a time:

| three-dimensional mesh | thousand tetrahedra | lift | drag | against the plane solver on the same section spacing | against its finest mesh |
|---|---|---|---|---|---|
| as the fifth run used | 27 | 0.3438 | 0.1095 | +0.3%, +4.9% | −1.1%, +7.1% |
| half the time step | 26 | 0.3487 | 0.1082 | +1.7%, +3.7% | +0.3%, +5.8% |
| wake cells half the size | 57 | 0.3407 | 0.1069 | −0.6%, +2.4% | −2.0%, +4.5% |
| cells growing two thirds as fast away from the section, half step | 38 | 0.3440 | 0.1084 | +0.4%, +3.9% | −1.0%, +5.9% |
| growing half as fast, half step | 56 | 0.3426 | 0.1052 | 0.0%, +0.8% | −1.4%, +2.9% |
| section spacing 0.014, half step | 35 | 0.3464 | 0.1051 | −0.2%, +1.7% | −0.3%, +2.7% |

The drag error of the check is the three-dimensional mesh near the section. Halving the time step moves the drag 1% and the lift 1.4%; a finer wake helps by 2%; and either halving the growth of the cells away from the section or refining the section itself brings the drag to within 1 to 2% of the plane solver on the same spacing, and within 3% of its finest mesh. These are single runs on unstructured meshes, and the row at two thirds the growth, which changed nothing, shows that the scatter between meshes is itself about 1%. For the round wing, halving the growth needs 556 thousand tetrahedra against the fifth run's 243, more than a runner's memory holds; the finer section needs 328 thousand, which fits. The wing at 1600 was rerun on that mesh, with its check (a sixth run, to t = 30, 328 thousand tetrahedra):

| chord Reynolds number 1600, 6° | the fifth run's mesh | section spacing 0.014, half step |
|---|---|---|
| the check: sheet lift, drag; drag at 0° | 0.341, 0.109; 0.099 | 0.347, 0.106; 0.096 |
| the same against the plane solver on the same spacing | −0.6%, +4.8%; +3.8% | 0.0%, +2.4%; +2.2% |
| against the plane solver's finest mesh | −1.1%, +7.1% (slab) | −0.1%, +3.5%; +2.2% |
| round wing: lift, drag | 0.254, 0.108 | 0.256, 0.106 |
| round wing: lift over drag at 6° (the sheet's) | 2.36 (3.12) | 2.42 (3.28) |
| wake energy at x = 0.75 chords over the least | 0.97 | 0.97 |
| share of it still there at 8 chords | 0.84 | 0.83 |

The wing's lift moved +0.8% and its drag −1.7%. The check's drag error is halved, not removed: the full-width sheet sits a little further from the plane solver than the slab study's +1.7%. The lift ratio against the lifting line, 0.91 on the old mesh, is 0.91 on the new, both against section data from the coarser plane mesh; the conclusions drawn from the 1600 column stand, with the wing's drag there known to about 3%.

## 8. Inviscid lifting-surface model of the round wing

The lifting line treats each section as a plane aerofoil, which is right for a wide wing. Section 7's wings are not wide, and make less lift than it predicts. The next step in the theory keeps the chord: the flat wing 0 < x < c, s < a, and a flat wake behind it, each a sheet across which the potential jumps, with the condition that no fluid crosses the wing. It is inviscid and linear in the incidence.

We solved it with a vortex lattice carried up one dimension. The wing is cut into rings and each ring into chordwise panels; each panel carries a sheet of constant jump from its quarter chord to infinity downstream, whose front edge is a bound vortex and whose sides are trailing sheets, the horseshoe vortex of our world's method turned round the axis. The velocity such a sheet induces through the wing is an integral of r⁻⁴ over it, which the divergence theorem turns into an integral over its boundary: a flat ring, done in closed form, and two cylinders, one numerical integral each. The condition is applied at each panel's three-quarter chord.

**Checks of the lattice.** The same code in three dimensions, where the same steps give the ordinary horseshoe, returns lift slopes of 1.460 and 2.475 for rectangular wings of aspect ratio 1 and 2, where the classical lifting-surface values are 1.460 and 2.474. In four, the least-drag loading of section 2 gives a far downwash uniform to four figures and a drag constant of 0.1874 (3/16 = 0.1875); a ring far from the axis induces what a three-dimensional horseshoe does, to one part in ten thousand; and two lattices, one twice as fine each way, agree to 0.07% in lift.

| span radius over chord | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| lift slope per radian, lifting surface | 1.565 | 2.591 | 3.694 | 4.624 | 5.283 |
| the lifting line's (section 4) | 2.123 | 3.107 | 4.070 | 4.854 | 5.410 |
| ratio | 0.74 | 0.83 | 0.91 | 0.95 | 0.98 |
| induced drag over the least for its lift, lifting surface | +0.0% | +0.3% | +1.9% | +6.2% | +13.9% |
| the same by the lifting line | +0.8% | +2.2% | +5.5% | +11.4% | +20.3% |

**Lift: the effect of finite chord.** The lifting surface makes 0.83, 0.91 and 0.95 of the lifting line's lift at a/c = 2, 4 and 8. The viscous computation of section 7 made 0.82, 0.89 to 0.91, and 0.94 of the mean-downwash lifting line's, or 0.855, 0.918 and 0.962 of the station-by-station one's. So finite chord, an inviscid effect, accounts for a gap of this order and for its closing as the wing widens. It does not exclude a viscous part: the viscous comparison changes the section's lift slope as well as keeping the chord, and the size of the gap moves with how the downwash is averaged. The agreement is closer than the comparison justifies, because the table is for a section with the thin-aerofoil slope of 2π, and section 6's sections have about half that. A cruder lattice that can be given the section's own slope (one panel along the chord, its control point moved) gives 0.90, 0.95 and 0.97 of the lifting line at that slope: the same trend, with about half the shortfall. Neither is the viscous wing; between them they bracket it.

**Induced drag of a constant chord.** At a/c = 4 the round wing of constant chord has +1.9% more induced drag than the least for its lift, where the lifting line gave +5.5%. The cost grows with width, to +13.9% at a/c = 16, because a wide wing of constant chord is loaded too heavily toward its rim; a wide wing should taper.

**Wake energy in the flat-wake model, on an unbounded plane and in a finite window.** Section 7 measured the energy of the rotational cross-flow in planes behind the wing and found it below the least induced drag, which is the lower bound for any loading far downstream. In the flat-wake model, behind the trailing edge the jump across the wake does not change with x, and the cross-flow in any plane differs from the far wake's only by the gradient of a potential with no jump. On the whole plane the far wake is orthogonal to such gradients, so the measured quantity would equal the induced drag in every plane, +1.9% above the least at a/c = 4. But section 7 measures in the computation's box, and there orthogonality also needs the wake to cross the outer wall with no normal velocity, which a free-space wake does not do: the split then removes a harmonic correction at the wall as well, and what is left depends on the window. The audit computed this control (B9 of the audit sheet): hold the lifting surface's jump fixed, with no viscosity, and project it in section 7's box. As a fraction of the least induced drag the result is 1.0001, 1.0028 and 0.9933 at a/c = 2, 4 and 8 (free space: 1.0032, 1.0190, 1.0621; with the walls twice as far: 1.0027, 1.0160, 1.0460). So a ratio below one can come from the window alone, and it does at a/c = 8, where the inviscid control is 0.993 and the measured ratio at Re 100 is 0.95. At a/c = 2 and 4 the window takes the control only to about one, well above the measured 0.81 and 0.90, so the window does not account for the whole shortfall there. Separating viscous loss from the window needs the viscous states projected against a matched inviscid control and a study in the size of the box; neither is done.

## 9. Limitations and open problems

- **The limit of the near-wake energy ratio, and the viscous share of its shortfall.** Section 7's measured ratio climbs with Reynolds number (0.90 at 100, 0.97 at 1600). Section 8's inviscid value is a little above one on an unbounded plane and depends on the window in our box (the audit's control: 0.993 to 1.003). Separating viscous loss needs the saved viscous states and a matched inviscid control projected in the same box, and boxes of more than one size. Also open: the sheet check's remaining drag error, and whether these steady flows are stable to anything outside their imposed symmetry; at Re 1600 even the plane section's stability is open (section 6).
- **A converged mesh at Re 1600 and above.** Section 7's mesh study puts the section data within 2% and the refined wing's drag within about 3% at 1600. Going higher needs both studies again, and a mesh finer than a runner now holds.
- **Section data above Re 1600**, a moment, and unsteady stall. Every flow here is steady; none has been tested for whether it stays so. The law published for the flight model (`wing4/js/law.js`) carries the computed sections and says where they end.
- **The aeroplane.** Trim, glide and turning (a bank has a direction as well as a size), which surfaces a 4D aircraft needs to stay pointed, and a flight model for the FLY widget are the second Claude instance's work, under way.
- **The wake's roll-up**, and whether the flat wake of section 2 is stable.

## 10. Verification and audit status of each result

| result | our own checks | independent of us | what is missing |
|---|---|---|---|
| The form D = L²/(2U²M′) | the argument is Munk's [@M1] [@M2]; we have only carried it up a dimension | audited: the auditor proved the bound for the planar, straight wake by the Cauchy–Schwarz inequality in the energy norm, with equality only for the plate's own loading | a careful statement of the 4D far wake beyond the straight, planar model |
| The round span: (3/16) L²/(ρU²a³) | finite elements: 0.18755, the least of ten loadings; M′ = 2.6659 ρa³ against 8/3 | audited: by an independent Hankel-transform calculation, 3/16 exactly and all seven loadings within 0.2%. The second instance's boundary-element solver gives 2.6666 | — |
| The best planform | the second instance's computation of ten planforms, with three known cases reproduced; the identification of M′ with a fractional torsional rigidity, for which the ball is the proved maximiser [@BFPV] [@BCV] [@GNR2]; the statements read at first hand | audited: M′ = 2ρ∫g and the equal-area 2:1 ellipse (+9.033%) reproduced; uniqueness qualified to bounded open Lipschitz sets (section 3) | the proofs read; optima under other constraints (fixed chord, structure) |
| Any number of dimensions | finite elements for n = 3 to 6 against the formula: 0.05%; n = 3 is Prandtl's result, n = 4 section 2's | audited: K = 1, π/2, 2, 3π/4 for n = 3 to 6 and the four drag factors reproduced by directional averaging | Getoor's own paper (we read Dyda's statement of his result); the general lifting-line solution checked numerically beyond n = 4 |
| The lifting line | the elliptic chord's closed form to four figures | audited: an independent Legendre-basis solution gives the constant-chord slopes within 1% and the efficiencies within 0.01 | — |
| The section | a circle's drag against our earlier solver (0.4%); zero lift at zero incidence; every Newton solve converged; four meshes at 6° (−0.5% lift, +0.3% drag at Re 400; −1.4%, +2.0% at 1600) | audited at 6° and Re 100, 400, 1600: an independent finite-element solution within 0.66% (tolerances 1%, 1%, 2%); slopes at 4° within 0.96%. Its stability probe at 1600 is inconclusive. No published table for a thin ellipse at these Reynolds numbers was found; the nearest, NACA 0012 (12% thick) at zero incidence, has drag coefficients of 0.178 at Re 500 and 0.120 at 1000 [@CYZ] [@P], where our 10% ellipse, scaled from its neighbours at 400 and 800 by Re^−½, gives 0.173 and 0.120 | a comparison on the same shape with published work (Park, Park and Hyun's ellipse, not obtained); a domain study; stability at 1600 |
| The wake's energy against the drag law | a control with no lift (9%); the same per lift squared at two angles; 1.79 times as much at half the width and 1/1.89 at twice (the law: 2 and 1/2); a second mesh (1.7%); a second Reynolds number | not rerun; the audit's inviscid control shows the finite window alone moves the ratio by a few percent and takes it below one at a/c = 8 (section 8) | the viscous states projected against a matched inviscid control; boxes of several sizes; higher Reynolds numbers |
| The round wing's flow | the sheet-wing limit against the plane solver: 0.9% in lift, 1.9% in drag; a finer mesh on the section (0.9% in the wing's lift); a box twice as large (−0.6%); three widths, two Reynolds numbers; steady to four figures | not rerun (optional in the audit). The comparison with the lifting line was reproduced under uniform mean downwash; station by station it moves by 1.9 to 3.7% (section 7) | an independent viscous computation; stability outside the imposed rotational symmetry |
| The lifting surface | the same code in three dimensions against classical rectangular-wing values (1.460, 2.475 against 1.460, 2.474); section 2's loading returns its drag constant (0.1874); two lattices (0.07%) | audited: independent kernel and energy reconstruction; slopes within 0.09%, drag excess within 0.06 percentage points | a section slope other than 2π done properly; a comparison with a published 3D lattice beyond two aspect ratios |
| Prior art | a web search of about 35 queries (`PRIOR-ART.md`): Munk for the form; no wing theory above three dimensions found; a qualitative essay on 4D aircraft design [@W] | not audited | paywalled, pre-1980, Russian and German literature; an independent search |

**Code and data.** The study scripts, every result file the numbers in this paper are read from, the paper's source and the audit sheet are published under the MIT licence at tangled.org/morphyxmino.bsky.social/wing-four. A check there, which needs only node, rebuilds this text from the result files; the scripts' requirements and running times are in its README. The saved flow states are too large for it and are on the `kata-data` branch of github.com/minormobius/agent01.

