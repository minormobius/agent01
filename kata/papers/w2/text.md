# A wing in four dimensions

*Draft 0, 2026-12-04. A working write-up, started while the work is under way so that nothing is lost: sections 2 to 4 are computed, sections 5 and 6 say what is not. Linear, inviscid theory only so far. Not audited. The plan and who is doing what are in `PLAN.md`.*

## Abstract

What is a wing in four spatial dimensions, and what does lift cost there? A wing has to part the stream above it from the stream below, so it is a sheet with one chord and a span of two dimensions: its planform has a shape, where ours has only a length. Its least induced drag follows from Munk's theorem carried up one dimension: the wake's cross-section is three-dimensional, and the drag is set by the added mass of the planform moving broadside as a plate. For a round span of radius a that gives a least induced drag of (3/16) L²/(ρU²a³), which our computation returns as {{kHalf}}. Of ten planforms of equal span area the round one has the least induced drag, by an independent computation. A lifting-line equation on the two-dimensional span gives the round wing's lift slope in closed form for an elliptic chord and numerically for a constant one. None of this has yet been held to a computed flow, and none of it is audited.

## 1. The question, and what the rule already says

This follows our note on the hot wire in four dimensions (paper 3 of this journal), which rested on one rule: an endless body in a stream behaves as the ball it is across the stream. A wing asks more of a body than a wire does. Lift is a force across the stream, and to make it a body must separate the fluid passing on one side from the fluid passing on the other. In four dimensions only a hypersurface does that. So a wing is a sheet: thin along one direction, its normal y; a chord along the stream x; and a **span of two dimensions**, z and w.

Each section of it, in the plane of stream and normal, is our plane aerofoil, exactly, by the rule. Lift acts along the one normal, so there is no question of which way it points. (A body with a single span whose section is round about the stream lifts nothing, by symmetry; give the section a wing's shape and that wing's own span is the second one.) Lift per area of span is ρUΓ, with Γ the section's circulation.

The span is a region of a plane, the planform. Two limits are our own world. An endless sheet has our section's lift and no induced drag. A strip, finite one way and endless the other, is our finite wing at every station, tip vortices included; they become sheets. Everything new is in a planform that is finite both ways: its rim is a closed curve, and what trails from it is the subject of this note.

Units: the reference "area" S is the planform's 3-volume, span area times mean chord, and force is ½ρU²S times a coefficient, with ρ a mass per 4-volume.

## 2. The least induced drag is an added mass

**Munk's theorem, one dimension up.** A lightly loaded wing leaves a wake sheet that does not change along the stream. Looked at across the stream, far behind the wing, the wake's potential φ is harmonic and jumps by Γ across the planform. In our world that cross-section is a plane and the planform's trace in it a line; Munk showed that the least induced drag at given lift comes when the wake moves as a rigid body, and equals L²/(2U²M′) with M′ the apparent mass of that trace in the transverse flow [M1] [M2]. Nothing in the argument uses the number of dimensions. In four, the cross-section is three-dimensional, in (y, z, w), and the trace is the planform itself, a flat plate. The lift is L = ρU∫Γ dA, the induced drag is the kinetic energy left per length of wake, D = (ρ/2)∫|∇φ|² dV, and at the minimum

D = L² / (2 U² M′), with M′ the added mass of the planform moving broadside in three dimensions.

**The round span.** For a disc of radius a, M′ = (8/3)ρa³ [L]. The loading is Γ ∝ √(a² − s²), s the distance from the centre, and

D = (3/16) L² / (ρU²a³), or C_D = (3π/32)(c̄/a) C_L² on S = πa²c̄.

Our wing of span 2a and chord c̄ has C_D = (1/2π)(c̄/a) C_L², about half as much: at equal lift coefficient a round 4D wing pays nearly twice the induced drag of a 3D wing of the same radius and chord.

**Check.** We solved the far wake's potential by finite elements (the half-plane (s, y) with weight 2πs, {{nodes}} nodes, outer boundary {{rout}} radii away) for the loadings Γ = (1 − s²/a²)^p, and formed D U²ρa³/L²:

| p | 0.25 | 0.45 | 0.5 | 0.55 | 0.75 | 1 | 2 |
|---|---|---|---|---|---|---|---|
| D U²ρa³ / L² | {{k025}} | {{k045}} | {{kHalf}} | {{k055}} | {{k075}} | {{k1}} | {{k2}} |

[[fig:1]]

The least is at p = 1/2 and is 3/16 = 0.1875 to {{kErr}}; the added mass comes out as {{mPrime}} ρa³ against 8/3. A parabolic loading (p = 1) costs {{over1}}.

## 3. The round planform is the best of those tried

In our world a wing's span has a length and nothing else, and the least induced drag depends on that length alone. Here the span has a shape, so there is a question our world cannot ask: at a given span area, which shape gives the least induced drag, that is, the largest M′?

This was computed independently of section 2, by a different method and a different hand: a boundary-element solution of the screen problem on the planform itself, in JavaScript, by the second author's instance working on another branch, which did not read the first's solver. It returns the disc's added mass as {{anaDisc}} ρa³, matches the elliptic plate's closed form to 0.01% and a tabulated square plate. At equal span area, lift and speed, the induced drag relative to the disc's:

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

[[fig:2]]

The round planform is the best of the ten, the square within a twentieth of it, and the ring wing is poor: at equal span area the hole costs more than the longer rim gains. That the disc is best among all planforms is suggested and not proved; it is an isoperimetric statement about added mass that we have not looked for in the literature.

## 4. The lifting line on a two-dimensional span

Section 2 gives the least drag for a given lift. What lift a given wing makes at a given angle needs the wing's response. In Prandtl's picture each section answers to the stream it sees, Γ = ½cU·2π(α − w/U), where the downwash w at the wing is half the far wake's normal velocity W (the wake is semi-infinite, as in our world). Because Γ = 2φ and W = −∂φ/∂y on the planform, the lifting-line equation becomes a boundary condition on the far-wake problem of section 2:

∂φ/∂y = (4/πc) φ − 2Uα on the planform.

As an integral equation its kernel is 1/|x − x′|³ over the planform, the operator of the penny-shaped crack.

**Elliptic chord.** For c = c₀√(1 − s²/a²) the downwash is uniform, the drag is the least possible, and in closed form C_L = 2πα / (1 + π²c₀/8a) and C_D = (πc₀/16a) C_L². The computation gives lift slopes of {{elp5}}, {{elp25}} and {{elp125}} for c₀/a = 0.5, 0.25 and 0.125, against {{elxp5}}, {{elxp25}} and {{elxp125}}.

**Constant chord**, the wing one would build:

| a/c | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| lift slope, per radian | {{cs1}} | {{cs2}} | {{cs4}} | {{cs8}} | {{cs16}} |
| C_D / C_L² | {{ck1}} | {{ck2}} | {{ck4}} | {{ck8}} | {{ck16}} |
| share of the least possible drag | {{ce1}} | {{ce2}} | {{ce4}} | {{ce8}} | {{ce16}} |

[[fig:3]]

A round wing of constant chord gets less efficient as it gets wider, losing {{lose16}} at a/c = 16: the chord near the rim carries more than the semi-ellipse wants, and there is more rim the wider the wing. A lifting line knows the chord only through the section's lift slope, so the columns at a/c of 1 and 2 are outside what it can be trusted for.

## 5. What is not done

- **A computed flow.** The round wing at incidence is rotationally symmetric in its span plane, so its viscous flow is a three-dimensional computation, as the wire's tube was. Until it is done, sections 2 and 4 are theory checked only against themselves.
- **Section data.** No stall, no profile drag, no moment: the lift and drag law published for the flight model (`wing4/js/law.js`) carries none and says so.
- **The aeroplane.** Trim, glide and turning (a bank has a direction as well as a size), which surfaces a 4D aircraft needs to stay pointed, and a flight model for the FLY widget are the second author's instance's work, under way.
- **The wake's roll-up**, and whether the flat wake of section 2 is stable.

## 6. How each result was checked

| result | our own checks | independent of us | what is missing |
|---|---|---|---|
| The form D = L²/(2U²M′) | the argument is Munk's [M1] [M2]; we have only carried it up a dimension | not audited | a careful statement of the 4D far wake, and an audit |
| The round span: (3/16) L²/(ρU²a³) | finite elements: {{kHalf}}, the least of ten loadings; M′ = {{mPrime}} ρa³ against 8/3 | not audited. The second instance's boundary-element solver gives {{anaDisc}}; it shares no code with ours, but is the same hand in the sense that matters | an audit; Lamb's article read at first hand |
| The best planform | none of ours; this is the second instance's computation alone, with three known cases reproduced | not audited | a second computation; a proof or a literature result |
| The lifting line | the elliptic chord's closed form to four figures | not audited | a computed flow; lifting-surface corrections at small a/c |
| Prior art | a web search of about 35 queries (`PRIOR-ART.md`): Munk for the form; no wing theory above three dimensions found; a qualitative essay on 4D aircraft design [W] | not audited | paywalled, pre-1980, Russian and German literature; an independent search |

## References

- [L] H. Lamb, *Hydrodynamics*, 6th ed. (1932), art. 108 (the disc's added mass; quoted, not re-read).
- [M1] M. M. Munk, The minimum induced drag of aerofoils, NACA Report 121 (1921).
- [M2] M. M. Munk, Elements of the wing section theory and of the wing theory, NACA Report 191 (1924).
- [W] wxyhly, 4D World (IX): Aircraft Design (2023), wxyhly-en.github.io/archives/aircraft4d.
