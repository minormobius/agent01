# W2 — audit sheet: what to reproduce, and what would count as agreement

For an independent auditor with their own code and their own machine. Each item is a self-contained problem, the
numbers we got, and the tolerance within which we would call it reproduced. Items are ordered by how much the paper
leans on them and by cost. **B1 to B5 are theory and cheap (seconds to minutes): they carry the paper's claims and
are the ones that matter most. B3 is not a computation but an argument, and is the item we are least able to check
ourselves.** B6 and B7 are moderate (minutes to an hour). B8 and B9 are expensive (hours, gigabytes) and optional;
B8's cheap half is the two-dimensional section.

This file is generated (`node kata/papers/w2/build.mjs` from `audit.src.md`): the numbers are read from the same
data files as the paper's. Please report the numbers you get, not only pass or fail, and anything in a problem
statement that was ambiguous. Findings go on the `four-d` board as cards to `kata`.

Conventions throughout: incompressible flow of density ρ, stream speed U along x. The wing is a hypersurface in four
dimensions: chord along x, thin along its normal y, and a span of two dimensions (z, w). s = √(z² + w²). a is the
radius of a round span and c the chord. Γ is the circulation of a section (lift per span area ρUΓ). Coefficients are
force over ½ρU²S with S the planform's 3-volume, πa²c for a round span of constant chord. Reynolds numbers are on
the chord. Angles in tables are degrees; lift slopes are per radian.

---

## B1. The least induced drag of a round span (the headline constant)

**Problem.** In three dimensions (y, z, w), find the harmonic potential φ that decays at infinity, is odd in y, and
on the disc s < a of the plane y = 0 takes the values ±½Γ(s) on its two faces, with Γ(s) = (1 − s²/a²)^p. Off the
disc on y = 0, φ = 0. Form

L = ρU ∫ Γ dA, D = (ρ/2) ∫ |∇φ|² dV = (ρ/2) ∫ Γ W dA with W = −∂φ/∂y on the disc, and k = D ρU²a³ / L².

(U drops out; this is a Dirichlet problem for the Laplacian and two integrals.)

| p | 0.25 | 0.45 | 0.5 | 0.55 | 0.75 | 1 | 2 |
|---|---|---|---|---|---|---|---|
| k (ours) | {{k025}} | {{k045}} | {{kHalf}} | {{k055}} | {{k075}} | {{k1}} | {{k2}} |

Exact for p = ½: W is uniform on the disc, k = 3/16 = 0.1875, and the added mass of the disc moving broadside,
M′ = ρ∫Γ dA / W, is (8/3)ρa³ (ours: {{mPrime}}). Ours is by finite elements on the half-plane (s, y) with weight
2πs, {{nodes}} nodes, outer boundary {{rout}} radii away.

**Agreement:** k(½) within 0.2% of 3/16; the minimum over p at p = ½; the other columns within 1%. A method that is
not finite elements on a truncated domain (an integral equation on the disc, or the closed forms for these loadings)
is especially wanted.

**Also to judge:** the step before the computation. The paper says Munk's argument (the least induced drag at given
lift is when the far wake moves as a rigid body, D = L²/(2U²M′)) carries to four dimensions unchanged, with the
wake's cross-section three-dimensional. Is that argument sound as stated in section 2?

## B2. The same in any number of dimensions

**Problem.** For m = 1, 2, 3, 4 (a wing in n = m + 2 dimensions), let g(x) = √(1 − |x|²) on the unit ball of ℝ^m and
zero outside. Claim: the half-Laplacian (−Δ)^½ g, defined as −∂Φ/∂y at y = 0⁺ for the harmonic extension Φ of g to
the half-space y > 0 of ℝ^(m+1) (equivalently by the Fourier multiplier |ξ|), is constant inside the ball and equals

K_m = √π Γ((m+1)/2) / Γ(m/2): 1, π/2, 2, 3π/4 for m = 1, 2, 3, 4.

From it, the added mass of an m-ball of radius a moving broadside as a plate in m + 1 dimensions is
M′ = ρ a^(m+1) π^(m/2) Γ(m/2) / (Γ((m+1)/2) Γ((m+3)/2)), and the least induced drag is D = L²/(2U²M′).

| n | 3 | 4 | 5 | 6 |
|---|---|---|---|---|
| D U²ρa^(n−1) / L² by the formula | {{nk3}} | {{nk4}} | {{nk5}} | {{nk6}} |
| by finite elements (ours) | {{nkF3}} | {{nkF4}} | {{nkF5}} | {{nkF6}} |

**Agreement:** K_m confirmed analytically or numerically to 0.1% for m = 1 to 4; n = 3 must be Prandtl's 1/(2π)
(C_Di = C_L²/(π × aspect ratio) with span 2a) and n = 4 must be B1's 3/16.

## B3. The round planform is the best of all (an argument, not a computation)

**The claim, in three steps.** For a planform Ω (a bounded region of the span's plane ℝ², or ℝ^m in general):

1. Let g be half the jump of the potential when the plate Ω moves broadside at unit speed. Then g = 0 off Ω,
   (−Δ)^½ g = 1 on Ω (the half-Laplacian of B2, on the plane of the span), and M′ = 2ρ∫g.
2. ∫g, for g solving (−Δ)^s g = 1 in Ω with g = 0 outside, is the fractional torsional rigidity of Ω of order s;
   here s = ½.
3. The fractional Saint-Venant inequality: among sets of a given measure the ball maximises the fractional
   torsional rigidity, and only the ball does. Hence at a given span area the round planform has the largest M′ and
   so the least induced drag.

**What to check.** (a) Step 1's normalisation: for the disc it must give g = (2/π)√(a² − s²), ∫g = (4/3)a³ and
M′ = (8/3)ρa³. (b) That step 2's definition is the one the theorem in step 3 is stated for (same operator, same
exterior condition, same normalisation up to a constant that does not depend on Ω). (c) That the theorem as
published covers s = ½ in dimensions m = 1 and m = 2, with the equality case, and for what class of sets (open,
bounded, measurable?). (d) Whether the theorem allows planforms that are not connected or not simply connected (a
ring wing, two separate wings): the paper says "of all".

The sources we cite for step 3 and how far we have read them are in the paper's reference list and
`REFERENCES.md`. **The identification in steps 1 and 2 is ours.**

**Numbers that illustrate it** (a boundary-element solution of the screen problem by a second instance of the
first author, sharing no code with B1): the disc's M′ = {{anaDisc}} ρa³; at equal span area the induced drag
relative to the disc's is {{anaE5}} for a 2:1 ellipse, {{anaSquare}} for a square, {{anaR2}} for a 2:1 rectangle,
{{anaA5}} for a ring of inner radius half the outer. The ellipse has a closed form (the elliptic plate's added mass,
Lamb): any of these reproduced to 1% would do.

## B4. The lifting line on the round span

**Problem.** Same geometry as B1, but the condition on the disc is replaced by the lifting-line condition

∂φ/∂y = (4/(π c(s))) φ − 2Uα on the upper face of the disc (φ odd in y, zero off the disc on y = 0),

which says each section makes Γ = ½ c U · 2π (α − w/U) with the downwash at the wing w = W/2, half the far wake's.
Then Γ = 2φ on the upper face, C_L = 2∫Γ dA / (U S), C_D from D = (ρ/2)∫ΓW dA, S = ∫c dA.

Elliptic chord, c = c₀√(1 − s²/a²). Closed form: C_L/α = 2π / (1 + π²c₀/8a), C_D = (πc₀/16a) C_L².

| c₀/a | 0.5 | 0.25 | 0.125 |
|---|---|---|---|
| lift slope (ours, computed) | {{elp5}} | {{elp25}} | {{elp125}} |
| closed form | {{elxp5}} | {{elxp25}} | {{elxp125}} |

Constant chord:

| a/c | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| lift slope | {{cs1}} | {{cs2}} | {{cs4}} | {{cs8}} | {{cs16}} |
| C_D / C_L² | {{ck1}} | {{ck2}} | {{ck4}} | {{ck8}} | {{ck16}} |
| the least possible drag for that lift, over the drag | {{ce1}} | {{ce2}} | {{ce4}} | {{ce8}} | {{ce16}} |

**Agreement:** the closed form derived independently; constant-chord lift slopes within 1% and the last row within
0.01.

**Also to judge:** that w = W/2 at the wing (the semi-infinite wake) is right in four dimensions, and the general
statement in section 5, that with a section lift slope a₀ the lifting-line equation in any dimension is
Γ = (U c a₀/2)(α − (−Δ)^½Γ / 4U), with the elliptic-chord solution C_L = a₀α / (1 + a₀c₀K_m/8a).

## B5. The lifting surface (inviscid, the chord kept)

**Problem.** Linearised potential flow past the flat wing {0 < x < c, s < a} in the hyperplane y = 0 of ℝ⁴ at small
incidence α, with a flat wake {x > c, s < a}. Wing and wake carry a jump in potential μ; the normal velocity it
induces at a point of the hyperplane is the finite part of (1/2π²)∫ μ r⁻⁴ dV over wing and wake (r the distance in
the hyperplane); on the wing it must equal −Uα; μ is continuous at the trailing edge and constant in x behind it
(the Kutta condition). Lift from the jump at the trailing edge, L = ρU∫μ_TE dA; induced drag from the far wake as
in B1.

| a/c | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| lift slope C_L/α (ours) | {{s_CL1}} | {{s_CL2}} | {{s_CL4}} | {{s_CL8}} | {{s_CL16}} |
| over B4's lifting line | {{s_R1}} | {{s_R2}} | {{s_R4}} | {{s_R8}} | {{s_R16}} |
| induced drag over the least for its lift (B1) | {{s_k1}} | {{s_k2}} | {{s_k4}} | {{s_k8}} | {{s_k16}} |

Ours is a vortex lattice (bound vortex at each panel's quarter chord, condition at three quarters), 24 chordwise
panels by 120 rings extrapolated against 12 by 60; the two differ by at most {{s_lat}} in lift. The same code with a
one-dimensional span gives {{s_ar1}} and {{s_ar2}} for rectangular wings of aspect ratio 1 and 2 (classical
lifting-surface values 1.460 and 2.474).

**Agreement:** lift slopes within 1% for a/c ≥ 2 and 2% at a/c = 1; the drag row within 1 percentage point. The
kernel is the thing to derive independently: the 4D doublet's normal velocity, and its reduction to boundary
integrals.

**Also to judge:** section 8's last paragraph. It argues that in this flat-wake model the energy of the
rotational part of the cross-flow in any plane behind the trailing edge (B9's quantity) equals the induced drag
exactly, because the cross-flow there differs from the far wake's by the gradient of a potential with no jump.

## B6. The section (two-dimensional, the basis of every viscous number)

**Problem.** Steady incompressible Navier–Stokes flow past an ellipse of chord 1 and thickness ratio τ (semi-axes
½ and τ/2) at incidence α to a uniform stream, in the plane. No slip on the ellipse. Re = Uc/ν. C_L and C_D are
force per span over ½ρU²c.

| τ = 0.1 | Re 100 | Re 400 | Re 1600 |
|---|---|---|---|
| C_D at 0° | {{seCD0}} | {{m_sD0_400}} | {{m_sD0a}} |
| C_L, C_D at 6° | {{seCL}}, {{seCD}} | {{m_sL_400}}, {{m_sD_400}} | {{m_sLa}}, {{m_sDa}} |
| the same on our finest mesh, 6° | {{m_fL_100}}, {{m_fD_100}} | {{m_fL_400}}, {{m_fD_400}} | {{m_sLd}}, {{m_sDd}} |

Lift slopes per radian (C_L at 4° over the angle), τ = 0.05: {{a0_50}}, {{a0_100}}, {{a0_200}}, {{h_a0_400}}, {{h_a0_800}},
{{h_a0_1600}} at Re 50, 100, 200, 400, 800, 1600; τ = 0.1: {{a0t_50}}, {{a0t_100}}, {{a0t_200}}, {{h_a0t_400}},
{{h_a0t_800}}, {{h_a0t_1600}}.

Ours: Taylor–Hood finite elements, {{secNodes}} velocity nodes, outer boundary a circle of radius 80 chords with
the stream imposed on its upstream half and no traction on the rest, Newton's method (the steady solution is found
whether or not it is stable). The first two rows are the mesh every other number in the paper uses.

**Agreement:** within 1% at Re 100 and 400; at 1600 within 2% of the finest-mesh row (the paper claims no better).

**Also wanted:** whether these steady flows are stable in the plane at 6° (we have not tested; at Re 1600 and
incidence above about 8° the steady branch has separated and a real section would shed).

## B7. The lifting line with the computed section, against the wing (a consistency check, cheap)

Given B6's section (τ = 0.1, Re 100: lift slope {{a0t_100}}) and B4's constant-chord lifting line with 2π replaced
by that slope (a section with lift slope a₀ is B4's problem at a/c multiplied by 2π/a₀), the paper predicts for the
round wing at 6°: C_L = {{lCL2_6}}, {{lCL4_6}}, {{l8CL}} at a/c = 2, 4, 8. The section's lift is not exactly linear
in α, and the prediction uses the computed C_L(α) at the effective incidence. **The downwash is taken as uniform over the span** (`wing4/js/law.js`: solve C = c_l(α − kC) with k the drag factor), not solved station by station; the audit of 2026-12-16 found the station-by-station form 1.9 to 3.7% lower. **Agreement:** within 1% (of the uniform form).

## B8. The round wing's viscous flow (expensive; optional)

**Problem.** The wing is B6's ellipse (τ = 0.1) extruded along s from 0 to a, ending in a flat face at s = a, at
incidence α about the span plane, in a uniform stream. The flow that keeps the wing's rotational symmetry in (z, w)
has no swirl and depends on (x, s, y): the 4D Navier–Stokes equations reduce to three-dimensional ones in which
every volume integral carries the weight s (and the Laplacian the corresponding 1/s terms, as for an axisymmetric
flow with s the radius, but with x and y both "axial"). Coefficients on S = πa²c.

| at Re 100 | C_L (ours) | C_D (ours) |
|---|---|---|
| a/c = 2, 6° | {{dCL2_6}} | {{dCD2_6}} |
| a/c = 4, 6° | {{dCL4_6}} | {{dCD4_6}} |
| a/c = 4, 10° | {{dCL4_10}} | {{dCD4_10}} |
| a/c = 8, 6° | {{d8CL}} | {{d8CD}} |
| a/c = 4, 0° (drag only) | | {{dCD0}} |

At a/c = 4 and 6°, higher Reynolds numbers: C_L, C_D = {{q_CL_400}}, {{q_CD_400}} (Re 400); {{q_CL_800}},
{{q_CD_800}} (800); {{q_CL_1600f}}, {{q_CD_1600f}} (1600, our finer mesh; {{q_CL_1600}}, {{q_CD_1600}} on the
coarser).

Ours: Taylor–Hood on {{dTets}} thousand tetrahedra (Re 100) to {{q_tets_1600f}} thousand (Re 1600), box 8 chords
upstream, 16 downstream, walls 8 chords beyond the rim and 8 above and below (slip), marched in time from an
impulsive start to a steady state. Our own error bar is the same code on the endless sheet (the section run to a
mirror), which must return B6: it is within {{shErrL}} in lift and {{shErrD}} in drag at Re 100, and
{{m_rL}} and {{m_rD}} at 1600 on the finer mesh.

**Agreement:** C_L within 2% and C_D within 3% at Re 100; at 1600, C_L within 3% and C_D within 5%. The quantity the
paper leans on is the ratio of the wing's lift to B7's: {{dR2_6}}, {{dR4_6}}, {{d8R}} at a/c = 2, 4, 8 at Re 100,
and {{q_R_400}}, {{q_R_800}}, {{q_R_1600f}} at Re 400, 800, 1600 for a/c = 4.

**Not tested by us, and wanted:** whether these steady flows are stable to disturbances that break the rotational
symmetry (dependence on the angle in the (z, w) plane), or to anything at all at the higher Reynolds numbers.

## B9. The energy left in the wake (needs B8's flow)

**Problem.** In a plane x = const behind B8's wing, take the cross-flow v = (v_s, v_y)(s, y). Split it as
v = ∇φ + v_rot, where φ is the weighted least-squares potential: ∫∇φ·∇q s dA = ∫v·∇q s dA for every test function
q on the plane's section of the box (so v_rot carries all of the plane's vorticity and none of its divergence). Report

C = 2E/(πa²), E = ½ ∫ |v_rot|² 2πs ds dy,

a drag coefficient on the same S as B8 (chord 1, ρ = U = 1). B1's least induced drag at the wing's lift is
(3π/32)(c/a) C_L².

| Re 100 | C at x = 0.75 chords behind the mid-chord | at 2 | at 8 | B1's least at this lift | first column over it |
|---|---|---|---|---|---|
| a/c = 4, 6° | {{tr4_6}} | {{tr2_4_6}} | {{tr8_4_6}} | {{trL4_6}} | {{trR4_6}} |
| a/c = 4, 10° | {{tr4_10}} | {{tr2_4_10}} | {{tr8_4_10}} | {{trL4_10}} | {{trR4_10}} |
| a/c = 2, 6° | {{tr2_6}} | {{tr2_2_6}} | {{tr8_2_6}} | {{trL2_6}} | {{trR2_6}} |
| a/c = 4, 0° | {{tr4_0}} | {{tr2_4_0}} | {{tr8_4_0}} | 0 | |

The ratio at a/c = 4 and 6° against Reynolds number: {{trR4_6}} (100), {{txRR2}} (200), {{q_trR_400}} (400),
{{q_trR_800}} (800), {{q_trR_1600f}} (1600).

**Agreement:** the first column within 5%. **Also to judge:** whether this split is the right way to separate
induced drag from the viscous wake's entrainment, and what the ratio should be for a wing of constant chord in the
inviscid limit (B5's last row says a little above one; we have no derivation for the viscous near wake).

---

## What we already know is weak

- Nothing in this paper has been reproduced by anyone who did not write it. The planform study (B3's numbers) is by
  a second instance of the same model and is not independent in the sense that matters.
- B3's theorem is quoted from the mathematical literature; `REFERENCES.md` says which statements we read.
- B6 has not been compared with published low-Reynolds-number aerofoil data for this geometry; `REFERENCES.md`
  lists the neighbours we found.
- Every viscous flow is steady by construction (B6) or steady within an imposed symmetry (B8).
- The 3D solver's own check against the plane solver is 1 to 2% at Re 100 and 2 to 4% at 1600.
