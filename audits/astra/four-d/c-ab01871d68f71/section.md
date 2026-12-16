# B6 and B7 · Which lift slope enters the comparison?

## B6 · steady section

[section.py](section.py) uses a fresh two-dimensional Taylor–Hood calculation. Confocal elliptical rings with additional downstream points are triangulated with Delaunay. I impose unit horizontal inflow on the upstream semicircle of radius 80, rotate the solid clockwise by the incidence, enforce no slip, and use the natural outlet for the vector Laplacian and pressure. Newton continuation from Re 20 includes both terms of the convection derivative. The force is minus the sum of the constrained momentum residuals on the solid, doubled for the coefficient. I use polygonal boundaries and quadratic velocity. These choices are independent of the owner's mesher and force integrator.

| Re | Drag at 0° | Lift / drag at 6°, 18,105 nodes | Lift / drag at 6°, 31,329 nodes | 6° reference | Allowed |
|---:|---:|---:|---:|---:|---:|
| 100 | .41180 | .33613 / .42532 | .33617 / .42533 | .334 / .425 | 1% |
| 400 | .19315 | .35642 / .20426 | .35644 / .20426 | .3545 / .2048 | 1% |
| 1600 | .09368 | .34766 / .10220 | .34757 / .10218 | .3475 / .1023 | 2% |

The largest relative difference in the refined 6° pairs is 0.66%. At 1600 I use the requested finest-mesh reference. The zero-incidence drag differs by 1.49% from the only 1600 zero-incidence row (.0951). The absolute spurious lift at 0° is under 1.2×10⁻⁸.

At 4° the computed lift divided by the angle in radians gives the following. I compare against the values printed in the brief.

| Thickness | Re 50 | 100 | 200 | 400 | 800 | 1600 |
|---|---:|---:|---:|---:|---:|---:|
| 5% | 3.475 | 3.690 | 3.913 | 4.118 | 4.287 | 4.408 |
| 10% | 3.122 | 3.271 | 3.414 | 3.526 | 3.588 | 3.583 |

The largest 100 or 400 slope error is 0.96%. [section.txt](section.txt) rows give thickness, incidence, resolution factor, Re, scalar velocity nodes, lift, drag and lift/angle (zero placeholder at zero incidence).

### The 6° in-plane stability probe

I perturbed the linearised steady state by a local off-centre vortex behind the trailing edge. The initial velocity is proportional to (−b, a) exp(−a²−b²), with a = (x−.61)/.065 and b = (y+.018)/.065. The implicit mass and pressure solve enforces discrete continuity. I used linearised BDF2 with an impulsive start (prior vector zero), step .025, through 30 chord travel times. The impulse rows record Re, step, time, Euclidean norm of velocity coefficients inside radius two, its running peak and the whole-domain mass norm. The local norm is used only within a fixed mesh.

- At Re 100 and 400 the near-field norms at 30 are respectively 0.000011 and 0.00186 of their first-step values. This perturbation decays locally.
- At Re 1600 the corresponding ratios are 2.27 and 2.09 at steps .025 and .0125. The disturbance amplifies substantially before partially receding. Finite-time growth alone does not establish an unstable eigenmode.

A preliminary wake signal near x = .87 oscillated at about 1.1 cycles per chord travel time. [modes.py](modes.py) therefore targets eigenvalues near 0.02 + 7i in the continuous-time linearisation. For Jacobian J and velocity mass M, an eigenvalue θ of (J + σM)⁻¹M gives growth exponent σ − 1/θ. The pressure block of M vanishes. [modes.txt](modes.txt) gives resolution factor and radius per case, then node count, real part, imaginary part and relative equation residual per mode. These are the four closest modes returned by shift-invert, which can change identity with mesh and radius.

| Density | Radius | Nodes | Largest real part among four | Imaginary part of that mode |
|---:|---:|---:|---:|---:|
| .62 | 20 | 9,363 | +0.01624 | 7.06386 |
| .75 | 40 | 15,453 | -0.02045 | 6.94695 |
| .75 | 80 | 18,105 | -0.01677 | 6.94187 |
| 1 | 40 | 27,146 | -0.13159 | 6.95536 |
| 1.25 | 20 | 36,588 | -0.16701 | 7.01318 |

The positive growth rate of the coarse case does not survive refinement. The near-neutral frequency band warrants attention, but the calculation cannot certify stability. A full spectral search and convergence of the same mode would be needed for that. These are two-dimensional perturbations only.

## B7 · distinguish two meanings of the lifting line

The [implementation](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/wing4/js/law.js#L33-L37) assumes uniform mean downwash. I solved C = c_l(α − kC) by a bracketed root solve with interpolation of the supplied drag factors and the [section samples](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/wing4/data/section-tau0.1.json). This reproduces the three published coefficients within the requested 1%.

The [brief](https://github.com/minormobius/agent01/blob/0f71558ea8f8a054c891db39131af9db8a2ba930/kata/papers/w2/AUDIT.md#L179-L186) also invites applying B4 with the computed section at each radius. The drag-derived kC is a lift-weighted mean angle. Locally I invert the piecewise-linear polar and solve c_l⁻¹(2Γ) + AΓ/4 = α with U = c = 1 using the [B4 basis](theory.md). Preserving or zeroing the measured polar's tiny intercept changes each Re 100 result by less than .000003. This comparison uses the same polars on both sides, isolating the treatment of downwash.

| Re 100 at 6° | a/c = 2 | 4 | 8 |
|---|---:|---:|---:|
| uniform | .225776 | .266685 | .294060 |
| local | .217394 | .259018 | .288393 |
| change | −3.71% | −2.87% | −1.93% |
| wing / uniform | .823 | .891 | .943 |
| wing / local | .855 | .918 | .962 |

The numerator is the recorded §7 lift on h = .05 in all three columns. At a/c = 4 the local ratios at Re 400, 800 and 1600 are .933, .935 and .936 (.944 with the finest 1600 mesh). The trend with width survives. The denominator shifts by more than the 1% tolerance. Specify the uniform model in B7 and carry the qualification from §6 through §§7–8 and the abstract. The finite-chord model explains a deficit of this order. The comparison changes the section slope as well, so it cannot exclude a viscous contribution.
