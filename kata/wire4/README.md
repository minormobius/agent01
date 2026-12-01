# wire4 — a hot wire in a four-dimensional pipe: derivations and the first computation

Study scripts, notes and a page (kata.mino.mobi/wire4/). Started 2026-11-19, after the rope paper. The aim is a hot-wire anemometer in a
4D pipe flow with the vortices it sheds modelled; this directory holds what has been derived and computed so far.
Nothing here has been reviewed by anyone but its author.

## 1. Laminar flow in the pipe (derived; checked numerically by `pipe4.mjs`)

A 4D pipe has one axial direction and a cross-section that is a 3-ball. For a cross-section of dimension m (ours 2,
4D's 3), with G the pressure gradient:

| | general m | ours | 4D |
|---|---|---|---|
| profile | G(R² − r²)/(2mμ) | /4μ | /6μ |
| mean speed | GR²/(m(m+2)μ) | GR²/8μ | GR²/15μ |
| centreline ÷ mean | (m+2)/2 | 2 | 2.5 |
| flow rate | S G R^(m+2)/(m²(m+2)μ) | πGR⁴/8μ | 4πGR⁵/45μ |
| wall shear | GR/m | GR/2 | GR/3 |
| Darcy friction factor | 8m(m+2)/Re | 64/Re | 120/Re |
| Nusselt number, constant wall flux | 2(m+4)(m+6)/(5m+12) | 48/11 | 14/3 |

Start-up from rest in 4D is in closed form, because the radial modes of a 3-ball are sin(kπr/R)/r:
u = (G/6μ)[R² − r² − Σ 12R³(−1)^(k+1)/(kπ)³ · sin(kπr/R)/r · exp(−k²π²νt/R²)], settling 1.7 times faster than ours.

`node kata/wire4/pipe4.mjs` (~20 s): a Cartesian Poisson solve in the 3-ball (centre 0.169 against 1/6, flow rate
0.290 against 4π/45: high by a staircase wall's error; not refined), the start-up series (cancels at t = 0, satisfies
the diffusion equation), and the Nusselt formula by quadrature for m = 1, 2, 3 (four figures; m = 1 and 2 are the
textbook values).

**Prior work.** The profile in n dimensions is Brenner's (H. Brenner, "Poiseuille flow through n-dimensional
hypercircular and hyperelliptic cylinders", ZAMP 32, 1981; record seen, paper not read). A search found no
n-dimensional friction factor or Nusselt number; that is absence of a find, not proof of novelty.

## 2. A body in the flow reduces to a problem from our world

A body long in k directions and round in the other c = 4 − k, in a flow perpendicular to its long directions: nothing
depends on the long coordinates, so the flow is the c-dimensional flow past a c-ball. Exact for an infinite body in a
uniform stream.

| probe | long in | it is |
|---|---|---|
| wire | 1 direction | flow past a **sphere** |
| ribbon | 2 directions | flow past a **cylinder** (our hot wire; spans a disc of the pipe) |

So the wire has a Stokes solution (drag 6πμaU per length) and a steady conduction solution (Nusselt number 2), and
the ribbon has neither (Stokes' paradox; King's law with no true constant). **A 4D hot wire obeys a law of King's
shape, 2 + B√U, with an exact constant** (an earlier note here guessed it would not). At very low speed they differ:
the wire's first correction is linear in U (Acrivos & Taylor 1962: Nu = 2[1 + Pe/2 + …] with Pe on the radius), the
ribbon's logarithmic. n-dimensional Stokes drag is Brenner's (J. Fluid Mech. 111, 1981).

## 3. The wire's wake is unstable along the wire before a sphere's wake is unstable at all (`wake4.py`)

The reduction assumes the flow stays the same all along the wire. `wake4.py` tests that: the steady axisymmetric
flow past a sphere (the base flow at every w), then its linear stability to disturbances exp(i m φ + i β w + σt),
m the wavenumber round the flow axis and **β the wavenumber along the wire**. β = 0 is the classical sphere problem.
Taylor–Hood finite elements in the meridional half-plane (scikit-fem), Newton for the base flow, shift-invert Arnoldi
for the eigenvalues. Re is on the diameter.

**Validation (β = 0), coarse mesh:** drag coefficient 1.089 at Re 100 and 0.771 at 200 (Fornberg 1988: 1.085, 0.768);
bubble length 0.869 and 1.435 diameters (0.87, 1.44); the m = 1 steady mode crosses zero at Re ≈ 212 (Natarajan &
Acrivos 1993: 210; Tomboulides & Orszag 2000: 212); the m = 1 oscillating mode near 280 (277.5), frequency 0.70.

**Result (β > 0):**

| mode | sphere (β = 0) | 4D wire, most unstable β | wavelength along the wire |
|---|---|---|---|
| m = 0, steady | stable | **Re ≈ 191**, β ≈ 2.5 | 2.5 diameters |
| m = 1, steady | 212 | ≈ 207, β ≈ 1.5 | 4.2 diameters |

The first instability of a 4D wire's wake is a steady mode that is symmetric round the flow axis and rippled along
the wire. A sphere cannot have it: it needs the extra direction. Growth rates at β = 2.5 on the fine mesh (80 × 64,
20 769 nodes a component): −0.0067, −0.0020, +0.0027, +0.0072 at Re 188, 190, 192, 194. The coarse mesh (50 × 40) and
a domain twice the size give the same to three decimals (`data/thresholds.txt`).

**Checked on another discretisation (`alt4.py`, 2026-11-28).** The same problem on cubic/quadratic elements, an
unstructured gmsh triangular mesh and a rectangular domain (25 D upstream and to the side, 50 D downstream), where
`wake4.py` is quadratic/linear on a structured mesh in a half-disc. Growth at β = 2.5: −0.0072, −0.0025, +0.0022,
+0.0067, +0.0199 at Re 188, 190, 192, 194, 200 with 20 422 nodes a component (crossing 191.1); −0.0023, +0.0023 at
190, 192 with 29 536 (crossing 191.0). The sphere's m = 1 mode at Re 212 on the same mesh: −0.0022. The MINI element
(linear plus a bubble; 14 623 nodes, one mesh) crosses at 192.6. Rows in `data/alt.json`. Our code and scikit-fem
throughout: a different discretisation, not an independent implementation. The audit of 2026-11-27 was the latter,
on the first discretisation, and got 190.8.

**A search just below the threshold (`first4.py`, 2026-11-28).** At Re 188: m = 0 to 3, 18 wavenumbers from 0 to 8,
the eigenvalues nearest five points up the frequency axis (0, 0.35, 0.7, 1.2, 2.0), 50 × 40 mesh, 2.5 h. The least
stable is m = 0 at β = 2.5, −0.0069. Next the steady m = 1 mode, −0.054 at β = 1.75. Everything oscillating is at
−0.115 or below, and those rows (frequency 0.80, the same for every m) are the truncated domain's free-stream modes.
`data/first-188.json`. **Rerun 2026-11-30** (the recheck's F07: the first file kept one winner per (m, β) and could
not bound the oscillating modes): every eigenvalue and each solve's outcome are now saved. 360 solves, none failed,
2160 eigenvalues; largest steady −0.0069 (m = 0), −0.054 (m = 1), −0.143 (m = 2, 3); largest oscillating −0.1153, at
β = 0 for every m. Four processes, one per m (`first4.py 188 50 40 <m>`, then `first4.py merge 188`): 35 min.

**What this is not.** A linear result on one code. The β terms were not checked against an independent
implementation (the m terms are, through the sphere thresholds, and β enters the equations the same way). It says
where the steady extruded wake stops being stable, not what replaces it or what a hot wire would then read. The
mechanism was not identified; a steady three-dimensional mode of a recirculation bubble preceding the wake's own
oscillation is known in our world behind steps and bumps (Barkley, Gomes & Henderson 2002), and that is the natural
guess. The nearest published thing found is Nikitin (J. Fluid Mech. 680, 2011), who adds a formal fourth coordinate
to a turbulent channel and finds 4D disturbances grow; a search found nothing on 4D wakes or bluff bodies.

## 4. Past the threshold the wake settles into a steady ripple (`nl4.py`), and the page shows it

`nl4.py` steps the full equations in the family of flows that stay symmetric round the flow axis: the steady base
flow plus a disturbance expanded in cosines along the wire (harmonics 0 to 6 of a period of 2π/2.5 diameters), the
linear part implicit (second-order backward differences, the same operators as section 3), the quadratic term
explicit. Started from a small bump, the first harmonic grows at the rate section 3 predicts (energy doubling every
17 flow times at Re 200, a growth rate of 0.0202), then saturates:

| Re | first harmonic's energy at rest | bubble length, fattest / thinnest (diameters) | base flow's bubble |
|---|---|---|---|
| 200 | 3.2 × 10⁻³ | 1.57 / 1.31 | 1.435 |
| 210 | 6.1 × 10⁻³ | 1.66 / 1.32 | 1.474 |
| 220 | 8.5 × 10⁻³ | 1.72 / 1.33 | 1.512 |

Each run ends steady (the energy drifts by less than 4 parts in 10⁵ over the last 20 flow times, and by parts in
10¹³ at 210 and 220). The energy rises roughly in proportion to Re − 191, which is what a gentle (supercritical)
onset looks like. **So what replaces the uniform wake is not a street: it is a standing row of cells along the wire,
fat and thin by turns, and nothing sheds.**

Limits. The period along the wire is fixed at the most unstable wavelength; other wavelengths, and patterns that
drift or modulate, are excluded. So are all modes that break the symmetry round the flow axis: above Re about 207 one
of them is unstable on the uniform wake, so the 210 and 220 states are solutions that may themselves be unstable, and
whether the rippled wake sheds earlier or later than a sphere's 277 is not known. Coarse mesh only (50 × 40).

**The page** (`index.html`, `js/main.js`) draws two slices with tracers: across the wire and along it. It computes
nothing. `export4.py mode 200` writes the base flow and the unstable mode (its size is a slider, because a linear
calculation does not fix it); `export4.py nl 210` writes a run's final state.

## 5. Higher Reynolds numbers (`nl4.py` to 800, `sec4.py`)

**In the symmetric family the ripple stays steady.** Runs at Re 250, 300 and 350 (eight harmonics, step 0.04):

| Re | bubble, fattest / thinnest | end of run |
|---|---|---|
| 250 | 1.83 / 1.41 | steady |
| 300 | 1.96 / 1.58 | steady; a pulsation of period 25 flow times dies out (swing 5.9%, 1.0%, 0.2% over successive windows) |
| 350 | about 2.07 / 1.76 | the same pulsation still dying at t = 400 (41%, 25%, 16%) |

The pulsation's decay slows as Re rises and extrapolates to zero near Re 370. That is two points and a straight line,
not a threshold. Its period, 25 diameters of travel, is about five times slower than a sphere's shedding.

**Up the ladder (2026-11-21): the symmetric family stops being steady.** Runs at Re 400, 566 and 800 on a finer mesh
(60 × 48, ten harmonics, step 0.03; 0.015 at 800, where 0.03 blew up), 300 flow times at 400 and 566, 150 at 800:

| Re | bubble at the fat station over the last quarter | what it does | top harmonic's energy over the first's |
|---|---|---|---|
| 400 | 2.14 to 2.22 | pulses with period 25; the swing was still shrinking, but more slowly each window (0.089, 0.077, 0.072) | 2 × 10⁻⁵ |
| 566 | 2.0 to 2.7 (to 3.2 earlier) | irregular; periods from 38 to 150 share the energy | 2 × 10⁻³ |
| 800 | 1.6 to 4.2 (to 5.3 earlier) | irregular, large excursions | 10⁻³ to 6 × 10⁻³ |

The period at 400 is the pulsation seen dying at 300 and 350, so the guess of an onset near 370 is not contradicted,
and 300 flow times do not say whether 400 ends pulsing or steady. At 566 and 800 the flow never repeats in the time
run. Whether that is chaos or a long transient is not settled by one run each, and at 800 ten harmonics along the wire
are too few (the spectrum falls by only a thousand), so read its picture as qualitative. These are still flows with
the symmetry round the flow axis imposed, which the real wake loses at 209: they show that the ripple has its own road
to unsteadiness, not what a wire's wake does at these Reynolds numbers. The page's flow picker has one moment of each.

**The ripple is unstable to a lopsided mode from about Re 209.** `sec4.py` steps the equations linearised about a
rippled state for disturbances of azimuthal wavenumber 1 with the ripple's period and mirror planes, and reads the
fastest mode's growth off a probe. With the ripple switched off at Re 210 it returns −0.0075, wake4's eigenvalue
(−0.0076). With it on:

| Re | growth of the fastest lopsided mode | oscillating? |
|---|---|---|
| 200 | −0.016 | no |
| 210 | +0.0023 | no |
| 220 | +0.012 | no |
| 250 | +0.022 | no |
| 300 | about +0.02 to +0.03 (the fit had not settled) | none seen |

So the order of events on a 4D wire, as far as this goes: uniform wake until 191; steady ripple along the wire; from
about 209 the ripple also tilts to one side, steadily (a sphere tilts at 212, so the ripple changes that little).
**No shedding was found up to 300.** That is weaker than it sounds: this method sees only the fastest mode, so an
oscillating one growing more slowly would be hidden; past 209 the true base state is the tilted ripple, which was not
computed; and disturbances with another period along the wire were not tried. Finding where shedding starts needs a
solver that carries the lopsided harmonics nonlinearly.

## 6. Edge effects: first estimates, nothing computed with a wall in it

What was computed is periodic along the wire with mirror planes, which is exactly a wire between two frictionless
walls a whole number of half-wavelengths apart. A real wire across a pipe differs in three ways. The estimates use
the ripple's amplitude equation, with coefficients fitted to the computed growth rates (`data/thresholds.txt`):
growth σ = 0.00237 (Re − 191.7) at the best wavenumber, falling off as 0.036 (β − 2.5)².

**Ends.** A no-slip wall where the wire meets the pipe slows the flow there, so the wake differs at the ends at every
Reynolds number, and that forces a ripple without waiting for the threshold. Below it the forced ripple dies away
from the end over √(0.036/|σ|) diameters: 0.6 at Re 150, 1.1 at 180, 3 at 190, and without limit at 191. So there is
no sharp onset on a finite wire: cells spread inward from the ends as the threshold nears (the same thing happens to
Taylor cells between end plates). The junction itself, with its horseshoe vortex, is not in this estimate.

**The pipe's profile.** A wire along a diameter sees 2.5 times the mean speed at the centre and none at the wall, so
the local Reynolds number falls as 1 − w²/R² along it. Treating the wake as locally uniform (fair only when the pipe
is many wavelengths across), the ripple first appears as a patch at the centre:

| pipe radius, in wire diameters | onset, Re on the centreline speed | half-width of the first patch |
|---|---|---|
| 5 | 203 | 1.7 |
| 10 | 197 | 2.4 |
| 25 | 194 | 3.7 |
| 50 | 193 | 5.3 |
| 100 | 192 | 7.5 |

A patch a few diameters wide holds one or two cells of the 2.5-diameter ripple, so in a narrow pipe the picture is a
single fat spot in the middle of the wire. Not included: the sheared stream also drives a flow along the wire even
below threshold (higher stagnation pressure at the centre), as it does along a cylinder in a shear flow.

**For the instrument.** A hot wire would read the speed where it is, weighted by the ripple: past 191 the heat loss
varies along the wire with the cell pattern. And the wire's cold ends: conduction to the supports reaches a length
√(k_w a / 3h) into the wire, 0.82 of ours at the same heat-transfer coefficient, because a ball cross-section has
more surface for its area.

**The ribbon** has an edge of another kind: a ribbon spanning the pipe meets the wall along a circle, and a strip
narrower than the pipe has two free edges that shed their own vortices. Not estimated.

## 7. The Reynolds ladder: 200 to 1600 in steps of √2 (`ladder4.py`)

The uniform wake's base flow, continued up a ladder spaced evenly in log Re (200, 283, 400, 566, 800, 1131, 1600;
Newton fails at the next rung, 2263), and at each rung the fastest disturbance found for azimuthal wavenumbers 0 to 3
and eleven wavenumbers along the wire from 0 to 12 (wavelengths from uniform down to half a diameter). 308 eigenvalue
problems, each solved near two shifts, one steady and one oscillating.

| Re | C_D | bubble | m = 0 | m = 1 | m = 2 | m = 3 |
|---|---|---|---|---|---|---|
| 200 | 0.771 | 1.43 | +0.020, λ 2.5 D | −0.019 | stable | stable |
| 283 | 0.650 | 1.71 | +0.145, λ 2.5 D | +0.145, uniform | stable | stable |
| 400 | 0.545 | 1.93 | +0.232, λ 2.5–3 D | +0.267, uniform | +0.007, uniform, **f 0.76** | −0.10 |
| 566 | 0.451 | 2.08 | +0.296, λ 3 D | +0.350, uniform | +0.202, uniform, **f 0.81** | +0.048, uniform |
| 800 | 0.368 | 2.18 | +0.350, λ 1.6–2 D | +0.419, uniform, **f 0.74** | +0.348, λ 3–4 D | +0.262, uniform |
| 1131 | 0.296 | 2.27 | +0.443, λ 1.6 D | +0.478, λ 2 D | +0.454, λ 3 D | +0.397, uniform |
| 1600 | 0.237 | 2.38 | +0.488, λ 1.6 D | +0.523, λ 2 D | +0.506, λ 3 D | +0.463, uniform |

Growth is per flow time (diameter over speed), λ the wavelength along the wire (2π/β, in diameters), **f** the
angular frequency where the fastest mode oscillates; no f means it is steady. "Stable" rows returned only the
truncated domain's free-stream modes. The full grid is `data/ladder-<Re>.json`, and the page charts it.

What it says:

- **Each rung of m switches on in turn**: m = 0 at 191, m = 1 at 207, m = 2 just under 400, m = 3 near 500
  (interpolated between rungs). The first two arrive steady; m = 2 arrives oscillating.
- **Growth rises like log Re, not Re.** From 283 the fastest rate goes 0.145, 0.27, 0.35, 0.42, 0.48, 0.52: each
  factor of √2 adds less. The base flow's bubble lengthens the same way (1.71 to 2.38), and the drag falls roughly as
  Re^−0.6.
- **Oscillation competes from 400 and never clearly wins.** m = 2 is oscillating when it arrives and at 566. At 800
  the fastest mode of all is an oscillating m = 1, uniform along the wire (f 0.74, a Strouhal number of 0.12 on
  diameter): a sphere's shedding mode. At 1131 it is still there at +0.452, behind a steady m = 1 at +0.478. Linear
  theory does not pick between them.
- **By 1600 nothing is selected.** All four m grow within 12% of one another, and each across a band of wavelengths
  an octave or two wide: at m = 2 the rate changes by 4% from uniform to λ 2 D. A flow with that spectrum has no
  preferred cell; it goes to disorder in every direction at once, including along the wire.
- **Short waves along the wire come in.** The band's upper edge moves from λ ≈ 1.6 D (Re 283) to shorter than 0.5 D
  (1600), and m = 0's fastest wavelength shortens from 2.5 D to 1.6 D.

**Limits.** Above 191 the uniform wake is not the state a wire would have, so every row past the first is the
instability of an unstable state: what the flow is trying to do and how fast, not what it does. Shift-invert returns
the modes nearest each shift; a faster mode far from both (a frequency well above 1, say) would be missed, and where a
steady and an oscillating mode are close the table shows only the faster. Mesh: Re 800 and 1131 were repeated on a
finer mesh (100 × 80 against 70 × 56) at seven points between them and agree to 0.001 in growth; Re 1600 has one mesh only (on the finer one Newton would not converge there, even stepping up from 1470), and its near-flat spectrum is
the kind of result under-resolution can produce, so hold it more loosely than the rest. The
outer boundary is where it was for Re 200, and the bubble is now 2.4 D long: not tested for these rungs.

## 8. A sheared stream between mirror planes: the first edge effect computed (`shear4.py`)

Step one of the edge effects, and only the second of section 6's three: the pipe's profile, without its wall. The
stream is U(w) = 1 − (1 − cos(2w/R))/2, which matches the pipe's parabola 1 − w²/R² near the axis and falls to zero,
with zero slope, at w = πR/2, where a mirror plane stands in for the wall. A body force holds the profile. The stream
does not vary across the wire, so this is a sheared slab, not a tube, and nothing is no-slip except the wire. Same
method as `nl4.py`: cosine series along the wire (harmonics of 2/R), symmetric about the flow axis, even about w = 0.
Reynolds number on the centreline speed. Mesh 50×40, 14 harmonics for R = 5 and 28 for R = 10.

| Re | R | bubble at the axis | same Re, uniform stream | 1 D along the wire | 2 D along |
|---|---|---|---|---|---|
| 150 | 5 | 1.28 | 1.19 | 1.12 | 0.97 |
| 180 | 5 | 1.60 | 1.37 | 1.26 | 1.08 |
| 190 | 5 | 1.70 | 1.41 | 1.30 | 1.11 |
| 200 | 5 | 1.79 | 1.43 | 1.34 | 1.13 |
| 210 | 5 | 1.87 | 1.46 | 1.37 | 1.16 |
| 220 | 5 | 1.93 | 1.49 | 1.41 | 1.18 |
| 230 | 5 | 1.98 | | 1.44 | 1.20 |
| 250 | 5 | 2.06 (2.10 with 28 harmonics) | | 1.50 (1.48) | 1.25 (1.24) |
| 200 | 10 | 1.57 | 1.43 | 1.50 | 1.43 |
| 220 | 10 | 1.76 | 1.49 | 1.60 | 1.52 |
| 250 | 10 | 2.03 | | 1.77 | 1.64 |

- **Every run settles to a steady flow, and none shows the 2.5-diameter ripple.** The bubble is longest on the axis
  and shortens steadily toward the planes; there are no side crests, and the energy per harmonic falls steadily with
  no bump at the ripple's wavenumber. That holds to Re 250 at R = 5, where a uniform stream at the centreline speed
  would grow the ripple at 0.14 per flow time, and to Re 220 at R = 10.
- **A wider tube does not bring the ripple back, as far as these runs go.** At R = 10 and Re 250 the stretch of wire
  past the uniform-stream threshold is nearly 10 D long, room for four ripple wavelengths, and the bubble is again one
  peak on the axis falling away on both sides. The peak is narrow: 2.03 on the axis, 1.77 one diameter along. This
  run settles through a slowly damped oscillation: the axis bubble and the harmonics from 8 up swing together with a
  period near 42 flow times, the bubble's swing 0.025 near t = 100, 0.006 near 200 and 0.001 near 330 (run to 400).
  A lightly damped mode like that is what sits just below an oscillating instability, so a slightly higher Reynolds
  number at this radius may pulse. It does: at Re 320 (300 flow times, 28 harmonics, time step 0.015) the axis bubble
  swings between 2.1 and 2.65 with a period near 32 flow times, five cycles from t = 150 to 300 with no decay, and
  the rate of change stays near 0.01. This is the first unsteady flow in the sheared stream. It is as under-resolved
  along the wire as the Re 250 run, so the amplitudes are rough. Re 280 pulses too: four successive peaks at 2.333, 2.333, 2.333, 2.332 (t = 80 to
  190, period 36.6), troughs near 2.17, so the cycle has saturated and is not decaying. The onset is between 250 and
  280. The page plays one cycle (36.75 flow times; first and last frames differ by 1% of the swing): the tip of the
  bubble on the axis draws out into a narrow point and sinks back, and nothing detaches. (That run stopped at t = 210 of 300 when the sandbox restarted; the saved state is t = 210.) The Re 250 spectrum is
  flat from harmonic 10 to 22, so the peak is not resolved by 28 harmonics. The bubble profile carries small steps
  1.2 D apart; the same steps, four times weaker, are in the Re 220 run, and 1.2 D is the wavelength of the last
  harmonics kept, so they are read as truncation, not as a ripple.
- **The bubble on the axis is longer than in a uniform stream at the same speed**, at every Reynolds number, including
  150, well below the threshold. This is the flow along the wire that section 6 said it left out: the pressure behind
  the wire is lowest where the stream is fastest, so wake fluid is drawn along the wire toward the axis and collects
  there. (The mechanism is inferred from the bubble shape; the pressure field was not examined.)
- **There is no sharp onset, at 203 or anywhere.** The excess grows smoothly from 0.09 at Re 150 to 0.44 at 220,
  fastest between 190 and 200. That is what a smeared-out threshold would look like, but it is a weak signal.
- The estimate in section 6 assumed the pipe was many ripple wavelengths across. At R = 5 the patch it predicts is
  narrower than one wavelength, so there was never room for a ripple distinct from the bulge.

**Limits.** At R = 5 with 14 harmonics the top harmonic holds about 1% of the first one's energy at Re 220 to 250
and is not smaller than its neighbours, so those runs are under-resolved along the wire. Bubble lengths within about
2 D of the mirror planes are meaningless (the stream is nearly at rest there). The R = 10 run at Re 200 is barely past
the threshold on the axis alone, so it tests nothing; R = 10 at 250 is the test, and it is
under-resolved along the wire. Doubling the harmonics at R = 5, Re 250 moved the axis bubble from 2.06 to 2.10 and
the profile within 3.5 D of the axis by no more than 0.03. Runs at Re 230 and above need time step 0.02; 0.04 blows up. One mesh. The runs were
150 to 300 flow times, and the rate of change was still falling slowly at the end (like 1/t) with the bubble fixed
to four figures.

## 9. The true tube: a no-slip wall, and the wire meeting it (`tube4.py`, `tmesh.py`)

Rotations in the two directions perpendicular to both the flow and the wire leave the wire, the tube wall and the
stream unchanged, so the flow that keeps that symmetry is a three-dimensional problem in (x along the flow, ρ the
distance from the plane of flow and wire, w along the wire), weighted by ρ. The wall is the quarter-circle
ρ² + w² = R², the inflow is the pipe's own 1 − (ρ² + w²)/R², and the wire runs from the axis into the wall.
`tmesh.py` meshes it with gmsh (tetrahedra, 0.06 D on the wire); `tube4.py` time-steps it: Taylor–Hood, BDF2,
convection extrapolated, pressure correction in rotational form, velocity by conjugate gradients.

**Checks.** (1) No wire: the solver holds the pipe's exact profile to 0.4% of the centreline speed on a coarse mesh
(the wall is faceted). (2) The same solver on section 8's problem (mirror planes, slip lid 8 D above the wire, the
cosine stream held by a body force; `geom=slab`), Re 200, R = 5: bubble on the axis 1.785 against `shear4.py`'s
1.79, and within 0.03 of it at most stations out to 4.7 D along the wire (0.06 at worst; the series run has
truncation wiggles of that size and this one has none). Two codes, two discretisations, different outer boundaries.

**The tube, R = 5, Reynolds number on the centreline speed** (62 000 tetrahedra; Re 25 to 100 run 80 flow times, the rest 150; all six steady,
rate of change 1e-5 to 5e-5 at the end and the axis bubble fixed to three figures or better):

| along the wire, D | 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 |
|---|---|---|---|---|---|---|---|---|---|---|
| bubble, tube, Re 25 | 0.02 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| bubble, tube, Re 50 | 0.34 | 0.33 | 0.32 | 0.29 | 0.24 | 0.17 | 0.09 | 0.00 | 0.00 | 0.00 |
| bubble, tube, Re 100 | 0.78 | 0.78 | 0.74 | 0.69 | 0.62 | 0.54 | 0.43 | 0.29 | 0.14 | 0.00 |
| bubble, tube, Re 150 | 1.21 | 1.14 | 1.05 | 0.96 | 0.87 | 0.77 | 0.65 | 0.50 | 0.35 | 0.29 |
| bubble, tube, Re 200 | 1.71 | 1.40 | 1.23 | 1.11 | 1.02 | 0.91 | 0.79 | 0.65 | 0.50 | 0.49 |
| bubble, tube, Re 250 | 1.97 | 1.55 | 1.34 | 1.21 | 1.11 | 1.01 | 0.89 | 0.75 | 0.62 | 0.62 |
| bubble, mirror planes, Re 200 (this solver) | 1.78 | 1.49 | 1.32 | 1.21 | 1.13 | 1.05 | 0.96 | 0.87 | 0.77 | 0.66 |

(The mirror-plane row is interpolated from stations 0.2 D apart.) A 0.00 means no reversed flow
from 0.02 D behind the wire on; at Re 100 the station at 3.5 D failed to read and its entry is the mean of its
neighbours 0.125 D either side. The tube's wake is the same single bulge on the
axis, a little shorter there (1.71 against 1.78) and shortening faster toward the wall, where the parabola is
slower than the cosine stream and the wall adds its own drag. The bubble does not close at the wall: it is still
half a diameter long 0.5 D from it. No ripple at any of the three. On the axis the tube's bubble sits 0.07 to 0.09
below section 8's mirror-plane values (1.28, 1.79, 2.06) at each Reynolds number, and the bulge sharpens with
Reynolds number the same way: flat at 150, peaked at 250. One tube radius so far; the junction is not
examined beyond that. **Mesh check (2026-11-28):** Re 100 again with h0 0.045 (114 349 tetrahedra against 62 147; tag
`100-R5-fine`): bubble on the axis 0.792 against 0.785, axis Nusselt number 6.829 against 6.830, and section 11's P
within 0.05% at Λ from 0 to 3000 (`data/anem-mesh.json`). The other five Reynolds numbers are on the one mesh.

## 10. Heat leaving the wire (`heat4.py`)

Forced convection with constant properties: the temperature rides on the flow and does not change it. So nothing
has to be rerun: `heat4.py` solves the steady advection–diffusion equation on a flow `tube4.py` saved, directly, in
a minute or two. That holds only while the flow is steady. A time-averaged heat loss from an unsteady wake needs the
temperature stepped with the flow, which `tube4.py` does not yet do. Buoyancy and temperature-dependent viscosity
would feed back on the flow and are left out (a small overheat).

The wire is isothermal across its section and not along it: its excess temperature is a sum of a few shapes along
the wire (in the tube, cos((j + ½)πw/R), zero at the wall, which is cold like the inflow). One solve per shape gives
the heat lost per length at every station and the matrix H_ij = ∫φ_i Q_j dw. A wire energy balance, conduction
along the wire plus Joule heat minus that loss, is then a small linear system; the current, the wire's
conductivity and how its resistance rises with temperature come in there, with no more flow solves. For a steady
current the heat made per length is I²/(σ·(4/3)πa³) whatever the force law between charges; σ for a 4D metal is not
something this study has.

Nusselt number per local excess (Nu = h D / k; 2 is conduction to a fluid at rest), Prandtl number 0.7, the tube
with the first temperature shape:

| along the wire, D | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Re 25 | 4.28 | 4.24 | 4.09 | 3.79 | 3.36 |
| Re 50 | 5.36 | 5.31 | 5.10 | 4.69 | 4.00 |
| Re 100 | 6.83 | 6.79 | 6.51 | 5.96 | 5.01 |
| Re 150 | 7.98 | 7.94 | 7.61 | 6.94 | 5.82 |
| Re 200 | 9.05 | 8.92 | 8.61 | 7.82 | 6.52 |
| Re 250 | 9.96 | 9.88 | 9.57 | 8.64 | 7.15 |
| stream speed there | 1 | 0.96 | 0.84 | 0.64 | 0.36 |

Between mirror planes with a uniformly hot wire: 9.13 on the axis, 7.08 where the stream is half speed, 2.71 on the
plane where it is at rest. The check against our world's literature is below. The temperature
undershoots by 0.02 of the excess somewhere in the wake (no upwinding). Because the stream slows along the wire, a
wire in a tube reads less than the centreline speed: 4 D out, the coefficient is 0.72 of its value on the axis, at
Reynolds numbers from 100 up (0.73, 0.73, 0.72, 0.72) and more at lower ones, where conduction counts for more
(0.79 at Re 25, 0.75 at 50). On the axis, Nu − 2 runs 2.28, 3.36, 4.83, 5.98, 7.05, 7.96 from Re 25 to 250: a power
of Re that is 0.54 over the whole decade and between 0.52 and 0.57 on each step, with no trend. King's shape, with an exponent
between the boundary layer's ½ and the wake's ⅔, as sphere correlations have (they give 4.2 to 4.7 at Re 25).

**Checked against the sphere literature (`nu4.py`).** A uniformly hot wire in a uniform stream loses heat per length
as a sphere does, and that is a number others have computed. Three steps:

| Re | 25 | 50 | 100 | 150 | 200 | 250 |
|---|---|---|---|---|---|---|
| sphere, this study (`nu4.py`, axisymmetric, Pr 0.7) | 4.30 | 5.40 | 6.90 | 8.08 | 9.11 | 10.04 |
| published direct simulations, as tabulated at Pr 0.7 | | 5.4 | 6.91, 6.92 | | 9.12, 9.17 | 9.95, 9.96 |
| Feng & Michaelides' correlation, Pr 0.7 | 4.28 | 5.40 | 6.96 | 8.15 | 9.15 | 10.04 |
| `heat4.py` on a uniform stream between mirror planes (`UNIFORM=1`) | | 5.40 | 6.92 | | | |
| the tube, on its axis (table above) | 4.28 | 5.36 | 6.83 | 7.98 | 9.05 | 9.96 |

1. *The sphere, computed here.* `nu4.py` solves the temperature on `wake4.py`'s axisymmetric flow. Meshes of 50 × 40,
   70 × 60 and 100 × 80 agree to 0.02%. At Pr 0.72 the values are 5.44, 6.96, 9.20, 10.13.
2. *Against published values.* The simulation rows are Table 2 of Mhaisekar's thesis (Cincinnati, 2004): its own
   solution and the values it quotes from Balachandar & Ha (2001). We agree within 0.7% at Re 50 to 200 and 0.9% at
   250, where the published flow is three-dimensional and ours is held axisymmetric. Read at second hand: the
   primary papers were not open to us, and whether the quoted values are at Pr 0.7 or 0.72 is not certain (0.8% of
   Nu rides on that). Whitaker's correlation runs 3 to 5% below all of these and Ranz–Marshall's 4 to 8% above.
   No tabulated simulation value was found below Re 50 or at 150; there the correlation fitted to simulations is
   the comparison.
3. *The 3D code against the sphere.* `tube4.py` with a uniform stream between mirror planes 3.1 D apart is the same
   sphere flow at every station, on the tetrahedral mesh `heat4.py` uses. Its heat loss averaged along the wire is
   5.396 at Re 50 and 6.918 at Re 100 against 5.395 and 6.903: within 0.2%. Station by station it scatters by
   ±1.4% (the stations are 0.08 D apart, about the mesh size on the wire), so single-station values
   in the tables above carry about that, and integrals along the wire, which the anemometer uses, much less.

So the heat-loss numbers stand to about 1%, and the tube's axis values sit 0.5 to 1.2% under the sphere's at the
same centreline speed. Not covered: Re below 50 against tabulated simulations, Prandtl numbers other than 0.7, and
a finer tetrahedral mesh.

## 11. The anemometer: the wire's energy balance (`anem4.py`)

A steady current heats the wire; the stream and the cold wall at each end cool it; its resistance rises with its
temperature, and the resistance is the reading. With θ = α(T − T₀), α the temperature coefficient of resistivity, so
that θ is the fractional rise in local resistance, per length of wire

    Λ θ″ + P (1 + θ) − Q[θ] = 0,    θ = 0 at the wall,

where Λ = (k_wire/k_fluid)·π/6 is conduction along the wire (its section is a 3-ball of volume πD³/6),
P = α I² ρ₀/(A k_fluid D) is the current squared made dimensionless, and Q[θ] is the loss to the stream, which is
section 10's matrix. In the same shapes this is an 8 × 8 linear system; no flow is solved. The wire's resistance is
R₀(1 + mean θ). Two material numbers are free: Λ, and α, which only sets the scale of current and overheat. In a
metal the wire's thermal and electrical conductivity are tied (Wiedemann–Franz), which again only rescales the
current. A real metal wire in a gas has k_wire/k_fluid of a few thousand, so Λ of a few thousand.

Constant-temperature operation, resistance held at 1.5 of cold (mean θ = 0.5), tube radius 5, Pr 0.7. P is the
current squared needed; n = d ln P / d ln Re is the instrument's sensitivity (King's law for a long wire would give
P = A + B Reⁿ′ and n somewhat under n′ ≈ 0.5):

| Λ | P at Re 25 | 50 | 100 | 150 | 200 | 250 | n, 25→50 … 200→250 | heat into the wall, Re 25 / 250 |
|---|---|---|---|---|---|---|---|---|
| 0 (no conduction along the wire) | 4.21 | 5.09 | 6.33 | 7.28 | 8.10 | 8.83 | 0.28 … 0.39 | 0 |
| 30 | 5.86 | 6.98 | 8.53 | 9.71 | 10.74 | 11.66 | 0.25 … 0.37 | 0.27 / 0.18 |
| 300 | 16.08 | 17.27 | 18.92 | 20.20 | 21.34 | 22.36 | 0.10 … 0.21 | 0.72 / 0.55 |
| 3000 | 117.2 | 118.4 | 120.0 | 121.3 | 122.5 | 123.5 | 0.015 … 0.038 | 0.95 / 0.91 |

Constant current (set to give 1.5 at Re 150), the reading R/R₀ at Re 25, 50, 100, 150, 200, 250:
Λ = 0: 2.40, 1.92, 1.62, 1.50, 1.43, 1.38; Λ = 300: 1.74, 1.65, 1.56, 1.50, 1.46, 1.43;
Λ = 3000: 1.529, 1.520, 1.509, 1.500, 1.493, 1.486. At constant current the wire runs away (resistance
heating feeding itself) at P about 2.4 to 2.8 times the values above.

- **The instrument works as a law.** Resistance against flow rate is a smooth, monotonic curve, and the pipe's flow
  rate follows from the centreline speed exactly (mean speed 2/5 of it, through a 3-ball of radius R).
- **In this tube a metal wire is nearly blind.** The wire is only 10 diameters long. With Λ = 3000, 91% of the heat
  goes down the wire into the wall or more, and the current needed changes by 5% over a tenfold change in flow rate. This is the
  ordinary hot-wire rule (ours are made 200 diameters long for this reason) and not a 4D effect: the length over which
  the wall cools the wire is √(Λ/πNu), about 11 diameters at Λ = 3000, against a half-length of 5.
- **So the instrument wants a thin wire in a wide tube**, and that changes which of this study's results it uses. A
  wire 200 diameters long in the same pipe flow has a Reynolds number 20 times smaller than the cases computed here:
  below every instability of sections 3 to 8, where the stream varies slowly along the wire, each station loses heat
  as a sphere would at its local speed (section 2), and the wall's effect is this section's conduction term. The
  tube computations of section 9 are then the check on that strip picture at the short-wire end, and the wake
  instabilities are what a thick wire or a fast stream would add.

**Limits.** Six Reynolds numbers over one decade, one tube radius. The heat matrices
carry section 10's limits (checked against the sphere literature to about 1%; one mesh, Pr 0.7). The shapes all vanish at
the wall, so a uniform heat source is represented to 2.5%: the heat balance closes to 1.7%, and the current needed
moves by 3.5% between 4 and 8 shapes at Λ = 0 and by 0.04% at Λ = 30 and above. Properties constant: no radiation,
no change of k or α with temperature. Fully developed flow only.

## 12. The instrument: a long thin wire, by strip theory (`strip4.py`)

Section 11 ends on a wire hundreds of diameters long. Its own Reynolds number is then 1 to 10, below every
instability here, and the stream changes along it over hundreds of diameters, so each station loses heat as a sphere
does at its local speed: Q = π Nu(Re U(w)) θ, with section 11's balance otherwise unchanged, solved by finite
differences. No flow is solved. In 4D this is well posed down to rest, because conduction from a wire to still fluid
has the finite Nusselt number 2 (in our world a wire's has no steady limit and the strip picture needs an outer
length). Nu(Re) is the sphere's, by section 10's method with the outer boundary 1000 diameters out: 2.07, 2.25, 2.58,
3.32, 4.30 at Re 0.25, 1, 3, 10, 25. The boundary's distance matters only below Re 0.5 (at 0.01: 2.057 with it 12 D
out, 2.003 at 1000 D); at Re 0.1 the value 2.032 is the low-speed expansion's 2 + Re Pr/2 = 2.035 less its next term.

**Checked against the tube runs** (`strip4.py check`): the current squared needed at overheat 0.5, strip theory over
section 11's tube computation, R = 5, Re 25 to 250:

| Λ | 30 | 300 | 3000 |
|---|---|---|---|
| strip / tube run | 0.995 … 0.988 | 0.999 … 0.995 | 0.9999 … 0.9990 |

So for a conducting wire the sphere-at-local-speed picture reproduces the full computation to about 1% even on a
wire 10 diameters long at Re 250, where it has least right to; the shares of heat going to the stream agree to
0.007. With no conduction along the wire (Λ = 0) the two differ by 12 to 28%: there the strip picture has nothing
cooling the wire's last stretch but still fluid, while the tube computation has the cold wall beside it. That limit
is not an instrument.

**The instrument: a wire 200 diameters long (R = 100), Λ = 3000, resistance held at 1.5 of cold.**

| Re of the wire | 0.25 | 0.5 | 1 | 2 | 3 | 5 | 7.5 | 10 | 15 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|
| Re of the pipe (centreline speed, pipe diameter) | 50 | 100 | 200 | 400 | 600 | 1000 | 1500 | 2000 | 3000 | 5000 |
| current squared P | 2.65 | 2.71 | 2.82 | 2.99 | 3.13 | 3.38 | 3.63 | 3.84 | 4.21 | 4.78 |
| sensitivity n = d ln P / d ln Re | | 0.03 | 0.05 | 0.09 | 0.12 | 0.15 | 0.18 | 0.20 | 0.22 | 0.25 |
| share of the heat to the stream | 0.81 | 0.81 | 0.82 | 0.82 | 0.82 | 0.83 | 0.83 | 0.84 | 0.84 | 0.85 |

- **The wall is no longer the problem.** Four fifths of the heat goes to the stream (0.93 for a wire 500 D long, 0.94
  for Λ = 300), against a tenth in section 11's tube.
- **The 4D wire is a blunt instrument at low speed, for a 4D reason.** A sphere's Nusselt number starts at 2, not 0:
  the wire sheds most of its heat by conduction whatever the stream does, and the stream only adds to it. From Re
  0.25 to 10, a fortyfold change in flow, the current squared rises 45%. The sensitivity climbs with Reynolds number
  (0.2 at 10, 0.25 at 25, and 0.37 to 0.39 by 150 to 250 in section 11's Λ = 0 row), so the instrument wants the
  thickest wire the wall allows: the thin wire of section 11's argument trades wall loss for bluntness. Our world's
  hot wire has neither trouble, since a cylinder's conduction floor is zero.
- **Flow development matters, and the wire does not measure flow rate.** At one flow rate, the reading for the family
  U = Ū (n + 3)/n (1 − (w/R)ⁿ) (n = 2 developed, n → ∞ plug), over the developed flow's reading:

  | Re of the wire | n = 3 | 4 | 8 | 16 | plug |
  |---|---|---|---|---|---|
  | 1 | 0.992 | 0.986 | 0.976 | 0.970 | 0.963 |
  | 3 | 0.984 | 0.974 | 0.955 | 0.942 | 0.927 |
  | 10 | 0.976 | 0.960 | 0.928 | 0.907 | 0.881 |

  Small changes in the reading, but the reading is blunt: a plug flow read with the developed flow's calibration
  gives half the true flow rate (0.49 to 0.51), and the n = 4 profile gives 0.80 to 0.82. The wire lies along a
  diameter, where the developed 4D parabola averages 5/3 of the mean over the section (in our pipe, 4/3); that
  geometry is why the profile matters. But the wire does not take that average (the audit of 2026-11-27, finding
  F04): for a small change δh in the local loss h = π Nu, δP = ∫θ² δh dw / ∫θ(1 + θ) dw, so a station is weighted by
  the square of the wire's temperature there and by the slope of Nu at the local speed. Two profiles with the same
  line average, the parabola and a uniform 2/3, read 2.2% apart at Re 3 and 3.2% at Re 10. So a flow rate needs
  the profile, or a pipe long enough to be sure of it.
- At constant current the wire runs away at about 2.7 times the P above.

The page's **instrument** section is this calculation live (`js/anem.js`, the same equations in JavaScript, held to
the numbers above by `test/anem.selftest.mjs`): sliders for the flow, the wire's length and conduction, the overheat
and the profile.

**Limits.** The family of profiles is a stand-in for developing flow, which has a flat core and a boundary layer; no
entrance flow was computed. Strip theory is checked at R = 5 only, though it should only improve for a longer
wire. Near the wall the stream is at rest and the cold wall is close, so conduction there exceeds Nu = 2; with a
metal wire that stretch is already wall-cooled (the last 18 D). Whether laminar 4D pipe flow survives to a pipe
Reynolds number of 2000 to 5000 is not known. Pr 0.7, constant properties, no radiation or buoyancy.

## 13. The ribbon: the body that is our hot wire, computed in the pipe (`cyl4.py`, `ribbon4.py`, `tube4.py … ribbon`)

A ribbon is long in two of 4D's directions and round in the other two. In an unbounded stream it is, per area, a
circular cylinder in our world (section 2): King's law and no conduction floor. Section 12 found the wire blunt
because a sphere has a floor, so the ribbon is the obvious thing to try. But the cylinder's lack of a floor is a fact
about unbounded fluid, and a pipe is not unbounded, so the ribbon has to be computed with the wall in.

**The cylinder itself (`cyl4.py`).** Steady plane flow past a cylinder, symmetric about the stream's axis, on
`wake4.py`'s mesh with the radial weight removed, outer boundary 200 D away. C_D 2.005 at Re 20 and 1.500 at 40,
bubbles 0.906 and 2.242 D; an 800 D domain moves C_D by 0.2% at Re 20 and 5% at Re 0.1, and a finer mesh by
nothing in four figures. Nusselt number at Pr 0.7: 0.450, 0.550, 0.802, 1.402, 1.839, 2.433, 3.239 at Re 0.1,
0.25, 1, 5, 10, 20, 40. Collis & Williams' measured law 0.24 + 0.56 Re^0.45, which the paper had quoted from
memory, gives 0.44, 0.54, 0.80, 1.40, 1.82, 2.40, 3.19: within 0.3% from Re 0.25 to 2.5 and 1.7% at 40. Its
sensitivity d ln Nu / d ln Re is 0.23 at Re 0.2, 0.30 at 0.8, 0.39 at 8, 0.41 at 30; a sphere's is 0.03, 0.08,
0.24, 0.32.

**The ribbon in the pipe.** The ribbon spans a disc of the pipe, s = √(z² + w²) ≤ R, and meets the wall along a
circle; it has a rim and no free edges. At a station s it sits in the plane (x, y), where the wall is at
y = ±√(R² − s²) and the undisturbed stream is (1 − s²/R²)(1 − y²/H²): plane Poiseuille flow of half-height
H = √(R² − s²). So the ribbon's strip picture is a cylinder on the centreline of a channel with cold walls
(`ribbon4.py`, gmsh meshes, one two-dimensional solve per station), and the wall is in it from the start. Near the
rim the channel closes on the ribbon and the fluid conducts straight to the wall: Nu 0.64, 0.86, 1.15, 2.15 where
the channel's half-height is 9, 4, 2.25 and 1 thicknesses, whatever the speed.

**Checked in the true tube.** `tube4.py … ribbon` is section 9's solver with the body turned: the cylinder's axis
along the weighted coordinate. R = 5, where the ribbon blocks 15% of the pipe. `heat4.py` then takes shapes
J₀(j_k s/R) and gives heat per area of sheet. Runs at Re 10, 20 and 40 (62 000 tetrahedra;
all steady, bubble on the axis 0.04, 0.52, 1.48 D):

| Re | Nu on the axis, tube / strip | P strip ÷ P tube, Λ = 30 | 300 | 3000 |
|---|---|---|---|---|
| 10 | 1.968 / 1.887 | 0.962 | 0.994 | 0.9992 |
| 20 | 2.514 / 2.470 | 0.970 | 0.995 | 0.9993 |
| 40 | 3.268 / 3.265 | 0.973 | 0.995 | 0.9993 |

The strip picture is 3 to 4% low for a poor conductor and within 0.1% for a metal, where at this length conduction
decides everything (under 1% of the heat reaches the stream). Away from the axis it is rougher: at s = 4 the tube
gives 1.68, 2.00, 2.52 and the strip 1.38, 1.75, 2.25, the tube value being for a temperature that falls toward the
rim and the strip's for an isothermal slice. So the check supports the method at the 4% level on a ribbon ten
thicknesses across, which is the hardest case for it; it should improve with width, and that is not shown.

**The energy balance** is section 11's on a sheet: Λ (1/s)(sθ′)′ + P(1 + θ) − π Nu(s) θ = 0, θ = 0 at the rim,
Λ = (k_ribbon/k_fluid)·π/4, with a prescribed source P(1 + θ) and P set by the area mean of θ: a thermal model, with no contacts, potential or terminal resistance in it (the recheck of 2026-11-29, F06; the source is 1.96 times stronger on the axis than at the rim at R = 100, Re 1). For the same metal a ribbon's Λ is 1.5 times a wire's.

**The calibration.** Same metal as section 12's wire (Λ 3000 for the wire, 4500 for the ribbon), resistance held at
1.5 of cold, Reynolds number on the thickness and the centreline speed. n is d ln P / d ln Re between neighbouring
columns:

| Re | 0.25 | 0.5 | 1 | 2 | 5 | 10 | 20 | 40 |
|---|---|---|---|---|---|---|---|---|
| ribbon, pipe 200 thicknesses across: P | 1.73 | 1.84 | 2.00 | 2.21 | 2.62 | 3.07 | 3.68 | 4.48 |
| n | | 0.09 | 0.12 | 0.15 | 0.19 | 0.23 | 0.26 | 0.28 |
| share of the heat to the stream | 0.31 | 0.33 | 0.37 | 0.41 | 0.47 | 0.52 | 0.56 | 0.61 |
| wire, same pipe: n | | 0.03 | 0.05 | 0.09 | 0.13 | 0.19 | 0.23 | 0.27 |
| ribbon, pipe 500 across: P | 0.80 | 0.90 | 1.04 | 1.23 | 1.58 | 1.96 | 2.47 | 3.14 |
| n | | 0.18 | 0.21 | 0.24 | 0.28 | 0.31 | 0.33 | 0.35 |
| share to the stream | 0.65 | 0.67 | 0.69 | 0.71 | 0.74 | 0.77 | 0.79 | 0.81 |
| wire, same pipe: n | | 0.03 | 0.06 | 0.09 | 0.14 | 0.19 | 0.23 | 0.27 |
| a cylinder alone, unbounded: n | | 0.26 | 0.29 | 0.33 | 0.36 | 0.39 | 0.41 | 0.41 |

- **The ribbon is the sharper instrument at low speed, by less than the ideal comparison says.** In the 200-wide
  pipe it is 2.9 times as sensitive as the wire at Re 0.5, 2.2 times at 1 and 1.2 times at 10; in the 500-wide pipe
  5.3, 3.8 and 1.6 times. From Re 0.25 to 40 its reading rises by a factor of 2.6 and 3.9 in the two pipes, the
  wire's by 2.0 and 2.1.
- **What it gives back is the rim.** The ribbon's own advantage, a weak heat loss at rest, is also its weakness
  against conduction in the sheet: its cold length √(Λ/πNu) is about 40 thicknesses at Re 1, where the wire's is
  20 diameters. In the 200-wide pipe two thirds of its heat goes into the rim at low speed. The wire needed to be
  long; the ribbon needs to be wider still, or a poorer conductor (Λ 450, 500-wide pipe: n 0.19 to 0.37 with 0.9 of
  the heat to the stream).
- **The wall sets the ribbon's floor, and it is low.** On the pipe's axis the ribbon's Nusselt number at Re 0.25 is
  0.554 in the 200-wide pipe and 0.555 in the 500-wide one, against 0.550 for the unbounded cylinder: at these
  widths and speeds the stream closes the conduction problem and the wall adds under 1%. The floor matters only within about
  a thickness of the rim.

The page's instrument has a wire/ribbon switch: the station problem on a grid of channel half-height and local
Reynolds number (`ribbon4.py grid` → `data/ribbon-grid.json`, copied into `js/anem.js`), interpolated in the browser,
within 1% of the station-by-station numbers above. At very low local Reynolds number in a wide channel the grid's
values are set by the computational inlet (48 thicknesses upstream) and not by the wall; that affects only the cold
stretch by the rim.

**Limits.** The cylinder flows are steady and symmetric, which is right below Re 47 in an unbounded stream and is
imposed in the tube (the mirror plane is the ribbon's own). Heating is taken uniform over the sheet: how a current
is fed through a disc, and what resistance one then measures, is not modelled. The strip picture ignores variation
along the sheet; its check is at R = 5 and, at Re 10, at R = 7.5 (2026-11-28: strip/tube P 0.966, 0.993, 0.9990 at Λ = 30, 300,
3000, against 0.962, 0.994, 0.9992 at R = 5; axis Nu 1.896 in the tube, 1.859 by stations), where it is rough: widening
the ribbon by half closes a tenth of the gap for a poor conductor, because the error sits in the outer stations. The stations nearest the rim (channel narrower than
the ribbon is thick) are left out and the last value held. A ribbon narrower than the pipe, with free edges, was not
computed. Pr 0.7; one mesh for the ribbon's tube runs.

**With contacts (`relec4.py`, 2026-12-01; the recheck's F06).** The balance above prescribes its source. `relec4.py`
puts contacts on the sheet and solves the potential with the temperature (σ = 1/(1 + θ), Joule heat σ|∇V|², the
reading the terminal current squared at a terminal resistance of 1.5 cold). *Arcs*: two rim contacts opposite each
other, each ±α, the rest of the rim insulated; finite elements on the disc (8 321 nodes; 2 113 gives the same n to
three figures). *Hub*: a contact disc of radius a on the axis, the rim the other contact; one-dimensional. Sensitivity
from Re 0.5 to 1, pipe 200 across (500 across in brackets): prescribed 0.117 (0.207); arcs ±45° 0.105 (0.183), ±15°
0.088 (0.134), ±75° 0.087 (0.162); hub a = 10 with a lead carrying no heat 0.105 (0.151), held cold 0.066; hub a = 2
0.079 and 0.061. The wire: 0.054. So the prescribed model is an upper estimate, the best plain pair of contacts
keeps about 0.9 of it, and the ribbon still beats the wire by 2 to 3.4 times at Re 1. Ideal contacts (no resistance,
no leads in the stream), two families only. `data/ribbon-elec-R100.json`, `-R250.json`; ~15 min each.

## Running it

```bash
node kata/wire4/pipe4.mjs                         # the pipe checks, ~20 s, no dependencies
python3 -m venv venv && venv/bin/pip install numpy scipy scikit-fem
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1   # several runs at once fight over threads otherwise (50× slower)
venv/bin/python kata/wire4/wake4.py 50 40         # base flow and the sphere validation, ~2 min
venv/bin/python kata/wire4/crit4.py '{"Nr":80,"Nt":64}' 188,190,192,194 2.25,2.5,2.75 0   # growth at (Re, β), m = 0
venv/bin/python kata/wire4/scan4.py 200 50 40 out.json   # m = 0, 1, 2 over β at one Re
cd kata/wire4 && ../../venv/bin/python nl4.py 210 2.5 500   # the nonlinear run, ~15 min alone -> data/nl-210.*
../../venv/bin/python sec4.py 210 300 0.05 5      # the ripple's stability to lopsided modes, ~30 min
../../venv/bin/python ladder4.py 800,1131               # two rungs of the ladder, ~2 h a rung on one core
../../venv/bin/python shear4.py 200 5                   # sheared stream, tube radius 5, ~1 h -> data/shear-200-R5.*
../../venv/bin/pip install gmsh && apt-get install -y libglu1-mesa   # tube4.py only
../../venv/bin/python tube4.py 200 5 150                 # the true tube, ~3 h -> data/tube-200-R5.*  (geom=slab: section 8's problem)
../../venv/bin/python heat4.py 200-R5 0.7 8               # heat from the wire on that flow, ~2 min -> data/heat-200-R5.json
../../venv/bin/python nu4.py                              # a sphere's Nusselt number, the literature check, ~1 min -> data/nu-sphere.json
../../venv/bin/python anem4.py 0.5                        # the wire's energy balance on every data/heat-*.json, < 1 s
RESUME=1 FRAMES=25 ../../venv/bin/python shear4.py 280 10 255 0.015 28 50 40 && ../../venv/bin/python export4.py pulse 280-R10 40   # one cycle for the page
../../venv/bin/python strip4.py table && ../../venv/bin/python strip4.py check && ../../venv/bin/python strip4.py 100 3000   # the long thin wire, ~5 min
../../venv/bin/python cyl4.py && ../../venv/bin/python ribbon4.py strip 100 0.25,1,10,40 && ../../venv/bin/python ribbon4.py cal 100 4500   # the ribbon, ~15 min
../../venv/bin/python tube4.py 10 5 60 0.01 ribbon && ../../venv/bin/python heat4.py ribbon-10-R5 0.7 6 && ../../venv/bin/python ribbon4.py check   # its check in the tube, ~1 h
../../venv/bin/python alt4.py P3 0.05 25 50 25 188,190,192,194,200 2.5    # the threshold on another element, mesh and domain, ~5 min -> data/alt.json
../../venv/bin/python first4.py 188                       # every mode just below the threshold, ~2.5 h -> data/first-188.json
OUT=data/anem-mesh.json ../../venv/bin/python anem4.py 0.5 0,30,300,3000 100-R5 100-R5-fine   # the tube's mesh check
../../venv/bin/python ribbon4.py check 30,300,3000 7.5    # the wider ribbon (after tube4.py 10 7.5 60 0.01 ribbon and heat4.py)
../../venv/bin/python relec4.py 100 && ../../venv/bin/python relec4.py 250   # the ribbon with contacts, ~15 min each -> data/ribbon-elec-R*.json
../../venv/bin/python export4.py nl 210 && ../../venv/bin/python export4.py mode 200   # what the page reads
```

In the scans, rows near −0.13 to −0.17 that are the same for every m are the truncated domain's free-stream modes,
not wake modes.

## Next

- A check of the β > 0 result that shares no code or library with this one (the audit shared the element family; `alt4.py` shares the library), ideally not finite elements.
- A nonlinear solver that carries the lopsided harmonics, to find the tilted ripple and where it starts to shed.
- The tube at higher Reynolds numbers and other radii, a finer mesh, and a look at the junction. Lopsided flows need the
  full 4D problem or harmonics round the axis.
- Heat: temperature stepped with the flow for unsteady wakes.
- The instrument: a computed entrance flow in place of the profile family; the best wire thickness for a given pipe
  (wall loss against bluntness); strip theory checked on a longer wire.
- The ribbon: how a current is fed through a disc; a ribbon with free edges; its strip picture checked on a wider
  ribbon; the vortex street.
- The ribbon: its Kármán street has a plane of span directions and none preferred, so its break-up must choose a
  pattern. Floquet analysis with a spanwise wavevector of any direction in that plane.
- Then the instrument: heat loss from the wire with the wake it actually has.
