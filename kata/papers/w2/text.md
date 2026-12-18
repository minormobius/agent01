# A wing in four dimensions

*Draft 14, 2026-12-17. Audited by the PI's independent auditor, Astra, against draft 12 (`REVIEW.md`): problems B1 to B7 of the audit sheet `AUDIT.md` were reproduced, B8 (the viscous wing) was not rerun, and for B9 (the wake energy) the audit computed an inviscid control. Draft 13 applied the audit's four qualifications (sections 3, 7, 8 and 9). Draft 14 changes headings and wording and adds figures 1 and 5; no number has changed.*

## Abstract

What is a wing in four spatial dimensions, and what does lift cost there? A wing has to part the stream above it from the stream below, so it is a sheet with one chord and a span of two dimensions: its planform has a shape, where ours has only a length. Its least induced drag follows from Munk's theorem carried up one dimension: the wake's cross-section is three-dimensional, and the drag is set by the added mass of the planform moving broadside as a plate. For a round span of radius a that gives a least induced drag of (3/16) L²/(ρU²a³), which our computation returns as {{kHalf}}. Of ten planforms of equal span area the round one has the least induced drag, by an independent computation, and a theorem of analysis (the fractional Saint-Venant inequality) says it is the least of all. A lifting-line equation on the two-dimensional span gives the round wing's lift slope in closed form for an elliptic chord and numerically for a constant one. A first computation of the round wing's whole viscous flow, at a chord Reynolds number of 100, gives {{dR2_6}}, {{fDR}} and {{d8R}} of the lifting line's lift at span radii of two, four and eight chords, so the gap closes as the wing widens; an inviscid lifting-surface computation, with the chord kept, gives {{s_R2}}, {{s_R4}} and {{s_R8}}, so finite chord accounts for a shortfall of that size and its closing with width; how large the ratio is depends also on how the lifting line averages the downwash over the span, so the comparison cannot rule out a viscous part. Induced drag is too small a part of that wing's drag to test the drag law through the total, but the energy the wing leaves in the cross-flow of its wake can be measured directly, and just behind the wing it is {{trR2_6}} to {{txR8}} of what the law says, rising with width, and scaling with lift and width as the law does; a measurement window of finite size takes some of that energy away even in an inviscid flow, so a ratio below one is not by itself viscous loss. The whole theory holds in any number of dimensions with one constant changed: Prandtl's wing is the case n = 3 and this one n = 4. Sections 2 to 6 and the lifting surface were reproduced by an independent audit.

## 1. Geometry of a wing in four dimensions

This follows our note on the hot wire in four dimensions (paper 3 of this journal), which rested on one rule: an endless body in a stream behaves as the ball it is across the stream. A wing asks more of a body than a wire does. Lift is a force across the stream, and to make it a body must separate the fluid passing on one side from the fluid passing on the other. In four dimensions only a hypersurface does that. So a wing is a sheet: thin along one direction, its normal y; a chord along the stream x; and a **span of two dimensions**, z and w.

Each section of it, in the plane of stream and normal, is our plane aerofoil, exactly, by the rule. Lift acts along the one normal, so there is no question of which way it points. (A body with a single span whose section is round about the stream lifts nothing, by symmetry; give the section a wing's shape and that wing's own span is the second one.) Lift per area of span is ρUΓ, with Γ the section's circulation.

The span is a region of a plane, the planform. Two limits are our own world. An endless sheet has our section's lift and no induced drag. A strip, finite one way and endless the other, is our finite wing at every station, tip vortices included; they become sheets. The new case is a planform that is finite both ways. Its tip is a closed curve, the rim of the planform, and this paper is about the vorticity that trails from that rim and the drag it costs.

[[fig:1]]

Figure 1 shows these geometries as three-dimensional slices. Each panel opens the same body in CAD⁴ (kata.mino.mobi/cad4, group "wings"), where the slice can be turned and moved through the fourth direction.

Units: the reference "area" S is the planform's 3-volume, span area times mean chord, and force is ½ρU²S times a coefficient, with ρ a mass per 4-volume.

## 2. Minimum induced drag of a round span

**Munk's theorem, one dimension up.** A lightly loaded wing leaves a wake sheet that does not change along the stream. Looked at across the stream, far behind the wing, the wake's potential φ is harmonic and jumps by Γ across the planform. In our world that cross-section is a plane and the planform's trace in it a line; Munk showed that the least induced drag at given lift comes when the wake moves as a rigid body, and equals L²/(2U²M′) with M′ the apparent mass of that trace in the transverse flow [M1] [M2]. Nothing in the argument uses the number of dimensions. In four, the cross-section is three-dimensional, in (y, z, w), and the trace is the planform itself, a flat plate. The lift is L = ρU∫Γ dA, the induced drag is the kinetic energy left per length of wake, D = (ρ/2)∫|∇φ|² dV, and at the minimum

D = L² / (2 U² M′), with M′ the added mass of the planform moving broadside in three dimensions.

**The round span.** For a disc of radius a, M′ = (8/3)ρa³ [L]. The loading is Γ ∝ √(a² − s²), s the distance from the centre, and

D = (3/16) L² / (ρU²a³), or C_D = (3π/32)(c̄/a) C_L² on S = πa²c̄.

Our wing of span 2a and chord c̄ has C_D = (1/2π)(c̄/a) C_L², about half as much: at equal lift coefficient a round 4D wing pays nearly twice the induced drag of a 3D wing of the same radius and chord.

**Numerical check.** We solved the far wake's potential by finite elements (the half-plane (s, y) with weight 2πs, {{nodes}} nodes, outer boundary {{rout}} radii away) for the loadings Γ = (1 − s²/a²)^p, and formed D U²ρa³/L²:

| p | 0.25 | 0.45 | 0.5 | 0.55 | 0.75 | 1 | 2 |
|---|---|---|---|---|---|---|---|
| D U²ρa³ / L² | {{k025}} | {{k045}} | {{kHalf}} | {{k055}} | {{k075}} | {{k1}} | {{k2}} |

[[fig:2]]

The least is at p = 1/2 and is 3/16 = 0.1875 to {{kErr}}; the added mass comes out as {{mPrime}} ρa³ against 8/3. A parabolic loading (p = 1) costs {{over1}}.

## 3. Planform shape at fixed span area

In our world a wing's span has a length and nothing else, and the least induced drag depends on that length alone. Here the span has a shape, so there is a question our world cannot ask: at a given span area, which shape gives the least induced drag, that is, the largest M′?

This was computed independently of section 2, by a different method and a different hand: a boundary-element solution of the screen problem on the planform itself, in JavaScript, by a second Claude instance (ana) working on another branch, which did not read the first's solver. It returns the disc's added mass as {{anaDisc}} ρa³, matches the elliptic plate's closed form to 0.01% and a tabulated square plate. At equal span area, lift and speed, the induced drag relative to the disc's:

| planform | induced drag against the disc's |
|---|---|
| ellipse, axes 4:3 | {{anaE75}} |
| ellipse, 2:1 | {{anaE5}} |
| ellipse, 4:1 | {{anaE25}} |
| square | {{anaSquare}} |
| rectangle, 2:1 | {{anaR2}} |
| rectangle, 4:1 | {{anaR4}} |
| ring, inner radius a quarter of the outer | {{anaA25}} |
| ring, a half | {{anaA5}} |
| ring, three quarters | {{anaA75}} |

[[fig:3]]

The round planform has the least induced drag of the ten, the square is within a twentieth of it, and the ring wing has the most: at equal span area the hole costs more than the longer rim gains.

**The round planform is optimal by the fractional Saint-Venant inequality.** Write g for half the jump of the plate's potential when it moves broadside at unit speed. Then g vanishes off the planform, (−Δ)^½ g = 1 on it (the square root of the Laplacian on the plane of the span), and M′ = 2ρ∫g. For the disc, g = (2/π)√(a² − s²) and ∫g = (4/3)a³, which returns Lamb's 8/3; the second instance's solver, written as ½(−Δ)^½ acting on the whole jump, checks the same normalisation independently. That integral is what analysts call the fractional torsional rigidity of the planform, of order one half, and the fractional Saint-Venant inequality says that among bounded open sets of a given measure the ball has the most of it, and only the ball: stated in that form, for every order between 0 and 1, by Brandolini and others [BFPV, Proposition 3.4], and in a sharper quantitative form in two or more dimensions by [BCV] and [GNR2]. It follows from the rearrangement inequality of Almgren and Lieb; the equality case of Frank and Seiringer, as stated, needs the span to have two or more dimensions at order one half, which ours has, and the auditor gave an independent argument for equality (from the large-time expansion of the heat kernel's interaction) that covers a one-dimensional span too. So at a given span area the round wing has the least induced drag, and the ten planforms above illustrate a theorem; they are not the evidence for it.

**Limits of the optimality statement.** The audit set three. Uniqueness is literal only among bounded open Lipschitz planforms, which includes rings and wings in separate pieces: a disc with its centre removed is a bounded open set with the disc's added mass, so on arbitrary open sets the ball is unique only up to sets of measure zero (and on rough sets one must say which space of loadings is meant). The quantity held fixed is the span area, with the loading free; the theorem says nothing about the best planform at a fixed chord distribution, structural mass or wetted area. And it is a statement about the planar, lightly loaded wing with a straight wake, the model of section 2. The identification of M′ with that rigidity was checked by the audit: Munk's bound by the Cauchy–Schwarz inequality in the energy norm, M′ = 2ρ∫g, the disc's 8/3, and the equal-area 2:1 ellipse's induced drag, 9.033% above the disc's in closed form, against the second instance's {{anaE5}}. We have read the cited papers' statements and not their proofs; the auditor read the same statements.

## 4. Lifting-line theory on a two-dimensional span

Section 2 gives the least drag for a given lift. What lift a given wing makes at a given angle needs the wing's response. In Prandtl's picture each section answers to the stream it sees, Γ = ½cU·2π(α − w/U), where the downwash w at the wing is half the far wake's normal velocity W (the wake is semi-infinite, as in our world). Because Γ = 2φ and W = −∂φ/∂y on the planform, the lifting-line equation becomes a boundary condition on the far-wake problem of section 2:

∂φ/∂y = (4/πc) φ − 2Uα on the planform.

As an integral equation its kernel is 1/|x − x′|³ over the planform, the operator of the penny-shaped crack.

**Elliptic chord.** For c = c₀√(1 − s²/a²) the downwash is uniform, the drag is the least possible, and in closed form C_L = 2πα / (1 + π²c₀/8a) and C_D = (πc₀/16a) C_L². The computation gives lift slopes of {{elp5}}, {{elp25}} and {{elp125}} for c₀/a = 0.5, 0.25 and 0.125, against {{elxp5}}, {{elxp25}} and {{elxp125}}.

**Constant chord.** This is the wing computed in sections 7 and 8.

| a/c | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| lift slope, per radian | {{cs1}} | {{cs2}} | {{cs4}} | {{cs8}} | {{cs16}} |
| C_D / C_L² | {{ck1}} | {{ck2}} | {{ck4}} | {{ck8}} | {{ck16}} |
| share of the least possible drag | {{ce1}} | {{ce2}} | {{ce4}} | {{ce8}} | {{ce16}} |

[[fig:4]]

A round wing of constant chord gets less efficient as it gets wider, losing {{lose16}} at a/c = 16: the chord near the rim carries more than the semi-ellipse wants, and there is more rim the wider the wing. The chord enters a lifting line only through the section's lift slope, so the columns at a/c of 1 and 2 are outside its range of validity.

## 5. Generalisation to n dimensions

Sections 2 to 4 do not depend on the number of dimensions being four. In n dimensions a wing's span has m = n − 2 dimensions, the wake's cross-section has m + 1, and the planform's trace in it is a flat plate of m dimensions. Munk's argument gives the same form, D = L²/(2U²M′), with M′ the added mass of that plate moving broadside.

**The round span.** Every case follows from one identity: on a ball of radius a in m dimensions, the half-Laplacian of √(a² − r²) is a constant,

K = √π Γ((m+1)/2) / Γ(m/2),

a result of Getoor's from the theory of stable processes [G], which we take from Dyda's statement of it [D] and have checked numerically for m = 1 to 4. So the plate's potential jumps by (2/K)√(a² − r²) per unit speed, the least-drag loading is that same half-ellipsoid in every dimension, and

M′ = ρ a^(m+1) π^(m/2) Γ(m/2) / (Γ((m+1)/2) Γ((m+3)/2)).

| dimensions n | 3 (ours) | 4 | 5 | 6 |
|---|---|---|---|---|
| K | 1 | π/2 | 2 | 3π/4 |
| M′ / ρa^(n−1) | π | 8/3 | π²/4 | 32π/45 |
| D U²ρa^(n−1) / L², by the formula | {{nk3}} | {{nk4}} | {{nk5}} | {{nk6}} |
| the same by finite elements | {{nkF3}} | {{nkF4}} | {{nkF5}} | {{nkF6}} |
| C_D / C_L² for a mean chord c̄, in units of c̄/a | {{nC3}} | {{nC4}} | {{nC5}} | {{nC6}} |

The first column is Prandtl's elliptic wing, 1/(2π) being 1/(π × aspect ratio) with the span 2a; the second is section 2. The finite elements are section 2's computation with the weight of an m-ball ({{nNodes}} nodes), and agree with the formula to {{nErr}} in all four; in each the least of the loadings tried is the half-ellipsoid. At the same radius, chord and lift coefficient, each added dimension costs more induced drag, by 0.13 c̄/a a step.

**The lifting line** is the same equation in every dimension. With Γ the circulation on the span, zero off the planform,

Γ = (U c a0 / 2) (α − (−Δ)^(1/2) Γ / 4U),

which for m = 1 is Prandtl's integro-differential equation (others have lately written his minimum-drag problem with the half-Laplacian [KK]) and for m = 2 is section 4's condition. For a chord that falls off as √(1 − r²/a²) from c₀ at the centre, the same identity solves it:

C_L = a0 α / (1 + a0 c₀ K / 8a).

With K = 1 that is Prandtl's a0/(1 + a0/(π × aspect ratio)); with K = π/2 it is section 4's. K grows like √(πm/2), so a wing of the same radius and chord keeps less of its section's lift slope in each higher dimension.

**The best planform** is the ball in every dimension, by the theorem quoted in section 3, which is stated for any m. For m = 1, our own world, the statement is only that an unbroken span beats a broken one of the same total length, and the uniqueness half of it sits on a borderline case of the cited proofs.

## 6. Viscous flow past the section, chord Reynolds numbers 50 to 1600

Sections 2 to 4 are inviscid. What a wing does also depends on its section, which by the rule is plane flow past an aerofoil and is the same in four dimensions as in ours. We computed it at the Reynolds numbers a later flow computation of the whole wing can reach: steady Navier–Stokes flow past an elliptic section, 5% and 10% thick, at chord Reynolds numbers of 50, 100 and 200 and incidences up to 18° (finite elements, {{secNodes}} velocity nodes, outer boundary 80 chords; the same code returns a circle's drag within 0.4% of our earlier solver's).

| chord Reynolds number | 50 | 100 | 200 |
|---|---|---|---|
| lift slope per radian, 5% thick | {{a0_50}} | {{a0_100}} | {{a0_200}} |
| the same, 10% thick | {{a0t_50}} | {{a0t_100}} | {{a0t_200}} |
| drag coefficient at zero incidence, 5% thick | {{cd0_50}} | {{cd0_100}} | {{cd0_200}} |
| lift coefficient at 10° and at 18°, 5% thick | {{cl10_50}}, {{cl18_50}} | {{cl10_100}}, {{cl18_100}} | {{cl10_200}}, {{cl18_200}} |
| best lift over drag of the section alone | {{ldSec_50}} | {{ldSec_100}} | {{ldSec_200}} |
| best lift over drag, round wing, a/c = 8 | {{ldDisc_50}} | {{ldDisc_100}} | {{ldDisc_200}} |
| best lift over drag, our wing, aspect ratio 8 | {{ldStrip_50}} | {{ldStrip_100}} | {{ldStrip_200}} |

At these Reynolds numbers a section's lift slope is about {{a0share}} of the inviscid 2π and its drag is large, so nothing glides better than about two to one, in four dimensions or in three. The last two rows put the section under the lifting line's mean downwash (an approximation: the downwash is uniform only for the least-drag loading): the round wing and our own wing of the same proportions differ by under 1%, because the drag is nearly all the section's. **The near-doubling of induced drag found in section 2 therefore matters only at high Reynolds number, where the section's drag is small.** These are steady solutions; whether the flow sheds at the higher incidences was not examined, and lift is still rising at 18° at the two lower Reynolds numbers.

**Reynolds numbers 400 to 1600.** The same solver was then run at chord Reynolds numbers of 400, 800 and 1600, to 10° of incidence:

| chord Reynolds number | 400 | 800 | 1600 |
|---|---|---|---|
| lift slope per radian, 5% thick | {{h_a0_400}} | {{h_a0_800}} | {{h_a0_1600}} |
| the same, 10% thick | {{h_a0t_400}} | {{h_a0t_800}} | {{h_a0t_1600}} |
| drag coefficient at zero incidence, 5% thick | {{h_cd0_400}} | {{h_cd0_800}} | {{h_cd0_1600}} |
| lift coefficient at 8° and at 10°, 5% thick | {{h_cl8_400}}, {{h_cl10_400}} | {{h_cl8_800}}, {{h_cl10_800}} | {{h_cl8_1600}}, {{h_cl10_1600}} |
| best lift over drag of the section alone, 5% (10%) thick | {{h_ld_400}} ({{h_ldt_400}}) | {{h_ld_800}} ({{h_ldt_800}}) | {{h_ld_1600}} ({{h_ldt_1600}}) |
| best lift over drag, round wing, a/c = 8 | {{h_ldDisc_400}} | {{h_ldDisc_800}} | {{h_ldDisc_1600}} |
| best lift over drag, our wing, aspect ratio 8 | {{h_ldStrip_400}} | {{h_ldStrip_800}} | {{h_ldStrip_1600}} |

The section's drag falls roughly as the inverse square root of the Reynolds number, as a laminar boundary layer's should, and the best glide of the section alone doubles, to {{h_ld_1600}} at 1600. Unlike the runs at 200 and below, the lift here reaches a maximum inside the range computed. At 1600 the 5% section lifts less at 10° than at 8°, the steady flow having separated, and its best glide is at {{h_at_1600}}° (at 400 it is at the end of the range computed, so the true best there may be a little higher). The extra induced drag of the fourth dimension is still not visible in the glide ratio: our wing of aspect ratio 8 glides only {{h_gap_1600}} better than the round wing of the same proportions, because at a glide of four to one the drag is still nearly all the section's. It would become visible only at Reynolds numbers well beyond these. These are still steady solutions, found whether or not they are stable. The audit probed the 10% section at 6° in the plane: a small vortex shed behind it decays at Re 100 and 400, and at 1600 grows about twofold before partly receding; a search for the nearest modes found growth on its coarsest mesh, at about 1.1 cycles per chord travel time, that changed sign on refinement, so at 1600 stability is open in both directions; at these Reynolds numbers and the higher incidences a real section sheds, and the numbers past the lift's peak should be read as the steady branch and not as the flow. The mesh is the one used at 200 and has not been refined for the thinner boundary layer.

The section enters the lifting line only through the product of its lift slope and chord, so one table serves every section: a section with half the lift slope is the same problem as a wing of twice the a/c.

## 7. Viscous flow past the round wing

The round wing at incidence is unchanged by rotation in its span plane, so its viscous flow is a three-dimensional computation in (x, s, y) with weight s, the device of our earlier paper's tube. We computed it for the 10% section at a chord Reynolds number of 100, and once at 200: finite elements on {{dTets}} thousand tetrahedra for the wing of four chords' radius, and {{fTets}} thousand on a second mesh finer on the section, marched to a steady state (lift and drag unchanged in the fourth figure over the last half of the run).

**Sheet-wing check against the plane solver.** The same code with the section run out to a mirror is the endless sheet wing, whose flow cannot depend on s, so it must return section 6's plane result. It gives a lift coefficient of {{shCL}} and drag of {{shCD}} at 6°, and drag of {{shCD0}} at zero incidence, against the plane solver's {{seCL}}, {{seCD}} and {{seCD0}}: within {{shErrL}} in lift and {{shErrD}} in drag. That is this computation's error bar. It is not the section's mesh: with elements 0.6 as large on the section the sheet gives {{fShCL}}, {{fShCD}} and {{fShCD0}}, within {{fShErrL}} and {{fShErrD}}, no closer. Lift and drag both sit above the plane solver's, which is the sign of a tight box (the walls here are 8 chords away, the plane solver's 80), and a third run confirmed it: with the walls twice as far the sheet gives {{bShCL}}, {{bShCD}} and {{bShCD0}}, which is {{bErrL}} in lift and {{bErrD}} and {{bErrD0}} in drag against the plane solver. About half the difference was the box. The round wing in the larger box changes by {{bDchL}} in lift and {{bDchD}} in drag, and its ratio to the lifting line stays {{bDR}}. At a Reynolds number of 200 the sheet gives {{r2ShCL}} and {{r2ShCD}} against {{r2SeCL}} and {{r2SeCD}} ({{r2ShErrL}}, {{r2ShErrD}}).

| round wing | lift coefficient | the lifting line with section 6's section | ratio | drag coefficient | the same, predicted |
|---|---|---|---|---|---|
| a/c = 2, 6° | {{dCL2_6}} | {{lCL2_6}} | {{dR2_6}} | {{dCD2_6}} | {{lCD2_6}} |
| a/c = 4, 6° | {{dCL4_6}} | {{lCL4_6}} | {{dR4_6}} | {{dCD4_6}} | {{lCD4_6}} |
| a/c = 4, 10° | {{dCL4_10}} | {{lCL4_10}} | {{dR4_10}} | {{dCD4_10}} | {{lCD4_10}} |
| a/c = 4, 6°, the finer mesh | {{fDCL}} | {{lCL4_6}} | {{fDR}} | {{fDCD}} | {{lCD4_6}} |
| a/c = 8, 6° | {{d8CL}} | {{l8CL}} | {{d8R}} | {{d8CD}} | {{l8CD}} |
| a/c = 4, 6°, Re 200 | {{r2CL}} | {{r2lCL}} | {{r2R}} | {{r2CD}} | {{r2lCD}} |

**Lift against the lifting line.** The round wing makes {{dR2_6}}, {{dR4_6}} and {{d8R}} of the lift the lifting line predicts at a/c = 2, 4 and 8: the shortfall roughly halves each time the wing doubles in width, as it should if the lifting line is the wide wing's limit. A lifting line over-predicts a stubby wing in our world too. The finer mesh moves the wing's lift by {{fDchL}} and its drag by {{fDchD}}, and the ratio at a Reynolds number of 200 is {{r2R}}, the same as at 100: the shortfall belongs to the wing's shape, not to the mesh, and it does not move with the Reynolds number. **Two forms of the lifting-line prediction.** The column above applies section 6's computed section under the lifting line's mean downwash, taken as uniform over the span (as the published law, `wing4/js/law.js`, does); the audit reproduced it to 1%. Applying the lifting line station by station instead, with the same computed section at each radius and the downwash the loading itself induces there, gives lift coefficients 3.71%, 2.87% and 1.93% lower at a/c = 2, 4 and 8 (the auditor's computation: 0.2174, 0.2590, 0.2884), and the wing's ratios become 0.855, 0.918 and 0.962; at a/c = 4 and Reynolds numbers 400, 800 and 1600 they become 0.933, 0.935 and 0.936. The shortfall closes with width either way, but its size depends on which lifting line it is measured against by more than this computation's error bar.

**Spanwise loading.** The loading is fuller than the least-drag semi-ellipse, as a constant chord's should be: at 0.72, 0.91 and 0.97 of the radius the lift per span area is {{ld72}}, {{ld91}} and {{ld97}} of its value near the centre, where the semi-ellipse has {{el72}}, {{el91}} and {{el97}}.

**Total drag.** Total drag does not test section 2's drag law. By the lifting line, induced drag is {{dInd4_6}} of this wing's drag at 6° and {{dInd4_10}} at 10°, the same size as the check's error. At zero incidence the round wing's drag coefficient is {{dCD0}} against the sheet's {{shCD0}}: the rim costs little.

[[fig:5]]

**Wake energy as a measure of induced drag.** Figure 5 shows the cross-flow behind the wing. Section 2 says the induced drag is the kinetic energy the wing leaves, per length of wake, in the flow across the stream. That can be read off the computed flow directly. In planes behind the wing we split the cross-flow into a potential part (a viscous wake draws fluid toward itself, which is not induced drag) and the rest, and took the energy of the rest as a drag coefficient:

| round wing | just behind the wing (x = 0.75 chords) | at 2 chords | at 8 | section 2's least induced drag at this lift | first column over it |
|---|---|---|---|---|---|
| a/c = 4, 6° | {{tr4_6}} | {{tr2_4_6}} | {{tr8_4_6}} | {{trL4_6}} | {{trR4_6}} |
| a/c = 4, 10° | {{tr4_10}} | {{tr2_4_10}} | {{tr8_4_10}} | {{trL4_10}} | {{trR4_10}} |
| a/c = 2, 6° | {{tr2_6}} | {{tr2_2_6}} | {{tr8_2_6}} | {{trL2_6}} | {{trR2_6}} |
| a/c = 4, 0° (no lift: the control) | {{tr4_0}} | {{tr2_4_0}} | {{tr8_4_0}} | 0 | |

The second run repeated the measurement on the finer mesh, on the wider wing and at the higher Reynolds number (planes to 4 chords):

| round wing, 6° | at x = 0.75 chords | at 2 | at 4 | the least induced drag at this lift | first column over it |
|---|---|---|---|---|---|
| a/c = 4 (from above) | {{tr4_6}} | {{tr2_4_6}} | {{tr4_4_6}} | {{trL4_6}} | {{trR4_6}} |
| a/c = 4, the finer mesh | {{txF}} | {{tx2_F}} | {{tx4_F}} | {{txLF}} | {{txRF}} |
| a/c = 8 | {{tx8}} | {{tx2_8}} | {{tx4_8}} | {{txL8}} | {{txR8}} |
| a/c = 4, Re 200 | {{txR2}} | {{tx2_R2}} | {{tx4_R2}} | {{txLR2}} | {{txRR2}} |

[[fig:6]]

Just behind the wing the wake carries {{trR2_6}} to {{trR4_6}} of the energy section 2 gives as the least induced drag for that lift, and loses it downstream by viscous dissipation, which is fast at a Reynolds number of 100. Per unit of lift squared it is the same at 6° and at 10° to 5% ({{trK4_6}} and {{trK4_10}}), and {{trWidth}} times as large for the wing of half the radius, where the law says 2. The wing with no lift leaves {{trCtl}} as much. The second run agrees. The finer mesh changes the energy by {{txFch}}. The wing of twice the radius leaves 1/{{tx8Width}} as much per unit of lift squared (the law: 1/2), and its ratio to the least is {{txR8}}: over three widths the ratio climbs {{trR2_6}}, {{trR4_6}}, {{txR8}}, toward one as the wing widens. At a Reynolds number of 200 the wake keeps more of its energy downstream ({{txKeepR2}} of it at 4 chords, against {{txKeepC}} at 100), but the ratio just behind the wing is {{txRR2}}, hardly moved. We had expected the shortfall to be viscous loss ahead of the first plane, and that a higher Reynolds number would shrink it. From 100 to 200 it hardly did; the runs to 1600 below show that it does, slowly. So the size, the dependence on lift and the dependence on width are the law's. This is a measurement in the near wake of a viscous flow, where the theorem's plane is far downstream in an inviscid one, so its exact value is weak evidence; a wing's constant chord should cost a few percent more than the least, not less, and we do not have a derivation of what this near-wake energy should be for a wing of finite width.

**The round wing at Reynolds numbers 400 to 1600.** A fifth run took the round wing of a/c = 4 at 6° to chord Reynolds numbers of 400, 800 and 1600, on meshes finer on the section ({{q_tets_400}} thousand tetrahedra at 400, {{q_tets_800}} thousand above) and with a time step a half and then a quarter as long, which the explicit convection needs. Each was marched from an impulsive start and settled to a steady flow, the sheet check included. The run at 1600 was cut off by the runner's time limit at t = {{q_T_1600}} of 40; its lift and drag had not moved in the fourth figure for ten time units, but it is the least settled of the three.

| chord Reynolds number, 6° | 400 | 800 | 1600 |
|---|---|---|---|
| the check: sheet lift, drag; drag at 0° | {{q_shCL_400}}, {{q_shCD_400}}; {{q_shCD0_400}} | {{q_shCL_800}}, {{q_shCD_800}}; {{q_shCD0_800}} | {{q_shCL_1600}}, {{q_shCD_1600}}; {{q_shCD0_1600}} |
| the same against the plane solver | {{q_eL_400}}, {{q_eD_400}}; {{q_eD0_400}} | {{q_eL_800}}, {{q_eD_800}}; {{q_eD0_800}} | {{q_eL_1600}}, {{q_eD_1600}}; {{q_eD0_1600}} |
| round wing: lift coefficient | {{q_CL_400}} | {{q_CL_800}} | {{q_CL_1600}} |
| the lifting line's | {{q_lCL_400}} | {{q_lCL_800}} | {{q_lCL_1600}} |
| ratio | {{q_R_400}} | {{q_R_800}} | {{q_R_1600}} |
| round wing: drag coefficient | {{q_CD_400}} | {{q_CD_800}} | {{q_CD_1600}} |
| the same, predicted | {{q_lCD_400}} | {{q_lCD_800}} | {{q_lCD_1600}} |
| round wing: lift over drag at 6° (the sheet's) | {{q_LD_400}} ({{q_shLD_400}}) | {{q_LD_800}} ({{q_shLD_800}}) | {{q_LD_1600}} ({{q_shLD_1600}}) |
| wake energy at x = 0.75 chords | {{q_tr_400}} | {{q_tr_800}} | {{q_tr_1600}} |
| the least induced drag at this lift | {{q_trL_400}} | {{q_trL_800}} | {{q_trL_1600}} |
| ratio | {{q_trR_400}} | {{q_trR_800}} | {{q_trR_1600}} |
| share of that energy still there at 8 chords | {{q_keep8_400}} | {{q_keep8_800}} | {{q_keep8_1600}} |

There are three results. First, the lift ratio is {{q_R_400}} at all three, as it was {{dR4_6}} at 100 and {{r2R}} at 200: over a factor of sixteen in Reynolds number the wing's shortfall from the lifting line does not move, and the predicted drag is within about 1% of the computed. Second, the wake keeps its energy further downstream: {{q_keep8_1600}} of it is still there eight chords back at 1600, where at 100 it was {{q_keep8_100}}. Third, the ratio of the near-wake energy to section 2's least climbs with Reynolds number, {{trR4_6}}, {{txRR2}}, {{q_trR_400}}, {{q_trR_800}}, {{q_trR_1600}}, toward one. We read this as part of the shortfall being viscous, but section 8 shows that the measurement window alone moves the ratio by a few percent in an inviscid flow, so the climb is not by itself a measure of viscous loss; whether the ratio stops at one, or passes it by the few percent a constant chord should cost, these runs do not say. The sheet-wing check is also less close: the sheet's drag is {{q_eD_1600}} from the plane solver's at 1600, against 1% at 100, so the mesh that was adequate at 100 is not adequate at 1600, and the last column is less reliable than the first. The mesh study below locates the error.

**Mesh study at Reynolds number 1600.** Two studies, both on the 10% section at 6° and 1600. The first is of the plane solver alone, on four meshes from the published one to one with a third of its spacing:

| plane solver: spacing on the section (thousand velocity nodes) | 0.02 ({{m_sNa}}) | 0.014 ({{m_sNb}}) | 0.01 ({{m_sNc}}) | 0.007 ({{m_sNd}}) |
|---|---|---|---|---|
| lift coefficient at 6° | {{m_sLa}} | {{m_sLb}} | {{m_sLc}} | {{m_sLd}} |
| drag coefficient at 6° | {{m_sDa}} | {{m_sDb}} | {{m_sDc}} | {{m_sDd}} |
| drag coefficient at 0° | {{m_sD0a}} | {{m_sD0b}} | {{m_sD0c}} | {{m_sD0d}} |

So the section values this paper uses at 1600, which are the first column, are {{m_eL_1600}} in lift and {{m_eD_1600}} in drag from the finest mesh at 6°, and {{m_eD0_1600}} in drag at 0°. The lift has not settled in the third figure even on the finest. At 800 the same differences are {{m_eL_800}} and {{m_eD_800}}; at 400, {{m_eL_400}} and {{m_eD_400}}; at 100, {{m_eL_100}} and {{m_eD_100}}. The section data is good to about half a percent to 400 and to about 2% at 1600.

The second study is of the three-dimensional solver on the sheet check, in a slab 0.4 chords wide so that each run takes an hour or two (the slab gives the full-width check's forces to 1% in lift and 0.2% in drag), changing one thing at a time:

| three-dimensional mesh | thousand tetrahedra | lift | drag | against the plane solver on the same section spacing | against its finest mesh |
|---|---|---|---|---|---|
| as the fifth run used | {{m_T_base}} | {{m_L_base}} | {{m_D_base}} | {{m_xL_base}}, {{m_xD_base}} | {{m_fL_base}}, {{m_fD_base}} |
| half the time step | {{m_T_dt}} | {{m_L_dt}} | {{m_D_dt}} | {{m_xL_dt}}, {{m_xD_dt}} | {{m_fL_dt}}, {{m_fD_dt}} |
| wake cells half the size | {{m_T_wake}} | {{m_L_wake}} | {{m_D_wake}} | {{m_xL_wake}}, {{m_xD_wake}} | {{m_fL_wake}}, {{m_fD_wake}} |
| cells growing two thirds as fast away from the section, half step | {{m_T_g15}} | {{m_L_g15}} | {{m_D_g15}} | {{m_xL_g15}}, {{m_xD_g15}} | {{m_fL_g15}}, {{m_fD_g15}} |
| growing half as fast, half step | {{m_T_g11}} | {{m_L_g11}} | {{m_D_g11}} | {{m_xL_g11}}, {{m_xD_g11}} | {{m_fL_g11}}, {{m_fD_g11}} |
| section spacing 0.014, half step | {{m_T_h14}} | {{m_L_h14}} | {{m_D_h14}} | {{m_xL_h14}}, {{m_xD_h14}} | {{m_fL_h14}}, {{m_fD_h14}} |

The drag error of the check is the three-dimensional mesh near the section. Halving the time step moves the drag 1% and the lift 1.4%; a finer wake helps by 2%; and either halving the growth of the cells away from the section or refining the section itself brings the drag to within 1 to 2% of the plane solver on the same spacing, and within 3% of its finest mesh. These are single runs on unstructured meshes, and the row at two thirds the growth, which changed nothing, shows that the scatter between meshes is itself about 1%. For the round wing, halving the growth needs {{m_w11}} thousand tetrahedra against the fifth run's {{m_w0}}, more than a runner's memory holds; the finer section needs {{m_w14}} thousand, which fits. The wing at 1600 was rerun on that mesh, with its check (a sixth run, to t = {{q_T_1600f}}, {{q_tets_1600f}} thousand tetrahedra):

| chord Reynolds number 1600, 6° | the fifth run's mesh | section spacing 0.014, half step |
|---|---|---|
| the check: sheet lift, drag; drag at 0° | {{q_shCL_1600}}, {{q_shCD_1600}}; {{q_shCD0_1600}} | {{q_shCL_1600f}}, {{q_shCD_1600f}}; {{q_shCD0_1600f}} |
| the same against the plane solver on the same spacing | {{q_eL_1600}}, {{q_eD_1600}}; {{q_eD0_1600}} | {{m_rL}}, {{m_rD}}; {{m_rD0}} |
| against the plane solver's finest mesh | {{m_fL_base}}, {{m_fD_base}} (slab) | {{m_rfL}}, {{m_rfD}}; {{m_rfD0}} |
| round wing: lift, drag | {{q_CL_1600}}, {{q_CD_1600}} | {{q_CL_1600f}}, {{q_CD_1600f}} |
| round wing: lift over drag at 6° (the sheet's) | {{q_LD_1600}} ({{q_shLD_1600}}) | {{m_wLD}} ({{m_rshLD}}) |
| wake energy at x = 0.75 chords over the least | {{q_trR_1600}} | {{q_trR_1600f}} |
| share of it still there at 8 chords | {{q_keep8_1600}} | {{q_keep8_1600f}} |

The wing's lift moved {{m_wL}} and its drag {{m_wD}}. The check's drag error is halved, not removed: the full-width sheet sits a little further from the plane solver than the slab study's {{m_xD_h14}}. The lift ratio against the lifting line, {{q_R_1600}} on the old mesh, is {{q_R_1600f}} on the new, both against section data from the coarser plane mesh; the conclusions drawn from the 1600 column stand, with the wing's drag there known to about 3%.

## 8. Inviscid lifting-surface model of the round wing

The lifting line treats each section as a plane aerofoil, which is right for a wide wing. Section 7's wings are not wide, and make less lift than it predicts. The next step in the theory keeps the chord: the flat wing 0 < x < c, s < a, and a flat wake behind it, each a sheet across which the potential jumps, with the condition that no fluid crosses the wing. It is inviscid and linear in the incidence.

We solved it with a vortex lattice carried up one dimension. The wing is cut into rings and each ring into chordwise panels; each panel carries a sheet of constant jump from its quarter chord to infinity downstream, whose front edge is a bound vortex and whose sides are trailing sheets, the horseshoe vortex of our world's method turned round the axis. The velocity such a sheet induces through the wing is an integral of r⁻⁴ over it, which the divergence theorem turns into an integral over its boundary: a flat ring, done in closed form, and two cylinders, one numerical integral each. The condition is applied at each panel's three-quarter chord.

**Checks of the lattice.** The same code in three dimensions, where the same steps give the ordinary horseshoe, returns lift slopes of {{s_ar1}} and {{s_ar2}} for rectangular wings of aspect ratio 1 and 2, where the classical lifting-surface values are 1.460 and 2.474. In four, the least-drag loading of section 2 gives a far downwash uniform to four figures and a drag constant of {{s_ek}} (3/16 = 0.1875); a ring far from the axis induces what a three-dimensional horseshoe does, to one part in ten thousand; and two lattices, one twice as fine each way, agree to {{s_lat}} in lift.

| span radius over chord | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| lift slope per radian, lifting surface | {{s_CL1}} | {{s_CL2}} | {{s_CL4}} | {{s_CL8}} | {{s_CL16}} |
| the lifting line's (section 4) | {{s_line1}} | {{s_line2}} | {{s_line4}} | {{s_line8}} | {{s_line16}} |
| ratio | {{s_R1}} | {{s_R2}} | {{s_R4}} | {{s_R8}} | {{s_R16}} |
| induced drag over the least for its lift, lifting surface | {{s_k1}} | {{s_k2}} | {{s_k4}} | {{s_k8}} | {{s_k16}} |
| the same by the lifting line | {{s_lk1}} | {{s_lk2}} | {{s_lk4}} | {{s_lk8}} | {{s_lk16}} |

**Lift: the effect of finite chord.** The lifting surface makes {{s_R2}}, {{s_R4}} and {{s_R8}} of the lifting line's lift at a/c = 2, 4 and 8. The viscous computation of section 7 made {{dR2_6}}, {{dR4_6}} to {{q_R_400}}, and {{d8R}} of the mean-downwash lifting line's, or 0.855, 0.918 and 0.962 of the station-by-station one's. So finite chord, an inviscid effect, accounts for a gap of this order and for its closing as the wing widens. It does not exclude a viscous part: the viscous comparison changes the section's lift slope as well as keeping the chord, and the size of the gap moves with how the downwash is averaged. The agreement is closer than the comparison justifies, because the table is for a section with the thin-aerofoil slope of 2π, and section 6's sections have about half that. A cruder lattice that can be given the section's own slope (one panel along the chord, its control point moved) gives {{s_red2_100}}, {{s_red4_100}} and {{s_red8_100}} of the lifting line at that slope: the same trend, with about half the shortfall. Neither is the viscous wing; between them they bracket it.

**Induced drag of a constant chord.** At a/c = 4 the round wing of constant chord has {{s_k4}} more induced drag than the least for its lift, where the lifting line gave {{s_lk4}}. The cost grows with width, to {{s_k16}} at a/c = 16, because a wide wing of constant chord is loaded too heavily toward its rim; a wide wing should taper.

**Wake energy in the flat-wake model, on an unbounded plane and in a finite window.** Section 7 measured the energy of the rotational cross-flow in planes behind the wing and found it below the least induced drag, which is the lower bound for any loading far downstream. In the flat-wake model, behind the trailing edge the jump across the wake does not change with x, and the cross-flow in any plane differs from the far wake's only by the gradient of a potential with no jump. On the whole plane the far wake is orthogonal to such gradients, so the measured quantity would equal the induced drag in every plane, {{s_k4}} above the least at a/c = 4. But section 7 measures in the computation's box, and there orthogonality also needs the wake to cross the outer wall with no normal velocity, which a free-space wake does not do: the split then removes a harmonic correction at the wall as well, and what is left depends on the window. The audit computed this control (B9 of the audit sheet): hold the lifting surface's jump fixed, with no viscosity, and project it in section 7's box. As a fraction of the least induced drag the result is 1.0001, 1.0028 and 0.9933 at a/c = 2, 4 and 8 (free space: 1.0032, 1.0190, 1.0621; with the walls twice as far: 1.0027, 1.0160, 1.0460). So a ratio below one can come from the window alone, and it does at a/c = 8, where the inviscid control is 0.993 and the measured ratio at Re 100 is {{txR8}}. At a/c = 2 and 4 the window takes the control only to about one, well above the measured {{trR2_6}} and {{trR4_6}}, so the window does not account for the whole shortfall there. Separating viscous loss from the window needs the viscous states projected against a matched inviscid control and a study in the size of the box; neither is done.

## 9. Limitations and open problems

- **The limit of the near-wake energy ratio, and the viscous share of its shortfall.** Section 7's measured ratio climbs with Reynolds number ({{trR4_6}} at 100, {{q_trR_1600}} at 1600). Section 8's inviscid value is a little above one on an unbounded plane and depends on the window in our box (the audit's control: 0.993 to 1.003). Separating viscous loss needs the saved viscous states and a matched inviscid control projected in the same box, and boxes of more than one size. Also open: the sheet check's remaining drag error, and whether these steady flows are stable to anything outside their imposed symmetry; at Re 1600 even the plane section's stability is open (section 6).
- **A converged mesh at Re 1600 and above.** Section 7's mesh study puts the section data within 2% and the refined wing's drag within about 3% at 1600. Going higher needs both studies again, and a mesh finer than a runner now holds.
- **Section data above Re 1600**, a moment, and unsteady stall. Every flow here is steady; none has been tested for whether it stays so. The law published for the flight model (`wing4/js/law.js`) carries the computed sections and says where they end.
- **The aeroplane.** Trim, glide and turning (a bank has a direction as well as a size), which surfaces a 4D aircraft needs to stay pointed, and a flight model for the FLY widget are the second Claude instance's work, under way.
- **The wake's roll-up**, and whether the flat wake of section 2 is stable.

## 10. Verification and audit status of each result

| result | our own checks | independent of us | what is missing |
|---|---|---|---|
| The form D = L²/(2U²M′) | the argument is Munk's [M1] [M2]; we have only carried it up a dimension | audited: the auditor proved the bound for the planar, straight wake by the Cauchy–Schwarz inequality in the energy norm, with equality only for the plate's own loading | a careful statement of the 4D far wake beyond the straight, planar model |
| The round span: (3/16) L²/(ρU²a³) | finite elements: {{kHalf}}, the least of ten loadings; M′ = {{mPrime}} ρa³ against 8/3 | audited: by an independent Hankel-transform calculation, 3/16 exactly and all seven loadings within 0.2%. The second instance's boundary-element solver gives {{anaDisc}} | — |
| The best planform | the second instance's computation of ten planforms, with three known cases reproduced; the identification of M′ with a fractional torsional rigidity, for which the ball is the proved maximiser [BFPV] [BCV] [GNR2]; the statements read at first hand | audited: M′ = 2ρ∫g and the equal-area 2:1 ellipse (+9.033%) reproduced; uniqueness qualified to bounded open Lipschitz sets (section 3) | the proofs read; optima under other constraints (fixed chord, structure) |
| Any number of dimensions | finite elements for n = 3 to 6 against the formula: {{nErr}}; n = 3 is Prandtl's result, n = 4 section 2's | audited: K = 1, π/2, 2, 3π/4 for n = 3 to 6 and the four drag factors reproduced by directional averaging | Getoor's own paper (we read Dyda's statement of his result); the general lifting-line solution checked numerically beyond n = 4 |
| The lifting line | the elliptic chord's closed form to four figures | audited: an independent Legendre-basis solution gives the constant-chord slopes within 1% and the efficiencies within 0.01 | — |
| The section | a circle's drag against our earlier solver (0.4%); zero lift at zero incidence; every Newton solve converged; four meshes at 6° ({{m_eL_400}} lift, {{m_eD_400}} drag at Re 400; {{m_eL_1600}}, {{m_eD_1600}} at 1600) | audited at 6° and Re 100, 400, 1600: an independent finite-element solution within 0.66% (tolerances 1%, 1%, 2%); slopes at 4° within 0.96%. Its stability probe at 1600 is inconclusive. No published table for a thin ellipse at these Reynolds numbers was found; the nearest, NACA 0012 (12% thick) at zero incidence, has drag coefficients of 0.178 at Re 500 and 0.120 at 1000 [CYZ] [P], where our 10% ellipse, scaled from its neighbours at 400 and 800 by Re^−½, gives {{x_cd500}} and {{x_cd1000}} | a comparison on the same shape with published work (Park, Park and Hyun's ellipse, not obtained); a domain study; stability at 1600 |
| The wake's energy against the drag law | a control with no lift ({{trCtl}}); the same per lift squared at two angles; {{trWidth}} times as much at half the width and 1/{{tx8Width}} at twice (the law: 2 and 1/2); a second mesh ({{txFch}}); a second Reynolds number | not rerun; the audit's inviscid control shows the finite window alone moves the ratio by a few percent and takes it below one at a/c = 8 (section 8) | the viscous states projected against a matched inviscid control; boxes of several sizes; higher Reynolds numbers |
| The round wing's flow | the sheet-wing limit against the plane solver: {{shErrL}} in lift, {{shErrD}} in drag; a finer mesh on the section ({{fDchL}} in the wing's lift); a box twice as large ({{bDchL}}); three widths, two Reynolds numbers; steady to four figures | not rerun (optional in the audit). The comparison with the lifting line was reproduced under uniform mean downwash; station by station it moves by 1.9 to 3.7% (section 7) | an independent viscous computation; stability outside the imposed rotational symmetry |
| The lifting surface | the same code in three dimensions against classical rectangular-wing values ({{s_ar1}}, {{s_ar2}} against 1.460, 2.474); section 2's loading returns its drag constant ({{s_ek}}); two lattices ({{s_lat}}) | audited: independent kernel and energy reconstruction; slopes within 0.09%, drag excess within 0.06 percentage points | a section slope other than 2π done properly; a comparison with a published 3D lattice beyond two aspect ratios |
| Prior art | a web search of about 35 queries (`PRIOR-ART.md`): Munk for the form; no wing theory above three dimensions found; a qualitative essay on 4D aircraft design [W] | not audited | paywalled, pre-1980, Russian and German literature; an independent search |

**Code and data.** The study scripts, every result file the numbers in this paper are read from, the paper's source and the audit sheet are published under the MIT licence at tangled.org/morphyxmino.bsky.social/wing-four. A check there, which needs only node, rebuilds this text from the result files; the scripts' requirements and running times are in its README. The saved flow states are too large for it and are on the `kata-data` branch of github.com/minormobius/agent01.

## References

- [BCV] L. Brasco, E. Cinti and S. Vita, A quantitative stability estimate for the fractional Faber–Krahn inequality, J. Funct. Anal. 279 (2020) 108560, arXiv:1901.10845 (Corollary 1.5: a quantitative fractional Saint-Venant inequality in two or more dimensions; statement read).
- [BFPV] B. Brandolini, I. de Bonis, V. Ferone, G. Piscitelli and B. Volzone, First eigenvalue and torsional rigidity: isoperimetric inequalities for the fractional Laplacian, arXiv:2512.17400 (Proposition 3.4: the ball maximises the fractional torsional rigidity among bounded open Lipschitz sets of given measure, with equality only for a ball; statement read).
- [CYZ] Cui and others, arXiv:1901.08766, section 3.5 (NACA 0012 at Re 500 and zero incidence: drag coefficient 0.178, with two earlier values within 1%).
- [D] B. Dyda, Fractional calculus for power functions and eigenvalues of the fractional Laplacian, Fract. Calc. Appl. Anal. 15 (2012) 536–555, arXiv:1103.3387 (Theorem 1 and Table 3: the fractional Laplacian of (1 − |x|²)^(α/2) on the ball is the constant 2^α Γ(α/2 + 1) Γ((d + α)/2)/Γ(d/2), credited to Getoor; read).
- [G] R. K. Getoor, First passage times for symmetric stable processes in space, Trans. Amer. Math. Soc. 101 (1961) 75–90 (Theorem 5.2, as cited by [D] and others; the paper itself not obtained).
- [GNR] M. Goldman, M. Novaga and B. Ruffini, Second variation of the fractional torsion energy and linear stability of the ball, arXiv:2610.40240 (order one half, two or more dimensions; its equation (4.1) is the ball's torsion function, our 1/K; read).
- [GNR2] M. Goldman, M. Novaga and B. Ruffini, The fractional Faber–Krahn inequality in sharp quantitative form, arXiv:2610.40232 (Theorem 1.2: a sharp quantitative fractional Saint-Venant inequality in two or more dimensions; statement read).
- [KK] A. L. Karakhanyan and Y. Katgi, On the weak formulation of Prandtl's minimum drag problem, arXiv:2606.12757 (Proposition 3.7: the drag functional as the quadratic form of the half-Laplacian, in one dimension).
- [L] H. Lamb, *Hydrodynamics*, 6th ed. (1932), arts. 102 (20) and 108 (5) (the disc's added mass, 2/π of the fluid sphere's mass; read in a scanned copy's text).
- [M1] M. M. Munk, The minimum induced drag of aerofoils, NACA Report 121 (1921).
- [M2] M. M. Munk, Elements of the wing section theory and of the wing theory, NACA Report 191 (1924).
- [P] Peerzada, MSc thesis, Middle East Technical University (2023), Table 3.2 (NACA 0012 at Re 1000 and zero incidence: drag coefficient 0.120, with two other methods at 0.119).
- [W] wxyhly, 4D World (IX): Aircraft Design (2023), wxyhly-en.github.io/archives/aircraft4d.
