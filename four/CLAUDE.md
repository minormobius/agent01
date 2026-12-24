# four — four.mino.mobi

<!-- SEEDED by scripts/gen-surface-docs.mjs from deploy-registry.json.
     This file is now HAND-OWNED — edit it directly; the script will not
     overwrite it. It is the instruction set for THIS surface. Repo-wide rules
     live in ../CLAUDE.md; the index of all surfaces is ../docs/SURFACES.md. -->

A universe with four dimensions of space, worked out. Its light (Lumen⁴, and IRIS⁴'s rainbow you walk under), its atoms, periodic table and molecules (ATOM⁴, the official position, in seventeen chapters), and which molecule would be its water, computed with solvers written for any dimension and checked first on our own world. Papers to follow, the first a periodic table for four dimensions.

## Facts

| | |
|---|---|
| Surface | `four` |
| Dir | `four/` |
| Endpoint | `four.mino.mobi` |
| Type | frontend |
| Owning branch | `claude/minesweeper-voronoi-mesh-4hc4ir` |
| Deploy | `.github/workflows/deploy-four.yml` |
| Uses | — |
| Provides | — |

Machine-readable entry: [`deploy-registry.json`](../deploy-registry.json) → `surfaces[]` where `surface == "four"`.

## How it works

A universe with four dimensions of space, worked out, as one static site: no build, no worker script, no bindings
(worker `four`, assets only, on the plain route `four.mino.mobi/*`). It split out of `games` on 2026-10-26: games is
for games, and this is a modelling programme with publications to come. The games built on the same geometry
(Foam⁴, PLATEAU, KATABASIS, Anakata, Anabasis, Hinton) stay in the arcade, and the hub links to them.

- **the hub at `/`**: `index.html`, in two halves (PI, 2026-11-11). Paper 1 leads, as the front door (the paper, the
  supplement, the PDF, how it's made, the code). Under it the papers row (PI, 2026-12-02; every paper in the programme since
  2026-12-24): paper 4, kata's rope (R1), hot wire (W1) and wing (W2), ana's streets as tubes, proofs' seven triangles, each
  linked live on its own site and tagged with it, by title (kata's wing page also calls itself journal paper 4, which
  collides with ours, so the hub gives the last three no number). Ana's, kata's and proofs' widgets sit in the groups,
  tagged; the streets paper's under "Cities and cars", kata's paper labs under "Rope, wire and wing". The list of published
  papers is minomobi.com's `com.minomobi.rxiv.paper` records. **The model**: the table, ATOM⁴, papers, methods. **Making sense of it**:
  the widgets, grouped by what they teach (charges, light and atoms; nuclei and stars; moving through four dimensions; cities and cars; shapes and
  solids; rope, wire and wing; soft matter and life), whether they live here, on kata, ana or proofs (their own branches;
  linked live, not copied) or in the arcade. A new widget anywhere gets a line in its group. It borrows ATOM⁴'s stylesheet (`atom/css/atom4.css`).
- **Lumen⁴ at `/lumen/`**: light in
  four dimensions beside our own, 3D warm and 4D ice. `lumen/js/optics.js`
  (no DOM) has falloff by codimension (1/r^(n−k−1)), Gaussian beams (a laser
  is a line; on axis (w₀/w)^(n−1)), the flash (u₃ = f(t−r)/4πr; u₂ and u₄
  as η-integrals, u₄ = (1/4π²r)∫cosh η f′(t − r cosh η)dη: a negative wake,
  no Huygens in even n), round-hole diffraction ((2J₁/x)² vs (3j₁/x)², first
  dark 1.22 vs 1.43 λ/D), Fresnel with n − 1 polarizations (4D glare
  polarized in a plane), Planck in n dimensions (ν^n/(eˣ − 1), T^(n+1),
  colours via CIE), the rainbow cut by a slice (ρ = arccos(cos θ/cos β)),
  and that bow on a flat screen as a conic section (e = sin γ / cos ρ: leaning
  the sun into w turns a hyperbola into a parabola, an ellipse, a point). Who
  moved doesn't matter: with the antisolar direction in your own frame
  (`antisolarInFrame`: sun's lean, turn, twist, look into w), the bow exists iff
  |a_N| ≤ sin θ and e = √(a_R² + a_U²)/cos θ, so looking into w never changes
  its shape.
  The selftest checks each against closed forms, the wave equation itself and
  brute force. See [`lumen/README.md`](lumen/README.md).
- **IRIS⁴ at `/iris/`**: a rainbow you
  shape, in first person. `iris/js/world.js` (no DOM) is a 4D heightfield of
  0.25 m tesseract voxels (192 × 192 × 64 cells over x, z, w; periodic value
  noise, lakes), the two-level march (blocks of 8³ skipped on their tallest
  column, cells inside; `march()` is the shader's twin, line for line) and
  walking (0.5 m step-up, slide along cliffs, wrap). The same land grained by
  Kelvin's foam (A₄*) or the 24-cell foam (D₄): Foam⁴'s lattices (from `iris/js/foam.js`, a
  byte-identical copy of games' `foam4/js/foam.js`, which the selftest checks) at 1.4 voxels, a cell solid when its seed is under
  the land, `marchFoam()` walking facet to facet (the ray's facing facets once
  per ray, skips on dilated block maxima + circumradius, the cell kept across
  blocks; the shader's twin), the ground the foam's, no wrap. `js/render.js` shades it
  in a low sun, with fae colours by how far off in w a surface is from you, and
  draws Lumen⁴'s bows (primary and secondary per wavelength, Alexander's band,
  mirrored in the lakes). The page shows the bow's conic from the antisolar
  direction in your camera frame (e = √(a_R² + a_U²)/cos θ, dashed over the
  rendered bow) and a map of it. Layout: the view on the top two thirds, the
  controls below (side by side on wide screens). Imports
  `../../lumen/js/optics.js`, so run Lumen⁴'s selftest after a change there; after a change to Foam⁴'s
  `foam.js` in games, copy it over `iris/js/foam.js`. See
  [`iris/README.md`](iris/README.md).
- **`/start/` is retired (PI, 2026-11-11)**: "where we are", the cold reader's eleven steps with toys, was replaced by
  paper 1 as the front door. `four/_redirects` sends `/start/*` to `/papers/p1/draft/paper` (301; Workers Static
  Assets honour `_redirects`, as `math/` does). Its toys went with it; the paper's widgets cover the law, screening and
  the far pull. Don't link `/start/`.
- **fields at `/fields/`**: electrostatics and magnetism under the pin, as seven toys (`fields/fields.js`, drawing
  only; the physics is `atom/js/fields.js`, checked by ATOM⁴'s selftest 33): point charges in a slice (pinned 4D
  draws exactly as ours), flux that grows with radius, a nucleus-in-shell atom felt from outside (a²/8s³) and the
  bowed inside of a lone shell, a current loop's field by Biot–Savart with each kernel (r⁻³ pinned and ours,
  r⁻⁴ for 4D Maxwell), a charge in a uniform 4D field turning in two planes at (|L| ± |R|)/2, an atom in a magnet
  (`atom/js/magnet.js`: diamagnetism from both halves, the spin's pull from the left half only), and a spinning ball's
  field seen from our slice (`magnet.js` `spinField`: the part within the slice and the part reaching into w, two 3D
  fields drawn as field lines, with a test charge pushed out of the slice; selftest 46 holds it to Biot–Savart).
- **plasma at `/plasma/`**: magnetic fields carried by plasma, 4D's MHD from its textbook problems (`plasma/plasma.js`,
  drawing only; the physics is `atom/js/mhd.js`, no DOM, selftest 62, in the mirror). A bivector's anatomy (six sliders:
  the canonical two planes at rates |l| ± |r| from its left and right halves, a point turned by it in a draggable 4D view,
  F∧F = 2ab), and the frozen-in theorem run rather than assumed (`carry`: a parcel's field and density integrated through
  `FLOWS.cells` / `FLOWS.swirl`, F∧F/ρ held while the field grows ×100; a simple field stays simple), and why helicity has
  no 4D counterpart. The stars chapter's plasma section links here. Section 4 is a kinematic dynamo: `atom/js/dynamo.js`
  (no DOM, selftest 63, mirrored) solves ∂F/∂t = −d(i_v F) with decay ηk² (ours) or η|k|³ (4D lens) for Roberts-type
  flows periodic in x, y, each field wave along the other directions separately (pseudo-spectral, RK4, Strang-split
  decay, F = dA so closed); `atom/tools/dynamo.mjs scan <case>` (~5 min each, sandbox-sized) and `bake` → **generated**
  `js/dynamodata.js`. Result: 4D's Roberts cells grow fields faster than ours at Rm 1–14, planar flows never do.
- **drift golf at `/drift/`**: a game on the plasma physics (`drift/drift.js` draws and aims; the physics and the course
  are `atom/js/drift.js`, no DOM, selftest 64, mirrored): a charge with dv/dt = E + F v − γv on tiles of 4D fields (rough,
  soft, back, highway = one plane z–w so the green is its free sheet, slant = x–z + y–w which drifts the ball into z and w,
  left), pushed for `PUSH_T` and coasting to rest; holed in the cup with z, w near zero, lost past `OFF`. Each hole carries
  `proof`, a way round in par found by `solvable` (beam search) and replayed by the selftest: retune a hole, rerun
  `solvable` and update its proof. The page's aim preview runs the stroke as if the field stayed the ball's tile.
- **the orrery at `/orrery/`**: a 4D planetary system run live, full screen (the view on the top two thirds, controls
  below; side by side on wide screens, as IRIS⁴). `orrery/orrery.js` draws it with its own 4D camera on `atom/js/tile.js`'s
  maths (turn, apply, the w colours): the whole of it (w by perspective) or a 3D slice with the rest as ghosts marked
  ana/kata; pick a planet (tap it, or its chip) to centre on it or ride along in w (the slice follows it); turn its
  orbit face on, edge on or into w; a gauge and a strip chart show every planet's w, the coordinate the view hides. The system is `atom/js/orrery.js` (no DOM, selftest 49): planes from the nebula runs (every orbit takes the
  cloud's left half of turning, its right half drawn round the cloud's with the measured mean cosine `MINUS`, so any two
  planes are isoclinic at half their right halves' angle and the stability map's "iso" runs apply exactly), spacings
  from `js/stabilitydata.js` (the grid point below, plus a margin, then a short run and a redraw if anything strays),
  moons in the completely orthogonal plane (left half kept, right reversed) at a third of the Hill radius,
  temperatures from `orbits.js` `planetT` round a star declared as hot as our Sun (distances in units of 100 star
  radii). Moons' distances are drawn ×8; the URL keeps the seed. Days and seasons are open (a 4D planet spins in two
  planes), so the planets don't turn.
- **the strong-force dial at `/strong/`** (PI, 2026-11-11): the nucleon force's strength s as a slider across each force's
  window (Minnesota, Malfliet–Tjon): the deuteron's binding on a log gauge with the pep (0.78) and p + p (1.80 MeV)
  thresholds, the p + p rate at 15 MK against the deuteron-as-ours point (log chart; the bottom ~20% shaded closed), and a
  Sun-paced core's make-up at every strength where the full chain has been run (only those; each labelled, nothing
  interpolated). `strong.js` draws only; **generated** `strong/data.js` comes from `atom/tools/ppfusion.mjs dial` (~2.5 min:
  33 strengths a force, helium-4 from `$TMPDIR/atom4-nuclei`, the chain from `ppfusion.json` `sunPace`). Its `SCANNED` list
  and the chain table say what has been computed. **The scan (2026-11-11):** the runner's strength-scan-1 (217 commands) and
  -2 (49, the ladder), all exit 0, at Minnesota s = 1.55–1.85 (helium-4 85.7 → 166.7 MeV); then in the sandbox
  `nuclei.mjs capture|protonflow [compact]|rungcap slist=<s,…> MN` (the window's three replaced by the list, written as
  `MN-<name>-scan.json` so the baked files stay; hburn reads both), `ppfusion.mjs ppx MN <s,…>` (the computed p + p over the
  old 4 fm formula's, flat within 9% over 2–50 MK), `nuclei.mjs hburn pp=4 ppx=<x> s=<s> T=1,…,25` and `ppfusion.mjs
  sunpace <tag>` per s. **Result:** a Sun-paced core burns past helium only up to s ≈ 1.55 (10.7 MK: helium 33–38%,
  darbon 36–39%, elements 6 and 8); from 1.6 (7.0 MK) up it is ≥ 96% helium, down to 2.6 MK at 1.85 and 2.2 at 1.8909.
  So heavier burning needs s in about 1.50–1.6 (the chain not run 1.4984–1.5152, nor for Malfliet–Tjon). Every point,
  1.8909 included, uses its own strength's captures (an earlier note here said otherwise: it was wrong). **After hydrogen (2026-11-11):** `nuclei.mjs hburn he
  pp=4 s=<s> T=<MK,…>` burns the helium core left by each strength's Sun-paced ash (`burnNetwork({ fuel: 1 })`, seeds from
  `ppfusion.json` sunPace, same draw; the ignition temperature is capture's rate-matched one, the core mass `massFor`) →
  `heburn-s<s>.json`. From s = 1.6 up the core ignites at 15–24 MK (cores ≥ 0.11–0.15 M_Ch) and ends 96–100% ceryllium-8 at
  every temperature to 150 MK: helium + helium beats helium + ceryllium-8 by 10⁵–10¹⁸ (protons carried the climb in
  hydrogen burning). Ceryllium + itself (heavy's convention, barrier-only at our O + O pace) lights at 0.27 GK from 0.59
  M_Ch (element 5: 0.63 GK, 0.85; 6 and up need the full M_Ch), releasing Q = 2E₂ − E₄ from the ladder: 158–391 MeV, 10–24
  MeV a nucleon at s = 1.6–1.89 (6.6 at 1.5152). `nuclei.mjs cerburn` (~3 min) → `cerburn.json`: at ignition (runaway's
  method) Fermi/kT 3.3 at the smallest core, 1.6 at 0.75, 1.0 at 0.99, 0.3 at 2 M_Ch, bound 0.03 MeV a nucleon; ours'
  helium at 10⁸ K the check (3.0 at its smallest core, 0.29 M_Ch, the helium flash; ≤ 1.1 from 0.44). So a flash, then calm,
  not the runaway class (41–115 at M_Ch). The mass-16 product: a helium-4 out costs S_α(16) = E₃ − E₄ (77–288 MeV),
  leaving element 6 short of the next; a nucleon out costs S_n(16) = S_n(He-4) + S_α(16) − V₃, with S_n(He-4) 61–123 MeV
  from helium-3 (`he4 4 <s> none 3 MN`, B₃ 16–57 MeV) and V₃ (mass 3 on the core) not computed, so the channel is open;
  either way the product is mass 12–15, elements 6–8. The same ladder cascade has element 6 + itself → element 8 + 2
  helium-4s and element 8 + itself → oeon + 2 (heavy's liquid drops say todium, shedding nucleons): both near 12–13.
- **a star, cut open at `/star/`** (PI, 2026-11-15: "the cool cross section diagrams where the eighth of the sphere
  facing the user is chopped out and the layers are labeled … toggle between three and four d"): `star/star.js` draws
  only — a WebGL ray-cast of the ball with the facing octant cut away (cut faces coloured by the star's own log T profile,
  convection as moving cells, the light-making core glowing, a wafer-thin outer zone as a pale ring, the surface in its
  world's blackbody colour), leader-line labels per layer, a readout and a T/ρ/light profile. 4D shows a 3D slice at w
  (layers at √(r² − w²); the cut orthant x, y, z, w > 0 opens only for w ≥ 0). Zero-age stars carry a core clock (the centre's hydrogen half-life);
  **aged stars** (PI, 2026-11-16: "judging our computation against published values") get an age slider over their kept
  profiles, a dashed hydrogen line in the profile, an "aged so far" row of chips, and a card setting the life (L, surface
  T, the centre's hydrogen against age) against **MIST v1.2**'s track at the same mass (`fusion/tools/mist.mjs <dir of
  EEP files>` → `papers/p2/data/mist.json`, an extract of MIST_v1.2_feh_p0.00_afe_p0.0_vvcrit0.0_EEPS, EEP 202–454; cite
  Choi et al. 2016 and Dotter 2016; the site says "© MIST. All rights reserved", so keep it an extract). **Generated**
  `star/aged.js` from `atom/tools/starcut.mjs aged <dir of evolve-*.json>` (ours `evolve-ours-<m>-X0.687.json`, 4D
  `evolve-four-*.json`); a track attaches to the zero-age star within 7% of its mass. First comparison: the centre agrees
  best; ours' surface runs hot (1 M☉ 5.5 → 6.5 kK against MIST's ~5.8) because the structure's outer layers carry the
  textbook opacity and no mixing-length envelope; 1.6 M☉ is brighter and shorter-lived (1.43 against 1.96 Gyr:
  composition, and MIST's overshoot). **Generated** `star/data.js` from `atom/tools/starcut.mjs bake
  <ours.json> <dir of 4D net files>` (~25 min): layers from each star's compact profile (`mainseq.mjs` now keeps `prof`,
  40 points), outer zones from `atom/js/surface.js`, ours' core clocks by REACLIB. 4D sequences from run `starcut-1`
  (G 10⁻¹¹/10⁻¹⁴/10⁻¹⁷/10⁻²⁰ × all eight s, on atom4-data); ours from `mainseq.mjs ours`. Catalogue `four-star`.
- **stars that age (PI, 2026-11-15: "getting main sequence rock solid before trying exotics"; paper 2 section 4,
  `papers/p2/text/ageing.md`).** `atom/tools/evolve.mjs` ages a star: `mainseq.js`'s `star` now takes a composition
  varying with mass (`opts.compAt`; eps and kappa get `m`); composition on 401 points in q = (j/400)^1.5; each shell
  burnt implicitly at its own ρ, T; a stirred region burnt as one zone on its shells' mass-weighted rate constants (burning
  shells apart starved a convective core's centre); midpoint steps accepted only if the shells' burnt energy matches what
  the half-way star radiated to 0.3% (`BALTOL`), else halved, unless a halving leaves the mismatch where it was: that is
  structural (a CNO core's ⁷Be branch is uniform in its zone burn but in balance shell by shell in the structure, up to
  ~0.5%), and later steps are judged against its level (before that fix, 2 and 3 M☉ stalled at 10³-yr steps); structure ε per shell a local power law refitted until L
  settles. Ours burns on `fusion/js/shell.js` (REACLIB pp chains and CN/NO cycles, weak screening, neutrino shares, short-
  lived species at steady state, ³He evolved); 4D on `fusion/js/shell4.js` (net4 with eps4.json's ρ_ref(T), energy as
  atomic rest-mass loss, no screening, fast species found by a 1-yr lifetime cut), pinned gravity held through a solve and
  updated once per step (pinnedF carries ~1% noise), and the star **settled** 10²–10⁶ yr before the clock starts (fresh
  gas lacks its climb's intermediates). Checkpoints every 3 min (`*.ckpt.json`), resumes. `ours [M☉] [dX] [X0=] [tmax=]`
  (~30 min a solar life), `four <G> <s> <M_Ch|sun> [dX] [ff=] [tmax=] [settle=]` (runner). **Ours, checked
  (`fusion/tools/suncheck.mjs` → `papers/p2/data/evolvecheck.json`, refs `ssm-ref.json` = BP2001 tables parsed from its
  arXiv HTML + B16 + Pols, `modelS.json` = Model S from its FGONG file via `fusion/tools/modelS.mjs`):** burning within 4% of
  Model S's ε on its own conditions; X₀ calibrated to L☉ at 4.57 Gyr = 0.687 (BP 0.708); Tc 15.73 (15.70), L(t) within 3.6%
  of BP2001 to 4.6 Gyr (12% by 8), X_c = 10⁻³ at 9.0 Gyr (Pols 9); ρc 18% low and X_c 0.365 (0.34) from ours' Kramers
  opacity (13% low even on Model S's composition) and no diffusion. Section 3's clock factor ×2.41 comes out ×1.99 (the
  settled centre; ×1.2 from the unsettled first star). Run `evolve4-1` (queued 2026-11-16): the 4D Sun analogues at G
  10⁻¹¹/10⁻¹⁴/10⁻¹⁷/10⁻²⁰ × eight s, a mass ladder at 10⁻¹⁷/1.5152, ours 0.6–3 M☉. Sandbox trial: the analogue at
  10⁻¹⁷/1.5152 settles to 16.0 MK (its table star 20.8) and burns its stirred core slowly (X_c −0.0017 in 0.5 Gyr), so
  aged it may live far longer than section 3's convention says: wait for the run.
  **Opacity, measured and computed (PI, 2026-11-16: "a and b are complementary").** (a) **OPAL as our world's measured
  input:** `fusion/tools/opal.mjs <MESA kap_data dir>` → **generated** `atom/js/opaldata.js` (1 MB: MESA's distribution of
  OPAL, Iglesias & Rogers 1996, above log T 3.75 and Ferguson et al. 2005 below, at Asplund 2009's mixture, the a09 /
  lowT_fa05_a09p tables: MIST v1.2's own opacities; Z 0–0.03 × X 0–0.95; kap_data.tar.xz is a git-LFS object, fetched from
  media.githubusercontent.com/media/MESAHub/mesa/main/kap/kap_data.tar.xz, sha256 32d741f0…). `atom/js/opal.js` reads it
  (Catmull–Rom in log T, log R, linear in X and Z, the two families blended over log T 3.80–3.88 as MESA does; grid points
  reproduced exactly; 9–15% above Model S's GN93-era OPAL κ, Kramers 1.5–7× under it). `evolve.mjs ours … kap=opal
  alpha=<α> Z=<Z> settle=<yr>`: OPAL inside and in the envelope (`envelope.js` takes `kappa`), the envelope as the outer
  boundary. **The envelope now ends exactly at T_fit** (a whole step past it made the fit point jump as the step count
  changed; Newton then stalled mid-life). **Settle ours too** (`settle=1e6`): the zero-age CN transient otherwise holds a
  CNO star at 10³–10⁴-yr steps (MIST's zero age is likewise after it). **The Sun calibrated on OPAL** (Z 0.0143, MIST's):
  X₀ 0.7068, α 1.61 give L☉ and R☉ at 4.57 Gyr (α 1.8: R 0.960; the bracket in the session's runs), Tc 15.35 MK, ρc 149
  (BP 15.70, 152: ρc was 18% low on Kramers). (b) **The book's own opacity, checked against OPAL:** `surface.js` takes
  `gff: "elwert"`, a thermally averaged Born–Elwert free–free Gaunt factor (exact in the Born limit, reproduced to 0.1%;
  good for γ² = Z²Ry/kT ≲ 0.3), so metal-free gas from 3 × 10⁵ K to the Sun's centre sits 2–13% above OPAL Z = 0 (Gaunt 1:
  13–45% above); default stays 1 so committed surface results stand. **The metals from the book's own ions:** `fusion/tools/ions3.mjs`
  (~1.5 min) → **generated** `atom/js/iondata.js`, every ion of C, N, O, Ne, Na, Mg, Al, Si, S, Ar, Ca, Cr, Mn, Fe, Ni from
  atom.js (local exchange; ΔSCF ionization energies, e.g. C 11.6 against 11.26, Fe 7.83 against 7.90, H-like C⁵⁺ 489.8
  against 490.0; subshell energies as the bound–free edges, O⁶⁺ 1s 739 against 739.3); `atom/js/metals.js`: Saha with
  Debye lowering, Kramers's hydrogenic bound–free per electron of every subshell, the ions' free–free; `surface.js`
  `metals: true`. `fusion/tools/kappacheck.mjs` → `papers/p2/data/kappacheck.json`, along Model S (its T, ρ, X; r ≤ 0.66):
  **the book's ions supply 45–61% of what OPAL's metals add, the whole opacity 0.55–0.87 of OPAL's, metal-free gas
  1.02–1.09** (Gaunt 1: 1.20–1.49; the textbook Kramers law 0.16–1.35). What is left is the metals' lines (bound–bound),
  about half of a metal's opacity in the Sun's interior; and H and He lines (metal-free ×0.27–0.45 of OPAL at 3 × 10⁴–10⁵
  K). `kap=book` uses the metal-free part inside (tabulated in T, ρ, X) and in the envelope. **Metal-free check:**
  `fusion/tools/mist.mjs <dir> mist-m4` → `papers/p2/data/mist-m4.json` (MIST [Fe/H] = −4, Z 1.4 × 10⁻⁶); ours at X 0.751,
  Z 1.43 × 10⁻⁶ on OPAL and on the book's opacity. `fusion/tools/mistcheck.mjs <dir> <name>:<tag>:<mist file> …` →
  `papers/p2/data/mistcheck.json`, ours over MIST at zero age, half the central hydrogen and the life to Xc 10⁻³.
  `starcut.mjs aged <dir> [tag]` picks ours' runs by file tag. **Results (mistcheck.json):** on OPAL at solar metals, 1–3 M☉
  at half their central hydrogen have L 0.90–0.94, R 0.90–0.99, Teff 0.99–1.03 of MIST's (Kramers: R 0.63–0.94, Teff to
  1.34); lives 0.83–0.88 at 1.6–3 M☉ (MIST's overshoot), 1.14 at 1 M☉ (its diffusion). Metal-free (X 0.751, Z 1.43 × 10⁻⁶)
  against MIST [Fe/H] = −4: L 0.83–0.87 on OPAL, 0.78–0.80 on the book's own opacity, Teff 0.96–0.98, lives 1.11–1.25. The
  book's opacity costs ~5% of L against OPAL; the larger shared shortfall in L is not opacity (open: diffusion in a thin
  envelope, the EOS). `aged.js` is baked from the OPAL set (tag -X0.7068-Z0.0143-opal-a1.61-s1e6). Runs' Z appears in file
  names as String(Z) (1.43e-6 → Z0.00000143).
  **evolve4-1 (collected 2026-11-16; 43 commands):** the 4D Sun analogues' aged central-hydrogen half-life is 10–33 Gyr where
  reached (s 1.6–1.85), and at s ≤ 1.55 they had not half-burnt after 12–90 Gyr: 2–7× section 3's convention (4.6 Gyr).
  21 were cut at the deadline (evolve4-2 resumes 18 from checkpoints; the s 1.75 pair and the 1 M_Ch ladder star sat at
  zero age); 7 failed at zero age (some have no analogue in gravity.json), 5 stalled mid-life ("no solution past Xc").
  `star/aged.js` now carries 25 4D tracks (cut runs rebuilt from their checkpoints, M_Ch ∝ G^(−4/3) for 10⁻²⁰); an
  "aged so far" chip pins its track (`state.tm`, hash `/t<mass>`), since an analogue's mass falls between table stars.
  **The charge law in the 4D stellar plasma (PI, 2026-11-16: "do we finally get bitten by the lens vacuum?").** Two
  bites, both from the pinned 1/r (its k⁻³ transform). (1) **Light:** a charge feels light of wavenumber k as E′/(ℓk), so
  the plasma answers long waves ever more strongly: ω² = c²k² + 𝒜/k, 𝒜 = 4π²αħc n_e/m (ℓ cancels), and no light travels
  below a cutoff; the Rosseland mean weighs each frequency by n_r^(d−1) (n_r³) and nothing below it. `mainseq.js`
  `lensPlasma4`, `kappaFF4(comp, ff, { plasma })`; `evolve.mjs four … plasma=1` is the default for new runs, whose files
  carry `-lp` (so they never resume an old checkpoint). The 4D mean is carried by x ≈ 8–15, so it matters only once the
  cutoff climbs there: ×1.07–1.55 at G 10⁻¹¹, ≤ ×1.07 at 10⁻¹⁴, < 5% below. (2) **Screening:** Debye–Hückel under 1/r,
  k_D³ = 4π²αħc Σn z²/kT; electrons per screening 4-ball 0.11–2.2 (ours' Sun ~11), p + p ×1.03–1.70 by weak screening
  (at < 1 electron per ball weak screening is outside its range). **`atom/js/screen.js`** (no DOM): screening in d
  dimensions, ours and 4D pinned: weak H = C_d Z₁Z₂αħc k_D (C₃ = 1, Salpeter; C₄ = π/(3√3) = 0.605 from ∫d⁴k of the
  screened 4π²/k³), the ion sphere H = E(Z₁) + E(Z₂) − E(Z₁+Z₂) (c₃ = 9/10; c₄ = 0.816 from the book's 4D shell kernel),
  f = exp(min(H_w, H_s)/kT); the Coulomb pressure by the virial for a degree −1 potential, ΔP = u/d. On ours' Sun it
  reproduces shell.js's p + p (×1.0499) and the textbook −1.2% pressure. `shell4(s, mass, { screen: true })` screens every
  reaction of two or more charged nuclei (pairwise as they merge), and `evolve.mjs four … plasma=1` (default, files `-lp`)
  turns both the opacity's cutoff and the screening on. **On evolve4-1's zero-age profiles (lensplasma.json):** p + p
  ×1.02–1.38, helium-4 + helium-4 ×1.07–3.1, Coulomb pressure −0.2 to −3.5% (largest at G 10⁻¹¹); at a G 10⁻¹⁷ core ε rises
  7% (s 1.6) to 21% (s 1.5152, whose climb past helium runs on heavier captures, boosted to ×3.75). The pressure term is
  ours' size, and our stars leave it out too: not in either EOS (stated). `fusion/tools/lensplasma.mjs <dir>` →
  `papers/p2/data/lensplasma.json`. Both bites grow toward strong G, where the surface test points.
  **evolve4-2 (collected; old physics):** half-lives 10–55 Gyr where reached; s 1.5152 at G 10⁻²⁰ not half-burnt at 156
  Gyr; two exhausted (G 10⁻¹⁷ s 1.7 at 62 Gyr, 10⁻²⁰ s 1.8 at 83). **The mid-life stall, found and fixed (2026-11-16):**
  cores at 2.5–3.5 MK stopped with "no solution past Xc". A residual scan (`DEBUG_SCAN`-style: the residual along the
  Newton step and along each unknown) showed it smooth but ill-conditioned: a change of 10⁻⁵ in ln T_c grew ×300 by the
  fitting mass, the P_c and T_c columns of the Jacobian nearly parallel, so Newton's step overshot the linear range and
  wasn't downhill. The 4D world now meets at 0.2 of the mass (`W.fit`; mainseq.js `opts.fit`, ours 0.5): the stalled
  G 10⁻¹¹ s 1.85 and 1.65 stars run on with no failed solve (their stirred cores fade smoothly). Also per world now: the
  burning cut `W.Tburn` (4D 1 MK; ours 2 MK) and `loose: 5e-4` (a Newton stall that close counts as solved; the residual's
  noise floor is ~10⁻⁴). A Levenberg–Marquardt fallback was tried and dropped: it converged slowly onto a different
  branch (a 2.7% core where the star had 11.8%). `FREEZE_PINNED=1` holds pinned gravity (diagnostic; the ~2% L jitter).
  The zero-age guess (`W.first`, mainseq.mjs firstStar/toPinned) takes the same fit (else G 10⁻¹⁴ s 1.6 and the 0.25 M_Ch
  ladder star fail at zero age). **evolve4-3 (plasma on, old fit; collected 2026-11-17):** screening and the lens cutoff
  barely move the lives: half-lives within 5% of evolve4-2's (G 10⁻¹¹ s 1.55 16.1 against 16.5 Gyr; 10⁻¹⁴ s 1.55 26.3/25.0;
  10⁻¹⁷ s 1.6 28.2/27.3, s 1.7 13.2/12.8); hotter-burning cores just settle cooler. 8 failed at zero age, 3 stalled at the
  old fit. evolve4-4 (running, queued at f8831017e) resumes all 32 on the 0.2 fit; the zero-age-guess fix came after it,
  so G 10⁻¹⁴ s 1.6 / 1.75 and the 0.25 M_Ch star need one more run.
  **evolve4-4 (0.2 fit; collected 2026-11-17):** every analogue halves its central hydrogen: 10.6–177 Gyr, 2.3–39× section
  3's 4.6 (`fusion/tools/ages4.mjs <dir> [runs]` → `papers/p2/data/ages4.json`; section 4 and provenance's ageing stage
  read it, check `ages4Half`). s 1.5152 slowest: 43 / 125 / 177 Gyr at G 10⁻¹⁴ / 10⁻¹⁷ / 10⁻²⁰; s 1.55: 16, 26, 34, 55.
  Ladder at 10⁻¹⁷ s 1.5152: > 200 (0.5 M_Ch), 125, 29, 2.7, 0.3 Gyr (2.5 M_Ch). The 0.2 fit cleared G 10⁻¹¹ s 1.65/1.85.
  **evolve4-5 (collected 2026-11-17):** the cut runs carried on; the old "stalls" at G 10⁻¹⁴ s 1.8/1.85 and 10⁻¹¹ s 1.8
  were not (the resumed runs' checkpoints reach 56–63 Gyr, Xc ≤ 0.01): a run that once stopped leaves its finished file
  behind with its checkpoint ahead, and collectors that preferred the finished file read it as stuck. **Collect by
  whichever of the two reached further** (`ages4.mjs` does; on a tie the finished file, which says how it ended), and
  rebuild `aged.js` the same way. 26 of the 29 analogues gravity.json holds are aged, all halved, 10.6–177 Gyr.
  **The one real mid-life stall, G 10⁻¹⁴ s 1.5152 (Xc 0.374, 43.3 Gyr, just past halving), is physical, not numerical:**
  the fit at 0.1, 0.2, 0.35 and 0.5 all fail alike, and with pinned gravity frozen it gets two more models; over its last
  Gyr the stirred core falls from 0.145 to 0.049 of the mass while the centre grows 26% denser and 3% cooler (E_F/kT ≈
  2.7) and L rises 17%. Complete equilibrium (no gravothermal energy) can't follow a core changing that fast; going
  further needs ε_grav in the structure. Section 4 says so (`ages4.json` `stall`). **G 10⁻¹¹ s 1.5152's zero age**: on
  the first star's profile (network law) the shell laws burn 80× its light, so Newton stalled at residual ~80; now
  `firstShell` solves with the shell laws scaled to balance the first star, then walks the scale to 1 (it starts:
  Tc 16.4 MK). The s 1.75 pair at 10⁻¹⁷/10⁻²⁰ (zero age in evolve4-1, never rerun) start on the 0.2 fit and halve by
  ~20 / 31 Gyr in a sandbox trial. **evolve4-6 (collected 2026-11-17):** the s 1.75 pair halve at 14.1 / 16.4 Gyr
  (G 10⁻²⁰ exhausted at 74 Gyr), so 28 of the 29 halve, 10.6–177 Gyr. G 10⁻¹¹ s 1.5152 burns faster than any other:
  Xc 0.452 at 1.65 Gyr when cut (L/M ten times the G 10⁻¹⁴ analogue's); evolve4-7 carries it on. Why it differs: at
  every s 1.5152 zero-age centre the shell laws' instantaneous ε on fresh gas is 27–40× eps4.json's mean ε to half
  (the climb past helium releases its binding early; at the G 10⁻¹⁴ star's 43 Gyr composition ε is 1/100 of fresh),
  and at G 10⁻¹¹ L follows ε closely (the continuation's scale ×0.02 gave L ×0.07), so the network-law analogue
  (chosen by eps4's zero-age t½ = 11.1 Gyr) is not a Sun-paced star on the shell laws there. Section 4 states the
  run's state (`build.mjs` allows an unhalved analogue only while its run is cut, not stopped). **The 4D metals (PI, 2026-11-16: "no metals in 4D is a cop out"; the plan: opacity, then the
  first generation's yields, the second generation's mix, its stars).** Step one, the opacity: `fusion/tools/ions3.mjs 4`
  (16 s) → **generated** `atom/js/iondata4.js`, every ion of elements 4–13 (ceryllium … todium, the first generation's
  ash) from atom.js in d = 4; each neutral's ΔSCF ionization equals the table's to the 0.01 eV (5.51 … 4.85 eV);
  ours' `iondata.js` regenerates byte for byte. `fusion/tools/photoshape.mjs` (4 s) → **generated** `atom/js/photoshape.js`,
  hydrogen-like bound–free shapes σ₁(ω/χ) per level to n = 3 in both worlds from photo.js (σ_Z = Z^(−p)σ₁(ω/Z²), p = 2
  ours, 4.000 4D, checked at Z = 1, 2; the table against photo.js at Z = 10 to 0.5% to x = 40, its far end to 1.2% on a
  4× finer grid). `metals.js` `prep(st, rho, Z, 4, mix)` (`prep4`, `pops4`): Saha in 4D, the lowering bridged weak →
  ion sphere (Debye–Hückel overshoots in a 4D core: ion-sphere lowering is half the weak at 0.1–1 MK), bound–free on
  each subshell's own hydrogenic shape (Z_eff = (n + ½)√(2χ)), the ions' classical 4D free–free; `surface.js` takes
  `metals: {Z: share}` in 4D (ours' path untouched: kappacheck.json identical). **First look:** 1% by mass of a
  pxygen-rich ash raises 4D interior opacity only a few per cent: 4D bound–free on a charge-Z ion falls as Z⁻⁴ (ours Z⁻²).
  (See metals4 below for the rock row, which is different.)
  **evolve4-7 (collected 2026-11-18):** G 10⁻¹¹ s 1.5152 stops 0.5% short of half its hydrogen at 2.56 Gyr, the same
  stall as G 10⁻¹⁴ s 1.5152 and at the same point in the chemistry: the centre's helium gone, hydrogen 0.377, pxygen
  0.59, oitrogen 0.03. The proton captures turning oitrogen into pxygen-20 (the stirred core's burning) run out of
  oitrogen and the core collapses (`ages4.json` `stall.centre`). Section 4 describes the two as one stall; `build.mjs`
  stops on a stall at another s or with helium left at the centre. Following them needs ε_grav in the structure.
  **Step two, what the aged first generation holds:** `fusion/tools/ash4.mjs <dir>` (seconds) →
  `papers/p2/data/ash4.json`, each analogue's last kept profile summed element by element (shares add to 0.9995–1).
  Elements past helium: 9–30% of the star at s ≤ 1.55 (element 8, oitrogen, pxygen, gluorine; oeon in the heaviest),
  2–20% at 1.6–1.65 (coron … oitrogen, darbon leading), 0.3–4% at 1.7 (element 6), ≤ 0.14% from 1.75 (helium only);
  weaker gravity mostly makes more. Held, not returned: the next step is what the stars give back (winds, ends), then
  the second generation's mix and stars (the opacity above takes it as `metals: {Z: share}`). Provenance stage `ash4`,
  check `ash4Heavy`; section 4's "What the aged stars hold".
  **Step two, what the stars give back (PI, 2026-11-18: "go for it"):** `fusion/tools/yields4.mjs <dir> [G=1e-17]`
  (seconds) → `papers/p2/data/yields4.json` (not committed until evolve4-8's ladders are in): per ladder star the life (to
  Xc 10⁻³, or the last stretch's rate carried on, flagged), the processed core (out to where H is within 0.05 of its
  start and ash < 1%: a shrinking stirred core leaves its ash in the layers it once stirred, so the stirred core alone
  undercounts it — the first pass made that mistake and returned 15–31% ash from dead stars), and its return under
  declared choices: growth g = 1 / 1.25 / 1.5 on the processed core; under M_Ch a dead remnant returning its envelope
  and w = 3% / 30% of the core's ash; at M_Ch an explosion returning all, the core's ash burnt by `nuclei.mjs explode`'s
  shares (from `nucleidata.js`, f = 30 / 100). Then the net yield p (metals returned per mass locked, on m^(−α), α 2.35 /
  1.9, stars dying within 10 / 30 Gyr; closed-box Z = p ln(1/μ)) and one-zone closed-box galaxies (τ 1 / 3 Gyr). **First
  pass on the s 1.5152 ladder alone (0.25–2.5 M_Ch, the 1.6 and 2.5 extrapolated from cut runs):** stars ≤ 1 M_Ch live
  55–250 Gyr and leave 0.5–0.8 of themselves as remnants; 1.6 and 2.5 M_Ch (5.3, 0.58 Gyr) grow M_Ch cores and explode,
  returning 26–34% of their mass as burnt ash; p 0.027–0.14, of which 76–96% the rock row (elements 13–23), 1.5–23%
  equilibrium's iron, a few % unburnt light ash. g sets which masses explode and so most of the band. The closed box's own
  Z (8–49% at 10 Gyr) is mostly the box (1–10% of the gas left): quote p. So the second generation's metals are mostly
  the rock row: `iondata4.js` now runs to element 23 (`ions3.mjs 4`, 75 s; all 20 neutrals' ionizations equal the table's, 23 to 0.01 eV) and `photoshape.js` to n = 4 (element 23's 4s); (the rock row's opacity: metals4, below). evolve4-8 (queued 606cbda49,
  31 commands) brings ladders at s 1.55–1.8 and carries the s 1.5152 one to exhaustion. `star/aged.js` baked
  from evolve4-7 (34 4D tracks, the further record of each run, cut runs rebuilt from checkpoints with plasma: true,
  M_Ch ∝ G^(−4/3)).
- **what the first stars made at `/abundance/`** (PI, 2026-11-22: "publish the abundance we have found after the first
  generation compared to where that distribution sits in our world … a sister site to the table"): `abundance/abundance.js`
  draws only. Our table (to 92) with each square split, the Sun's share of metals on top and 4D's counterpart's share of the
  first stars' metals below (log colour, 10⁻⁵–1); a tray for 4D elements with no counterpart; both mixtures by our table's
  row; the two top-ten lists; 4D's own 140-element table shaded the same; controls for every declared choice in
  yields4.json (defaults paper 2's middle choice; the hash keeps them). **Generated** `abundance/data.js` from
  `fusion/tools/abund4.mjs` (seconds): yields4.json's net-yield mix with the rock row placed element by element, each ash
  element burnt to heavy's product of it fused with itself (shared over the drops; an element with no row takes the
  nearest row's products moved by 2ΔZ: element 15 between rows, below 8 past them, counted as `extrapolated`, which the
  page warns about: ≤ 0.4% of the metals at s ≤ 1.55, 42–98% from 1.65 up) and "iron" placed at the Minnesota drop's peak
  at s 1.5152, **element 137 (bstatine, mass 274; counterpart our astatine)**, 103–137 over the four drops. `yields4.mjs`
  now also writes `rockBy` (the rock row by source ash element) per choice and per net yield; nothing else in yields4.json
  moved (checked byte for byte with the field stripped). Ours: `fusion/tools/solar.mjs <sun.tex> <NIST ascii>` →
  `papers/p2/data/solar.json`, Asplund et al. 2009's table 1 read from its arXiv LaTeX source (photosphere, else CI
  chondrites) with NIST's standard atomic weights; it stops unless X and Z match the paper's bulk composition to 0.5% (it
  gives X 0.7374, Z 0.0134 against 0.7381, 0.0134). ions3.mjs's 15 from-memory abundances match table 1 exactly, so
  refs.json's asplund2009 is now `read`. **Result at s 1.5152, middle choice:** the Sun's metals are 75% our row 2 (O 43%,
  C 18%); the first 4D stars put ~2% there: 47% at the equilibrium peak, 22% in counterparts of our row 3, 18% of row 4
  (K–V), 12% in elements with no counterpart (16, 18). Rerun `abund4.mjs` after `yields4.mjs` or `solar.mjs`. Catalogue
  `four-abundance`; the hub's "Nuclei and stars" group and /table/'s foot link it.
  **The equilibrium share is wrong twice over (PI, 2026-11-22: "how tf are we half bstatine").** (1) Its amount: explode's
  core at ignition comes from the polytrope, whose central density runs to infinity as m → 1 M_Ch (6.9 × 10²⁷ kg/m⁴ at
  1.01, 9.4 × 10²⁵ at 1.05, 3.2 × 10²³ at 1.5), so a core just over the limit burns 98–100% to equilibrium; yields4 takes
  the nearest explode row, and the 1.25 M_Ch star at s 1.5152 grows to 1.015 at g 1.25 and carries most of the 47%
  (iron 23% / 47% / 24% at g 1 / 1.25 / 1.5: not monotonic). Ours never hit it: its density is set by hand (2–3 × 10⁹
  g/cm³). (2) Its place: a sandbox NSE (4D Saha, n_i ∝ A^{d/2}2^{−A}nQ^{1−A}n_p^Z n_n^N e^{B/kT}, the trusted MN s 1.5152
  b 1.4 drop, helium-4 at its computed 73.06 MeV, Ye 0.5, 3–16 GK, ρ 10²³–10²⁸) gives 80% within Z 131–140 at every
  T and ρ, nucleons and helium-4 ≤ 3%: narrow, not a tail. The drop's stable line at A 274 is Z ≈ 120, so each is ~17
  β⁺/EC steps proton-rich (first endpoints ~45 MeV, ~1.5 MeV a nucleon in all, ours' ⁵⁶Ni → ⁵⁶Fe 0.12); no alpha decay
  (Q −91), fission (−547) or proton emission (S_p 17). The ceiling is not low: on the stable line the drop binds best at
  A 388 (43 MeV/n), fission is exothermic only from Z ≈ 245, alpha decay from Z ≈ 860 (MT s 1.2292: 175, 480); ours as
  the check, 94 / 152 in A. Scratch scripts nse4.mjs, valley4.mjs, ceiling4.mjs. Correction notes are on the abundance
  page and the status page's finding 4; the rework is to come.
  **Reworked (2026-11-24; PI: "yes do", stage `equilibrium` in provenance).** (1) **The amount, reversed from the
  diagnosis above:** the explode model says a 4D core reaches its ash's ignition temperature (2.6–7.5 GK) only within
  4 × 10⁻⁴ of the limit (massFor 0.99958 for every ash element), at ~7 × 10²⁷ kg/m⁴ (electron Fermi momentum ~51 m_e c;
  ours' exploding white dwarfs ~10), so every core that grows to the limit ignites there and burns 97–100% to
  equilibrium at f 30–100. What was wrong was the rows *above* the limit (1.01–1.1): cores that cannot stand, contracting
  hot to ignition at lower density; nearest-row by paper mass made the rock row. Fixed in `yields4.mjs` (`exShares`: the
  0.9999 row always) and `nuclei.mjs cores` (the book's chapter 15 table). f scan at the limit (scratch): equilibrium
  97–100% at f 30–100, 66–97% at 10³, the rock row takes over at 10⁴–10⁵. The model fails ours' ignition by 3–4 orders
  (lights carbon at 10⁵–10⁶ g/cm³ on the hot track; real 2–3 × 10⁹), which is why explode sets ours by hand; in 4D the
  ignition at the limit doesn't depend on the scenario, only f carries over. (2) **The place:** `fusion/tools/nse4.mjs`
  → `papers/p2/data/nse4.json` (minutes): 4D NSE on the trusted MN s 1.5152 b 1.4 drop at the ignition density ÷ f
  30/100 and freeze-out 5/7/10 GK, Y_e 0.5; the share in A 253–290, elements 132–139 (80%), nucleons and helium-4
  ~0; β-decay at fixed A to the most bound charge (m_n − m_H 0.782, ours, declared) → elements 116–122 (80%), mean
  119, 1.5 MeV a nucleon; alpha, fission, proton emission none open on those masses. Ours' check: the textbook drop puts
  A 56 stable at Z 25 (iron 26; no pairing term), held to one charge. `abund4.mjs` spreads the share over `postDecay`
  (and writes the bands, mean, decay energy); the abundance page, its readout and element details say so; the
  correction box is a short "Revised" note. (3) **Results:** p unchanged (explosions return everything either way);
  the make-up flips: equilibrium 64–100% of p at s ≤ 1.55 over the choices (the low end: winds 30%, g 1, light ash the
  rest), 95% from s 1.6 up at the middle choice, rock row ~1% (was 65–96%). The book's per-G table: equilibrium 77–98%,
  rock 1%. **Consequences written in:** finding 3's second generation (computed with the rock row) no longer matches
  what returns; the book's ions stop at element 23, so the heavy band's opacity, and so the second generation, is open
  (status page, methods). Reproducibility: the old yields4.mjs on the bake folder's 40 G 10⁻¹⁷ stars (copied as
  `-lp` names: `aged-bake2/` holds them without) reproduced the published yields4.json byte for byte first; the book's
  `cores` section was spliced into nucleidata.js (a full `bake` from the runner's cache plus `restore` does not
  reproduce the file: the helium-4 runs differ, so don't re-bake for this). build.mjs: the methods page's NQ regex
  follows evolve.mjs's `nq=` form (it had broken the build); gates now on equilibrium being most of what returns, and
  on no non-β decay being open; ledger checks `yieldsEquilibriumMid`, `nseBandAfter`.
  **evolve4-25 (collected 2026-11-24, the stirred-core fix on the runner, all 4 cut at 330 min, ~450 models, ~44 s a
  model):** to Xc 0.45/0.59 (2.5 M_Ch, dX 0.01/0.005) and 0.39/0.56 (4.0). Books: median 0.04–0.12%, 90th 0.08–0.70%,
  worst 0.23–1.31%, never a model over 3%. dX 0.005 against 0.01 on the fixed code: time at fixed Xc ≤0.13%, L ≤0.02%.
  Against the old code (evolve4-22's -tres): +2.2–2.8% (2.5) and +1.6–3.7% (4.0) in time at Xc 0.7–0.6. The late main
  sequence (Xc < 0.3, where the old books spiked to 30%) not yet reached, so the final rerun is not launched; evolve4-25b
  resumes them. **evolve4-25b (collected 2026-11-24, all cut):** dX 0.01 to Xc 0.26 (2.5 M_Ch) and 0.11 (4.0); below Xc 0.3
  books median 0.22–0.24%, worst 1.2%, none over 3% (the old code spiked to 30% there); dX 0.005 to Xc 0.44/0.37, within
  0.09% in time. Against the old code +1.3–2.1% at Xc 0.5–0.2; against production −5.9 to −7.3% (pinned gravity). The
  PI chose to wait for the end before the final rerun (2026-11-24: "I'm inclined to go for the check, I would like to
  be sure the final run succeeds"); evolve4-25c resumes. **evolve4-25c (collected 2026-11-24, all cut):** 4.0 M_Ch to Xc 0.009 (books ≤1.2% throughout, dX 0.005
  within 0.27% to Xc 0.2), 2.5 M_Ch to 0.12. One transient at 2.5 M_Ch, Xc 0.165, 0.487 Gyr: the convective core regrows
  0.021 → 0.080 in ~50 kyr and mixes fresh hydrogen in (Xc 0.164 → 0.208); the step falls to 6–12 kyr and the books run
  1.063 / 1.252 / 1.037 for three models, then 1.0003. Inside the balmax bar by design (the old code's single-model
  spikes were these). Against the old code +1.0–2.1% in time at Xc 0.5–0.01; against production −5.7 to −7.3%.
  evolve4-25d resumes. **evolve4-25d (collected 2026-11-24):** the 4.0 M_Ch star finished (Xc 10⁻³ at 0.0875 Gyr, production 0.0927:
  −5.6%), books at dX 0.01 never over 3% (worst 1.2%); 2.5 M_Ch to Xc 0.0083 (0.540 Gyr), clean but for the Xc 0.165
  transient. dX 0.005 against 0.01: ≤0.69% in time (4.0 M_Ch at Xc 0.1), its own one 2-model transient (15%) where the
  core regrows. evolve4-25e runs the 2.5 M_Ch star's last stretch alone. **evolve4-25e:** the 2.5 M_Ch star finished (Xc 10⁻³ at 0.5525 Gyr; production 0.5880: −6.0%). **Validation passed**
  on both stars: books within the bar to the end, ages converged in the step (≤0.69%).
  **evolve4-26, the final main-sequence rerun, launched 2026-11-25** (PI: grav correction on, all fixes applied, after
  this check): 56 commands, 14 groups: ours' seven OPAL tracks (0.6–3 M☉, X0 0.7068, Z 0.0143, α 1.61, settle 10⁶) and
  the 49 4D `-lp` ladder stars (exact masses from the cached tracks), all `grav=1 tag=v2` (files `-eg-tv2`, so nothing
  old is resumed). The queue is written by `atom/tools/final-ladder.mjs four/atom/tools/ladder <run> <out>` (`ladder/stars.txt`:
  "G s m name" per line from the cached `-lp` tracks). Each later leg re-pushes the same commands under a new run name,
  dropping stars that finished; expect ~5–8 legs (~2 days). Then: regenerate ages4/gravity/egrav/yields4/abund4 and
  aged.js from the -tv2 tracks, rebuild paper 2 and the book.
  **The heavy band's opacity and the second generation (2026-11-25; PI: "yes do get started on that"; provenance stage
  `band`).** `fusion/tools/ions3.mjs 4 <lo>-<hi> out=<f.json>` computes every ion of a 4D element range (elements 113–125
  hold 99.87% of nse4.json's band; ~4 min an element, all 13 converged; four slices in parallel) and `merge=<files>`
  writes `atom/js/iondata4h.js` (300 kB), kept apart from iondata4.js: `metals.js addIons4(list)` adds them for node
  tools only (surface.js, which the pages load, imports metals.js). The neutrals' first ionizations sit 0–2.4 eV from
  the table's (different treatment; matters only where the ions are near neutral). **A silent gap fixed:**
  photoshape.js had 4D shapes only to n = 4, and a subshell with no shape absorbs nothing in metals.js; the band's outer
  shells are n = 5–8, so `photoshape.mjs` now writes 4D to n = 8 (l ≤ 3; every old key byte-identical). metals4.mjs
  reproduced the published metals4.json byte for byte on the eight G 10⁻¹⁷ Sun analogues (sandbox folder of the cached
  analogue tracks), then gained the `band` mix: ×1.80–5.78 at Z 0.01, ×2.56–9.69 at 0.02, at every depth (×3.4 at the
  centre of the s 1.5152 analogue at Z 0.01, where the rock row gives ×1.5); roughly 1 + 75–150 Z (×8.5–16 at Z 0.1,
  ×16–31 at 0.2). **Relativity:** the 4D hydrogen-like Dirac–Coulomb ratio (κ_d = ±(j + 1), n_r = n + ½ − |κ|; the bare
  1s of element 120 is 10% deeper, ours would be 35%) scaled onto every level and ionization energy (scratch
  relband.mjs): the band's effect moves ≤1.6% at the screened charge, ≤2.6% pessimistically. **The gas:** the one-zone
  galaxies' gas Z at s ≤ 1.55 is 0.16–0.17 at 3 Gyr (0.4–0.7 later, little gas left). **The second generation**
  (`evolve.mjs … gen2=band Z2=<Z> parts=kappa|seeds,kappa`; with seeds the band's mass sits in the network's top species
  16-32, which no reaction destroys; its Z²/A is ~6.5× under the band's, so seeds+kappa understates free–free and kappa
  alone overstates hydrogen: the two bracket). A zero-age continuation in the metals' opacity (the factor raised to λ,
  0 → 1; `setKfPow` on the 4D world) solves stars far more opaque than the primordial first star (Z 0.1 failed
  without). The s 1.5152 analogue to 3 Gyr, against primordial on the same code: Z 0.02 L ×0.26–0.28 (3.5–3.9× fainter),
  Teff ×0.71–0.72, hydrogen burnt ×0.32–0.36; Z 0.1 L ×0.062–0.089 (11–16× fainter), Teff ×0.52–0.55, burnt ×0.08–0.13.
  The held and rock cases rerun on the current code moved ≤2.3% from the published ones; `gen2.json` rebuilt from the
  one set (gen2.mjs on a folder of the `-to3` runs without their `-tg2` tag). Paper: status findings 3 and the gen2,
  opacity, meaning and next-steps entries, methods; tokens g2bF2/g2bB2/g2bF10/g2bB10, m4Band1/m4Band2, gasZ3; ledger
  checks `metalsBand1`, `gen2BandFainter`. Still not in: the band's spectral lines (about half a metal's share in ours).
  **evolve4-26 leg 1 (collected 2026-11-25):** 46 of the 49 4D stars cut at 330 min (Xc 0.01–0.58), books clean (single
  core-regrowth spikes up to 36%, none near the 10-model bar); s 1.5152 0.25 and 0.5 M_Ch ran to the 200 Gyr limit (they
  outlive it, as before), the s 1.8 analogue finished (61.8 Gyr). **Ours: six of seven stopped on the solver** ("no
  solution past Xc 0.7066": 0.6, 0.8, 1, 1.6, 2 M☉ within 0.004 Gyr; 3 M☉ at Xc 0.0037); only 1.25 M☉ finished (3.71 Gyr).
  Status code 0 there: evolve.mjs exits cleanly on a solver stop, so a finished leg's `.json` must be read, not its code.
  evolve4-26b runs the 46; ours held back for diagnosis.
  **evolve4-26 leg 2 (evolve4-26b, collected 2026-11-25 12:30Z):** 15 more 4D stars finished (central H below 10⁻³), 21 of
  49 now out. **Six 4D stars stopped on the solver**, held back for diagnosis: G 10⁻¹¹ s 1.5152 0.437 M_Ch (Xc 0.558,
  1.78 Gyr), G 10⁻¹⁷ s 1.5152 1.0 (Xc 0.373), s 1.55 4.0 (Xc 0.202), s 1.65 1.25 (Xc 0.269), s 1.65 2.0 (Xc 0.365),
  s 1.8 4.0 (Xc 0.036). Books otherwise clean (spikes up to ~36% in single models, never a 10-model run). Ours' fix landed
  (khmin=, above); evolve4-26c runs the 28 still burning plus ours' seven fresh at khmin=0.1, tag v2k.
  **The six stops, diagnosed (sandbox, 2026-11-25):** each sat at a stirred core's growth step (a composition shell mixed
  in, ρ at fixed m jumping by mixing, not contraction), the steps halving to under a year and every solve failing its first
  integration. Two causes, both fixed in evolve.mjs: (1) ε_grav's backward difference across that event is spurious;
  `solveG` re-solves a failing step without the term (marked `gravOff` in the track); with ε_grav off entirely all six ran
  on without one failed solve; (2) resume re-solved the checkpoint against its saved reference even where the run had
  ε_grav off (under KHMIN), so no checkpoint of the six would resume (0 Newton steps); now refFor's KHMIN rule applies
  there too. From their checkpoints, 20 min each: five run on cleanly (0–5 gravOff steps in 74–148 models, books within
  1%); **G 10⁻¹⁷ s 1.65 2.0 M_Ch does not**: its core, which had shrunk 0.177 → 0.056 between 0.6 and 0.8 Gyr, regrows
  into the composition gradient it left, 0.073 → 0.148 in zero time at 1.0613 Gyr, central H 0.357 → 0.529, Tc 22.2 →
  17.0 MK (books 523% in the event). That is the Schwarzschild boundary with instant mixing running away, not ε_grav (the
  term was already off there); production's track of the star (no ε_grav) regrew only to 0.079 and finished at 1.72 Gyr.
  Held back for the PI: accept it as the model's physics, or stop a core advancing into its own μ-gradient (Ledoux),
  which would touch every star whose core regrows.
  **Ledoux (PI 2026-11-25: "go for the refactor, I assume that's more physical but still a bit of a cheat"):** `ledoux=<ΔX>`
  in evolve.mjs, applied at the mixing: walked out from the centre, the stirred core takes a layer only while its
  hydrogen is within ΔX of the core's mixed mean; past the first that isn't, the rest of the Schwarzschild run stays
  unmixed (the structure keeps it at ∇ad: heat carried, composition held — the efficient-transport limit of a
  semiconvective layer, with no semiconvective mixing; that is the "cheat"). Files `-ld<ΔX>`; track rows carry `qmix`
  (the mixed core) beside `qcc` (the Schwarzschild one). **Ledoux in the structure itself failed first** (∇ = ∇rad up to
  ∇ad + ∇μ, ∇μ from the composition grid): a layer that flickered out of the core for one step burnt on its own, and the
  step's tiny gradient held it out for good — a ratchet that took ours' 1.6 M☉ core 0.09 → 0.002 by 0.41 Gyr and burnt
  its centre twice as fast (MESA's reason for convective premixing). ΔX is that flicker's allowance. **Checks (sandbox,
  ΔX 0.02):** the runaway star from its checkpoint holds its mixed core at 0.078 and burns on (Xc 0.357 → 0.288 by
  1.18 Gyr, books 0.3%); G 10⁻¹⁷ s 1.65 2.0 from zero age matches Schwarzschild to 0.1% in L over 0.35 Gyr (its core
  only recedes there); s 1.65 1.25 at ~9.9 Gyr matches (Xc 0.223 / 0.222); ours 1.6 M☉, whose core grows, burns faster:
  Xc at 0.86 Gyr 0.4229 against Schwarzschild's 0.4519 (−6%). **ΔX sensitivity** (ours 1.6 M☉, Xc at 0.86 Gyr): 0.01 →
  0.4221, 0.02 → 0.4229, 0.05 → 0.4330. The final run becomes evolve4-27: all 56 tracks, ledoux=0.02, tag v3
  (final-ladder.mjs); evolve4-26 (Schwarzschild) is kept as the boundary criterion's comparison set.
  **evolve4-26 leg 3 (evolve4-26c, collected 2026-11-25 18:30Z, on the pre-fallback code):** ours' seven v2k tracks all
  ended (0.6 and 0.8 M☉ at the 20 Gyr limit; 1 M☉ 9.685 Gyr, 1.25 3.708, 1.6 1.724, 2 0.903, 3 0.294 Gyr); 4D: 9 still
  burning, 8 more solver stops (G 10⁻¹⁴ s 1.5152 0.487; G 10⁻¹⁷ s 1.5152 2.0, 2.5; s 1.55 1.6, 2.0, 2.5; s 1.65 2.5;
  s 1.7 1.25), 33 finished. evolve4-27 launches the Ledoux final run (14 groups) with the Schwarzschild set's 22 unfinished
  4D tracks continued in the six spare slots (ev27s-*: the stops resume on the fallback; s 1.65 2.0 left out).
  **evolve4-27 leg 1 (Ledoux, collected 2026-11-26 00:27Z):** clean — no solver stop, no balmax stop, books worst ≤ 3.1%
  across all 56. Finished: ours' seven (lives against Schwarzschild: 1 M☉ 9.685 / 9.685 Gyr, 1.25 3.519 / 3.708 (−5.1%),
  1.6 1.629 / 1.724 (−5.5%), 2 0.900 / 0.903, 3 0.294 / 0.294; 0.6 and 0.8 to the 20 Gyr limit in both — only the stars
  whose cores grow move) and eight 4D (s 1.65 0.23 at G 10⁻¹¹ 34.28 Gyr; G 10⁻¹⁷ s 1.7 1.25 6.024, 1.6 1.846; s 1.8 0.82
  61.77, 4.0 0.046; G 10⁻²⁰ s 1.7 2.41 29.72 Gyr; s 1.5152 0.25 and 0.5 to the 200 Gyr limit). The Schwarzschild set's
  resumed stops ran on (books excursions up to 3039% where cores regrow — what Ledoux removes); G 10⁻¹⁴ s 1.5152 0.487's
  checkpoint (Xc 0.3725, the s 1.5152 stall) does not re-solve even on the fallback (Newton stalls at 3.6 × 10⁻³) and is
  left out. evolve4-27b: the 41 unfinished v3 tracks, plus 15 Schwarzschild ones.
  **evolve4-27 leg 2 (evolve4-27b, collected 2026-11-26 06:26Z):** 19 more v3 tracks finished (34 of 56), books clean
  (worst 22% in one model of s 1.5152 1.0 M_Ch, never a run). **One stop: G 10⁻¹¹ s 1.5152 0.437 M_Ch at Xc 0.3777,
  2.158 Gyr** — the s 1.5152 analogue's core switching off (stirred core 0.107 → 0.000 in ~0.05 Gyr, centre cooling
  23.8 → 18.1 MK and densifying 40%, the light moving out to q 0.21), where production stopped too (Xc 0.3766). Not
  Ledoux's doing (the mixed and Schwarzschild cores agree to the end) nor ε_grav's (no gravOff). From its checkpoint:
  Newton stalls at 1.3 × 10⁻³; loose=2e-3 gives one model; relax=1 reaches 2.562 Gyr but the books fall to 0.48.
  The other s 1.5152 tracks are at the same point (G 10⁻¹⁴ Xc 0.375, G 10⁻¹⁷ 1.0 M_Ch 0.377, G 10⁻²⁰ 0.380). An open
  solver frontier, reported to the PI. evolve4-27c: 22 v3 + 9 Schwarzschild tracks.
  **evolve4-27 leg 3 (evolve4-27c, collected 2026-11-26 12:26Z):** 46 of 56 ended. s 1.5152, the analogue family, is the
  only one that stops: G 10⁻¹⁴ 0.487 M_Ch at Xc 0.3729 (39.33 Gyr, the switch-off); G 10⁻¹⁷ 1.25 M_Ch at Xc 0.2432
  (11.30 Gyr) and 1.6 M_Ch at Xc 0.0689 (3.89 Gyr), each where its stirred core switched off a second time (1.25: core
  regrown 0.023 → 0.049, then 0.000 by 11.29 Gyr; 1.6: 0.026 → 0.000 at Xc 0.11); neither checkpoint re-solves (Newton
  stalls at 7 × 10⁻² and 0.19). G 10⁻¹⁷ 1.0, 2.0 and 2.5 M_Ch passed their switch-offs and burn on; G 10⁻²⁰ 1.754 reached
  the 200 Gyr limit at Xc 0.284. The Schwarzschild set: 62 of 63 ended. evolve4-27d: 10 v3 + 1 Schwarzschild.
  **evolve4-27 leg 4 (evolve4-27d, collected 2026-11-26 18:26Z):** 53 of 56 ended. Two more s 1.5152 stops, both at a
  late core switch-off near Xc 0.068 like 1.6 M_Ch's: G 10⁻¹⁷ 2.0 M_Ch (1.392 Gyr) and 2.5 M_Ch (0.519 Gyr). Six s 1.5152
  stops in all; every other family ran to central exhaustion. evolve4-27e: the last 3 v3 (G 10⁻¹⁷ s 1.5152 1.0, s 1.55
  1.6 and 2.5) + the last Schwarzschild track.
  **evolve4-27 leg 5 (evolve4-27e, collected 2026-11-27 00:26Z):** s 1.55 1.6 M_Ch finished (4.472 Gyr); the Schwarzschild
  set is complete (s 1.5152 1.25 M_Ch 14.33 Gyr). **G 10⁻¹⁷ s 1.55 2.5 M_Ch is stuck at Xc 0.0541, 0.597 Gyr:** cut by the
  leg's clock there, its checkpoint does not re-solve (Newton stalls at 0.18), so leg 5 gave it nothing. Same picture as
  s 1.5152 1.6/2.0/2.5's stops at Xc 0.068: no stirred core (the Ledoux centre burning out radiatively, ρc up 60% in
  0.01 Gyr), where Schwarzschild's core regrew to 0.04. At the last rate (ΔXc 0.012 in 0.0064 Gyr) the remaining 0.054
  would take ~0.03 Gyr: life ≈ 0.62–0.63 Gyr, 0.597 a lower bound. evolve4-27f: the last burning track, G 10⁻¹⁷ s 1.5152
  1.0 M_Ch (Xc 0.028 at 42.7 Gyr).
  **evolve4-27 complete (evolve4-27f, collected 2026-11-27 06:26Z).** The last track, G 10⁻¹⁷ s 1.5152 1.0 M_Ch, stopped
  at Xc 0.0241, 42.83 Gyr. Of 56: 46 to central exhaustion or the age limit, nine stops (seven s 1.5152 at core
  switch-offs or their late radiative burnout: G 10⁻¹¹ 0.437 Xc 0.378, G 10⁻¹⁴ 0.487 Xc 0.373, G 10⁻¹⁷ 1.0 Xc 0.024, 1.25
  Xc 0.243, 1.6/2.0/2.5 Xc 0.068–0.069; and s 1.55 2.5 Xc 0.054) — lower bounds. **PI decision (2026-11-27): side by side.**
  Ledoux (v3) is the main column, Schwarzschild (v2/v2k) beside it, labelled the no-overshoot limits of semiconvective
  mixing (none / instant); the stops flagged as lower bounds; overshoot would lengthen the regrowing stars further.
  Ledoux vs Schwarzschild: within ~2% for most; −5% for ours 1.25/1.6 M☉; −22 to −36% where a core shrinks to ~0 and
  regrows (G 10⁻¹⁷ s 1.7 1.25/1.6/2.0, s 1.8 4.0, s 1.65 0.90; G 10⁻²⁰ s 1.7 2.41; −10% G 10⁻¹¹ s 1.65). Against
  production (no ε_grav, older code) the Ledoux lives run 6–10% shorter where cores don't regrow. Next: the regeneration
  (ages4, gravity, egrav, yields4, abund4, aged.js, paper 2, book) from the v3 tracks with the Schwarzschild column.
  **A gap found at the regeneration (2026-11-27):** `ladder/stars.txt` held only the 49 stars with cached ladder tracks, so the
  final run left out 12 of gravity.json's 29 Sun analogues (G 10⁻¹¹ s 1.55/1.6/1.85; G 10⁻¹⁴ s 1.55/1.6/1.65/1.75; G 10⁻¹⁷
  s 1.5152/1.55/1.6/1.75; G 10⁻²⁰ s 1.55), which ages4, ash4 and metals4 read. They are appended to stars.txt (61 lines)
  and run as evolve4-28 on both criteria (v3 Ledoux and v2 Schwarzschild, 24 commands). The regeneration stages each set
  under production names (`-eg-ld0.02-tv3` / `-eg-tv2` stripped, in a scratch dir) so the tools' `-lp` filters read it.
  **The Sun analogue is a declared stand-in (PI, 2026-11-27: "the true sun analogue is going to come downstream of solar
  system formation … any old things work with the understanding that we choose the analog, and that choice sits
  downstream of the molecular work").** Our Sun is a later-generation star; the 4D "analogues" are primordial, picked by
  the zero-age clock. Keep them as the fixed comparison point, say so (paper 2 §3.2.3, status page), and don't re-choose
  them by aged life or build a second-generation analogue for this purpose. **The book still tells the zero-age story**
  (found at the regeneration): the stars chapter's "a star that lives as long as our Sun" table uses mainseq.mjs's
  textbook life (a tenth of the mass burnt at 17 MeV/n, over L), and the nuclei chapter's "What stars give back" and heavy
  cores (and the landing's "What stars give back" / "Rock" cards, "from about three Chandrasekhar masses they explode")
  come from zero-age stirred cores with declared growth and lives; /star/'s core clock is the zero-age convention. To
  move to the aged results where runs exist (the 29 analogues, the G 10⁻¹⁷ ladders) and mark the rest as zero-age
  estimates, in the regeneration.
  **evolve4-28 leg 1 (collected 2026-11-27 23:26Z):** 3 of 24 ended (Ledoux: G 10⁻¹⁴ s 1.6 17.00 Gyr, s 1.65 29.22, s 1.75
  54.87), 17 burning; **G 10⁻¹¹ s 1.6 and 1.85 failed at zero age on both criteria** ("no first star": `W.first` took a
  cached network star only within 1% of the mass, and their 0.283 / 0.202 M_Ch sit between rows, where `firstStar` alone
  fails). Now it takes the nearest row within 30% and, if that doesn't solve at M, walks the mass from the row's star in 8
  log steps (Newtonian g), then pins gravity; both start (sandbox: s 1.85 to 16.5 Gyr, s 1.6 to 3.5 Gyr in 5 / 4 min).
  Stars with a row within 1% start as before. evolve4-28b: 21 commands.
  **evolve4-28 leg 2 (evolve4-28b, collected 2026-11-28 05:26Z):** 9 of 24 ended. The restarted pair runs (Ledoux G 10⁻¹¹ s 1.6
  finished, 16.99 Gyr; s 1.85 at Xc 0.003). G 10⁻¹⁷ s 1.5152's analogue stops at its core switch-off (Xc 0.3705, 114.0 Gyr),
  as the family does. **New: Ledoux G 10⁻¹¹ s 1.55 stopped on the balmax bar** at Xc 0.106, 15.88 Gyr: one model's
  Schwarzschild core flickers 0.126 → 0.063 → 0.121 (mixed core 0.061 throughout), that step is re-solved without ε_grav,
  and from it the structure sits on a second branch (ρc +14%, L −15%) whose shells burn 1.71× the structure's power, every
  model after. Replayed from leg 1's checkpoint (atom4-data 006883d78, 15.876 Gyr) it recurs exactly: every step size
  lands on ρc 6.50 × 10¹⁷ (DRHO halving five times, then accepted). Not diagnosed further; kept as a stop (it had halved;
  life ≥ 15.88 Gyr, ~18 by its last rate), open. evolve4-28c: 15 commands.
  **evolve4-28 leg 3 (evolve4-28c, collected 2026-11-28 11:26Z):** 11 of 24 ended. **Ledoux G 10⁻¹⁴ s 1.55 also stopped on
  the balmax bar,** at Xc 0.0965, 32.37 Gyr: at 32.32 Gyr the centre's density jumps 4.8% (the Schwarzschild core 0.180 →
  0.177, the mixed core 0.109 throughout) and the books go to 1.21, decaying (1.15 after ten models). Resumed with
  balmax=0.3 (sandbox, 7 min) they keep decaying, slowly (1.13 → 1.11 over nine models, ~45 s a model). Both s 1.55 stops
  are late (Xc ≈ 0.1) and on Ledoux only; both halved long before. Kept as lower bounds (≥ 32.37 Gyr), open with the
  other. evolve4-28d: 13 commands.
  **evolve4-28 leg 4 (evolve4-28d, collected 2026-11-28 17:26Z): every Ledoux track has ended** (12 of 12; stops: the two
  s 1.55 balmax ones, G 10⁻¹⁷ s 1.5152 at its switch-off, and G 10⁻²⁰ s 1.55 on the solver late, Xc 0.0365 at 80.92 Gyr,
  Schwarzschild likewise at Xc 0.047). 8 Schwarzschild tracks still burning; evolve4-28e finishes them for the bracket.
  **The regeneration from the final (Ledoux) tracks (2026-11-28).** Staged in scratch (`-eg-ld0.02-tv3` stripped; ours too),
  with an analogues-only folder for metals4 (it has no analogue filter; its earlier runs had a folder of analogues):
  ages4 (analogues halve in 9.1–148 Gyr, was 10.6–177), ash4 (past helium at s ≤ 1.55 7–28%, was 9–30%), yields4 (p at
  s ≤ 1.55 0.041–0.17, was 0.049–0.25: the s 1.5152 ladder's stops give lower-bound cores; lightest star exploding at g
  1.25: 1.6 M_Ch at s ≤ 1.55, 2 at 1.6–1.65 and 1.8, 2.5 at 1.7), metals4 (factors move < 1%), abund4, bracket4 (with
  `stuck=1e-17/1.55/2.5`: a cut run whose checkpoint no longer re-solves counts as a stop), figures, star/aged.js
  (starcut aged, ~35 min). build.mjs: the late s 1.55 stops (two balmax, one solver) are named as lower bounds
  (`a4late*`, gated: only near the end, Xc < 0.15); provenance moves ash4Heavy and yields4P into stage 'final'. **The
  book:** the stars chapter keeps its textbook-life table and adds the aged lives (`AG_text`, from ages4/yields4/bracket4);
  the nuclei chapter adds the aged explosions and yields at G 10⁻¹⁷ (`NU_aged_text`) under the zero-age table; the
  landing's three bullets (give back, main sequence, rock: "explode from about 1.6–2.5 M_Ch, the zero-age estimate said
  about three"); /star/'s core clock labelled the zero-age estimate. bracket4 is rerun once evolve4-28e's Schwarzschild
  tracks land (its counts and the 'final' stage's bracketMoved will move).
  **evolve4-28e (collected 2026-11-28 23:21Z), the bracket final:** the Schwarzschild analogues ended but for G 10⁻¹¹ and 10⁻¹⁴
  s 1.55, whose Ledoux twins are lower-bound stops, so those pairs can't be compared either way and no more legs were run.
  bracket4 on 61 stars: 45 compared, 27 within 2%, 18 moved by more than 2% (all shorter on Ledoux), 11 by more than 10%;
  the largest gaps are now analogues: G 10⁻¹⁴ s 1.65 −50% (29.2 against 58.5 Gyr), s 1.6 −42%, G 10⁻¹⁷ s 1.6 −35%,
  G 10⁻¹¹ s 1.6 −21%. 15 Ledoux lives are lower bounds. Paper 2, the status page and the stars chapter rebuilt (their
  numbers are read from bracket4.json); provenance 'final' bracketMoved 18/45.
  **Section 5 begun (PI, 2026-11-29: "yep love it, you can go"): abundances over time.** Plan: (A, sandbox) the galaxy as its
  own tool — one zone, inflow and outflow as declared choices (none / modest / strong), mass function slopes 2.35 and 1.9,
  lives from the aged ladders with Schwarzschild's as the band's other edge, composition by element against age to
  60 Gyr, the time the gas turns metal-rich enough to change its own stars marked as the edge of what's computed;
  (B, runner) **evolve4-29**: second-generation mass ladders at G 10⁻¹⁷, s 1.5152 (0.5–2.5 M_Ch) and 1.55 (0.97–4), born
  with the heavy band at Z 0.02 and 0.1 (`gen2=band Z2=<Z>`, parts default seeds+kappa: a comma can't pass plan.mjs's
  regex), grav=1 ledoux=0.02, tag g3 (files `-lp-g2band-Z<Z>-sk-eg-ld0.02-tg3`), 26 commands. Sandbox start check at
  1.25 M_Ch: both Z start and run (Z 0.02: Xc 0.694 at 3.46 Gyr; Z 0.1: Xc 0.631 at 8.49 Gyr; books ≤ 0.1%).
  **Section 5 v1 (A done, 2026-11-29):** `fusion/tools/galaxy4.mjs` → `papers/p2/data/galaxy4.json` (432 galaxies a
  strength: α 2.35/1.9 × τ 1/3 × inflow A 0/1/3 × outflow η 0/1/3 × g 1/1.25/1.5 × w 0.03/0.3 × lives Ledoux/Schwarzschild;
  f held at 30, it moved nothing), figure 4 `figures/galaxy.mjs`, text `text/abundances.md`, tokens and gates
  `build.mjs galaxyNumbers()`, provenance stage `galaxy` (galaxyZ3). Gas starts at H 0.75 (evolve.mjs's primordial gas;
  a first version used 0.7497). **Binning gotcha:** a mass bin dying at one instant turns the first burst's deaths into
  pulses, and late on, with little gas left, into dips (s 1.5152 Z at 60 Gyr read 0.090; really 0.118). Each bin's stars
  now die evenly over the lives across its width, via running sums (as fast as before). The steps that remain are each
  ladder's lightest computed star starting to die (lighter stars are locked away). Results near our strength at the
  middle choice: Z 0.0012–0.0016 at 1 Gyr, 0.024–0.025 at 3, 0.084–0.095 at 10; 0.014–0.51 over every choice at 10 Gyr
  (closed box 0.30–0.33); 99% band; Y falls (ΔY/ΔZ −0.35); Z 0.01 at 0.7–2.5 Gyr over every choice; s 1.7 passes it in
  196/432; s 1.8 never. Next (B): collect evolve4-29, then feed metal-dependent lives and returns into galaxy4 (v2).
  **evolve4-29 leg 1 (collected 2026-11-29 20:55Z):** clean — no solver stop, books worst 1.9% (2.5 M_Ch at Z 0.02), never a
  run over 3%. 5 of 26 ended, all at the 200 Gyr limit (s 1.5152 0.5 and 0.78 M_Ch at both Z, Xc 0.48–0.72; s 1.55 0.97
  at Z 0.1, Xc 0.39); the other 21 cut at Xc 0.24–0.52 (s 1.55 4.0 M_Ch furthest). evolve4-29b resumes the 21
  (`$S/q29.cjs`: unfinished = no .json, or a checkpoint further than it).
  **First read, gen 2 against gen 1 (leg 1, `$S/g2cmp.mjs <v3 dir> <g3 dir>`):** time to burn the first quarter of the central
  hydrogen, against the same mass's first-generation Ledoux (v3) track: at Z 0.02, ×3.0–3.6 at 0.78–2.5 M_Ch (both s), ×1.5 at
  4.0 (s 1.55); at Z 0.1, ×4–9, the most at the lightest (1.0 M_Ch ×9.1 at s 1.5152, 0.97 ×7.7 at 1.55; 2.5 ×3.8–4.0;
  4.0 ×1.6). Zero-age light ×0.22–0.34 at Z 0.02 (sandbox analogue 0.26–0.28), ×0.07–0.24 at 0.1. So the exploding masses
  (≥ 1.6 M_Ch at g 1.25) take 3–6× longer to die once the gas holds the band: the galaxy past Z 0.01 slows by about that.
  **evolve4-29 leg 2 (evolve4-29b, collected 2026-11-30 02:48Z):** clean (books worst 3.0%, one 3-model run over 3% at s 1.55
  4.0 M_Ch Z 0.02; no stop). 6 of 26 ended (s 1.5152 1.0 M_Ch at Z 0.1 reached 200 Gyr at Xc 0.38); the rest at Xc 0.05–0.29.
  Time to half the central hydrogen against gen 1: Z 0.02 ×2.6–3.6 (0.97–2.5 M_Ch), ×1.7 at 4.0; Z 0.1 ×3.6–8.2 (2.5 → 1.25
  M_Ch), ×1.7 at 4.0. evolve4-29c resumes the 20.
  **evolve4-29 leg 3 (evolve4-29c, collected 2026-11-30 08:40Z).** The container had been reset and the scratch tools lost, so
  they now live in the repo: `atom/tools/ladder/legsum.mjs <dir>` (a leg per star), `requeue.mjs <full queue> <dir> <suffix>
  <run> "<why>"` (unfinished = no finished file, or a checkpoint further than it), `gen2cmp.mjs <gen-1 dir> <gen-2 dir>`
  (age at a quarter, half and all of the central hydrogen, gen 2 over gen 1), and `evolve4-29.json`, the full queue as first
  pushed. Gen-1 Ledoux tracks for the comparison come from atom4-data's history (newest commit holding each file,
  `git fetch --depth=60 origin atom4-data`): only the latest run's files sit at its tip. 10 of 26 ended. **First whole lives:**
  s 1.55 0.97 M_Ch at Z 0.02 174 Gyr against gen 1's 50.9 (×3.4), 1.25 M_Ch 52.4 against 14.3 (×3.7). Two late stops, both
  with the stirred core already off and the centre burning out radiatively (steps shrinking to nothing): s 1.5152 1.25 M_Ch
  Z 0.02 at Xc 0.068 (47.17 Gyr; the s 1.5152 family's switch-off point) and s 1.55 2.5 Z 0.02 at Xc 0.164 (1.394 Gyr; its
  checkpoint does not re-solve, residual 1.1, as gen 1's twin's did at Xc 0.054): lower bounds. Book excursions in two
  stars where cores regrow (s 1.55 2.0 Z 0.02 31% and 4.0 Z 0.02 110%, three models each), under the bar. evolve4-29d
  resumes 16.
  **evolve4-29 leg 4 (evolve4-29d, collected 2026-11-30 14:36Z):** 23 of 26 ended. **Whole lives, gen 2 over gen 1 (s 1.55):** Z 0.02
  0.97 M_Ch ×3.43, 1.25 ×3.67, 1.6 ×3.31 (14.8 against 4.47 Gyr), 2.0 ×2.89 (4.73 / 1.64); Z 0.1 1.25 ×8.02 (115 / 14.3), 1.6
  ×6.02 (26.9 / 4.47), 2.0 ×4.30 (7.03 / 1.64), 4.0 ×1.63 (0.142 / 0.0875). s 1.5152 (gen 1's lives there are lower bounds
  at switch-offs, so compare halves): Z 0.02 ×2.6–3.6, Z 0.1 ×3.7–8.2; gen 2 reached exhaustion at 1.0 M_Ch Z 0.02 (156.6 Gyr)
  and 2.0 Z 0.1 (6.34). New stops, all with the stirred core off: s 1.5152 1.25 (Z 0.1), 1.6, 2.0, 2.5 (Z 0.02) at Xc
  0.063–0.068, the family's point; s 1.55 2.5 Z 0.1 at Xc 0.153 (as its Z 0.02 twin at 0.164). **s 1.5152 2.5 Z 0.1 is stuck**:
  cut by leg 3's clock at Xc 0.168, its checkpoint fails to resume (the leg's command errored after 148 s); a lower bound
  (≥ 1.553 Gyr). `requeue.mjs` now takes `skip=<s>/<m>/<Z>,…` for such stars. evolve4-29e: the last two (s 1.55 4.0 Z 0.02
  at Xc 0.002; s 1.5152 1.6 Z 0.1 at 0.058).
  **evolve4-29 complete (leg 5, evolve4-29e, collected 2026-11-30 16:41Z).** The last two exhausted (s 1.5152 1.6 Z 0.1 24.1 Gyr;
  s 1.55 4.0 Z 0.02 0.147). Of 26: 11 to central exhaustion, 7 past the 200 Gyr limit, 7 late stops with the stirred core
  off and 1 stuck (s 1.5152 2.5 Z 0.1), lower bounds. `gen2cmp.mjs` now gives each generation's life or bound and the
  ratio's kind. **Where both lives exist (s 1.55), the half-hydrogen ratio matches the whole-life ratio to ~10%** (3.48 /
  3.42, 3.54 / 3.66, 3.43 / 3.31, 3.13 / 2.88, 1.68 / 1.68 at Z 0.02; 7.29 / 8.04, 6.42 / 6.02, 4.82 / 4.29, 1.67 / 1.62
  at 0.1), so the half ratio carries the slowdown where gen 1's life is a lower bound (all of s 1.5152).
  **Section 5 v2, computed (2026-11-30; not yet in the text).** `fusion/tools/gen2lives4.mjs <gen-1 dir> <gen-2 dir>` →
  `papers/p2/data/gen2lives.json` (per s, Z, mass: r = the half-hydrogen ratio, the gen-2 life or bound; half vs whole
  ratio over 9 pairs, worst 12%). `galaxy4.mjs gen2=papers/p2/data/gen2lives.json` → also `data/galaxy4-gen2.json` (s
  1.5152, 1.55): each step's new stars split into born-metal classes 0 / 0.02 / 0.1, linearly in the gas's Z (all in 0.1
  above it, `edge["0.1"]`), each class dying on gen-1 lives × r(m) (a gen-2 star past the 200 Gyr limit takes 200, a lower
  bound); returns still gen 1's products (declared). v1 is the one-class case: all 25 920 v1 rows identical after the
  refactor; EDGES gained 0.1. **Result, middle choice:** Z at 10 Gyr 0.084 → 0.062 (s 1.5152), 0.095 → 0.068 (1.55); metal
  mass in the gas 30–35% lower at 5–10 Gyr; Z 0.1 at 15.5 / 14.6 Gyr (v1 14.7 / 11.0). **After ~15 Gyr the gas is ≤ 2% of
  the start (0.4% at 30 Gyr)**, and v2's delayed deaths put their metals into that remnant: Z at 30 Gyr 0.11 → 0.22–0.25,
  metal mass ×2–3 (the band stays 94–98% of it, where v1's light ash from late low-mass deaths dilutes it to 68–88%). So
  v2's late Z, like the closed box's, mostly measures how little gas is left; the meaningful change is the early ~30%
  slowdown. Over every choice at 10 Gyr: 0.016–0.39 (s 1.5152), 0.019–0.44 (1.55).
  **PI, 2026-11-30: keep both curves** ("significantly different information"): figure 4 draws v2 dashed beside v1 at s ≤ 1.55,
  a dotted line at Z 0.1 (v2 computed to there), and the caption says so. Section 5's prose for v2 is still to write.
  **The empty middle (PI: "why are the middle z numbers excluded rather than rare?").** The 4D gas has nothing between
  element ~24 and ~108 because no channel in the model makes them. Robust: equilibrium skips them (along the trusted drop
  B/A climbs 31.7 MeV at A 56 → 37.3 at 100 → 42.6 at 274 → 43.0 at 388, so splitting one band nucleus into two of A 137
  costs ~800 MeV against kT 0.4–0.9; nse4.mjs, every nucleus to A 900, finds nothing below element 124 before decay), no
  neutron source (no s-process), no fission below Z ≈ 245. Not modelled: incomplete explosive burning in thinner outer
  layers (the explode model burns a core at one density to equilibrium or one fusion step, ash with itself, reaching only
  element 23), heavier stars' advanced burning and collapse, spallation. So the middle is a valley of uncomputed depth,
  not excluded; an explosion with a density profile, burning each layer at its own density, would set it. The compare
  page carries this as caution (4).
  **The stars paper is journal paper 4 (PI, 2026-12-03: "pubdate is probably what matters"):** the mino.mobi journal
  numbers by publication, kata's rope (2) and hot wire (3) first. Every page, the paper's chrome and the generators say
  paper 4; its directory stays `papers/p2/` (links) and notes below still say paper 2. The runs ledger (`js/ledger.js`,
  from atom4-data's queue files) keeps the old name in its records.
  **Paper 4's audit sheet (PI, 2026-12-03, for the auditor Astra):** `papers/p2/text/audit.md` → `draft/audit.{md,html}`,
  built with the sections (it is not in the reading draft; the paper's end, the status page and the hub link it). Kata's
  W1 pattern: each item a self-contained problem, our numbers, an agreement tolerance, "it would overturn the paper if",
  and an audit status, ordered by how much the paper leans on them (A1 the strong window, A2 the first minutes, A3 the
  equilibrium band, A4 the free-cluster bound, A5 our Sun on the ageing machinery, A6 the 4D lives, A7 a galaxy from the
  star table). The inputs each problem states (Minnesota's terms, the drop's coefficients, the weak constants, Brink's
  u and ν, the star table) are tokens from `build.mjs auditNumbers()`, read from the code and data that ran, so a refit
  re-states the problem. When Astra reports, change that item's status line in the source. `fill()` now stops the build
  on a token that is NaN, undefined or Infinity (it caught the methods page's `mLoose` printing "NaN × 10NaN" after
  evolve.mjs's `loose` became an env override, and S1's ledger printing "undefined" rows for held entries written as
  plain sentences).
  **Astra's first audit (2026-12-03) and what it changed.** F01 (blocking): `burning.js` `electronPressure` bracketed μ
  only to 50 m_ec², so past p_F ≈ 51 m_ec it capped silently and `coreT` read the missing pressure as heat. Fixed: inside
  the old bracket the result is bit-identical (every star's EOS table unchanged); outside it widens the bracket, refines
  the quadrature and throws if it can't match n_e (selftest 54b). Corrected, no hydrostatic 4D core below M_Ch gets past
  ~1.2–1.3 GK, so the ash never ignites (2.6–7.4 GK): **the explosion chain (explode shares, nse4, yields4's explosions,
  abund4, galaxy4, compare4, gen 2's mix) is conditional, kept as computed, and blocked until an ending (collapse) model
  exists.** `nse4.mjs` now stops with that reason; don't regenerate nse4.json. nucleidata.js's heavy rows (massFor
  0.99958) and the element-20 burning stage (1.44 GK) are stale; stages to element 18 (1.24 GK) are unchanged. F06: the
  collectors parse runs through `fusion/tools/runset.mjs` (metadata, not file-name regexes; `criterion=ledoux|schwarzschild`;
  stops on empty, mixed or duplicate sets; checkpoint vs finished by whichever got further). F03/F04/F05 corrected in the
  text ("Ledoux" is the 0.02 hydrogen-matching stand-in, not a bracket on semiconvection; backward Euler, first order;
  `mBalMax`/`mBalRun` read from evolve.mjs). F02 (the 4D EOS's composition: every Z ≤ 2 non-proton as helium-4,
  Y_e = (1+X)/2, an unbracketed density shortcut) is **fixed in code (2026-12-04)**: evolve.mjs's 4D `comp` carries
  `ye`/`yi` counted species by species, `rhoOf` uses them when present (ours' {X, Y, Z} path unchanged), widens its bracket
  instead of returning the ideal guess, and `kappaFF4`'s n_e takes `comp.ye`. Measured on the v3 tracks' profiles: ≤ 2% in
  density in heavy-ash cores (s ≤ 1.6), 6–20% in the helium-3 layers (q 0.1–0.33) at s ≥ 1.65; the shortcut fired on 72 of
  ~27 000 shells. Runs on the fixed code take `tag=f02` (sandbox trials: s 1.85/1.75/1.65/1.6 analogues). **F01's throw broke zero-age
  searches (found 2026-12-04):** Newton's wild trials (T ~ 10³⁰ K, n_e = ∞) reached `electronPressure`, which now threw
  where the capped bracket had returned a number the integrator then rejected; G 10⁻¹⁴ s 1.55 died at zero age.
  `electronPressure` returns NaN for a non-finite n_e or T (the integrator shrinks the step on non-finite values); a
  finite density it can't match still throws. Any rerun on the corrected code needs this. **Then three more (same day),
  which had stuck the s 1.6 / 1.55 analogues at zero age for hours:** (1) past the old bracket the F01 path integrated on
  up to 200 000 midpoint nodes a call; `edge` now splits at the Fermi edge (Simpson below μ − 40 kT, occupation taken as 1;
  the midpoint at 8 nodes per kT across the edge), within 3 × 10⁻⁷ of the fine grid at p_F 52–1000 m_ec, 1 MK–100 GK,
  both worlds, ~150× faster, and inside the old bracket unchanged bit for bit; (2) the bracket grew on the coarse
  120-node integral, ~0.2% high near a cold edge, so it could stop short of the root (a spurious "no chemical potential"
  at n_e ~ 10⁶⁶): it grows on the accurate one; (3) `mainseq.js` `integrate` treats an `electronPressure:` throw inside a
  trial step as a failed (non-finite) step, since Newton's trials reach n_e ~ 10³⁰⁶ at T ~ 10⁻²²⁰ K; any other error still
  throws. The pre-audit code (27f7145cc) starts G 10⁻¹⁴ s 1.6 in minutes; so does this.
  **F02's sandbox trials (2026-12-05), lives at fixed central hydrogen against the v3 tracks:** G 10⁻¹⁴ s 1.6 +2.1% (Xc 0.5)
  → +2.6% (0.1), L −2.5 to −3.2%; helium-3 stars G 10⁻¹⁴ s 1.75 +1.9 / +10.9 / +18.2% and G 10⁻¹⁷ s 1.85 +5.0 / +9.1 /
  +15.9 / +23.2% at Xc 0.5 / 0.25 / 0.1 / 0.01, L −4 to −5%. Past the 2% bar everywhere, so **evolve4-30** (PI, 2026-12-05:
  "Yes queue the ledoux") reruns all 61 4D Ledoux ladder stars, `tag=f02` (files `-eg-ld0.02-tf02`), 16 groups
  (`final-ladder.mjs … tag=f02 noours`; ours untouched by F01/F02). The Schwarzschild column is not rerun (PI's call:
  rerun as a second wave, or keep labelled as the old code). Gate 3's panel (Astra: five cases, grid / step / mixing
  threshold varied independently) is not in it and needs a grid option first. **Leg 1 (run 47475626726, 330 min):** 10 of
  61 finished, none stopped, books ≤ 2.5% (one 1-model run, G 10⁻¹⁷ s 1.8 4.0, at 9.8%); group ev30-06 lost its runner
  and wrote nothing (G 10⁻¹⁷ s 1.65 at 1.25 / 1.6 / 2 / 2.5). Whole lives against v3: G 10⁻¹⁴ s 1.6 17.42 Gyr (+2.5%),
  s 1.65 31.96 (+9.4%); G 10⁻¹⁷ s 1.7 0.823 / 1.25 / 1.6 / 2.0 +11.6 / +5.8 / +2.5 / +1.1%, s 1.8 2.5 / 4.0 +7.4 / +2.2%;
  G 10⁻²⁰ s 1.7 +4.3%. At Xc 0.1 the unfinished helium-3 stars run +14 to +27% (G 10⁻¹¹ s 1.65 +26.9%); every s 1.5152 /
  1.55 star is within ±1.3% at Xc 0.5. So F02 lengthens the late main sequence most where the helium-3 shell and the
  convective core meet, and least near ours and at high mass. **evolve4-30b** requeues the 51 unfinished
  (`requeue.mjs … lost=ev30-06`: a lost group's stars start fresh instead of erroring). **Leg b (run 47507546718):** all
  13 groups ran; 25 of 61 finished, none stopped; books ≤ 3.2% except G 10⁻¹⁷ s 1.7 2.5 (two models at 12.3% near Xc
  0.015, recovered to 0.03%). New whole lives against v3: G 10⁻¹¹ s 1.6 +7.0%, s 1.65 +26.4% (43.33 Gyr); G 10⁻¹⁴ s 1.75
  / 1.8 / 1.85 +20.5 / +22.0 / +22.6%; G 10⁻¹⁷ s 1.75 0.82 +15.9%, s 1.8 1.25 / 1.6 / 2.0 +14.8 / +12.0 / +9.5%, s 1.85
  +20.0%, s 1.7 2.0 / 4.0 +1.1 / −0.3%; G 10⁻²⁰ s 1.75 / 1.8 / 1.85 +10.8 / +14.9 / +17.2%. So the helium-3 stars live
  10–26% longer under F02, and the ages and fates that rest on them move by that much. **evolve4-30c** requeues the 36
  unfinished (9 groups). **Leg c (run 47539335354):** all 9 groups ran; 41 of 61 finished. The four 4D stops of v3
  recur at the same central hydrogen, so they are not EOS artefacts: G 10⁻¹¹ / 10⁻¹⁴ s 1.5152 "no solution past Xc
  0.375" (v3 0.378 / 0.373), G 10⁻¹¹ / 10⁻¹⁴ s 1.55 the books stop at Xc 0.106 / 0.099 (v3 0.106 / 0.097); their ages to
  the stop move +5.0 / −5.5 / −0.6 / −1.0%. The G 10⁻¹⁷ / 10⁻²⁰ s 1.5152 stars have reached Xc ~0.375 too, where Xc
  wanders by ±0.005 over the leg (a core mixing back hydrogen), so they may stop there as v3's 0.78 did. New whole lives:
  G 10⁻¹¹ s 1.8 / 1.85 +29.3 / +27.8%, G 10⁻¹⁷ s 1.8 0.82 +18.3%, s 1.65 0.90 +3.2%; every s 1.55–1.65 star from 1.6 up
  and G 10⁻²⁰ s 1.65 within ±0.8%. **evolve4-30d** requeues the 20 unfinished. **Leg d (run 47573676484):** 49 of 61
  finished; the 8 new ones (G 10⁻¹⁷ s 1.55–1.65 at 1.25–4, G 10⁻²⁰ s 1.6) within −0.8 to +1.1% of v3, and v3's stops at
  G 10⁻¹⁷ s 1.5152 2.5 (Xc 0.0678) and s 1.55 2.5 (0.0541) recur to four figures. The G 10⁻¹⁷ / 10⁻²⁰ s 1.5152 stars got
  past Xc 0.375 (now 0.07–0.31), except 0.78, crawling at 0.371 where v3 stopped (0.3705) on steps now ~0.5 Gyr; G 10⁻¹⁷
  s 1.55 1.25 had a core-mixing episode (Xc 0.039 → 0.085) and is burning down again. Slow stars make ~40–250 models a
  leg. **evolve4-30e** requeues the last 12 (3 groups). **Leg e (run 47604940309):** 57 of 61 finished, 8 new, all within
  −0.8% of v3 bar one; v3's stops at G 10⁻¹⁷ s 1.5152 1.25 / 2.0 and G 10⁻²⁰ s 1.55 recur (Xc 0.2432 / 0.0677 / 0.0368),
  G 10⁻²⁰ s 1.5152 again reaches tmax 200 Gyr. One new stop: G 10⁻¹⁷ s 1.55 2.0, "no solution past Xc 0.0323" at 1.585 Gyr
  (v3 finished at 1.638, so −3.3% and a lower bound). G 10⁻¹⁷ s 1.5152 0.78's checkpoint no longer re-solves (resume
  stalls, residual 1.3 × 10⁻²): a stop at Xc 0.3706, 113.33 Gyr, as v3's 0.3705 — `skip=` from here on. **evolve4-30f**
  runs the last 3 (G 10⁻¹⁷ s 1.5152 1.0 / 1.6 at Xc 0.245 / 0.121, s 1.55 0.97 at 0.007). **Leg f (run 47634310882):**
  59 of 61 settled (the 0.78 skip counted as a stop): s 1.5152 1.6 stops at Xc 0.0689 as v3 did (3.863 Gyr, −0.7%), s 1.55
  0.97 finishes at 50.543 Gyr (−0.7%). **evolve4-30g** runs the last, G 10⁻¹⁷ s 1.5152 1.0 (Xc 0.174 at 39.50 Gyr, ~0.07
  a leg; v3 stopped at 0.0241, 42.83 Gyr). **The collectors, fixed before the f02 regeneration (2026-12-06):** F06's
  `runset.mjs` silently dropped every checkpoint (evolve.mjs writes none of the run's metadata into it: `{S, t, dtLast, p,
  at, …, track, profiles}`), so a cut run vanished and a checkpoint further than its finished file lost to it; a checkpoint
  now takes its finished twin's metadata (bar `stopped`), or its file name's. `stuck=G/s/m,…` (ages4, ash4, yields4 via
  runSet) makes a checkpoint that no longer re-solves a stop (`cut` is false; `stopped` says so). `ages4.mjs` had lost its
  `runs` argument in F06 (a ReferenceError on every run); restored. `ash4.mjs` and `bracket4.mjs` read through runSet (the
  old `-lp`-name filter needed hand-renamed folders); bracket4 takes one column a folder, ours' OPAL runs by name
  (Ledoux by `-ld`), and `scan=keep` carries the committed scan. Check: on the v3 / v2 / production folders as atom4-data
  holds them (ours' Schwarzschild is `-tv2k`; `-tv2` ours stopped at 1 Myr), ages4, ash4 and bracket4 reproduce the committed
  files byte for byte. Selftest: a bare checkpoint alone and beside a shorter finished twin. `metals4.mjs` likewise (runSet;
  it now picks gravity.json's Sun analogues itself, where earlier runs relied on an analogues-only folder; byte for byte).
  **The f02 regeneration (PI, 2026-12-06: "Pursue it! I'm on board").** Staged in scratch with no renaming: the Ledoux
  column's `-tf02` 4D files plus ours' `-tv3` OPAL set (ours untouched by F01/F02). `ages4.mjs <dir> stuck=1e-17/1.55/2.5,
  1e-17/1.5152/0.7812`, `ash4.mjs` (same), `metals4.mjs`, figures, `build.mjs`, `genpages.py`, and `starcut.mjs aged <dir>
  -X0.7068-Z0.0143-opal-a1.61-s1e6-eg-ld0.02-tv3` on a folder where each checkpoint-only run is written as a finished-like
  file (metadata by runSet's rules, M_Ch from a same-G sibling: it depends on G alone). Moved (ledger stage `audit`):
  analogues halve in 9.6–147 Gyr (was 9.1–148), held ash past helium at s ≤ 1.55 7–27% (was 7–28%), metals4's factors in
  the fourth figure (the zero-age gas is H and ⁴He, which the old gas counted right). **Not regenerated:** bracket4
  stays on the v3 / v2 pair, since across codes every helium-3 star reads 15–29% *longer* on Ledoux than Schwarzschild
  (no edge does that; it is F02); `figures/ages.mjs` now draws a Schwarzschild diamond only where bracket4's own pair
  differs by > 2% (12 stars; across codes it drew 24). yields4 / abund4 / galaxy4 / gen2 stay as computed (the explosion
  chain is blocked by F01; gen 2's ladders ran on the pre-F02 gas). The paper's notice, the status page, section 4 (a
  caveat on the edge comparison) and the audit sheet's F02 entry say so. **Leg g (run 47667555880):** G 10⁻¹⁷ s 1.5152
  1.0 still burns, Xc 0.174 → 0.112 at 41.09 Gyr (v3 stopped at 0.0241, 42.83), 0.4–0.6% younger than v3 at fixed Xc
  (0.5 → 0.112). **evolve4-31** (queued 2026-12-06 21:35Z, 17 groups, 62 commands): the Schwarzschild column on the
  audited gas, the 61 commands of evolve4-30 without `ledoux=0.02`, `tag=f02s` (ev31-00 … 15), plus that last Ledoux star
  carried on (ev31-16); then bracket4 from f02 / f02s and the ledger's bracketMoved, and a small refresh of ages4 / ash4 /
  `star/aged.js` once the Ledoux star lands. **evolve4-31 leg 1 (run 47703863957, collected 2026-12-07 03:25Z):**
  all 17 groups ran; 2 of 61 f02s ended (G 10⁻¹⁷ s 1.5152 0.25 / 0.5 at the 200 Gyr limit), none stopped. Books ≤ 3.4%
  but for core-regrowth excursions: G 10⁻¹⁴ s 1.65 63% (a 4-model run, under the 10-model bar), G 10⁻¹⁷ s 1.7 2.0 9.7%,
  s 1.55 2.0 9.2%, s 1.65 1.25 8.7%. Against v2 at fixed Xc (`$S/cmp31.mjs`), F02 moves the Schwarzschild column as it
  moved Ledoux: the helium-3 stars (s ≥ 1.7, and s 1.65 at low mass) +3–7% at Xc 0.5, +8–12% at 0.25, +14–38% at 0.1,
  +24% at 0.01; s ≤ 1.6 within ±1% at Xc 0.5 from 1 M_Ch up (G 10⁻¹¹ / 10⁻¹⁴ s 1.6 +2–5%). v2's G 10⁻¹⁷ s 1.65 2.0 stop
  (the runaway regrowth, Xc 0.365) is passed: f02s is at Xc 0.488. The last Ledoux star (G 10⁻¹⁷ s 1.5152 1.0, ev31-16)
  burns radiatively at Xc 0.0253, 42.45 Gyr, just short of v3's stop (0.0241 at 42.83), −0.8% in age at
  fixed Xc 0.1–0.026; 114 models a leg. **evolve4-31b:** the 59 unfinished f02s + that star (16 groups). **Leg b (run 47741946098, collected 2026-12-07 09:20Z):** 19 more f02s
  ended (21 of 61), none stopped; books excursions where cores regrow, up to 476% / 595% in single models at G 10⁻¹⁷ s 1.65
  1.25 / 1.6 (v2's reached 3039%), none a 10-model run. Whole lives against v2: the helium-3 stars +9 to +29% (G 10⁻¹¹ s 1.8
  +29.4%, G 10⁻¹⁴ s 1.75–1.85 +21–23%, G 10⁻¹⁷ s 1.75–1.85 0.82 +16–20%, s 1.8 1.25 → 4.0 +14.8 → +3.4%, G 10⁻²⁰ s 1.75–1.85
  +11–17%), the high-mass s 1.7 4.0 −0.7%; s ≤ 1.6 within ±1% where compared, as on Ledoux. **The last Ledoux star stopped**
  ("no solution past Xc 0.0245", 42.47 Gyr; v3 0.0241 at 42.83), so **all twelve of v3's 4D stops recur** on the audited gas
  and the f02 Ledoux column is complete. Refreshed from it (`$R/LF`, the star's finished file in place of its checkpoint):
  ages4 (the star now a stop; the analogue range unmoved), ash4, metals4 (unchanged), figure 3, build.mjs (section 4 and
  the status page: "five" s 1.5152 ladder stops, was four), the ledger's audit stage (held: all twelve recur), the audit
  sheet's F02 entry, starcut aged. **evolve4-31c:** the 41 unfinished f02s (11 groups). **Leg c (run 47788767102, collected 2026-12-07
  15:15Z):** 31 of 61 f02s ended, none stopped; single-model books excursions up to 1584% (G 10⁻¹⁴ s 1.55), 1169% (G 10⁻¹¹
  s 1.5152), 776% (G 10⁻¹¹ s 1.55), never a 10-model run. New whole lives against v2: G 10⁻¹¹ s 1.65 / 1.85 +25.3 / +27.9%;
  G 10⁻¹⁴ s 1.65 +1.9% (v2's late regrowth had lengthened it); G 10⁻¹⁷ s 1.7 1.25–2.5 +1.9 to +4.4%, s 1.55 4.0 / s 1.6 2.5
  −0.8 / −0.7%, s 1.65 2.5 −6.8%; G 10⁻²⁰ s 1.65 +0.3%. **evolve4-31d:** the 30 unfinished. **Leg d (run 47851167790, collected 2026-12-07 21:10Z):**
  40 of 61 f02s ended, none stopped (books excursions to 1708% in single models, no 10-model run). **v2's runaway at G 10⁻¹⁷
  s 1.65 2.0 M_Ch (the Schwarzschild regrowth that stopped it at Xc 0.365, the reason Ledoux was adopted) does not recur
  on the audited gas: f02s runs to exhaustion at 1.681 Gyr** (v2's stop at 1.061). New whole lives against v2: G 10⁻¹¹
  s 1.6 +7.1%, G 10⁻¹⁷ s 1.65 0.90 / 1.25 / 1.6 +7.2 / +12.2 / +6.2%, s 1.6 0.92–2.0 and G 10⁻²⁰ s 1.6 −0.1 to −0.7%.
  The s 1.5152 analogues are at v2's stop points (G 10⁻¹⁴ Xc 0.374, v2 0.3725; G 10⁻¹⁷ 0.78 at 0.371, where Ledoux stopped)
  and crawl (~100 models a leg). **evolve4-31e:** the 21 unfinished. **Leg e (run 47919116168, collected 2026-12-08 03:05Z):** 45 of
  61 f02s ended, none stopped. **Group ev31e-00 lost its runner at 78 min** ("lost communication with the server", as
  ev30-06 did; its log is gone), so its four s 1.5152 stars (G 10⁻¹¹ 0.437, G 10⁻¹⁴ 0.487, G 10⁻¹⁷ 1.0 / 1.25) got nothing this
  leg and resume from their earlier checkpoints. New whole lives against v2: G 10⁻¹⁴ s 1.6 +2.8%; G 10⁻¹⁷ s 1.55 1.25, s 1.6
  / 1.65 4.0 −0.6 / −1.0 / −1.1%; G 10⁻²⁰ s 1.5152 to the 200 Gyr limit at Xc 0.291 (v2 0.294). **evolve4-31f:** the 16
  unfinished, dealt one heavy s 1.5152 star a group (4 groups). **Leg f (run 47975570885, collected 2026-12-08 09:00Z):** all 4 groups ran;
  53 of 61 f02s settled. **Three of v2's stops recur:** G 10⁻¹¹ s 1.5152 "no solution past Xc 0.3115" (v2 0.3126; age to the stop
  −1.5%), G 10⁻¹⁴ s 1.5152 at Xc 0.3738 (v2 0.3725; −4.9%), and G 10⁻²⁰ s 1.55, whose checkpoint (Xc 0.044, 80.61 Gyr; v2
  stopped at 0.047) no longer re-solves (the command errors after ~2 min, two legs running): `skip=` from here on. New whole
  lives against v2, all near our strength: G 10⁻¹⁷ s 1.5152 2.0 / 2.5, s 1.55 0.97 / 2.0 / 2.5, s 1.6 1.25 −0.5 to −1.1%.
  **evolve4-31g:** the last 7 (G 10⁻¹⁷ s 1.5152 0.78 / 1.0 / 1.25 / 1.6 at Xc 0.24 / 0.24 / 0.19 / 0.02, s 1.55 1.6 at 0.006,
  G 10⁻¹¹ / 10⁻¹⁴ s 1.55 at 0.070 / 0.157), 4 groups. **Leg g (run 48024468721, collected 2026-12-08 14:50Z):** all 4 groups
  ran; 55 of 61 ended. G 10⁻¹⁷ s 1.5152 1.6 and s 1.55 1.6 finished, −0.7% each against v2. The 5 still burning are all
  helium-3 stars whose Ledoux tracks stop, so none can enter the bracket's comparison: G 10⁻¹⁷ s 1.5152 1.0 (Xc 0.165, past
  nothing yet: v2 stopped at 0.055), 0.78 (0.237, crawling: 34 models a leg; v2 stopped at 0.175), 1.25 (Xc wandered
  0.18 → 0.23 → 0.20; v2 finished), G 10⁻¹¹ s 1.55 (wandering 0.08–0.10; v2 cut at 0.087), G 10⁻¹⁴ s 1.55 (0.157 → 0.066).
  **evolve4-31h:** those 5, one a group. **The bracket rebuilt on the audited gas (2026-12-08)** from f02 / f02s meanwhile
  (these 5 enter as lower bounds; they stop on Ledoux, so none is compared): `bracket4.mjs ledoux=$R/LF schwarzschild=$R/SW2
  production=$R/PR scan=keep stuck=1e-17/1.55/2.5,1e-17/1.5152/0.7812 stuckS=1e-20/1.55/2.279535952` (`stuckS=` new: a run
  stuck on one criterion can still be burning on the other; SW2 = d31's f02s files + ours' tv2k). 45 compared, 27 within 2%,
  18 moved (as before: in G 10⁻¹⁷ s 1.65 1.6 / 2.0, out s 1.65 2.5 / s 1.7 0.82), the largest −46% (was −50%); the cross-code
  artefact (helium-3 stars longer on Ledoux) is gone, the largest vs +0.02%. v2's runaway at s 1.65 2.0 does not recur, so
  the text and its gate say it finishes both ways, 9% shorter on Ledoux. Against production the stars at s ≥ 1.8 now come
  out 2–9% longer (their helium-3, F02), the rest 1–11% shorter: a new gate (`bProdHe*`) holds that only s ≥ 1.8 outlive
  production. Removed: the §4 caveat, the status notice's and audit F02's "being rerun", build.mjs NOTICE's; the ledger's
  final-stage bracketMoved becomes `then`, the audit stage carries it (`now` 18/45). Figure 3 redrawn (11 diamonds).
  **Leg h (run 48086752528, collected 2026-12-08 20:45Z), the last:** all 5 groups ran. **A fourth v2 stop recurs:** G 10⁻¹⁷
  s 1.5152 1.0 "no solution past Xc 0.0551" (v2 0.0550). Still burning when the rerun ended, and left as lower bounds (no more
  legs: all four stop on Ledoux, so none can be compared): G 10⁻¹⁷ s 1.5152 0.78 at Xc 0.176 (v2 stopped at 0.1746, so
  probably about to), 1.25 at 0.027 (v2 finished), G 10⁻¹¹ / 10⁻¹⁴ s 1.55 at 0.038 / 0.0077. bracket4 rebuilt with the
  same command: only these bounds moved; build, figure 3 and the pages unchanged; audit.md's F02 entry closed. The reading
  draft, status page and hub carry the notice; the audit sheet's "audit of 2026-12-03" section tracks each finding.
  **Side calculations after the audit (2026-12-08, sandbox, not in the paper).** (1) **The α scan** (PI: "yes scan it"): the
  electric force ×f enters the barrier only as Z₁Z₂e², so heavy's ignition (`nuclei.mjs heavy`: each ash element with
  itself, barrier-only, at our O + O pace at 2 GK, 4D geometry) at Z₁ → fZ₁; the ceiling (`burning.js maxCoreT`, the hottest
  a hydrostatic core below M_Ch gets: 0.88 / 1.14 / 1.28 / 1.42 GK at μ_i 8 / 16 / 24 / 40 at 0.9999 M_Ch, G-free) has no α.
  Ignition GK at f = 1 / 0.8 / 0.6 / 0.5 / 0.4: element 6 1.10 / 0.80 / 0.52 / 0.40 / 0.28, 7 (darbon) 1.81 / 1.33 / 0.89 /
  0.69 / 0.50, 8 2.62 / 1.95 / 1.32 / 1.02 / 0.75, 9 3.65 / 2.75 / 1.89 / 1.48 / 1.09, 10 (pxygen) 4.77 / 3.61 / 2.51 / 1.98
  / 1.47, 12 7.45 / 5.72 / 4.04 / 3.23 / 2.44, 14 10.6 / 8.2 / 5.9 / 4.7 / 3.6 (≈ f^1.2–1.3, not f²: the target rate is held).
  Lit below M_Ch today: elements 4–6 (cores ≥ 0.59 / 0.89 / 0.99 M_Ch); darbon from f ≈ 0.7, element 8 from 0.5, element 9
  from 0.4; pxygen-20 needs f ≈ 0.33, element 14 ≈ 0.15–0.2. So the s ≤ 1.55 ash (elements 9–14) lights only at a third of
  our α or less; the s 1.65–1.7 ash (elements 6–8, darbon leading) from 0.5–0.7. Whether a lit core runs away is not
  computed. The trusted drop (MN s 1.5152 b 1.4) with a_c ×f: f = 1 reproduces A 274 (stable charge 120), the stable line's
  most bound A 387 (43.0 MeV/n), fission from Z 243; at 0.7 / 0.5 / 0.4 the N = Z peak is A 392 / 549 / 686 (stable charge
  173 / 244 / 307), fission from Z 339 / 465 / 574. Not touched: the strong window, p + p, the first minutes, opacity, the
  star model (each moves with α). (2) **Abundances with no explosions** (the F01 floor): `yields4.mjs` with every core that
  reaches M_Ch kept whole (envelope + w of the core's ash back, as a dead star), on the f02 Ledoux tracks, middle choice
  (α 2.35, g 1.25, w 3%, 10 Gyr): p 0.0020 (s 1.5152), 0.0022 (1.55), 0.0017 (1.6), 0.0015 (1.65), 2 × 10⁻⁴ (1.7), 10⁻⁵ (1.8),
  ≈ 10× higher at w 30%; with explosions (f02) 0.074 / 0.078 / 0.034 / 0.029 / 0.003 / 3 × 10⁻⁴ (v3 0.074 / 0.083: F02 barely
  moves p). The floor's metals are light ash: at s ≤ 1.55 pxygen 19–20%, gluorine 18–20%, oeon 17%, oitrogen 16%, todium
  14%, nagnesium 8–9%, element 8 2–7%; at 1.65 element 8 40%, darbon 38%, element 6 15%. No band, no rock row.
  **The ending model, rung 1 (PI, 2026-12-09: "We need it, so let's get after it").** `fusion/tools/collapse4.mjs track
  Z=<list> out=<f>` (minutes a Z; run the Zs in parallel) and `merge <files> yields=<yields4-format json>` →
  **generated** `papers/p2/data/collapse4.json` (sandbox; not in the paper yet). A core of m × M_Ch contracting on burning.js's
  hot track (the gas polytrope, P_c = n_i kT + P_e(n_e, T) on the F01-corrected electrons): below the limit its hottest
  state is ~1.2–1.4 GK (ash never lights); **past it there is no hottest state, and every ash lights on the rising branch**
  (σ = d ln T/d ln ρ along the family 0.08–0.25 at all 63 points, elements 6–14 × m 1.0005–3; stable needs 0 < σ < 2/d,
  since the ions' entropy changes by (d/2 − 1/σ) d ln T). So **no 4D core ignites in a flash**: past the limit the burning
  is thermostatted, as in our massive stars' cores, however degenerate (E_F/kT 1–30 at m 1.03–3; the thermal ions carry
  1–14% of the central pressure). The ignition density runs away as m → 1⁺ (pxygen: p_F 11 m_ec at m 1.1, 63 at 1.01,
  1084 at 1.0005; binding 1.2 / 6.4 / 109 MeV a nucleon), so cores barely past the limit reach the electrons' capture
  thresholds first (the network's odd-odd N = Z nuclei: 5–12 MeV at s 1.5152–1.55, to 15 at 1.65). The census (the f02
  tracks' processed cores, scratch `y-ex.json`): already past the limit at the end of hydrogen (g = 1): s 1.5152 2.0 / 2.5
  (1.17 / 1.46 M_Ch), s 1.55 2.0 / 2.5 / 4.0 (1.24 / 1.54 / 2.60), s 1.6 2.5 / 4.0, s 1.65 2.5 / 4.0, s 1.7 4.0, s 1.8 2.5 /
  4.0; their centres then are E_F/kT 0.4–1, so they cross hot. Crossing only by growth (g 1.25–1.5): s 1.5152 / 1.55 1.6,
  s 1.6–1.65 2.0, s 1.7 2.5, s 1.8 1.6 / 2.0; whether they cross hot or after going degenerate is the open part of rung 2.
  **Consequence:** the old chain's ending (ignition at the limit, a degenerate flash burning 97–100% to the band) has no
  counterpart: a 4D core past the limit burns its ash stage by stage and ends, out of fuel, in a collapse, the analogue
  of our core collapse, not of our thermonuclear supernovae. Scale (gas polytrope, crude): collapse to the drop's
  saturation density (0.191 fm⁻⁴, 3.2 × 10³² kg/m⁴) releases ~80–175 MeV a nucleon of the core (m 1.03–3), against 43
  to undo the band (ours ~100–200 against 8.8). Next: rung 2, the stage sequence each core climbs (fusion only:
  photodisintegration needs kT ~ S/30 ≈ 3–10 MeV in 4D, so no silicon-burning-style quasi-equilibrium below ~30 GK)
  against captures and neutrino losses, which sets what the core is made of when it falls; rung 3, the collapse itself
  (4D nuclear matter: the drop's symmetry term a_a 84 MeV, ours ~23, makes neutronization dear) and whether anything is
  thrown off.
  **The ending model, rung 2 (PI, 2026-12-10: "keep pressing on, who knows where we end up").** `fusion/tools/climb4.mjs
  m=<m> [Z0=10 A0=20] [edge=B|A] [kappa=34] out=<f>` (minutes a core; its header states the model) and `merge=<files>` →
  **generated** `papers/p2/data/climb4.json` (sandbox; not in the paper yet); `check` holds its electrons (Fermi–Dirac with
  pairs) to burning.js and its shedding to heavy's rows. A core of m × M_Ch climbs the hot track with the ash fusing with
  itself stage by stage (heavy's ignition and `shed`), 4D light, pairs, NSE on the trusted drop once kT·κ reaches the
  cheapest separation energy (κ 34 from our ²⁸Si), captures at two edges (A none; B weak equilibrium on the drop's
  thresholds, a capture plateau holding n_e). **Stability: pinned 4D gravity needs Γ1 > 5/4, and relativistic electrons,
  pairs and light sit at exactly 5/4,** so only the ions hold a margin; Γ1 averaged ∫Γ1 P dV/∫P dV with each shell on the
  centre's adiabat in its own stage. **Result, 23 runs (m 1.01–3, Z0 8 / 10, both edges, κ 25 / 34 / 45): every core
  collapses.** From pxygen-20: 10 → 16-33 at ~4.8 GK (10 MeV/n), → 27-56 at ~14 GK, NSE at 15–19 GK; equilibrium turns
  the core into the band (edge B: A 384–405, Z 160–165, on the drop's stable line; edge A: A ~290, Z ~140; free nucleons
  ≤ 0.1%), leaving ~0.5% of the pressure in ions, and the average falls under 5/4: edge B at ρ 9 × 10²⁵–4.5 × 10²⁶ kg/m⁴,
  T 27–33 GK, Y_e 0.41 (m ≥ 1.03); edge A at 1.3 × 10²⁵–5 × 10²⁸, 20–38 GK, Y_e 0.48. Just past the limit on edge B the
  collapse comes first by capture: m 1.01 from Z0 10 at 8.7 GK with the core on pxygen's 11.42 MeV plateau and element 16
  at the centre; m 1.03 / 1.1 from Z0 8 at 9–10 GK on element 20. κ 25 / 45 moves the collapse density ×1.3 / ×0.56. Radiation
  carries up to ~28% of the pressure and pairs ~7% at m 2–3. **So the 4D core's end is our massive stars' core collapse,
  through a quasi-equilibrium of the band, not a thermonuclear flash.** **A caveat found after (2026-12-10):** m is in
  burning.js `chandraMass`'s units, the gas-polytrope estimate (index d/2) that the whole programme (mainseq, yields4,
  nuclei.mjs, collapse4) uses; the cold limit, the index-d polytrope (gscale.js `chandrasekhar`, ours 1.457 M☉), is ×1.50
  of it in 4D (×1.48 ours). The collapse criterion (Γ1 under 5/4) doesn't depend on it, but which cores reach that far does:
  rung 1's "past the limit" census is in the estimate's units, and a core between 1 and 1.5 of them may in a proper
  structure find a hottest state and cool as a dwarf. **Settled the same day, rung 1b:** `fusion/tools/hottest4.mjs <d> Z= A=
  lr= lt= out=` (an isentropic core of one ash in hydrostatic equilibrium by Hachisu's SCF, M(ρc, Tc) on a grid, ≈4 s a 4D
  point; `tracks`, and `merge` → **generated** `papers/p2/data/hottest4.json`). The cold limit comes out **1.52 of the
  estimate in 4D (1.505 ours**; gscale.js's 1.50 / 1.48 are in proton masses, the grids in m_u; the cold sequences level
  off there). Ours as the check: a core of ~1.05–1.1 M☉ peaks near 1 GK, where carbon lights, as stellar models' ~1.05.
  **Every 4D core below the limit has a hottest state, and none passes ~2.4 GK:** A 20 ash 0.71 GK at m 1, 1.03 at 1.2,
  1.55 at 1.4, 2.06 at 1.5, 2.30 at 1.525; heavier ions run a little hotter (just under the limit 1.98 / 2.17 / 2.30 /
  2.40 GK for A 12 / 16 / 20 / 24). Against heavy's ignition: element 6 (1.10 GK) lights from m ≈ 1.3, darbon (1.81)
  only within ~1% of the limit, **element 8 and everything heavier (≥ 2.62 GK, all the s ≤ 1.55 ash) never in a core that
  can stand.** So F01's conclusion holds with the ceiling raised (1.2–1.3 → ~2.3 GK), and rungs 1–2 hold past the limit,
  but the limit is 1.52 m, not 1: **only cores reaching ~1.52 of the estimate collapse.** The census (y-ex's processed
  cores × growth g 1 / 1.25 / 1.5) at that line: s 1.5152 2.5 M_Ch at g ≥ 1.25, 2.0 at g 1.5; s 1.55 4.0 always, 2.5 from
  g 1 (1.54, marginal), 2.0 at g ≥ 1.25 (marginal at 1.25); s 1.6–1.65 4.0 always, 2.5 at g ≥ 1.25; s 1.7 4.0 at
  g ≥ 1.25; s 1.8 4.0 at g ≥ 1.25, 2.5 at g 1.5. Rung 1's list (s 1.5152–1.8 from 2.0 M_Ch at g 1) was in the estimate's
  units and is superseded. Light-ash cores (elements 5–6, s ≥ 1.7–1.8) do light below the limit; what follows (a flash
  at ψ ~ 7–14, then a heavier-ash dwarf, as our ONe cores?) is open.
  **The ending model, rung 3 (2026-12-10): the remnant and the energy budget.** `fusion/tools/remnant4.mjs <d> out=<f>`
  (seconds; header states the model) and `merge <ours> <4d>` → **generated** `papers/p2/data/remnant4.json`. Cold
  catalysed matter: the drop's nuclei with drip and their own volume below, uniform β-matter from the book's MN matter
  scans above (4D: ρ0 0.1998 fm⁻⁴, E/A −89.8, K ~2900, S(ρ0) 117 MeV, Y_e 0.18 at ρ0; ours 0.19 fm⁻³, K 260, S 43), joined
  at a declared 0.5 ρ0 (the drop has no pressure balance with the gas there; 4D's uniform pressure turns positive only
  at 0.67 ρ0, where it joins); Newtonian / pinned hydrostatics by SCF. The crust grows huge, neutron-rich nuclei in 4D
  (the band A 388 at low density, A 726 Z 223 at 3 × 10⁻⁴ fm⁻⁴, the A 1600 cap by 0.02: a limit of the scan, its energy
  ~0). **A stable 4D remnant exists** (mass rising with central density from ~0.3 of the estimate; ρc 1.2–1.3 ρ0 at
  1.4–1.6, radius ~1.5 m at G 10⁻¹⁷; no relativity in the book, so no maximum mass; |W|/m_uc² ≈ 0.15, ours' size).
  **4D neutron-star matter is far less bound than what it collapses from:** e at ρ0 +5.7 MeV/n against the band's −42
  (ours +25 against iron's −8.3). **Budget at each world's cold limit (ours as the check, Newtonian, so its numbers are
  about half the textbook's):** the collapse releases 64 MeV/n ours, 97 in 4D; taking the infalling matter apart costs
  8.75 / 42.5 MeV/n to nucleons (×7.3 / ×2.3 of the release) and 1.67 / 24.3 to helium-4 (×38 / ×4.0). The inner core
  M_Ch(Y_e) = m_lim (2Y_e)^((d+1)/(d−1)): ours at Y_e 0.30 0.54 of the estimate (0.52 M☉, the textbook's inner core);
  the outer core's dissociation takes 4.5–12% of the release ours, **12–36% in 4D** (trapped Y_e 0.41 → 0.18; 25% at
  0.30, against ours' 8.7%). **Verdict:** the prompt shock fails harder than ours (≈3× the share); whether neutrinos
  revive it is open (the 4D weak force's neutrino opacity is not computed); energetically an explosion is not excluded
  (the release is 2.3× even total dissociation). If they fail, the core and its ash go into the remnant and only the
  envelope returns (the F01 floor: p ~0.002 at s ≤ 1.55, light ash, no band); if they succeed, the inner ejecta
  recombine to the band at Y_e ~0.4 and shock-heated ash layers burn incompletely to elements ~16–30 (rung 2's stages),
  the first channel into the empty middle's lower edge.
  **The ending model, rung 4 (PI, 2026-12-11: "It's bearish the entire enterprise if we cannot reach explosion, but this
  calculation might show a path to push weak force toward a more interesting world"): neutrinos, with the 4D weak force a
  dial.** `fusion/tools/neutrino4.mjs [gx=…] [fE= fhot= rg= rs= mdot3= r04= sat= free=]` (seconds; header states the model)
  and `scan` → **generated** `papers/p2/data/neutrino4.json` (sandbox; not in the paper). Reads remnant4.json. Cross
  sections in d dimensions from weak.js's G (absorption G²|M|²Ω_d p^(d−2)E/(2π)^(d−1), ours' textbook pE/π; free-nucleon
  and coherent scattering with a form factor); trapping along the catalysed infall (t_diff > t_dyn, Y_L the Y_e there, so
  resolved only to remnant4.json's thinned rows: r04 moves nothing); after bounce an accretion luminosity ¼GMṀ/R_ν through
  a neutrinosphere at 3 × the cold remnant's radius, **Ṁ calibrated once so ours accretes 0.3 M☉/s and carried to 4D**
  (ours then: τ_gain 0.096, the textbook ~0.1; T_ν 2.7, ⟨E⟩ 8.6 MeV; L 6 × 10⁴⁴ W, under the real ~4 × 10⁴⁵, accretion
  only). **The gain layer's free nucleons:** post-shock equilibrium among nucleons, helium-4 and the infalling heavy nucleus
  at e = GMm_u/r: ours all nucleons at ~2.3 MeV (the textbook), **4D only ~0.3** (taking the band apart costs 42.5 MeV/n,
  1.9× the free-fall energy at the shock; ours 0.6×), and only free nucleons absorb. Figure X = absorbed power per nucleon ×
  t_adv / GMm_u/r_g (Janka's t_adv/t_heat on this recipe), quoted against ours. **Result: at the default G4X 5.20 a 4D core
  heats 0.15 of ours** (prompt-shock dissociation share 18.7% vs ours' 7.9%, Y_L 0.36, ⟨E_ν⟩ 21 MeV); **it matches ours at
  G4X 5.67** (5.29–6.02 with each choice moved alone: fhot 2–4 the widest, then fE, Ṁ; without the free-nucleon cut 5.38),
  ×3.5 at 6, ×7–11 from 6.25 (the layer opaque, τ > 1, where the thin-layer picture fails). Raising G4X also traps earlier
  (Y_L 0.39–0.40, the dissociation share 14–15% at 6–6.5, still twice ours'). **Upstream at G4X 5.7–6.5** (weak.js; windows.json):
  neutron life 29 / 6 / 0.6 min (default 4.2 h, ours 15.8 min), freeze-out neutron fraction 1% / 0.1% / 2 × 10⁻⁶ (default
  6.5%), so the first minutes leave even less helium; the Sun-paced core at s 1.5152 still climbs past helium (16.3 MK at
  6, 13.0 at 6.5, helium at 7), but **s 1.55 ends as helium from G4X ≈ 6 and s ≥ 1.6 from 5.5**: the weak dial up narrows
  the strong window to s ≈ 1.50–1.53. So a 4D world with a weak force 3–20× the default (G4X 5.7–6.5) is as near a
  neutrino-driven explosion as ours, at the strong strength the programme already uses, and the default is ~6× short.
  Not modelled: hydrodynamics (convection, SASI), the core's diffusion luminosity, ν̄_e and heavy flavours, absorption on
  nuclei, the lepton fraction's evolution after trapping, and the stellar ladder at a new G4X (lives, cores, rung 1–3 at
  that weak force).
  **Rung 4 corrected (2026-12-24; ledger `papers/p3/provenance.json` stage `c3units`): the crossings above and below are
  wrong.** neutrino4.mjs read G as SI, so its "10⁻¹⁷" was gravity 1.5 × 10¹⁰ too strong. `p.G` is now times ours, as
  everywhere else; **remnant4.mjs's and hottest4.mjs's `G=` stay SI** (only radii and kilograms carry it: a remnant at the
  default is ~3.8 km, not 1.5 m; paper 4 reads only G-free fields, so it and v1 stand). Thin-layer crossings: 3.76 / 3.97 /
  5.76 at s 1.4002 / 1.5152 / 1.8909, G 10⁻¹⁷, + log₁₀(G/10⁻¹⁷)/6. Past the crossing the layer turns opaque (depth 64 at the
  default world) and the thin-layer figure means nothing, so `settle` / `heatWindow` move the neutrinosphere out to a
  layer depth of 0.25 / 0.5 / 1; farther out no nucleons are freed and the heating dies. **Heating as ours is a window**
  (neutrino4.json `windows`; s 1.5152: none / G4X 3.97–4.21 / 3.97–4.53; s 1.89 none), *up* a sixth of a decade per decade of
  stronger G: the default world is too opaque, so stronger gravity or a weaker weak force helps. `scan` ~2.5 min.
  **The candidate worlds (PLAN.md deliverable 3):** `fusion/tools/candidates4.mjs burn <s> <gx> <out>` (10–90 s, four in
  parallel) and `merge` → `papers/p3/data/candidates4.json`. The registered A (G 10⁻²⁰) and B (G4X 5.7) fail; C (G4X 4.1:
  0.44 / 1.44 / 1.63 of ours, but the first minutes leave 37% hydrogen) and D (G 10⁻¹¹: 0.29 / 1.06 / 2.38, but a rock planet
  with air pulls 10 g) stand. Judging C3 at settled depths is a proposal for the PI: the registered thin-layer letter
  passes every world. No pick yet.
  **Over the strong force and gravity (same day; PI: "we have been ignoring neutrinos, but the universe doesn't").**
  `remnant4.mjs` takes `s=` (a strength with an MN matter scan and a b 1.4 drop: 1.4002, 1.5152, 1.8909; helium-4 from the
  same strength; `amax=` the crust's cap, 3200 at 1.8909) and remnant4.json now holds ours + all three 4D worlds (1.5152
  reproduces the old world byte for byte). The well is the same at all three (remnant ~1.5 m, W ≈ −135 MeV/n at the
  limit); the band's binding is not: to nucleons 30.7 / 42.5 / 89.3 MeV/n, the burden at the shock 1.34 / 1.87 / 3.88,
  free nucleons in the gain layer 0.70 / 0.32 / ~0. `neutrino4.mjs` takes `s=` and `G=` (R ∝ G^(−1/3), energies per
  nucleon G-free), and `scan` writes `grid` (s × G 10⁻¹¹–10⁻²³). **The crossing G4X is c(s) − log₁₀(G/10⁻¹⁷)/6, c = 5.46 /
  5.67 / 7.46**: weaker gravity buys weak strength (at G 10⁻²⁰ the default G₄ already heats as ours, ×1.15), a stronger
  strong force costs it. **The map layer:** `node four/papers/p2/figures/windows.mjs nu=<out.svg>` draws figure 1 with
  the crossing (G 10⁻¹⁷ thick, 10⁻¹⁴ / 10⁻²⁰ thin, computed at the three strengths and joined straight) → 
  `papers/p3/figures/nulayer.svg`; without `nu=` windows.svg is byte-identical. **A paper of its own (PI):** `papers/p3/`
  holds the outline (`OUTLINE.md`: cross sections in d dimensions, the first minutes, the stars' neutrino share, late
  neutrino cooling, trapping, heating, the map, and an inventory of where the programme leaves neutrinos out); no
  draft, build or index page yet. The inventory's largest gap: no thermal neutrino cooling anywhere (4D or ours), while
  4D's ignition rule ("our O + O pace at 2 GK") carries ours' neutrino balance over, and pair emission grows with G₄².
  **The 4D CNO loop (same day; PI: "If we have two windows that nearly overlap, my bet is there's a small choice we could
  make to crack it together").** The network already holds a CNO-shaped loop, 6-12 (p,γ) 7-13 (β⁺) 6-13 (p,γ) 7-14 (p,γ)
  8-15 (β⁺) 7-15, ours' ¹²C → … → ¹⁵N; it closes only if 7-15 + p → 6-12 + ⁴He is exothermic, and it isn't at any network
  strength (−7.7 MeV at s 1.5152, −13.7 at 1.55, −22.9 at 1.6), so the would-be catalysts climb on as ash (the climb past
  helium is the loop unrolled). Neutrinos can't open it (Q is a binding difference). (6-14 (p,α) 5-11 is open, +15 MeV, but
  6-14 is off the path: it β⁻-decays to 7-14.) `fusion/tools/cno4.mjs` → `papers/p3/data/cno4.json`: Q extrapolated below
  the network (linear / quadratic from the lowest strengths) opens the loop below s 1.470 / 1.466, and less ours' offset
  (the same ladder puts ours' ¹⁵N(p,α) at 10.07 MeV against 4.97 measured: 5.1 too open) below 1.441 / 1.431. **The
  other edge is the deuteron, not p + p:** p + p → d e⁺ν needs B_d > Δm + m_e (s ≥ 1.498, figure 1's shaded strip), but the
  deuteron is stable and pep (p + e⁻ + p → d ν) makes it from B_d > Δm − m_e: s ≥ 1.452 at our Δm = m_n − m_p 1.293. So on
  the raw ladder the windows already overlap (s 1.452–1.47, burning by pep); corrected by ours' offset they miss by ~0.01–0.02
  in s, and a neutron–proton mass difference of 1.1 / 0.9 MeV (ours 1.29; 4D's is carried, not computed: its
  electromagnetic share would differ under the lens vacuum) moves the pep edge to 1.441 / 1.430, inside the loop's
  window. Not computed: pep's rate near threshold (slow, so hotter cores), whether a first star makes its own catalysts by
  the climb, the network below s 1.5152, and the costs of a smaller Δm (a longer neutron life, more helium from the first
  minutes, shifted β⁺ endpoints). **The free-cluster bound fails ours' check one helium-4 up:** `nuclei.mjs qbound <d> <s>
  [K] k=3` gives ours ≤ −19.4 MeV (K 240) against +4.97 measured (the central-force model, no spin–orbit, underbinds ¹²C by
  9–14 MeV and binds compact four-cluster shapes, ¹⁵N and ¹⁶O, too well: 4α −158 against −128 measured at K 80 with
  screening), so its 4D ≤ −102 MeV decides nothing; it settled the ceryllium step only because ours' check passed there.
  **4D's own neutron–proton mass difference (same day; PI: "who knew god put all these little cheats in here").**
  `fusion/tools/nmass4.mjs [a=0.84]` (~30 s) → `papers/p3/data/nmass4.json` (reads cno4.json). The book keeps ours' α under
  the pinned 1/r, so Δm's electric part (the proton heavier; ours 0.76–1.00 MeV: Gasser–Leutwyler 1982, BMW 2015's lattice
  −1.00(16) QED / +2.52(30) QCD) moves only by geometry: ⟨1/r⟩·√⟨r²⟩ = √(d/2)Γ((d−1)/2)/Γ(d/2) for a Gaussian distance
  (1.382 / 1.253), a uniform ball by Monte Carlo (1.293 / 1.192). Quark Coulomb (E_C(p) − E_C(n) = ⅓αħc⟨1/r₁₂⟩, ⟨r₁₂²⟩ =
  3a²) gives ours 0.46 MeV, a classical cloud 0.84: they bracket the literature. 4D over ours: ×0.91 at the same charge
  radius, ×0.79 at the same confinement width per axis (×0.92 / ×0.80 for the ball). **So 4D's Δm is 1.33–1.51 MeV, a
  little above ours: the electric part pushes the wrong way and CNO is not a prediction.** On the raw ladder it needn't
  be (pep reaches the loop for Δm ≤ ~1.6); less ours' offset pep needs Δm ≤ 1.09 (linear) / 0.92 (quadratic), i.e. the
  carried quark-mass part ×0.74–0.88 of ours: **a choice of m_d − m_u 12–26% smaller.** Costs at G4X 5.197: neutron life
  20 h / 2.3 d / 7.9 d at Δm 1.1 / 1.0 / 0.9 (4.2 h at ours'), frozen neutron fraction 9–13% (6.5%; freeze-out T held);
  hydrogen needs Δm > m_e. Not modelled: the magnetic part, inelastic structure, what sets 4D's quark masses.
  **Δm as a fourth axis (2026-12-13; PI: "Strong, weak, grav, and dm … Does anything weird happen in a far corner of that
  map? And what is the full tail of implications").** `fusion/tools/dmmap4.mjs minutes clock=<t1> out=` (~3 min a clock),
  `burn s=<s> [ec=0|1] [gxs=] [dms=] [tpf=] [ecf=] out=` (~10–60 s a point; s 1.5152's climbing points are the slow ones) and
  `merge <files>` → **generated** `papers/p3/data/dmmap4.json`; figure `papers/p3/figures/dmmap.mjs` → `dmmap.svg` (three
  panels: (s, Δm), (G4X, Δm) at s 1.5152, the stars over s × Δm). `atom/js/weak.js` (`neutronLife`, `npRate`,
  `freezeOut`, `neutronFraction`) and `bbn.js` (`firstMinutes` `Qnp`, free neutrons left when Xn > ½) now take Δm;
  defaults unchanged (checked identical against HEAD). Δm < 0 is computed by the n ↔ p mirror (exact in a lepton-neutral
  bath), Δm = 0 at ±10⁻⁴. `burn` rebuilds every decay from the species' bindings by rates4's rules (held to the baked ones
  within 3%, else it throws) and scales p + p by its phase space plus **pep**, which the network leaves out (pep/pp at
  s 1.5152 5–27% over 10–25 MK; ≤ 1.7 × 10⁻³ from 1.55; ours' Sun-centre check 2.6 × 10⁻³ against the SSM's 2.4). The pace is
  the coolest T halving the hydrogen in 4.6 Gyr (log scan, then bisection). **Validated:** with `ec=0` at ours' Δm, all 56
  windows.json points reproduce their outcome, T within 2.5%. **Two gotchas found on the way:** (1) holding p + p by index
  into `M.reactions` breaks once the loop replaces the array (it scaled a different reaction from the second point on, and
  looked like chaos in the pace); hold it by identity. (2) at s 1.5152 nucleus 5-9's β⁺ endpoint is 0.097 MeV, closed by
  Δm 1.39; the baked network has no electron capture but ⁷Be's, so the decay vanished and the core jumped to 85–280 MK.
  `ec=1` (default) gives every β⁺ nucleus a plasma capture (⁷Be's in-core rate at its Q, scaled to ¹³N's |M|²).
  **Helium-3 is radioactive in the book's own masses (a gap at ours' Δm too):** nuc4.mjs puts the triton-like 1-3 above
  helium-3 by ours' 0.764 MeV × the 4D nucleus's smaller size, 0.912–1.065 MeV over s 1.5152–1.85, more than
  m_n − m_H (0.782), so ³He + e⁻ → ³H is open (atomic Q +0.13 to +0.28 MeV; +0.05 to +0.18 with nmass4's 4D geometry factor
  ×0.907), lives in a core 60–600 yr at the default G₄ (10⁴ yr on the geometric gap), and nothing in the network burns 1-3.
  With `ec=1` 1-3 + p → ⁴He is added at the network's d + p rate: **every baked "helium-3" point becomes helium at ours' Δm**
  (s 1.55–1.85, all G₄; cores 0–10% cooler), unchanged with the triton's burning ×10⁻⁴ or the capture ×10⁻⁶. So figure 1's
  helium-3 stranding (27 of 56 points) rests on a capture the network lacks; helium-3 is stable only for Δm > 1.42–1.58
  (1.34–1.48 geometric), which is where nmass4 puts 4D's own Δm. (Lives here are mean lives 1/λ; half-lives 40–410 yr.)
  **Fixed in the network (PI, 2026-12-13: "Yes very good").** `rates4.mjs` `extras()`: a plasma electron capture on every
  nucleus whose capture is open (atomic Q_EC = B_d − B − (m_n − m_p) + m_e > 0; ⁷Be's in-core rate at its Q × 10^(3.32−3.67),
  `kind: "ec"`, `added: true`) and 1-3 + p → ⁴He at the strength's own d + p rate; species `half` is now ln 2 / Σλ (⁷Be's had
  shown its β⁺ alone). **A full rebake can't be reproduced** (the strength scans' MN-capture-scan / MN-protonflow-scan files
  and the 4D helium-3 Monte Carlo files MN-he-4-<s>-none-3 were never archived; atom4-data's tmp/atom4-nuclei has the
  plusmore runs but not these), so `rates4.mjs amend` lays extras() on the committed data4.js (idempotent: added
  reactions dropped first) and stages4.mjs keeps the committed helium stage (`STAGES_KEEP_HE`). A full bake runs the
  same extras(). dmmap4.mjs drops `added` reactions and rebuilds its own (its ec=/tpf= knobs unchanged). windows4 on the
  amended network: 14 past helium / 42 helium / 0 helium-3 (was 14/15/27), cores 0–10% cooler, ours' point past helium
  (element 11, 18.4 MK). **The grid mass model can't be rebaked either**, so windows4 without ALT writes `altBefore` (the
  last comparison, on the network before the extras: 56/56 agree) instead of burnAlt; build.mjs reads it for nDisagree
  and the bound stage's checks. Paper 4: section 2's text (a "No helium-3 is left" paragraph, the methods' captures,
  the grid's status), figure 1 (legend shows only outcomes that occur), provenance stage `he3capture`, notices on
  section 3 and the status page; papers/p3/figures/nulayer.svg redrawn. **Not yet rerun on the new network:** eps4.json
  (the energy law), the lifetimes-1 sequences and lifetimes.json (section 3: its helium-3 analogues), and every evolve4
  track that held helium-3 (s ≥ 1.65; shell4.js reads data4.js live, so new runs get the capture). **Measured, not committed
  (sandbox eps4 on the amended network):** ε̄ rises ×3–5 below 10 MK at every strength (helium-3 now ends as helium-4:
  ~19 MeV a proton where it had stopped at ~5) and ×1.0–2.0 at 10–30 MK; t½ at fixed T, ρ falls to ×0.5–0.8 (each
  helium-3 takes one more proton). So the analogues, their lives and the ladders move at every s, most at s ≥ 1.65: the
  rerun is lifetimes-1 → lifetimes4/gravity, then the evolve4 ladders and the regeneration. Capture-rate sensitivity
  (dmmap4 ecf 0.01): helium-3's part none; the climb's captures (5-9's EC is 160× its β⁺ at s 1.5152) move Sun-paced
  T by up to ~7% (s 1.6 G4X 4: 13.3 MK at ecf 1, 14.2 at 0.01, 14.7 without), no outcome. All captures carry ⁷Be's
  in-core rate with no density scaling (as the network's ⁷Be capture always has). **The map:**
  the deuteron's edges (pep needs Δm < B_d + m_e, p + p < B_d − m_e, d → nne⁺ν below −B_d − m_e); protons decay below
  −m_e; **below m_e (the far corner) hydrogen atoms capture their own electron** (life 2.6 × 10¹⁰ yr at Δm 0.5, 2.6 × 10⁷ at
  0.4, 2.6 × 10⁵ at 0, G4X 5.197; ∝ G₄⁻²(m_e − Δm)⁻³) **and a core's free protons burn by capture with no Coulomb barrier**
  (n_e S ~8 × 10⁴ × the atom's |ψ(0)|²: within 4.6 Gyr for any Δm more than ~1 keV under m_e), neutrons are stable, and the
  first minutes' leftover hydrogen ends as free neutrons; Δm → 0 makes the first minutes all helium; Δm < 0 leaves free
  neutrons (n = 1 − Y). First minutes at s 1.5152, clock 1, G4X 5.197: H 0.50 / 0.69 / 0.86 / 0.95 at Δm 0.6 / 0.9 /
  1.29 / 1.6. **The stars (ec=1):** a larger Δm slows p + p (phase space), so Sun-paced cores run hotter and climb further;
  at G4X 5.197 s 1.55 climbs past helium from Δm 1.0 (helium at 0.9, the CNO choice), s 1.6 from 2.0; s 1.5152 climbs
  everywhere (12.9 MK at Δm 0.6 → 18.7, where the helium climb sets the pace) until 5-9 can't even capture (Q_EC = 2.41 − Δm):
  at Δm 2.5 the core needs 44–310 MK (G4X 7 → 5.197), more than 400 at G4X ≤ 5. Lower Δm trades against the weak axis (cooler cores).
  **The helium-3 audit (PI, 2026-12-13: "Should we format this in an auditable form before we go for it?").** The gap was
  computed, not scaled, under a rule committed before any run (provenance stage `he3audit`): `fusion/tools/he3gap4.mjs run
  <d> <s> <seed>` (~5 min; nuclear.js `fixedNode`, which gained an `observe` hook, default path bit-identical) gives the
  protons' ⟨e²/r₁₂⟩ in helium-3 by the mass-3 Monte Carlo (mixed, trial by Metropolis, extrapolated 2·mixed − trial), two
  seeds, ours and the eight strengths; `merge … net=<pre-audit data4.js>` → **generated** `papers/p3/data/he3gap4.json`
  (the `nuc4` field is the network's gap at merge time, hence `net=`). Gap = 0.764 × E_C,4/E_C,3: 0.864–1.030 MeV (was
  0.912–1.065), Q +0.08 to +0.25, ≥ 16σ: **captures at all eight**. The Monte Carlo's energies equal the network's
  B(1-3) to the keV (same code, settings, seeds). `nuc4.mjs` exports `he3Gap(s)` and takes helium-3 from it; rates4.mjs
  `finish()` sets 2-3's B from it, so `amend` carries it (done: only 2-3's B, how, half and its capture changed; stages
  unchanged; windows4: no outcome moved, T within 0.7%; helium-3's core half-life 59–1659 yr). helium-4's Coulomb is
  still the size estimate (declared). **The check, added after the runs: `he3gap4.mjs svm <d> <s> n=150`** (stochastic
  variational, correlated Gaussians in two Jacobi vectors, analytic in d, Cholesky + Jacobi; ~2 s; deuteron 2.2020 MeV).
  In 4D it agrees with the Monte Carlo (E ≤ 0.08 MeV, E_C ≤ 0.8%); **in ours the Monte Carlo is off**: E −6.605 against the
  variational bound −6.895, E_C 0.787 against 0.738 (+6.6%; mixed and trial far apart). Ours is the ratio's denominator,
  so the variational gaps are 0.914–1.103 (Q +0.13 to +0.32). (The network carried the rule's Monte Carlo gap until Astra's audit, below.) Nothing in figure 1 depends on which. The book's averaged force underbinds ours' triton (−6.9, real
  8.48; Minnesota with its spin dependence ~8.4). Audit sheet item A8 (`text/audit.md`, tokens `he3Numbers()`); build.mjs
  stops if data4.js's gap isn't he3gap4's or the rule's verdict isn't "captures". `dmmap4.mjs helium3` rewrites that block
  of dmmap4.json from he3gap4.json (the figure's dashed line is now the variational check, not ×0.907); its burn rows were
  run on the size-estimate gap (rate-insensitive). The rerun of sections 3–5 is held for the PI.
  **Astra's audit of A8 (2026-12-14) and the dated amendment (provenance stage `he3amend`).** Reproduced, with corrections.
  The Monte Carlo's d = 3 bias is mostly the pair guide (squared overlap with the ground state 0.828; ideal extrapolation
  39.65 keV high; 9.19 keV unexplained). Capture stays open under the spin-dependent force (Q +0.150), every transfer
  convention (smallest +112.5 keV; +12.5 only if the 100 keV beyond point Coulomb is dropped in 4D), and finite-size protons
  (+75 to +95 keV); Nogga et al. 2003 (`nogga2003`) splits ours' 764 keV. **Kept:** the he3audit rule and its Monte Carlo
  decision ("captures", he3gap4.json's `four` rows untouched). **Adopted for later calculations:** the variational gap,
  he3gap4.json `adopted` {method: "variational", since 2026-12-14}; `nuc4.mjs` `he3Gap(s)` returns `check.ratio.gap` when
  present (method named in each `how`), and rates4.mjs `finish()` sets 2-3's B **at full precision** (the keV rounding had put
  s 1.65 at Q ≈ −1 eV in dmmap). `amend`: 2-3's B, how, half and its capture changed only (λ ∝ Q³: rates ×2.18–4.32,
  core half-lives 27–391 yr), stages unchanged; windows4 no outcome moved, T ≤ 0.75%, figure 1 byte-identical.
  **`he3gap4.mjs merge` no longer reads the live network by default:** without `net=` it carries `nuc4`/`Btriton` from
  the existing he3gap4.json (it had silently rewritten the historical column), and `out=` writes elsewhere.
  **Stopping reasons:** net4.js `run()` returns `stop` ("fuel" | "tmax" | "steps") and `left`; windows4's burn rows carry
  `stop`, `hLeft`, `tEnd`; build.mjs stops on a burn without one or one stopped on the step cap. Two burns stop at 10²² s
  (s 1.5152 at G4X 4 / 4.5, hydrogen 6.62% / 0.301% left, past helium either way). The audit's significance counted
  sampling error only (stated). The dmmap4 burn grid was rerun on the amended network (Astra found 3 of 18 targeted rows
  stale against the Monte Carlo network); against the old rows, on the adopted gap, 6 of 864 change: s 1.85 at Δm 1.6,
  helium-3 → helium at every G₄ (Astra's three, s 1.6–1.65 at Δm 1.45, keep theirs). dmmap4's burn rows now carry `stop`
  (and `hLeft`, `tEnd` when not "fuel"): 34 of 860 burns stop at 10²² s, none on the step cap, with up to 31% of the
  hydrogen left (s 1.5152, G4X 4, Δm 2: 77% past helium), and none could change outcome if the rest went to the runner-up.
  Its `helium3` block: `dmBelow` on the adopted gap, `dmBelowMC` on the rule's (the figure's dashed line). **Gotcha:**
  a jobs file whose lines end in a blank, fed to `xargs -L 1`, joins each line to the next. The paper states Astra's claim: capture open at all eight strengths under the
  prescribed force, 1/r law, 3D calibration and fixed masses; the rate and the critical Δm depend on the gap model.
  Carried, not recomputed: the explosion crossing (neutrino4's absorption Q moves a few %), the capture thresholds in the
  collapse (5–15 MeV, small shifts), the drop's valley (~0.1 charge at A 274).
  **Astra's audit of A9 (2026-12-14): the burns' integrator was wrong, and is fixed.** net4.js and net.js `run()` took
  backward-Euler steps of up to 25% change with no time-error control and reported the first step past the fuel target:
  half-lives 1.4–4% long at s ≤ 1.65, 11–17% from 1.7 (mostly the overshoot), 634 of 2316 table half-lives off > 10%.
  `fusion/js/stiff.js` `integrate` (default in both; `legacy: true` replays the old loop, kept only for the widgets
  life.js/world.js): each step a BE step and two half steps, local error ≤ rtol·|Y| + atol (1e-5, 1e-7 since 2026-12-15; the
  table was built at 1e-10, 3.4× slower, and the two agree within 2 × 10⁻⁵ at A9's cells), Richardson
  state, the crossing step redone by secant + bisection to land the fuel on target to 1e-8, tmax landed exactly. Against
  Astra's SciPy BDF at A9's nine cells: within 0.0012% (eps4check.json). **eps4.json rebuilt** at 60 T points a decade
  (121 × 11; the old 15 a decade interpolated 1–4% wrong between cells at s ≤ 1.65), ~90 min a strength: run strengths in
  parallel with `ONLY=<s,…> PART=<f>` and join with `MERGE=<f,…>` (sorted by s). At every G 10⁻¹⁷ analogue centre the
  table is within 0.18% of a direct burn (gate 1%). **Ours' calibration moves:** the zero-age Sun's core t½ is 10.41 Gyr
  on the fixed burn (11.13 legacy; lifetimes4 writes both). **The shells' burns too** (shell4.js `burnK`, evolve's): the
  old loop under-burnt hydrogen by up to 1.6% a structure step (s 1.5152, X_H 0.4, ΔX 0.01); now `stiff.js` `span`
  (Richardson on Y and E, rtol 1e-3, atol 1e-8): ≤ 0.02% in H and E, ≤ 0.04% in any species, 2–3× the old cost (a few ms
  a shell). `BURN4=legacy` replays the old burn (committed tracks before 2026-12-15). Ours' shell.js keeps its old burn
  (ours is not rerun). **mainseq.mjs, two fixes the new table needed:** its bilinear lookup extrapolated past the grid on
  the last cell's slopes, and on the 4× finer T grid the cross term ran away (ε̄ 10⁻¹² W/kg at 5 GK): outside the grid it
  now extrapolates from a bracket ≥ 1/15 decade wide (inside unchanged; eps4check's copy too); and `firstStar`'s
  diffusion bracket stops at the table's top (`Ttop`), since at s 1.5152 the capture's hot corner flattens ε̄ in ρ and
  extrapolating it to 5 GK left no crossing (the stale table's "no first star" at G 10⁻²⁰ / 4 × 10⁻¹⁷ / 3.17 × 10⁻¹⁷ /
  10⁻²³ s 1.5152 and 10⁻²³ s 1.65). **Speed (2026-12-15):** the controlled burn took the fusion selftest to ~10 min (CI caps
  a selftest at 120 s); atol 1e-7, preallocated Newton buffers, sunPace's trials stopped at 4.6 Gyr (only whether they halve
  by then decides) and bisected to 10⁻⁷ in T (memoised per model, mix and options) bring it to ~1 min; ours' silicon stage
  (~17 s) is now the slowest piece.
  **The zero-age rerun collected (2026-12-16; provenance stages `a9integrator`, `he3rule1`, `he3rerun` observed).**
  lifetimes-he3-2 (96 sequences, all exit 0) → lifetimes.json, gravity-runs.json, gravity.json; eps4check at the new
  centres (table within 0.89%). **Ladder stalls:** two G 10⁻¹⁴ ladders (s 1.6, 1.65) stopped walking down; `nextPinned`
  used to report the *last good* pass's residual with a failure (a stall logged at 8.4e-7 was really 7.5e-2), now the
  failing one's; the zero-age ladder halves a failing step five times (was three), and a step that still stalls is
  started afresh (`firstStar` → `toPinned`, as the 1 M_Ch star); `star()` accepts a stall already under its 1e-5 bar.
  Ladders that never stalled are unchanged; both reruns bit-identical to the runner's on shared rows. **Rule (1)
  amended by the PI (`he3rule1`):** the analogue's target is our zero-age Sun's half-life on the same integrator, 10.42
  Gyr (11.13 was the old loop's error); at 11.13 the 88 analogues differ ≤ 1.9% in mass, 0.19 MK, no outcome. **Results:**
  s ≥ 1.7 analogues 5–24% heavier, every helium-3 centre now helium; four centres went past helium → helium at the
  strong-gravity edge of s 1.6–1.65 (G 10⁻¹⁴–10⁻¹⁵; past helium now ends at G 10⁻¹⁶ there), accepted by the PI. At
  G 10⁻¹⁷ no outcome moved but the analogue core's share burnt past helium fell 97 → 81% (s 1.6) and 96 → 77% (s 1.65),
  ~1.6 / ~0.8 MK above the 50% line; s ≤ 1.55 stays 99.9%. The ledger's old `stars` convention now checks
  `oursFixedHalfLegacy` (ours.thLegacyGyr). **Aged ladders: `ladder/stars.txt` now 64 stars** (29 analogues at their new
  masses + 3 new: G 10⁻¹¹ s 1.7, 1.75, G 10⁻¹⁴ s 1.7; the 32 G 10⁻¹⁷ grid masses unchanged), queued as **evolve4-32**
  (`final-ladder.mjs … tag=he3 noours`, Ledoux; Schwarzschild after). atom4-data holds the runner's *stalled* G 10⁻¹⁴
  s 1.6 / 1.65 net files (the sandbox reruns weren't pushed there), so evolve's zero-age guess now takes the nearest row
  within 50% (was 30%): on the stalled file the s 1.6 analogue (0.4603, 37% below the 0.63 row) starts in ~6 min, the same
  zero-age star as on the refilled file; with 30% it fell to firstStar and found nothing in 15 min. The paper build stops at `a4lateXc` until the
  aged data are regenerated (ages4 etc. still hold the f02 tracks at the old analogue masses).
  **evolve4-32 superseded; the steady-state cut (2026-12-16).** Two legs on tag he3: 14 ended, 23 never settled
  ("settling failed … (stalled)": Tc flip-flopping 7.0↔7.2 MK with a swing growing as the settling step doubled), 8 stopped
  on the energy books (burnt/structure 0.58–0.71 in every layer of a radiative star; 1.2 in a convective one), 3 found no
  solution. One cause: helium-3 lives 27–391 yr in a core since its capture, and shell4's energy law put only species
  living under **1 yr** in steady state, so it held helium-3 at whatever it had while each step's burn took it to
  equilibrium (on a checkpoint: law with helium-3 steady = a 10⁵-yr burn to three figures). Not the span burn, not Ledoux
  (both rejected by test). **Fix:** `shell4(s, mass, { fastYr })` (default 1, committed tracks unchanged; `setFast(yr)`;
  a stirred zone's mixed abundances take it too, zoneModel's Zb) and `evolve.mjs … fast=1e4`. A wide cut can't start from
  fresh gas (helium-3 at equilibrium at once: the shell laws burn 2–2.5× the first star's light, the zero-age solve fails),
  so the zero-age star is solved at 1 yr and the settling widens the cut to its own step (a tenth of it still flip-flopped);
  a resumed run takes fastYr at once. Sandbox: all four failure kinds run on, books within 0.1% (G 1e-11 s 1.6, G 1e-14
  s 1.65 to 17 Gyr, G 1e-17 s 1.8 1.6 M_Ch to Xc 0.14, G 1e-20 s 1.75 2.53); G 1e-17 s 1.6 2 M_Ch, which ran on he3, within
  0.14% at fixed Xc. **evolve4-33** reruns all 64 from zero age, `tag=he3f` (files `-eg-ld0.02-the3f`), queued by
  `final-ladder.mjs … tag=he3f noours extra=fast=1e4`; the 14 ended he3 tracks are the comparison set. **Leg 1 (run 49944865620,
  collected 2026-12-17 06:30Z):** clean: no stop, no settling failure, books worst 2.2% (never a model run over 3%); 32 of
  64 ended, 27 cut. Every s ≥ 1.6 Sun analogue at G 10⁻¹¹ / 10⁻¹⁴ finished (s 1.6: 22.0 / 19.9 Gyr; s 1.65: 30.0 / 24.9),
  and G 10⁻¹⁷ s 1.6 / 1.65 (22.5 / 24.4 Gyr). Against the he3 tracks that also reached Xc 10⁻³: −0.15 to +0.01% in life (five
  stars), so the cut moves only what it was meant to. **Five stars fail at zero age, as on he3** (not the cut: the zero-age
  solve runs at 1 yr either way): G 10⁻¹⁷ s 1.5152 2.0, s 1.55 1.6 / 2.0 / 2.5 / 4.0 M_Ch; firstShell's continuation (shell
  laws ×0.03–0.6 of the first star's light, walked to 1) stalls. Held (`skip=`) for a fix. The full queue as first pushed
  is `ladder/evolve4-33.json`. **evolve4-33b**: the 27 cut. **Leg b (run 49992491727, collected 2026-12-17 12:30Z):** 39 of 64 ended,
  none stopped; books over 3% only in single models (G 10⁻¹¹ s 1.55 102% near Xc 0.004, G 10⁻¹⁷ s 1.7 2.5 M_Ch 21.5%). New:
  G 10⁻¹⁷ s 1.65 1.25 / 2.0 / 2.5 / 4.0 (10.30 / 1.488 / 0.603 / 0.098 Gyr), s 1.6 2.5 (0.607), s 1.7 2.5 / 4.0 (0.295 /
  0.085). **evolve4-33c**: the 20 still burning (the five zero-age failures still held). **Leg c (run 50052684452, collected
  2026-12-17 18:30Z):** 50 of 64 settled. Three stops, each where the f02 / v3 tracks stopped: G 10⁻¹¹ s 1.5152 "no
  solution past Xc 0.3772" (the core switch-off; v3 0.378), G 10⁻¹⁷ s 1.5152 2.5 M_Ch at Xc 0.0677 (v3 0.0678), G 10⁻¹⁴
  s 1.55 on the books at Xc 0.067 (v3 0.097, f02 0.099): lower bounds. Ended: G 10⁻¹¹ s 1.55 20.33 Gyr, G 10⁻¹⁷ s 1.55 1.25
  M_Ch 13.58, the whole G 10⁻¹⁷ s 1.6 ladder (1.25 → 4.0 M_Ch: 9.61 / 3.83 / 1.50 / 0.607 / 0.096 Gyr), G 10⁻²⁰ s 1.65 46.18.
  A pre-burn fallback for the five zero-age failures (burn the fresh gas in place at the first star's conditions) was tried
  and reverted (ff1c2c6e6): there the shell laws release 70–150× the first star's light, so 3 Myr took central hydrogen
  0.75 → 0.46–0.68 before the clock. Next for them: walk the zero-age star up in mass from a lighter neighbour that starts.
  **evolve4-33d**: the 9 still burning. **Leg d (run 50125975462, collected 2026-12-18 00:20Z):** 54 of 64 settled. Ended:
  G 10⁻¹⁷ s 1.55 0.95 M_Ch 51.35 Gyr (f02 50.54), G 10⁻²⁰ s 1.55 73.71 Gyr (f02 stopped at Xc 0.044, 80.6 Gyr: it now
  finishes). Stops: G 10⁻¹⁴ s 1.5152 at Xc 0.3732 (the switch-off; f02 0.3738), G 10⁻¹⁷ s 1.5152 1.6 M_Ch at Xc 0.0257 (f02 /
  v3 stopped at 0.0689, so it got further). Books excursions in 3-model runs only (G 10⁻¹⁷ s 1.5152 0.78 31%, 1.0 21%).
  **The zero-age mass walk (`walkfrom=<M_Ch>`, 54b8c7ec1):** the five held stars' continuation stalls because on the first
  star's profile the shell laws burn ~80× its light; instead a lighter star of the same fresh gas that starts is solved and
  the mass walked up on the shell laws, each solve from the last (pinned gravity carried at the same q). Sandbox: s 1.55
  1.6 and 2.0 (from 1.25) start, settle and age with books 1.0000–1.0004, and against their f02 tracks at fixed Xc agree
  ≤ 0.05% in L and Tc (≤ 1.3% in age): the same star. s 1.55 2.5 needs `fit=0.3` too (at 0.2 its settling stalls at the
  first step), then matches f02 to 0.02%; the meeting point is numerical. Still held: s 1.55 4.0 (the walk stalls at 0.87
  of the mass at fit 0.3, at 0.97 at 0.2) and s 1.5152 2.0 (walks to full mass from 1.6 at fit 0.3 / 0.1, then the settling
  stalls at 1.56 yr; 0.5 on trial). `WALK_FIRST=1` (sandbox) tries the walk before the other fits. **evolve4-33e**: the 5
  still burning + s 1.55 1.6 / 2 / 2.5 with walkfrom=1.25 (2.5 with fit=0.3), 2 groups. **Leg e (run 50190584968,
  collected 2026-12-18 06:10Z):** 56 of 64 settled. **The three walked stars start and age on the runner,** books worst
  0.0%: G 10⁻¹⁷ s 1.55 1.6 / 2.0 / 2.5 M_Ch at Xc 0.541 / 0.524 / 0.526 (1.53 / 0.596 / 0.223 Gyr). Ended: G 10⁻²⁰ s 1.5152
  to the 200 Gyr limit (Xc 0.301), G 10⁻²⁰ s 1.6 54.05 Gyr. Still burning: G 10⁻¹⁷ s 1.5152 0.78 / 1.0 / 1.25 M_Ch (Xc 0.301
  / 0.237 / 0.025; 1.25 is past v3's stop at 0.2432). Still held: s 1.55 4.0 (sandbox at fit 0.5 / 0.1 never left the
  zero-age continuation) and s 1.5152 2.0 (walked to full mass at fit 0.5 too, then the settling stalls at 1.56 yr).
  **evolve4-33f**: the 6 still burning (walkfrom and fit kept on the walked stars: a resume doesn't walk, but its fit must
  match the checkpoint's). **Leg f (run 50237581425, collected 2026-12-18 12:10Z):** 57 of 64 settled. G 10⁻¹⁷ s 1.5152
  1.25 M_Ch stops "no solution past Xc 0.0252" at 13.14 Gyr (f02 / v3 stopped at 0.2432, f02s finished): a lower bound.
  Burning: the walked s 1.55 1.6 / 2.0 / 2.5 at Xc 0.32 / 0.29 / 0.22 (3.00 / 1.19 / 0.510 Gyr, books ≤ 0.5%); s 1.5152
  0.78 / 1.0 at Xc 0.231 / 0.112 (159.6 / 40.9 Gyr; 3-model book excursions to 31%). Sandbox trials die with an idle
  container (the 4.0 walks at fit 0.5 / 0.1 left empty logs), so **evolve4-33g** carries them on the runner: the 5 still
  burning, plus s 1.55 4.0 `walkfrom=1.25 fit=0.5` (tag he3f) and `fit=0.1` (tag he3fb, its own file name: a trial).
  **Leg g (run 50291919151, collected 2026-12-18 18:05Z):** 59 of 64 settled. s 1.55 2.5 M_Ch finished, 0.610 Gyr (f02
  0.607); s 1.5152 1.0 M_Ch stops "no solution past Xc 0.0219", 42.44 Gyr (v3 0.0241 at 42.83, f02 0.0245): a lower bound.
  Burning: s 1.55 1.6 / 2.0 at Xc 0.0097 / 0.018 (books worst 5.1%, 2-model runs), s 1.5152 0.78 at Xc 0.167, 169.2 Gyr.
  **Both 4.0 trials stall at the same wall:** walked from 1.25 they reach 0.86–0.87 of the mass (fit 0.5), 0.87–0.97 (fit
  0.1), then "didn't solve with shell laws (stalled)", as at 0.2 and 0.3: a wall that no fit or step moves. **Cause,
  confirmed:** the energy law's steady-state cut is per shell (a species whose destruction rate passes 1/fastYr is put in
  balance there), and in fresh gas the held species sit at zero, blocking the climb behind them. So ε(T) on fresh gas
  (s 1.55, ρ 9 × 10¹⁴, the 4.0 star's zero-age centre) has steps: ×2.8 at 27.15 MK (ceryllium-8, 4-8, enters balance and
  4-9, 5-9 flow) and ×2.2 at 32.63 MK (5-10). The 1.6–2.5 M_Ch stars' continuation had to cross the first (the walk does);
  the 4.0 walk stalls just under the second (Tc 31.1–32.4 MK). Moving the cut moves the steps (3 yr: 24.4 / 29.7 MK; 0.3
  yr: one ×1.36 step at 30.6 MK). The cut is a numerical device; a smooth zero-age energy law (e.g. the fast set lagged a
  solve, or blended by rate) would remove the steps. `zfast=<yr>` (new) sets the zero-age solve's cut; trials at 0.3 and
  3 yr. **evolve4-33h** (18 groups): the 3 Ledoux stars still burning, the two
  zfast trials (tags he3f / he3fb), and **the Schwarzschild column from zero age** (`ladder/evolve4-34.json`, 62 commands,
  tag he3fs, groups ev34-*: evolve4-33's commands without `ledoux=0.02`, the walked stars walked, s 1.55 4.0 and s 1.5152
  2.0 held). Requeue each column from its own full queue. **The two held stars (PI, 2026-12-18: "use earlier as long as
  they don't stick out like a sore thumb on a graph"):** s 1.55 4.0 and s 1.5152 2.0 M_Ch enter the regeneration from
  their earlier-network tracks (Ledoux `-tf02`, Schwarzschild `-tf02s`), labelled as such; at s ≤ 1.55 the corrected
  network moved the walked stars ≤ 0.05% in L and Tc, and s 1.55 2.5's life by 0.5%. Check the figures before freezing:
  if either stands off its ladder's trend, say so and build the smooth zero-age energy law instead.
  **Leg h (run 50356129346, collected 2026-12-19 00:00Z).** Ledoux: s 1.55 1.6 M_Ch finished, 4.336 Gyr; s 1.55 2.0 stops
  "no solution past Xc 0.0144" at 1.585 Gyr (f02 stopped at 1.585 too, Xc 0.0323): a lower bound; s 1.5152 0.78 at Xc
  0.037, 180.1 Gyr. Schwarzschild (evolve4-34, tag he3fs) leg 1: clean, 20 of 62 ended (all at exhaustion or the 200 Gyr
  limit), 42 cut, no errors; its walked stars start. **The 4.0 star, unstuck:** at `zfast=0.3` its zero-age star solves
  at once (149 s), but the settling then jumped the cut from 0.3 yr to max(1 yr, 10² yr) and failed on the steps ("settling
  failed at 1.56 yr", the same message as s 1.5152 2.0's). With `zfast=` set, the settling now starts at that cut and step
  (0.3 yr) and widens both together (default unchanged: 10² yr, cut max(1, step)); the burnt-in intermediates then smooth
  the steps. Sandbox: s 1.55 4.0 M_Ch `fit=0.3 zfast=0.3` settles and ages, and against its f02 track at fixed Xc 0.74–0.70
  matches to 0.04% in L and Tc (the clock 0.4 Myr later from the slower settling, of an 87-Myr life). So it runs on the
  corrected network, superseding its earlier-network stand-in. s 1.5152 2.0 is tried on the runner as `walkfrom=1.6
  fit=0.3` with the gradual settling at `zfast=1` (and 0.3, tag he3fb). **evolve4-33i** (12 groups): the last Ledoux star,
  the two formerly held stars in both columns, and the Schwarzschild column's leg b (evolve4-34b, the 42 cut).
  **Leg i (run 50420229748, collected 2026-12-19 06:30Z): every ladder star now starts on the corrected network.** s 1.55
  4.0 (`fit=0.3 zfast=0.3`) and s 1.5152 2.0 (`walkfrom=1.6 fit=0.3 zfast=1`) start and age in both columns, books ≤ 0.8%;
  against their f02 tracks at fixed Xc ≤ 0.04% in L and Tc (clocks 0.4 Myr later: the slower settling). 2.0 at `zfast=0.3`
  (tag he3fb, a trial) runs within 1.2% in age of `zfast=1`; the latter is kept. The earlier-network stand-ins are not
  needed. Ledoux: s 1.5152 0.78 stops "no solution past Xc 0.0355" at 180.2 Gyr (a lower bound); all 64 have now ended
  but those two. Schwarzschild leg b: 6 more ended (26 of 64). Each star's options now sit in the full queues
  (`ladder/evolve4-33.json`, `evolve4-34.json`), so `requeue.mjs` carries them. **evolve4-33j**: the Ledoux column's last
  two + the Schwarzschild column's leg c (38).
  **Dry regeneration (2026-12-19, scratch `regen/HE`, nothing committed): he3rerun's rule (4) is triggered, the
  regeneration is held for the PI.** ages4 / ash4 / metals4 run cleanly on the he3f Ledoux tracks (+ ours' tv3). Analogues
  (32 now) halve in 9.7–152.6 Gyr (f02 9.6–146.9). Moves past the rule's 10% at s ≤ 1.6: analogues G 10⁻¹⁷ s 1.6 −23%
  (13.6 against 17.7 Gyr, mass −0.5%), G 10⁻²⁰ s 1.55 −12%; G 10⁻¹⁷ ladder at fixed mass s 1.6 1.25 / 1.6 M_Ch −25 / −13%
  (s 1.65 1.25 −40%). Against (3)'s direction: s 1.7 shortens at fixed mass (half −18 to −29% at 1.6–2.5 M_Ch), where (3)
  expected lives to lengthen; s 1.8 lengthens as expected (+20 to +140%). s ≤ 1.55 within 3%. Two changes are mixed in
  every comparison: the capture (and the past-helium share it lowers: G 10⁻¹⁷ s 1.6 / 1.65 analogue centres 97 → 81% /
  96 → 77%) and the A9 shell burn (the legacy burn under-burnt hydrogen up to 1.6% a step); `BURN4=legacy` on one star
  would separate them. **Leg j (run 50454439186, collected 2026-12-19 12:25Z):** the two formerly held Ledoux stars run
  clean (s 1.5152 2.0 Xc 0.308 at 1.00 Gyr, s 1.55 4.0 Xc 0.186 at 0.074, books ≤ 1.8%). Schwarzschild leg c: 35 of 64
  ended; two stops, both lower bounds: G 10⁻¹¹ s 1.5152 at the core switch-off (Xc 0.376, as on every criterion), and
  G 10⁻¹¹ s 1.6 on the energy books at Xc 0.027 (25.1 Gyr). **`burn=legacy`** (new): evolve.mjs sets BURN4 for the run
  (shell4.js reads it at each burn, not at import, so the runner, whose command filter takes no environment, can use it;
  checked: the same burn gives the old loop's energy with it, the span burn without). **evolve4-33k**: the Ledoux column's
  last two, the decomposition of rule (4)'s moves (G 10⁻¹⁷ s 1.7 2.0, s 1.6 1.25, s 1.65 1.25 M_Ch on the old burn, tag
  he3fL: against he3f at fixed Xc that is the integrator's part, against f02 the capture's), and Schwarzschild leg d. **PI, 2026-12-19: "I agree with your recommendation, you may proceed"**: hold the regeneration until the
  decomposition is in, then regenerate with every moved number recorded against its predecessor (rule (2)).
  **Leg k (run 50486920221, collected 2026-12-19 18:20Z).** Ledoux: s 1.55 4.0 M_Ch finished, 0.087 Gyr (f02 0.0875); only
  s 1.5152 2.0 still burns (Xc 0.077, 1.37 Gyr). Schwarzschild leg d: 46 of 64 ended, no new stop. **The decomposition**
  (time at fixed Xc; the capture = f02 → he3fL, the integrator = he3fL → he3f): s 1.7 2.0 M_Ch capture −40 → −15% (Xc 0.6 →
  0.01), integrator −0.2%; s 1.6 1.25 capture −24 to −25% (Xc 0.6–0.3), integrator −0.05%; s 1.65 1.25 capture −20 to −27%,
  and he3fL → he3f −13 to −18%, but not from the burn: the Ledoux-mixed core differs (0.044 of the mass on he3f against
  0.072 on he3fL, the Schwarzschild core 0.08–0.09 on both), the ΔX 0.02 gate admitting or blocking the same layers on a
  tiny early difference; a smaller mixed core empties its centre faster. So **the integrator's own part is ≤ 0.3%; the
  moves are the capture's**, plus that one star's mixing knife-edge (the Schwarzschild column brackets it). **Why the
  capture shortens s 1.7 (against (3)'s direction):** at 2.0 M_Ch the stirred core goes away (qcc 0.100 → 0.000 at Xc 0.7;
  Tc 15.3 → 13.3 MK; pp share 0.99 → 1.00): helium-3 completing to helium-4 makes the light 2 MK cooler on the plain chain,
  too gently concentrated to drive convection, so the centre burns unstirred and empties sooner (whole life 0.777 → 0.660
  Gyr). (3) counted the energy a proton and missed the core. **evolve4-33l**: the last Ledoux star, the two unfinished
  he3fL runs, Schwarzschild leg e (18).
  **The regeneration on the he3f Ledoux tracks (2026-12-19, after the decomposition).** Staged in scratch (`regen/HE`: the he3f
  4D files + ours' tv3; s 1.5152 2.0 M_Ch still burning, from its checkpoint): ages4, ash4, metals4, figures, build.mjs,
  genpages, starcut aged (`stage-starcut`-style folder). Ledger stage `he3rerun` carries the moves (ages4Half 9.6–147 →
  9.7–153 Gyr, ash4Heavy 7–27% → 7–39%: the G 10⁻¹⁷ s 1.5152 analogue now runs past its switch-off to Xc 0.035,
  metalsBand1 1.8–5.8 → 1.8–6.0), the runs, and the rule (4) report with the decomposition; the audit and band stages'
  entries became `then`. **Section 3's text was stale against the 2026-12-16 zero-age rerun** (the build had stopped at
  a4lateXc before it, so the fill never reached it): it still had helium-3 stranding, Brink's grid, and the 31-point
  table. Rewritten from tokens: 12 analogues past helium (every s ≤ 1.55; s 1.6–1.65 from G 10⁻¹⁷ down), 20 helium, none
  helium-3 (build.mjs gates each band contiguous and no helium-3); the grid model's comparison is the last one, on the
  network before the capture, kept in **`data/massmodels.json`** (12 pairs, ≤ 7.8%, no outcome differs; extracted from
  lifetimes.json at bcc4b99d1~1), since the grid can't be rebaked; the eps4 grid read from eps4.json (121 × 11, 60 a
  decade); reproduce steps updated. Figure 2 drops the grid note and shows only outcomes that occur. **Section 4:** the
  ages are he3f; the edge comparison (bracket4, its table, `bProd*`) stays on f02 / f02s, said so, until he3fs is in;
  figure 3 draws a Schwarzschild diamond only where bracket4's Ledoux half equals ages4's to 0.1% (the same track), so
  none at present; a paragraph says what the capture moved and why (the stirred core). Status page and the paper's notice
  updated. The two formerly held stars sit on their ladders' trends (s 1.55: log slope 4.1–4.4 across 1.6–4.0 M_Ch;
  s 1.5152: 4.5–4.6). Still to do when evolve4-33l lands: refresh with s 1.5152 2.0's end; when he3fs completes,
  bracket4 from he3f / he3fs, then freeze and Astra.
  **Leg l (evolve4-33l, run 50522612552, collected 2026-12-20 00:20Z): the Ledoux column is complete.** G 10⁻¹⁷ s 1.5152
  2.0 M_Ch stops "no solution past Xc 0.0595" at 1.391 Gyr (f02 0.0677): a lower bound; 64 of 64 ended. ages4 / ash4
  refreshed from `regen/HE` with its finished file (the analogue range unmoved; "five" s 1.5152 ladder stops, was four),
  metals4 unchanged, starcut aged rebuilt. **The decomposition, whole lives** (he3fL against he3f, to Xc 10⁻³): s 1.7 2.0
  −0.2%; s 1.65 1.25 +2.7% (younger by 9–18% at every Xc to 0.01, then a slower last stretch: the mixing knife-edge);
  s 1.6 1.25 −0.1% to Xc 0.04, not run further. Schwarzschild (he3fs) leg e: 58 of 64 ended; new stops G 10⁻¹⁴ s 1.5152 at
  the switch-off (Xc 0.371) and G 10⁻¹⁷ s 1.5152 1.6 M_Ch at Xc 0.397 (books 1224% in its last models). Of the 6 still
  burning, 4 have Ledoux twins that stop (G 10⁻¹⁴ s 1.55, G 10⁻¹⁷ s 1.5152 0.78 / 1.0 / 1.25), so they can't be compared
  and are left as lower bounds (`skip=`); **evolve4-33m** runs the other two (G 10⁻¹¹ s 1.55, G 10⁻¹⁷ s 1.55 0.95), then
  bracket4 from he3f / he3fs. (requeue.mjs's `skip=` matches s and m only, not G.)
  **Leg m (run 50558584650, collected 2026-12-20 06:10Z):** G 10⁻¹⁷ s 1.55 0.95 M_Ch finished, 53.19 Gyr (Ledoux 51.35, +3.6%);
  G 10⁻¹¹ s 1.55 cut at Xc 0.021, 20.45 Gyr (Ledoux finished at 20.33). **evolve4-33n** runs it alone; then bracket4.
  **Leg n (run 50589336537):** it crawls: Xc 0.021 → 0.0063 in 563 models (20.70 Gyr), ~12% per 60 models, light moving out
  to the stirred core's edge (q 0.164); about 0.15 Gyr more by that rate. **evolve4-33o** carries it on.
  **Leg o (collected 2026-12-20 18:10Z): the Schwarzschild column is done.** G 10⁻¹¹ s 1.55 stops "no solution past Xc
  0.0027" at 20.79 Gyr (Ledoux finished at 20.32): a lower bound. **bracket4 on the present network** (`bracket4.mjs
  ledoux=regen/HE schwarzschild=regen/SH production=regen/PR scan=keep`; SH = the 64 he3fs files from atom4-data + ours'
  tv2k; no stuck= needed: the four skipped stars enter as cut lower bounds): 49 compared, 30 within 2%, 19 moved (8 by
  2–9%, 11 by 13–52%), Ledoux always the shorter; largest the G 10⁻¹⁷ s 1.6 analogue −52%. Against f02 / f02s (18 of 45):
  G 10⁻¹⁷ s 1.55 1.25 and s 1.6 1.6–4.0 in, s 1.55 1.6, s 1.65 1.6 / 2.0 and s 1.8 2.5 out; s 1.65 2.0 now within 1%
  (gate and text changed). Two stars stop on Schwarzschild after their Ledoux twins finished (G 10⁻¹¹ s 1.55 and 1.6;
  `bLateS`), named in S4, not counted. Ledger: he3rerun gains bracketMoved now 19/49, the audit stage's becomes `then`
  (read back as `bMovedF02` in audit F02's history). Figure 3b draws 10 diamonds; `agesDiamonds`' match allows ages4's
  0.01-Gyr rounding of ladder halves. §4's caveat, the NOTICE's "being redrawn" and S4's "from the network before" are
  gone. Against production the s ≥ 1.8 stars now run 19–55% longer (helium-3 burnt on, and F02). Next: freeze, Astra A10.
  **The restructure, storyboarded first (PI, 2026-12-20: "Full restructure … a planning pass with a storyboarding exercise
  for the article. I want economy, and to keep the important things … infinity supplemental, but main article should be
  coherent").** `papers/p2/STORYBOARD.md` (agents' copy) and `storyboard.html` (the PI's view; built by hand from a scratch
  script): 12 panels, one claim and one piece of evidence each, ~5,700 words, figures 1 (plane), 2 (new: the burning path),
  3 (2a + today's 3), 4 (new: hottest states against ignition, and which stars reach the cold limit), table 1 (our Sun);
  supplement S2 zero-age, S3 our Sun, S4 aged in full, S5 the ending model, S6 the abundance chain frozen under the withdrawn
  ignition. Nothing in `text/` moves until the PI signs off on the four decisions at its foot. **Audit A10** (the hottest a
  standing 4D core gets; `build.mjs hottestNumbers()` from `hottest4.json`, gated: no ash from element 8 up reaches its
  ignition) is on the audit sheet and on the four-d board for Astra (card c-0529ffcffbde3).
  **The restructure, built (PI, 2026-12-20: "Go with your recommendations on all four, start the restructure").** Title
  *… how its stars burn, and what they hold* (build.mjs TITLE2). Main article (`PAPER`): intro, **nuclei** (§2, panels 2–5),
  **sun** (§3, table 1), **stars** (§4, panels 7–10), **ending** (§5, panel 11), discussion; about 4,600 words, figures 1
  windows, 2 **path.svg** (`figures/path.mjs`: the burning path, numbers from data4.js / qbound4.json / lifetimes.json), 3a
  **lifetimes-a.svg** (`figures/lifetimes.mjs a`), 3b ages.svg, 4 **ending.svg** (`figures/ending.mjs`: hottest4.json against
  element 8's ignition; the census from **`data/cores4.json`**, `fusion/tools/cores4.mjs <dir> criterion=ledoux`, each
  G 10⁻¹⁷ ladder star's processed core by yields4's rule, no choices). The old section pages are the supplement, whole:
  S2 windows.md, S3 lifetimes.md, S4 ageing.md, S6 abundances.md (frozen notice; "what they give back" and the fates
  figure moved in from S4), plus new **S5 endmodel.md** (rungs 1, 1b, 2, 3 as tokens from collapse4 / climb4 / remnant4;
  only climb4 runs past the cold limit counted). Cross-references in them, status, methods and audit were renumbered
  (old §3 → S3, §5 → S6, subsections → S2.x / S3.x / S4.x). New tokens in `endingNumbers()` (census cNow / cG125 / cG15,
  ceryllium-8's binding, the aged analogues over our aged Sun, S5's), `a4lateText`, `noSunText`, `failText` (the three
  defects). Main-text rule: on the present network or not in the main text, one clock, no dated notices; the one exception
  left is §4's edge comparison (f02 / f02s), flagged until he3fs lands.
  **The widgets brought to the restructure (PI, 2026-12-20: "fix it all").** `/abundance/` and `/compare/` carry a
  "Conditional (2026-12-20)" notice (no standing core lights the ash, cores past ~1.52 collapse, S5; the pages are S6's chain,
  frozen); the hub's and catalogue's lines say conditional; the book's landing (genpages.py: "Heavy 4D cores don't explode as
  our white dwarfs do", give back reopened, rock) and chapter 15's heavy section (gennuclei.py, a "revised" note) likewise.
  **Paper 4 frozen for audit A10 (PI, 2026-12-20: "Let's close out").** After a last nitpick pass (the abstract and
  discussion no longer scope "near our strength" onto the life range; build.mjs's tokens write $G$ and $s$ as maths;
  S2–S4's prose likewise) the NOTICE says "Draft, frozen for audit"; status item 5 and STORYBOARD step 5 say frozen.
  The text is held until Astra reports on A10 (card c-0529ffcffbde3); then change A10's status line in `text/audit.md`.
  **A10 audited (Astra, 2026-12-20): table and cold limit pass, the 2.33 GK ceiling failed** (it was the largest sampled
  peak; peaks rise to the limit). Revised: the cold limit is now the relativistic polytrope **1.52008**
  (`papers/p2/data/hottest4-limit.json`, hand-written from Astra's peaks.json with its URL; build and ending.mjs read
  `cold4` from it, not the A 20 grid's finite-density proxy 1.52405); the table gains a "from below" row (A 12–24: 1.99,
  2.17, 2.31, 2.41 GK) and the guard checks each ash Z 6–14 at that endpoint; element 8's margin is 20.6% (was 24%);
  §5/S5/fig 4 say "no cold equilibrium" past the limit (a hot A 16 core at 1.015 of it crosses ignition standing);
  S5 rung 1 counts only collapse4's 21 of 63 points past the limit. Census unchanged. **Still owed:** rerun
  `hottest4.mjs` with direct enthalpy (its 0.05 dex pressure trapezoid inflates masses ~0.33%; the table's second
  column divides by 1.524 for that reason) and a cold-endpoint solve, then retire the borrowed endpoint row. The
  `Mcold` metadata's mp/mu bug is fixed (now 1.5201). Building needs pandoc; `pip install pypandoc_binary` gives 3.9,
  whose output churns every page; commit only the pages whose `.md` changed.
  **Astra's review of the whole paper (2026-12-21, uploaded by the PI as Stars-Audit.zip): the ignition repair holds;
  tweaks acted on.** (1) ash4's shares are at each analogue's last kept profile (only 3 of the 8 at s ≤ 1.55 reach Xc
  10⁻³: 10.6–27.5%); tokens `ashAn`/`ashAfin`/`ashAdone`, said in the abstract, §4, §6, S4, status. (2) **`cores4.mjs`
  reads the processed edge from the run's checkpoint, all 401 shells** (q = (j/400)^1.5, shell4's species order, X = A·Y;
  the last profile's stirred edge kept; it throws without a checkpoint beside each run); it keeps `mcore41`/`mnext41`
  (the 41-node profile's) and `mnext`. The census at g 1 / 1.25 / 1.5 goes 4 / 7 / 12 → 4 / 10 / 12 (s 1.5152 2.0, s 1.55
  2.0, s 1.8 4.0 move), exactly Astra's; Y_e = 1/2 stated; the six short runs below the line (all s 1.5152) named
  unresolved. Run: `cores4.mjs <regen/HE> criterion=ledoux`. (3) §6's "no core that can stand" → "on the calculated
  sequences below the cold limit"; abstract 2.1744 GK; A10's margins "increase" vs "short". (4) The edge comparison says
  "time to central hydrogen 10⁻³". (5) A board agent's push (d57066b) deploys nothing, so the live page served the pre-A10
  ceiling until the next real push from a session.
  **Astra's release review (2026-12-21, Stars-release-review.zip): "ship after the Figure 1 correction".** The strong
  window's upper edge (`nuclear.js` `window(4, MN)`.diproton, 1.8909) is the spin-singlet pair **without its charge**, so
  the dineutron's; with +E2/r the diproton binds only from s 1.955060 (R 80 fm; reproduced with `levels`), and at s 1.90
  the dineutron is bound by 0.048 MeV, the diproton not. Kept as a conservative cutoff, renamed everywhere it is
  narrated: figure 1, §2, S2, abstract, §6, `strong/` (page and readout), the book (gennuclei.py, genmethods.py), the
  compare table. The `diproton` key in data and code stays (renaming it would touch every reader). Astra's patch was
  applied as proposed (consistency: §4's past-helium statement dated to the zero-age burns, the census in §6, Methods 8
  split into the current test and the frozen return model, figure 4a's grid samples placed by their fraction of the
  grid's limit, figure 4b drawing the zero core). Regenerating the book also refreshed the stars chapter's
  Schwarzschild figure (86% → 107%, the −52% of d82a0e364 seen from the other side).
  **The strong dial's chain is now the present network's:** `atom/tools/ppfusion.mjs dialchain` rewrites only the chain in
  `strong/data.js` (a Sun-paced zone at each baked strength, the default G₄, burnt to the end of its hydrogen, summed by
  element; `dial` uses the same `netChain`). One bar a strength (the old two draws were nuclei.mjs's chain, before the
  network; kept in ppfusion.json `sunPace`). On it: s 1.5152 18.4 MK → gluorine 98%; s 1.55 11.9 MK → element 8 73%,
  darbon 22%, helium 5%; from s 1.6 helium ≥ 98%.
  **Paper 2 written up (PI, 2026-12-01: "let's write it up! Make sure the figures hold their weight. Make sure the widgets
  and explainer pages are up to date, don't worry about length").** `build.mjs` assembles `draft/paper.md|html` from
  the filled drafts: new `text/abstract.md`, `intro.md` (section 1), `discussion.md` (section 6) around sections 2–5,
  each section's headings demoted and anchored; methods and S1 stay their own pages (`PAPER`, `TITLE2`). Figures: 1
  windows, 2 lifetimes (10⁻²³ row dropped), 3 the aged analogues (`ages.mjs`, now in section 4, Schwarzschild diamonds where
  > 2% apart), 4 fates, 5 galaxy (panel b the gas left; galaxy4 keeps the track's gas to 4 significant figures), 6 the gas
  by element against the Sun (`elements.mjs`, from compare/data.js). Section 4's 4D results are 4.2, methods 4.3;
  section 5 has 5.1 results / 5.2 methods. Tokens `galaxyV2Numbers()` (g2r02/10, gx2*, gxGap*, bpn*, nseLowest, fissionZ,
  computed from dropcheck.json's trusted drop: B/A 31.7 / 37.3 / 42.6 at A 56 / 100 / 274, fission opening at Z 244);
  provenance stage `gen2` (galaxyV2Z10). **Site sweep (an audit against the drafts):** the hub and catalogue blurbs
  (abundance, strong, fusion, table, papers), /compare/ (next-stars row, caution 2), /papers/ (the whole draft linked),
  /star/ (`endTxt`: lower-bound lives said as such, from aged.js `stopped`), /strong/ (its chain labelled the zero-age
  convention), /fusion/ (4D notes), /abundance/ (the galaxy, not the closed box), and ATOM⁴'s generators (gennuclei,
  genpages, genstars, gengas: the band, not "element 103–137, this world's iron"; G chosen in effect; ash numbers).
  **Reading on a phone, and live figures (PI, 2026-12-02: kata's wire paper as the model).** `build.mjs` `page()` runs
  every page through `papers/p2/glossary.mjs` `linkTerms` (a term's first appearance a page links its Wikipedia article;
  outside links, code, maths, headings, the references; numbered placeholders so a later term can't match inside an
  earlier link; check a new title answers 200 before adding it), lifts a table's caption out as `p.tcap` and wraps the
  table in a scrolling `.table-wrap` (a phone scrolls the table; the caption wraps). **No `aligned` in display maths:**
  Chromium's MathML ignores `columnalign`, so an aligned block spreads its columns across the page; split long equations
  into separate `$$` lines. Section 4's list of stars the edge moves is a table (`bTable`, from bracket4.json, "shorter
  by" next to the mass so it shows on a phone). **Live figures** (`LIVE` in build.mjs: figure name → `live/<page>`): the
  static SVG stays (print, PDF); a "▶ live" button or a tap on the picture swaps in an iframe of `papers/p2/live/<page>`,
  "picture" swaps back, one live at a time; the page posts `{liveHeight}` (its `.w`'s height, not the document's, which
  never shrinks below the frame) and the frame fits it. `live/elements.html` (figure 6: age chips, play, tap the chart to
  step through time, the bars animate; reads compare/data.js) and `live/galaxy.html` (figure 5: every declared choice a
  button, v1/v2 where computed, the band and the middle track; reads **generated** `live/galaxy-data.js`, 383 kB, from
  `fusion/tools/galaxylive4.mjs`: rerun it after `galaxy4.mjs`).
  **The liquid drop, checked (PI, 2026-11-22: "liquid drop first, let's get somewhere defensible there"):**
  `fusion/tools/dropcheck.mjs <mass_1.mas20>` → `papers/p2/data/dropcheck.json` (AME2020 from
  www-nds.iaea.org/amdc/ame2020/mass_1.mas20.txt; measured values only). It builds drops with nuclei.mjs bake's own
  construction (imports `saturation`, `wellOf`, `FORCES`, `B_RANGE`; importing nuclei.mjs prints its usage line, so it's
  silenced) and stops unless the 4D drops reproduce the baked ones. **Ours, built the same way:** rms 0.19 (MT) / 0.58 (MN)
  MeV/n from A 40; N = Z peak at A 46 (real ⁵⁶Ni), most bound A 54 (⁶²Ni), stable line within 0–3 charges to A 240, alpha
  opening A 128 (144), fission A 78 (94): the iron region, ~15–20% low in A. The computed symmetry energy is 41–43 MeV
  (real ~32). **4D:** the trusted drop (MN s 1.5152 b 1.4) gives only 49–59% of the network's ladder binding at A 16–32
  (ours' drop against our ladder: 100–103%); the ladder's B/A is still climbing at A 32 (24.6 → 42.2 from A 12). The N = Z
  peak moves 192–356 with the carried surface thickness ×0.7–1.3, and 274 → 556 → 1120 at b 1.4 → 1.0 → 0.7 (only 1.4
  trusted, and it is the scan's edge, so not bracketed below). **Second route:** a drop fitted only to light N = Z nuclei;
  on ours (AME, A 12–40) its N = Z peak lands at A 40–44 (real 56: a quarter low); on 4D's ladder at s 1.5152, A 324–402
  (63–72 MeV/n), not settled with the fit window. **Defensible:** the end of 4D burning is far up the table, about element
  100–250 (A ~200–500); element 137 is one point in it. The book already had nuclear statistical equilibrium on these drops
  (`atom/tools/nse.mjs` → `js/nsedata.js`, the nuclei chapter's "Equilibrium, solved": ours' check ends at titanium-44,
  4D at 101–136); the sandbox nse4.mjs repeated it unawares. The nuclei chapter now has "How far to trust the drop"
  (`gennuclei.py` `DC_text`, from dropcheck.json), and the stars chapter and landing widen "103–137" to "perhaps as far as
  250"; provenance stage `drop`; the status page's and abundance page's correction notes give the band.
- **two worlds at `/compare/`** (PI, 2026-11-29: "a comparative histogram over z number, the 4d world … against ours, and a
  high level table highlighting the differences in dimensionality of course but also the fundamental forces"):
  `compare/compare.js` draws only. A two-panel histogram by nuclear charge (log mass fraction, bars from 10⁻¹⁰): the Sun
  (Asplund 2009) above, paper 2 section 5's galaxy gas below at the middle choice, any strength and kept age (1, 2, 3, 10,
  30 Gyr), all mass or metals only; hover/tap gives both elements at a charge; a readout warns past the gas's Z 0.01 edge;
  a table view. Below it a static table of the two worlds (dimensions, light, charge law, table, chemistry, strong force,
  light nuclei, neutrons, weak force, first minutes, gravity law and strength, burning, lives, explosions, where burning
  ends, the gas, the next stars), each line tagged computed / chosen / carried / open; the gas row and the prose's metal
  shares are filled from the data. Facts gathered from papers 1–2 and ATOM⁴. **G is chosen in effect at 10⁻¹⁷** (PI,
  2026-11-30: "all our calcs are gravity specific so a change is expensive. That's an effective decision"); the rock argument
  (~3 × 10⁻¹⁷) and the stellar-surface one (~10⁻⁷) are still stated beside it. **Generated** `compare/data.js` from
  `fusion/tools/compare4.mjs` (seconds): H and He from the galaxy rows, light ash by element (galaxy4 keeps every element
  for the middle choice), the band spread as nse4's `postDecay` (via abundance/data.js), the rock row as the middle
  yield's rock products. Rerun after `galaxy4.mjs` or `abund4.mjs`. Catalogue `four-compare`; the hub's line sits beside
  the abundance page's.
- **how stars burn at `/fusion/`** (PI, 2026-11-12: "teach me how fusion works"): our own world's burning stages as a
  teaching widget, the anchor for 4D's. `fusion/js/net.js` (no DOM) is a reaction network on REACLIB: **generated**
  `fusion/reaclib.js` (`fusion/tools/extract.py <reaclib file>`, from pynucastro's snapshot `reaclib_default2_20250330`,
  cloned read-only from github.com/pynucastro/pynucastro; every reaction among 38 nuclei, 149 reactions, all fitted sets,
  electron captures their own reaction × ρY_e), k = λ ρ^(N−1)/Π n!, backward Euler + Newton with an analytic Jacobian
  (~0.1 s a stage). `STAGES`: the Sun's core (pp), then CNO, He, C, Ne, O, Si at round central conditions of a ~20 M☉ star,
  each from the last one's ash; left out (said on the page): screening, neutron channels, reverse-rate partition functions,
  neutrino losses. Ash: He → C 0.34 / O 0.65, C → O + Ne, Ne → O + Mg + Si, O → Si + S, Si → Ni-56 0.88; nine-tenths burned
  in 17 Gyr, 3.7 Myr, 0.1 Myr, 100 yr, 7 weeks, 7 weeks, 2 days. `fusion/js/fusion.js` draws: the barrier and Gamow window
  for a chosen pair and T; the gas window, where reactions are sampled in proportion to the network's rates at the moment
  (reactants taken from screen or flown in, products, γ, e⁺, ν drawn; the page states how many real reactions each shown
  one stands for), the composition, the chart of nuclides with the strongest net flows. `fusion/test/fusion.selftest.mjs`
  (~2 s): p + p against the S(0) formula, triple-alpha against CF88's Hoyle term, mass kept, each stage's ash, the stages
  shortening, 26.73 MeV per helium-4 through the pp chains, and the knobs.
  **Widget first (PI, 2026-11-12: "the widget is everything"):** the page is a viewer. **Pinned to the top two-thirds**
  (`.pin`, `position: sticky`, 67svh; PI, 2026-11-12): the gas window, under it the whole life as one strip (`js/strip.js`: the core's make-up by mass across every stage, coloured by element; drag to
  move, "carry on" runs straight through all seven stages), and the play bar; below it, scrolling under the pin, cards: **Now** (the stage's text, stats, the event log), **Knobs** (this stage's T
  and ρ, the star's metals and helium, and any of `life.js`'s `KNOBS` reactions ×0.01–100 with its reverse, so detailed
  balance holds; every change reruns the network from the stage it touches, ~0.5–1 s, and the ash is shown against the
  standard run), **Make-up** (composition, a mini chart, the strip's colours) and **Barrier** (follows the stage until changed). "Show reactions" samples
  events ∝ rate^γ (γ 1 → 0.15) so rare reactions appear, each labelled with its real share. **Pause freezes everything**:
  the cartoon runs on its own clock `S.vt`, which only advances while playing. The prose is in a closed `<details>`.
  `js/life.js` (no DOM): `runLife(cfg, keep)` reuses stages whose settings haven't changed; the settings ride in the
  address hash (`encode`/`decode`), and `?v=` is the place on the timeline. `js/text.js` holds the reaction words.
  **The chart of nuclei at `/fusion/chart/`** (`js/chart.js`): pinned to the top half (52svh) with the same strip, the
  details scrolling below. Zoom (wheel, pinch, double tap, buttons) and pan (drag); from 64 px a cell each nucleus is a
  classic chart box (mass number and symbol, its share of the core now, "stable" or β⁺ and its half-life from `HALF`,
  standard tables; unstable boxes carry an orange corner), rows labelled by element. **Follow** (on by default, off when
  you pan or zoom by hand) fills the strip's width and eases the view to the core's matter (√mass-weighted), so playing
  the life walks the view up the chart from hydrogen to nickel. Tap a nucleus for its makers and breakers now (shares of
  its production and destruction) and its abundance across the whole life.
  **The 4D mode (PI, 2026-11-12):** both pages take a world: `js/world.js` (no DOM) holds the live bindings every page
  module imports (stages, nuclei, reactions with Q, run, fluxes, energy, knobs, start mix, symbols, colours, half-lives,
  the barrier's pairs and radius) and `setWorld("ours" | "4d", s)` swaps them; `life.js`'s `decode` makes the address's
  world live (`#{"w":"4d","s":1.5152,…}`), and the head's world and strength selects reload with that world's standard
  star. 4D: three stages (iydrogen at the Sun's pace, ielium, ceryllium) at **generated** `fusion/stages4.js`'s
  temperatures (`tools/stages4.mjs`, ~25 s, which `rates4.mjs` now runs after baking), rates at our Sun's centre density
  (the knob is a factor on it), 4D names and symbols (`NAME4`/`SYM4`, held to `atom/js/names.js` by selftest 8; the new
  elements show as [6], "element 6"), Q from the table's bindings (weak decays as atomic mass differences), 4D notes in
  `text.js`, β⁻ drawn as e⁻ + ν̄. The chart reads half-lives and modes from `decayOf`.
  **The 4D network (2026-11-12, PI: "now what do we need for 4D").** `fusion/tools/nuc4.mjs <s>
  [compact]`: the light 4D nuclei by protons and neutrons, each k helium-4s + one cluster c ∈ {∅, n, p, d, t, ³He}:
  B = kB_α + |E_ladder(k)| + B_c + V_c(k), the pieces from the cache (helium-4 and mass 3 by Monte Carlo less a Coulomb
  estimate, the deuteron, the ladder k ≤ 8, a nucleon on k helium-4s: Brink's mass 5 for k = 1, plusone for k = 2–5) and
  **V_d, V_t, V_h interpolated** in the cluster's mass between the nucleon's and helium-4's binding to the same core (flagged
  per nucleus). The 5-helium-4 core is a closed shell (the 4-simplex: S_α 77 → 107, S_n 25 → 67 MeV at k = 4 → 5, in both
  draws and the ladder): pxygen-20 is 4D's oxygen-16. `fusion/tools/rates4.mjs <s,…>` → **generated** `fusion/data4.js`:
  two-body k(T) on 1–400 MK at our Sun's centre density (the book's convention; k_pp fixed by the Sun's pace), from the
  book's own calculations where they exist (p + p via ppfusion's ppx, ⁴He + ⁴He, p and ⁴He onto 2–4 ⁴He) and otherwise
  **ours carried**: our analogue's REACLIB rate over our p + p's, through our barrier, put through 4D's (captures with no
  analogue: ¹⁴N(p,γ) / ¹²C(α,γ) × the geometric mean of 4D's computed excess, as hburn); β⁺ from the endpoint with ¹³N's ft;
  a capture whose compound sits above its helium-4 threshold also gets (p,α) (¹⁵N(p,α) carried). `fusion/js/net4.js` (no
  DOM) runs it (stage 1 at the Sun's pace, half the hydrogen in 4.6 Gyr; 2 at capture's rate-matched ignition; 3 at 0.27
  GK, Ce + Ce out as element 6 + ⁴He). **First result (retracted the same day): a 4D CNO cycle on ceryllium-8**, closed by 5-11 + p → ⁴He + ⁸Ce. It
  rested on the interpolated triton-like cluster. **Neutron-rich nuclei, computed (PI, 2026-11-12: "what governs them going
  1:1?"):** `atom/tools/nuclei.mjs plusmore <d> <s> <k> <nn|np|pp|t|h|a> [dirs] [split] [compact]` (`brink.js`
  `clusterOnCoreGrid`): two or three nucleons (or a helium-4) on k helium-4s on plusone's own basis, so S_2n − 2S_n is
  measured. Run `plusmore-1` (228 commands, all exit 0; results came from the run's artifacts, since one slow 3D group held
  the collect): k = 1–5 at the eight network strengths, both draws at 1.5152 / 1.7 / 1.85. nuc4 now uses them (clusters
  `np`, `t`, `h`, `nn`, `pp`; interpolation only where none ran). Ours (no spin–orbit) as the check: the np pair's extra
  binding 2.5–4 MeV too strong, the nn pair's 0.3–3.2 against 3.2–5.2 measured; the method's β⁻ endpoint of the
  two-neutron isotope 4–7 MeV too high (¹⁰Be, ¹⁴C, ¹⁸O); ¹¹B + p → 2α Q 7.2 against 8.59. **4D:** extra binding of a
  neutron pair 6–33 MeV, of a neutron–proton pair 25–60 (ours ~5 each), growing with s; the two-neutron isotopes (4-10,
  6-14, 8-18, 10-22) are bound but β⁻ decay with 7–34 MeV endpoints (ms half-lives), so light 4D nuclei hold N = Z harder
  than ours and no neutron-rich isotope survives hydrogen or helium burning (no ²²Ne-like neutron source). Two neutrons on
  one helium-4 (4D ⁶He) are unbound below s ≈ 1.8. **The triton-like cluster binds to a core more strongly than a helium-4
  holds together** (S_t 98 MeV on ceryllium-8 at 1.5152 against B_α 74 in the same basis), so (p,α) on 5-11 is closed (Q
  −24 to −62 MeV over s; −21.5 in the network) and **no ceryllium cycle exists**; the only (p,α) branches left are pp-II's
  (⁷X + p → 2⁴He) and ⁶X + p → ³He + ⁴He. Rebaked sweep: s = 1.5152 Sun-paced at 16.1 MK ends **pxygen-20 72%, 9-19 19%,
  9-18 8%** (the old hburn result, back); 1.55 at 10.7 MK darbon-14 48% + helium 38%; 1.6–1.7 helium 86–97% (pp chains
  at 4–7 MK); ≥ 1.75 stranded as helium-3 (75%). Then helium → ceryllium-8 → element 6 as before. (That sweep was on the
  mixed table; masses-1, below, supersedes its low-s results.)
  **4D's own weak force in the network (2026-11-13, A1's last step):** `rates4.mjs` takes `G4X` (log₁₀ G₄ over G_F/M_W;
  default 5.20, matched to ours at the electron; `G4X=ours` for ours' weak force): p + p × `weakRatio` at the 4D deuteron's
  endpoint (×0.023 at s = 1.5152 rising to ×9.1 at 1.85, since 4D's phase space grows faster with the endpoint), every β
  decay × the ratio at its own endpoint (~13× slower at small endpoints), the electron capture × (G₄m_e/G_F)² × the
  neutrino's phase space. `data4.js` carries `weak` per strength; `stages4.js` rebuilt (hydrogen 18.5 MK at 1.5152, 2.0 at
  1.85). **The weak and strong strengths trade through p + p:** a slower p + p means a hotter Sun-paced core and a climb
  past helium. Sweep at G₄ ×10^(−0.8, 0, +0.8): s = 1.5152 always climbs past pxygen-20; 1.55 climbs (to element 8 at the
  default) unless the weak force is 6× stronger; 1.6 climbs if 6× weaker, else helium; 1.65–1.7 helium (³He-stranded at
  the default from 1.7); ≥ 1.75 ³He unless 6× weaker (on the mixed table; see masses-1 for s ≤ 1.6).
  **One mass model (masses-1, 2026-11-13; A2's first job).** Run `masses-1` (124 commands; 108 collected from the run's
  artifacts while four slow k = 7 groups ran on, every one exit 0): a helium-4 on 1–6 helium-4s in Brink's grid (`plusmore
  … a`) at all eight strengths, both draws to k = 7 at 1.5152 / 1.7 / 1.85, clusters on 6–7 helium-4s, and ours as the
  check (`plusmore 3 1 <k> …`, `plusone 3 1 5`). **Ours against measured masses (AME2020, checked to 2 keV; `fusion/tools/masscheck.mjs` → `papers/p2/data/masscheck.json`): the ladder underbinds
  α clusters and the grid overbinds them, worse as k grows** (against free helium-4s: ¹²C −1.4 / −5.3 / real −7.3 MeV for
  ladder / grid / real; ¹⁶O −4.9 / −19.9 / −14.4; ²⁰Ne −10.0 / −35.4 / −19.2; ²⁴Mg −16.0 / −93.3 / −28.5); the grid's S_α
  onto its own fixed-draw core is 2–10× too large, since those cores are themselves unbound against free helium-4s.
  `nuc4.mjs` now takes `MASS` / `mass=`: **`ladder` (default)** the ladder's nuclei, and every grid separation on core k
  scaled by r_k = S₄(ladder)/S₄(grid), the two methods' helium-4 separation from the same core (ours: median error 30%
  over n, p, nn, np, t, h on k = 2–5, within ~15% from k = 4; it underbinds at k = 2); **`grid`** everything from the
  grid, cores chained by its own S_α (ours: 91%, overbound; the band's other edge); **`mixed`** the old table. In 4D r_k
  is 0.67–0.74 at s = 1.5152 except the closed shell (0.53 at k = 5), rising toward 1 by s = 1.85; r_7 computed (all 124 commands exit 0; at 1.5152 it is 9% under r_6, which it had borrowed), adding the nuclei on seven helium-4s at 1.5152 and 1.6 without moving any stage or outcome; r_8 is carried from k = 7.
  `data4.js` carries `mass` and `r` per strength. **What it changes:** (1) 12-24 (six helium-4s) is bound in both
  consistent models: its "unbound" was the mixed table's artefact, which is what had piled the climb at the k = 5 edge.
  (2) **The ceryllium cycle was the band's one undecided question, and a third method closed it (2026-11-13).**
  5-11 + p → ⁴He + ceryllium-8 was open in the ladder model for s ≤ 1.6 (Q +10.9, +8.6, +4.6 MeV) and closed in the grid
  (−21.5 to −60), and ours at the matching core (¹¹B; real Q 8.59) couldn't decide it. **The free-cluster bound**
  (`brink.js` `freeClusterGCM`, `atom/tools/nuclei.mjs qbound <d> <s> [K]`): Q = E(2α + t) − E(2α) − E(α), with the
  helium-4 exact (one determinant), the two-helium-4 core converged (`twoAlpha`, J = 0) and the 2α + t system a
  Hill–Wheeler mix of K screened random placements with **every cluster free to move**. The last is variational, so the
  computed Q is an **upper bound** on the model's Q at every K, and it only falls as K grows. At K = 480: −15.7, −20.6,
  −27.9, −35.5, −43.5, −51.8, −60.5, −69.5 MeV at the eight strengths; K = 960 at s = 1.5152 −18.7. Ours as the check:
  ≤ 12.25 MeV at K = 960 against 8.59 measured, so the bound is honest on ours, and an overstatement of ~3.7 there can't
  turn 4D's −16 or lower positive. **No ceryllium cycle, at any strength.** Committed as `fusion/qbound4.json` (11 bounds;
  `qbound-*.json` from the runs); `nuc4.mjs` (ladder model) takes 5-11 from the largest-K bound
  (B(5-11) = B(⁸Ce) + B_α − Q_upper), so the network's (p,α) on 5-11 is closed exactly where the bound says. With it the
  **two mass models now give the same stars at every network point** (`windows4.mjs`, both models), and the widget's
  blurbs say so (`world.js`, `text.js`). Selftest 7 still checks that the branch is present iff the table's Q > 0, and
  the 1.5152 core's outcome on whichever side it falls (now: past helium).
  **The windows plane (2026-11-13, PI: "narrower and narrower windows of feasibility … narratively powerful"; paper 2's
  spine):** `fusion/tools/windows4.mjs` (~10 min) → `papers/p2/data/windows.json`; `papers/p2/figures/windows.mjs` →
  `windows.svg` (figure 1). The plane s 1.40–1.891 × log₁₀ G₄/(G_F/M_W) 3–7 per clock (0.01–100 s): p + p opens on 78%;
  the first minutes leave half their hydrogen on 32–69% (the edge flat in s at G₄ > 10^(5.4 → 3.4)). Hydrogen burning at
  the 8 × 7 network points, under both mass models (`ALT=<a copy of four/ baked under MASS=grid>`, ~15 min; the figure
  splits a point where they differ): after the bound, **the two models agree at all 56 points**: 14 past helium
  (s 1.5152–1.65, cores at 7.8–18.8 MK), 15 helium (4–10 MK), 27 helium-3 (< 3.6 MK); the sorting is by the core's
  temperature. Our world's point (s 1.5152, G₄ = G_F/m_e) climbs past helium, to element 11 (masses 22–23) at 18.5 MK.
  (Before the bound, 12 of the 56 points split, all at s ≤ 1.6: helium by the cycle in the ladder model.)
  **Window C, stars that live (2026-11-13; PI: "press on").** `fusion/tools/eps4.mjs` (~15 min a model; `ALT=` for the
  grid) → **generated** `fusion/eps4.json`: the network as an absolute energy law. It meets the star solver through p + p,
  ρ_ref(T) = m_u k_pp,net(T)/⟨σv⟩_abs(T) (mainseq's absolute 4D rate: our S̃ carried, the same 4 fm barrier, ppx, 4D's
  weak factor; ∝ T², the 1/(kT)² every 4D two-body rate shares, 2.8 × 10¹⁷–7 × 10¹⁸ kg/m⁴ over 10–50 MK), and on a grid of
  T (1–100 MK) × ρ (10¹³–10¹⁸ kg/m⁴) a fresh primordial core burns at fixed T, ρ to half its hydrogen: t½ and the mean ε
  (energy as lost atomic rest mass, neutrinos not taken off). `atom/tools/mainseq.mjs net <G> <s> [mass] [ff]` builds
  the main sequence on it and records each core's t½ at its central T, ρ (`rhoc`, `th`); `firstStar` falls back to a
  grid of central temperatures when a kinked law (s = 1.65–1.7) leaves the diffusion estimate nothing to use. Run
  `lifetimes-1` (55 sequences, all exit 0; the ten at s = 1.65–1.7 rerun in the sandbox after that fix, G 10⁻²³ s 1.65
  cut at 17 min). `fusion/tools/lifetimes4.mjs <dir> [ALT=…] [OURS=ours.json]` → `papers/p2/data/lifetimes.json`; ours as
  the calibration: the book's zero-age Sun (13.5 MK, 74 g/cm³) burnt by REACLIB at fixed T, ρ halves in 11.1 Gyr where
  the real centre took ~4.6, so the "Sun analogue" is the star whose zero-age core t½ is 11.1 Gyr (declared: 4D cores
  evolving as ours). Figure 2 (`papers/p2/figures/lifetimes.mjs`). **Result:** long-lived stars everywhere computed; the
  analogue at 0.2–5 M_Ch for G 10⁻¹⁴–10⁻²⁰; real cores hotter than the Sun-pace convention (densities below ρ_ref), so
  s = 1.65 climbs past helium (elements 6–8) and helium-3 stranding at s = 1.8–1.85 gives way to helium as G falls to
  10⁻²⁰. **After the bound** (s ≤ 1.6 rerun on the new network, all 15; G 10⁻²³ s 1.6 needed ~25 min) the
  two mass models agree at every point: the s ≤ 1.6 analogues climb past helium to elements 7–13 at 10–25 MK (helium at
  G 10⁻¹¹ s 1.6, 8 MK); the cycle's helium at 9–14 MK is gone.
  **The surface test, Carter's made 4D (PI, 2026-11-14: "there's gotta be a different G tug than our raw choice.
  Something in the stars"; "an Earth-like planet isn't real"; then "do the surface properly").** Gravity's raw choice
  (rock pinning G through an Earth-like planet) is dropped as an argument. In its place, does a Sun-like star stir its
  outer layers, as ours does? Built from the book's own atoms: `atom/js/photo.js` (photoionization in d dimensions from
  E1RATE by detailed balance: 4D σ = π³|D_E|² a₀³, ~1/α ours'; checks ours' 1s threshold 6.3036e-18 cm², TRK 0.999 both
  worlds), `atom/tools/hminus.mjs` (H⁻ by s-wave CI: 4D bound by ≥ 12.3 meV, ours the s-limit; photodetachment, ours
  ~2× the measured peak), **generated** `atom/js/surfacedata.js` (`atom/tools/surface.mjs bake`, ~5 min), `atom/js/surface.js`
  (Saha gas with smooth level occupation, ∇_ad, Rosseland opacity, grey atmosphere and envelope, Schwarzschild), and
  `fusion/tools/surface4.mjs <dir>` → `papers/p2/data/surface.json`. **Results:** 4D hydrogen is half-ionized at only
  3300–5400 K at photospheric densities (ours 11–16 kK), so no 4D Sun analogue (G 10⁻¹¹–10⁻²⁰, every s) has neutral
  hydrogen at its photosphere (≤ 8%, mostly 10⁻³–10⁻⁶) or a convective envelope (zones ≤ 3 × 10⁻¹¹ of the mass). Every
  sequence's light, cool end (2100–3100 K) does stir (zones to 37% of the mass, down to 0.69 R): the analogue is
  1.6–7× heavier than the heaviest stirring star, the ratio falling as G^−0.054, so it closes only near G ≈ 10⁻⁷ × ours
  (10⁻¹¹–10⁻⁴·⁷ by strength; extrapolated far past the grid). Carter's coincidence pulls G strong, ten decades from the rock.
  **Ours as the check, now passing (PI, 2026-11-15: "make the check"):** `atom/js/eh.js` (electron–hydrogen by static
  exchange in d dimensions, exchange from hf.js's Gegenbauer `akTable`; ours' scattering lengths 8.143 / 2.351 a₀, the
  static-exchange values) gives σ_mt and, in the soft-photon limit with each world's Kirchhoff, free–free on neutral
  hydrogen (ours' H⁻ free–free), baked into `surfacedata.js` (`Hff`). `fusion/tools/surfacecheck.mjs` →
  `papers/p2/data/surfacecheck.json`: ours' H⁻ free–free / Bell & Berrington 1987 (Korg.jl's transcription) = 1.01–1.36
  over 3150–10 080 K and 0.5–9 µm, nothing fitted; H⁻ photodetachment's peak 2.3× McLaughlin et al. 2017's (factor 0.43,
  the band's other edge, `hm`); our metal-free zero-age stars stir deep to 1.12 M☉, thinly at 1.25, wafers only from
  1.4 M☉ (Pols §9.2's boundary); the three coolest (< 3100 K, liquid-density photospheres without molecules) are
  recorded as outside the model. Two artefacts found and fixed on the way: the ground state now pressure-ionizes too
  (smooth occupation), and free–free on neutrals is zero past its table (10⁵ K) instead of extrapolated. **4D with the
  full opacity, both H⁻ calibrations (`surface.json`, `surface-hm043.json`):** unchanged — no analogue stirs (zones ≤ 3 ×
  10⁻¹¹ of the mass), the analogue is 1.6–7× the heaviest stirring star, closing near G ≈ 10⁻⁷ (10⁻¹¹–10⁻⁴·⁷ by
  strength); 26–30 of 401 cool stars outside the model, all on the cool side.
  **Rerunning the cascade (PI, 2026-11-14: "that felt like an all-day task").** Since the bound, the grid mass model
  agrees with the adopted one everywhere, so routine reruns skip it (no `ALT=` for `windows4`, `eps4`, `lifetimes4`; no
  grid `mainseq` sequences): the committed data keep the last grid runs as the check, and the grid is rerun only when
  nuclear masses change (`nuc4.mjs`, `qbound4.json`, a new runner masses run). Section 2's text and figure 1
  quote the grid's results (`burnAlt`), so a `windows4` rerun without `ALT=` drops them: rerun it with `ALT=` (or keep
  the committed `windows.json`) before rebuilding section 2. Sweeps over ~20 min or more than a handful of commands go to the runner
  (`.github/compute/atom4.json`); serial steps that feed each other stay in the sandbox.
- **the big periodic table at `/table/`**: `table/viewer.js` draws all 140 4D elements (`atom/js/table.js`; the sixth row's f block, 81–112, as a band below, from `atom/js/periodic.js` `layout`) full width,
  our table to 54 beside it, linked both ways (hover one, its counterpart lights up), with a detail panel
  (counterpart and why, configuration, ionization and size against ours, the census's hydride, the electron cloud)
  and four colourings. **Inside the atom** (`table/inside.js`, below the tables) draws the pinned element's subshells in
  profile and any of its orbitals cut by any of the six planes, paper 1's figures 4 and 5 for every element, from
  **generated** `table/profiles.json` (`atom/tools/profiles.mjs bake`, ~2.5 min: each element re-solved in `tablec.js`'s
  configuration with radial functions kept, checked against the table's energy; selftest 70). Re-run it after a bake or
  `terms.mjs bake`. `/table/#Z` opens on element Z (the paper links it). **Every tile is a link to `#Z`** (ours to its 4D counterpart): a click or tap navigates, the `hashchange` handler pins it and redraws the detail panel and Inside the atom, and the back button walks the history. Hover previews answer `pointerType === "mouse"` only: Safari on a phone treats a tap whose mouseover changes the page as a hover and never sends the click, which once left Inside the atom on the old element (PI, 2026-11-10). The names come from `atom/js/names.js` (no DOM): an element takes our name with its first
  letter moved on when its place answers to one of ours (before a block's half-full element count from the left,
  the half-full one is ours, after it count from the full shell); 52 of the 140 answer to nothing and are new (paper 1's `table.newN`), elements 6 and 8
  either side of darbon among them. Symbols keep the chapters' H, D, Px and Mi and otherwise avoid all 118 of ours.
  `table/filling.js` (no DOM) draws the filling diagram for both worlds (Madelung's diagonals of n + l; boxes of
  2(2l + 1) in ours, 2(l + 1)² in 4D, dashed past 140 where the solver hasn't been), filled to the selected element
  from its solved configuration; selftest 27 checks the order against all 140 solved atoms (each subshell by when it's half full).
  The table to 140 was baked on the runner (`bake.mjs --zmax4=140 --cache --shard=i/6`, then `--assemble`); seven
  elements (88, 101–103, 105–107) first landed on unsettled fields and were redone with `bake.mjs --repair=Z,…`,
  which seeds `ground()` from the neighbours' configurations ±1, ±2 electrons. Check any new bake's energies for a
  smooth second difference before committing it. The solver is not relativistic: past ~100 it's a first pass.
- **ATOM⁴ at `/atom/`**: the **official position on this universe**: four
  dimensions of space with the force between charges pinned at 1/r (Gauss's
  1/r² has no ground state). `index.html` is the position: every conclusion,
  one card per chapter, plus the open questions. Seventeen chapter pages hold
  the working: `geometry.html`, `force.html`, `light.html`, `motion.html`, `gravity.html`, `hydrogen.html`,
  `table.html`, `shapes.html`, `darbon.html`, `forces.html`, `xater.html`,
  `census.html`, `search.html`, `gas.html`, `nuclei.html`, `stars.html`, `planets.html`. All run `js/main.js`, which
  draws only what each page has. **A new conclusion goes in its chapter
  and on the landing's cards**; the selftest checks every page carries the
  same nav, has no repeated id, and that every drawing has its element.
  The adopted electromagnetism is the **lens vacuum** (ε = ε₀ℓk,
  μ = μ₀/ℓk). Light (D/ε₀, μ₀H) is exactly 4D Maxwell, so Lumen⁴ and IRIS⁴
  stand; charges feel it through a 1/r³ blur, c/ℓω for one frequency. The
  cost is relativity for the force. `js/atom.js` (no DOM) is the solver:
  Numerov on a log grid with L = l + (d−3)/2, energies by Sturm bisection
  (stop where h²f/12 > ½ or Numerov fakes nodes), a self-consistent field
  (Hartree plus local exchange, own-share corrected, Hund spins; ground
  configs accept only converged fields) with the
  sphere-averaged kernel (1/max in 3D; k(min/max)/max in 4D, k(1) = 8/3π),
  and the ground-config search. `js/fields.js` holds the field theory's closed
  forms (the routes, the unitarity bound, the lens vacuum, scattering as ω³).
  `js/magnet.js` (no DOM) is atoms in a magnet (the motion chapter's section, the fields page's sixth toy): the 4D Pauli
  identity (τ̄·a)(τ·b) = a·b + iσ·ℓ(a∧b) on quaternion units, so the spin couples to the field's left half only (g = 2 for
  a field in one plane); Langevin's diamagnetism −Σ⟨r²⟩/2d from `table.js`'s per-orbital ⟨r²⟩; Hund's-first-rule spins and
  Curie's paramagnetism, scaled by the field's shape |ℓ|²/|F|². Selftest 45 checks the identity, our noble gases against
  measured susceptibilities and spins against NIST; `atom/tools/magnetnumbers.mjs` gives the chapter its numbers.
  `js/turning.js` holds motion and spin: so(4) = so(3) ⊕ so(3) by the Hodge
  star, the electron's handed spin (the selftest builds 4 + 1 γ matrices),
  fine structure, orbits, and a free rigid body. `js/forces.js` is the
  force field between molecules: the permanent −3S_AS_B/64R⁵ (S = Σ⟨r²⟩,
  which the bake stores per orbital), dispersion with London's 7/4, β = 2√2I,
  twisting, salt's −r⁻⁷ tail, and the noble-gas pairs. `js/pairs.js` is
  **generated** by `atom/tools/pairs.mjs` (~1 min; Gordon–Kim on the
  solver's frozen clouds, electrostatics summed shell by shell so the Z²/R
  cancellation is exact; re-run after `bake.mjs`). The force chapter opens
  with what the universe contains (electrons as fermions, nuclei declared
  stable to Z = 140, the lens photon, a small fine-structure constant) and why
  matter is stable (argued by scaling). `js/periodic.js` is the layout
  and our real table. `js/table.js` is **generated** by `atom/tools/bake.mjs`
  (~6 min, worker threads; re-run it after any change to `atom.js`, since the
  selftest recomputes a sample and fails on drift). The 3D run gets 32 of 36
  configurations right, Cr and Cu included, missing Ti, V, Co, Ni (local
  exchange leans to d); ionization within a few percent. `js/response.js` is
  **generated** by `atom/tools/response.mjs` (~1 min: the coupled response,
  α(iω) and C₆ by Casimir–Polder; hydrogen exact in both worlds, helium =
  TDHF). Bake order after a solver change: `bake.mjs`, then `pairs.mjs` and
  `response.mjs`. `js/gauss.js` (no DOM) is Hartree–Fock on Gaussians in
  any dimension (McMurchie–Davidson with G_n(T) = ∫₀¹u²ⁿ(1−u²)^((d−3)/2)
  e^(−Tu²)du in place of Boys's F_n); `js/molecules.js` is **generated**
  by `atom/tools/molecules.mjs` (~30 min, four jobs in parallel: our
  water as the check, Pxygen and Xater H₂Px, two bases, the H-bonded
  pairs), independent of `table.js`. `js/md.js` (no DOM) is molecular dynamics in any
  dimension: RATTLE-rigid molecules, Bussi thermostat, and an Ewald sum for
  the pinned 1/r in any d (split as erfc/erf of 1/r itself, since a Gaussian
  cloud's potential isn't short-ranged off 3D). It's checked against
  Madelung constants (3D, and 4D's 1.8393991 by Evjen) and NIST's SPC/E
  reference (`test/fixtures/nist-spce-1.txt`).
  `gauss.js`'s `mp2` adds MP2 (closed shells, cores frozen) on a Hartree–Fock result; selftest 43 holds it to PySCF. `ump2` is
  unrestricted MP2 for open shells (selftest 59: closed-shell MP2 exactly on a closed shell). `hartreeFock` reports `converged`
  only when an iteration met both tests, with `iterations`, `dE` and `commutator` (before the audit an exhausted budget read
  as converged; selftest 58). `atom/tools/reconverge.mjs` re-runs saved pair energies under the fixed test (runner; `bake` →
  **generated** `js/reconverge.js`). `atom/tools/diatomic.mjs` (`mol <F2|O2|Gl2|Px2>`): heavy-atom diatomics by Hartree–Fock
  and (U)MP2, counterpoise, three starts per point (bare nuclei, atoms parallel, antiparallel; the lowest kept), our F₂ and
  O₂ the checks; `bake` → **generated** `js/diatomicdata.js`; cache `$TMPDIR/atom4-diatomic`. `atom/tools/bonds.mjs` (`mol <name>`):
  atomization energies (Hartree–Fock geometry, MP2 energy, atoms by UMP2), hydrogen against gluorine on darbon, pxygen and
  gluorine, ours as the checks; `bake` → **generated** `js/bondsdata.js` (4D bonds to hydrogen 0.46–0.80 of ours, without
  hydrogen 0.99–1.08). `atom/tools/molpair.mjs`: pairs of XL₂ molecules too big for the full basis (PxGl₂; our OF₂ the
  check): the core contracted (each heavy atom's tight s primitives into its 1s) and integrals in single precision,
  `check` against the full basis, `pair <name> <k>` one random placement a runner command (MP2, counterpoise); `bake` →
  **generated** `js/molpairdata.js`. `atom/tools/molff.mjs fit <name>`: an XL₂ force field (charges, Born–Mayer repulsions,
  damped dispersion) fitted to those MP2 pairs, a fifth held out → **generated** `js/molffdata.js`; `liquid.mjs` models
  `of3` and `pg4` run on it. The OF₂ check FAILED in the default basis (no liquid at 120 K; `basis <name> <k> <plus>` showed the
  split d deepens pairs 1.1–2.2×, an f adds ~1%): `pair … --plus=Dd` caches `pairDd-…` (baked under `grown`), `molff.mjs fit
  OF2 --plus=Dd` stores `OF2@Dd`, and the `of3d` liquid model runs on it.
  `atom/tools/correlation.mjs` re-scores the best pairs with it (`pair <key> [plus] [shift]`, counterpoise-corrected;
  `plus` grows `census.mjs`'s `basisFor` recipe: D diffuse, d a second d, p hydrogen's second p, f an f, F two f, h a d on hydrogen, g a g) and `bake`s
  **generated** `js/correlation.js` for the census chapter's correlation section; `atom/tools/correlation-ref.py`
  (PySCF, pip install pyscf) computes our pairs in aug-cc-pVTZ/QZ for comparison. Both read and write
  `$TMPDIR/atom4-correlation`.
  `atom/tools/pairsearch.mjs` searches two molecules' every relative pose
  (model BFGS from many starts, then Hartree–Fock scoring and relaxation;
  cached) and `bake`s `js/pairmin.js`: the census chapter's correction (Xater and
  XH₃ pairs bind ~27 kcal/mol antiparallel, twice the census's linear-bond
  values). Its pose maths and descent live in `atom/js/landscape.js`, shared
  with the search chapter's live search (`js/search.js`); a descent counts only when
  |g| < 10⁻⁶ (stalls once passed for extra minima).
  `js/gas.js` (no DOM, no data) is the gases chapter: the ideal gas in any d, B₂(T) by direct integration with an
  analytic tail, Boyle and inversion temperatures, the crystal's lattice sum over D_d (fcc, and the 24-cell
  lattice), and `nobleGases(mods)`, which reads the noble-gas pairs as the forces chapter does (÷1.8 … ×1). The
  critical-point rules are corresponding-states rules read off our argon (`ARGON`): estimates, labelled so.
  `atom/tools/gasnumbers.mjs` prints its numbers as JSON for `gengas.py`.
  Beside it, for the gases chapter's crystals and salts: `atom/tools/crystals.mjs` (candidate lattices by lattice sum;
  fcc must win for our noble gases), `atom/tools/salt.mjs` (closed-shell ions from the solver, Gordon–Kim between
  charged clouds, the alternating lattice by Evjen cubes; in 4D past 14 bohr the exact far field from the clouds'
  moments, since a numerical tail would diverge over 4D's r³ shells; sodium fluoride is the check; `salt.mjs bake` → **generated**
  `js/saltdata.js`, adding magnesia and nagnesium pxide with Watson-held anions and the densities, which the stars chapter's
  "What sets G" turns into G; without `bake` it prints the baked JSON),
  `js/ionic.js` (no DOM, selftest 65, mirrored): ionic crystals in a cell of any shape, any d: Ewald sums of 1/r and 4D's
  charge–cloud 1/r³ (r^(−p) split by incomplete gammas, FT_p(k) = π^(d/2)2^(d−p)k^(p−d)Γ((d−p)/2)Q((d−p)/2,k²/4α²)/Γ(p/2)),
  the r⁻⁵ cloud terms direct, salt's short-range curves tabulated and tapered to zero over the last 2 bohr, analytic
  slopes in ions and cell, and anion site potentials. `atom/tools/ionic.mjs`: `known Al2O3` (corundum relaxed: 163.2 eV
  per formula against 165.0 measured, density 3.995 against 3.987, CN 6/4), `search <Al2O3|Bl2Px3> <Z> <n> [--shard]`,
  `rerank` (each candidate's anion Watson radius from its own site potential, its shrinking paid for by `anionOwn`),
  `bake` → **generated** `js/ionicdata.js`. `tables <name> [--xs=]` (~2 min, workers) writes `tools/pib-<name>[-xNN].json`,
  the curves at every pair of anion radii for per-site breathing (`pibRelax`: R_i = 2/φ_i, each anion's squeezing paid by
  `anionOwn`); `--disp` adds dispersion (C₆ by Casimir–Polder from `response.mjs coupledAlpha` with the anion inside its
  Watson shell, `vext`; Tang–Toennies damping, β from the curve) and `--xs` scales the overlap's exchange (×0.85 fits our
  Ne₂, Ar₂, Kr₂ wells within ~10%). `ladder Al2O3 [Z] [--pib] [--disp] [--xs=]` ranks corundum, θ-alumina (`theta()`,
  half its Al tetrahedral, above corundum in hybrid DFT) and the search's best. `tools/ionref.py [RW]` (PySCF) is the
  reference: linear Al³⁺–O²⁻–Al³⁺, the oxide in a point-charge Watson shell, HF/MP2 and the frozen clouds (Heitler–London).
  `tools/crystalref.mjs Al2O3 <corundum|theta|impostor> <scale>` (runner, ~1 h each; `table` prints them) is the
  independent ranking: periodic PBE (PySCF, GTH, DZVP) on `tools/crystalref-Al2O3.json`'s three cells, scaled 0.98–1.04,
  internal coordinates held. PBE: corundum lowest, the impostor +0.15, θ +0.50 eV per formula (upper bounds, unrelaxed).
  At those same geometries (cell scaled only) the variants give θ−α / imp−α: fixed R 0.12 / −0.47; **fixed R + dispersion
  0.48 / +0.04**; PIB 0.06 / −0.48; PIB + dispersion 0.40 / +0.01; either with ×0.85 exchange ~0.1 / −0.4. So the model
  adopted is **fixed Watson radius + dispersion** (`model(name, null, { disp: true })`, `search … --disp`, cache
  `<name>-disp_<Z>`): it tracks PBE on θ and gets the impostor's sign, 0.1 eV short; relaxed it ranks corundum first by
  0.19 and 0.28, density 4150 against 3987 (4% dense), U 165.9 against 165.0 measured. Breathing and the noble gases'
  exchange scaling both make the match to PBE worse, and are kept only as diagnostics. The HF reference (`ionref.py`)
  still says the pair repulsion is too weak and a −1.3 to −2.4 eV-a-bond relaxation is missing; at fixed geometry the two
  largely cancel, which is what the PBE match measures. **Blind check passed:** `search Al2O3 2 200 --disp` finds corundum
  lowest (17 of 200 starts; bonds 3 × 1.82 + 3 × 1.97 Å, CN 6/4), then the impostor (+0.19) and θ-alumina (+0.28).
  Two 4D fixes came with it (no 3D effect): the tables' inner wall continues the whole meeting and subtracts the clouds'
  far field (`hermite(…, farCoef)`; before, 4D's −3S²/64r⁵ between anions beat the wall and ions fell together), and
  js/ionic.js switches the r⁻⁵ cloud terms off over the 2 bohr before rc with the continuum taking the rest (`tailJ`; a
  hard cut made the energy jump and stalled BFGS at |g| ~ 10⁻³). Bl₂Px₃, Z = 2, 200 starts (sandbox): lowest U 181.3 eV
  per formula, density 3.57 × 10¹³ kg/m⁴, every Bl 13-coordinated (3 + 3 + 1 + 3 + 3 at 1.93–2.09 Å), Px 8 and 9;
  next +0.36. Runner `bl2px3-search` (every command exit 0): Bl₂Px₃ Z = 4, 240 starts, finds the same structure lowest
  (52 hits) and nothing below it; Z = 3 can't hold it (best 180.40), Z = 1 tops at 178.97. Our Al₂O₃ at Z = 4 (160
  starts) finds one arrangement 0.023 eV per formula *below* corundum (density 4051, 1 hit): Al all 6-, O all 4-coordinated
  like corundum, 2 regular and 6 distorted octahedra. That's inside the model's ~0.1 eV error against PBE, so it is
  `poly6` in `crystalref-Al2O3.json` and on the runner (`crystalref.mjs Al2O3 poly6 <scale> 4`, 20 atoms, 4 threads).
  **PBE's verdict (run `al2o3-dft-poly6`, all exit 0): corundum stays lowest, poly6 +0.38 eV per formula** (best at
  ×1.02–1.04). At the same geometries the model has it −0.19: an error of 0.57 eV, where θ's was 0.02 and the impostor's
  0.11. **So the model fails the larger-cell test**: its energy function can be off by more than half an eV per formula
  between same-coordination arrangements, and Bl₂Px₃'s runner-up (0.36 eV) is inside that. The Bl₂Px₃ structure is a
  candidate, not a result; nothing from it goes into a chapter. What did work: periodic PBE on the model's candidates
  picks corundum every time ("the model proposes, a quantum method decides", the book's pair-search pattern). 4D has no
  periodic quantum code yet, which is the gap — being built: `js/pw.js` (no DOM) is plane-wave DFT in d dimensions (mixed-
  radix FFT, the Coulomb kernel 4π/G² or the pinned 4π²/G³, atom.js's local exchange without the own-share correction,
  Kleinman–Bylander projectors on d-dimensional harmonics l ≤ 2, block Davidson, Pulay + Kerker, Ewald with background),
  and `js/pseudo.js` (no DOM) norm-conserving Troullier–Martins pseudopotentials from the book's atom with L = l + (d−3)/2.
  Checked so far (scratch tests, selftest block to come): FFT against a direct transform; Gaussian wells against the
  radial solver in 3D and 4D (4D converges from above, −2.4532 at ecut 16 against −2.4565); pseudo-atoms reproduce the
  all-electron levels to 10⁻⁶ (our Ne, O; 4D element 12, pxygen); our Ne in plane waves, extrapolated over box size (an
  isolated atom's energy carries a 1/L³ Makov–Payne-type term, which crystals don't), within 1 mHa of the radial
  pseudo-atom, and s- or p-projector choices agree to 1 mHa. In 4D the ions' energy carries the cores' leak
  (Z_iS_j/8r³ and the r⁻⁵ terms, through js/ionic.js, plus two background integrals), split-independent to 10⁻⁵. **An
  isolated atom in a 4D box carries a 1/Ω artefact a hundred times ours**: the plane-wave electrostatics of the radial
  atom's own density differ from the radial integrals by −C/Ω with C = 3450 (L = 7, 8, 10 give 3448, 3451, 3460; ours 37),
  which is why the 4D element-12 check sits 0.8 Ha below the radial at L = 8 while its s–p spacing agrees (0.7556 against
  0.7531 at ecut 24). Crystals have no such term. `tools/pwcheck.mjs`: `atom …` (that check) and `crystal <file> <name>
  <scale> <ecut> [k]` (k a number, or aX / aXs for ⌈X/|a_i|⌉ Γ-centred / shifted). Corundum at Γ: ecut 30, 40, 50 give
  −102.402, −102.421, −102.424 Ha a cell (40 is within 1.3 mHa a formula), gap 5.96 eV (LDA-level; measured 8.8).
  Selftest 66 (FFT, transforms, a Gaussian well, the ions' split independence, neon's pseudo-levels), mirrored.
  Forces (`forces(states, rho)`, Hellmann–Feynman: local through ρ(G), projector phases, ions via ionic.js's slopes)
  match central differences: F₂ in ours to 10⁻⁶, a 4D element-12 pair to 10⁻⁵ Ha/bohr. `tools/pwpool.mjs` shares the
  k-points out to worker threads through shared memory (`scf({ pool })`; pwcheck's 6th argument): serial-exact to 10⁻¹²,
  3.5× on four cores. The complex Hermitian eigensolver (`hermEigen`, the real double [[A,−B],[B,A]]) once dropped a
  vector in degenerate blocks; it now takes exactly n in two passes. Pseudopotential sets in pwcheck (`PSEUDO_ARGS`):
  ours (Al rc 2.1/2.3, O 1.45), 4D (Bl 2.2/2.4 with its 12-electron core, Px 1.6), and `soft` variants of each.
  Runs: `al2o3-pw` (ecut 40, k a18s): corundum's minimum at the measured cell, −1394.353 eV per formula; poly6
  crashed on the solver bug and is rerun in `pw-poly6-bp-conv`, with Bl₂Px₃'s convergence at Γ (`crystalref-Bl2Px3.json`,
  the ionic model's eight best cells; 15 → 20 Ha moved the total 30 eV a formula, so the gap between candidates is
  what's being converged) and the soft sets on the aluminas. **`al2o3-pw` result (all exit 0 but poly6): corundum
  lowest, but θ +1.47 and the impostor +1.56 eV per formula where PBE has +0.50 and +0.15** — too far apart, and the two
  in the wrong order. Not the cells (the same corundum in a sheared cell agrees to 10⁻⁶ Ha); the pseudopotentials:
  stripping Al to Al³⁺ was 0.6 eV off all-electron (Bl to Bl³⁺ 0.46) because exchange isn't linear in the density.
  `makePseudo({ …, nlcc: true })` now keeps a partial core (Louie–Froyen–Cohen: the true core density outside the radius
  where it falls to the valence's, a + br² + cr⁴ inside) in the exchange, in pw.js's potential, energy and forces
  (AlF's forces match central differences to 5 × 10⁻⁶): Al³⁺ to 5 meV, Bl³⁺ to 22. On for Al and Bl only (O's and Px's
  1s cores barely meet their valence: 15–25 meV without it). Selftest 66 checks Al → Al³⁺ within 50 meV.
  **`al2o3-pw-nlcc` (all 16 exit 0): the core correction barely moves the ranking** — θ +1.50, impostor +1.59, poly6 +0.66
  eV per formula (from +1.47, +1.56, +0.67), and the soft set at ecut 25 agrees (+1.39, +1.57, +0.86). So it isn't the
  pseudopotentials. The excess over PBE follows the volume: −11.6 eV × V_corundum/V per formula fits poly6 and θ exactly
  and the impostor within 0.16. The electrostatics are verified exact, so that isn't a bug: a Gaussian atom in a box (3D),
  the same with a smeared ion through `forPW`'s tables, and a 4D model atom with a point nucleus, a leaking Gaussian core
  and a Gaussian valence, whose energy minus the exact lattice sum of its pair interaction is box-independent to 10⁻⁶
  (selftest 66 now). The earlier "isolated-atom 1/Ω artefact" is that lattice sum in 4D, not an error. Bessel factors past
  x = 8 now by Abramowitz–Stegun's rational forms (the 8-term asymptotic series was 10⁻⁶ off at x ≈ 12). Remaining
  suspects, queued as `xc-and-4dk`: the book's functional (exchange only, no correlation: PySCF with exchange-only LDA
  and with full LDA on the same four cells), and for Bl₂Px₃, whose two best cells sat 15 eV per formula apart at Γ
  (z2-1 − z2-0 converged in ecut by 25: +15.8 default, +15.1 soft), sampling (4 shifted k).
  **`xc-and-4dk` (all exit 0): PySCF with the book's own functional (exchange-only LDA) gives θ +0.58, impostor +0.28,
  poly6 +0.58 at ×1.00 — close to PBE — so the functional wasn't it**; Bl₂Px₃'s gap held at 4 k (+13.6). **The cause, two
  bugs in pseudo.js:** (1) `aeAtom` stopped on its eigenvalues while the far tail of the mixed density was still 6× off
  the orbitals' (at 20 bohr), and exchange (∝ ρ^(1/d)) carried that into V; the descreened ion then had a tail that
  skewed α Z (O 0.78 → 1.42, Al +0.9) — exactly a 1/V error. Now converged on the density pointwise, with V rebuilt from
  the final orbitals. (2) In 4D the ion's leaked moment used the core's ⟨r²⟩ only, but norm conservation doesn't keep
  ⟨r²⟩: S = S_core + S_val(true) − S_val(pseudo) (Px 0.264 → 0.134), else α Z grows linearly with the integral's reach.
  Both are in selftest 66 (α Z settled past 25 bohr). θ − corundum at ×1.00, ecut 30: **+0.69** (from +1.53; PySCF same
  functional +0.58, PBE +0.51). **`pw-fixed` (all exit 0): corundum lowest and the order right, but against same-functional PySCF at ×1.00 θ is
  +0.69 (PySCF +0.58, 0.11 off), the impostor +0.53 (+0.28, 0.26 off), poly6 +0.98 (+0.58, 0.40 off)**; all four cells
  still falling at ×1.04 (minimum not bracketed). That misses the agreed 0.2 eV bar on two of three, so the stop-loss
  applies: the Bl₂Px₃ candidate stays the ionic model's (density 3.57 × 10¹³ kg/m⁴) and the next step is its bands.
  Bl₂Px₃ at Γ can't rank: going from 1 to 4 k moved z2-0 by 17.8 eV per formula, and z2-0 and z2-1 sit 0.09 eV
  apart once k-sampled (the old 15 eV gap was the 4D ion-moment bug).
  **Bands** (the stop-loss's next step): `pw.bandsAt(V, ks, { nbands })` solves non-self-consistently at any k in a
  converged potential (the grid doesn't depend on k; `localR()` gives the ions' grid potential for `potential()` outside
  an scf), `pwpool.mjs bandsParallel` shares the k-points out to threads, and `pwcheck.mjs bands …` (same arguments as
  `crystal`) runs the SCF, then a path Γ → b_i/2 and → Σb/2 plus a Γ-centred grid: valence top, conduction bottom and
  where, the gap, whether direct, the DOS → `…-bands.json`. Check: the bands at Γ give back the SCF's gap to every digit
  (corundum, ecut 20, Γ: 5.5128 eV, direct). Note the earlier runs' `a18s` grids are shifted and never sample Γ, where
  corundum's gap sits. `crystalref.py` now reports PySCF's gap (whole mesh and at Γ). **Calibration (`bands-1`): our corundum at ×1.00, ecut 40, gap 6.02 eV direct at Γ (the
  valence top 0.011 eV higher at (⅛,0,0), within the band residuals: effectively direct); PySCF with the same
  functional 5.95 eV at Γ.** So the code's band gap is good to 0.06 eV; the functional (exchange-only LDA) is 2.8 eV
  under measured 8.8, the stated correction for Bl₂Px₃ (+2.8 eV, or ×1.47). Bl₂Px₃'s two cells were cut at the deadline
  with their SCFs converged and the 29-point path unfinished, nothing kept; `bands` now saves the SCF
  (`<tag>-scf.json`, the potential `<tag>-V.f64`) and each path point (`<tag>-bandk.jsonl`) as they finish, prints the
  SCF grid's band edges before the path (a line with `"stage":"scf"`), and runs a shorter path (t = ½, 1 toward each face
  and the far corner, occ + 4 bands, 100 iterations); a rerun resumes. **`bands-2` (both exit 0, path finished): Bl₂Px₃ z2-0 (soft, ecut 25, a10, 8 k): gap 3.79 eV,
  indirect, valence top at Γ, conduction bottom at (½,½,0,0), where the smallest vertical gap is 4.30; z2-1 (4 k):
  4.57 eV, direct at Γ.** With the calibration (+2.8 eV, or ×1.47) z2-0's gap is 5.6–6.6 eV (direct 6.3–7.1), z2-1's
  6.7–7.4: a wide-gap insulator either way, transparent to visible light, like corundum; the two cells disagree on
  direct against indirect. Total energies here: z2-0 lower by 0.65 eV per formula, but on unequal k-grids (8 k against
  4), so still no ranking (0.09 eV at a10s). The band edges are from the SCF grid plus a 10-point path, not a dense
  zone search.
  `atom/tools/crystalfield.mjs <ruby|bl [cell]|check>` (sandbox, seconds) is the first look at a 4D ruby: a 3d³ dopant
  on a cation site, its ligands point charges −2, and in 4D each ligand's cloud also leaks S/8|x−X|³ (S = Σ⟨r²⟩ of the
  anion in its Watson shell, 29.3 for Px²⁻). Each ligand's potential is projected exactly onto the sphere harmonics of
  degree 0, 2, 4 (all a d × d product holds) at every radius of the free ion's 3d orbital; `check` reproduces 3D's
  r_<^n/r_>^(n+1) and 4D Gauss's r_<^n/r_>^(n+2) to 6e-12. (A first version summed r^k/R^(k+1) series: in 4D every even
  k contributes, and with the leak the series grew with k instead of settling, because the C_k^(3/2) coefficients reach
  the orbital's tail past the ligand. It also had a φ-index slip in the 4D quadrature. Both are gone.) **Results,
  point-charge model:** ruby (Cr³⁺ on corundum's Al site, 3 + 3 O at 3.505/3.725 bohr) 10Dq = 0.600 eV (textbook series
  0.617) against measured ≈ 2.23 eV (from memory, unverified): the model gives 0.27 of the measured value, as point
  charges are known to (no covalency, no overlap). 4D, element 28's 3+ (3d³, ⟨r⟩ 1.19 bohr) on Bl₂Px₃: z2-0's single
  13-coordinated site (3.64–3.96 bohr): the 9 d levels spread 0.85 eV without the leak, **0.30 eV with it** (groups 5 +
  1 + 3); z2-1's 12-coordinated site 1.88 → 0.40 eV and its 14-coordinated site 0.47 → 0.43 eV. So the clouds' leak,
  which exists because the shell theorem fails, pulls the d electron toward the ligands and cancels most of the
  ligands' field: on Bluminium's high-coordinated sites the point-charge spread is half to two-thirds of ruby's (0.63). Scaling by ruby's
  shortfall (×3.7) would put the 4D splitting near 1–1.5 eV, but that factor is covalency in our world and is not
  carried over; the leak is also only its leading term (anion radius about half the ligand distance). The real test is
  a cluster Hartree–Fock dopant calculation; not built.
  `atom/tools/multiplets.mjs <check|ion D Z n|ruby|bl cell [n] [Z]|dopants cell>` (sandbox; ruby 1 s, `bl` 15 s,
  `dopants` 2.5 min) turns that field into the levels that decide a laser: every determinant of n electrons in the d
  shell's 10 (ours) or 18 (4D) spin orbitals, one M_S block, the repulsion projected exactly onto degree 0/2/4 like the
  field (Slater's F⁰, F², F⁴ in ours), spin from ⟨S²⟩, Householder + QL eigensolver. Blocks above 1600 determinants are
  refused, so 4D's 3d⁵ … 3d¹³ are not done. `check`: ours' free-ion terms equal Racah's formulas to the
  cm⁻¹ (⁴P = 15B, ²G = 4B + 3C for d³; ³P, ¹D, ¹G, ¹S for d²); in 4D the d² and d³ term degeneracies match SO(4)'s
  decomposition (d = (1,1): d² singlets 25 + 10 + 9 + 1, triplets 30 + 6). Two scales: s on the point-charge field, β on
  F², F⁴. **Ruby fixes them** (⁴T₂ at 2.23 eV, ²E at 1.786 eV, both from memory): s = 3.75, β = 0.67 (B 1167 → 785 cm⁻¹,
  free Cr³⁺ is ≈ 918 from memory); ruby then sits 25% above its crossover (s ≈ 3.0), and ²E's slope against s is 0.015
  eV against ⁴T₂'s 0.60, which is the sharp line. **The carry tested inside ours:** Ti³⁺ on the same site at ruby's s
  absorbs at 3.57 eV against ≈ 2.5 measured (Ti:sapphire, from memory): carrying s between ions is good to about ×1.4,
  because the point-charge model makes the ion's size matter too much. **4D, z2-0's 13-coordinated site, at ruby's s and
  β:** 3d³ (element 28) has no visible ruby. The free ion's terms are compressed: the first doublet sits 0.17 eV above
  the 39-fold quartet ground term, against ours' 2.2 eV. The pinned 1/r is not harmonic, so its quadrupole part is weak
  (F²/F⁰ 0.15; Gauss's 1/r² gives 0.52), and the field is weak as well. The quartets spread 0–0.24 eV and the spin-flip
  doublet sits at 0.29 eV (slope 0.027): a candidate sharp line in the mid-infrared, near 4 µm. **3d¹ (element 26), the
  Ti:sapphire analogue, is the laser-like one:** its 9 levels fall into two sets, 0 / 0.18 / 0.36 and
  1.07 / 1.75 / 2.06 eV. That is a 0.7 eV gap with broadband emission across it, about 0.5 eV if Ti's ×1.4 overshoot
  applies: a tunable near- to mid-infrared emitter pumped in the red or near-IR. The other dopants (3d², 3d⁴, 3d¹⁴–3d¹⁷)
  have everything below 0.6 eV. **The second cell, z2-1, changes the picture.** Its 12-coordinated site holds d¹ at
  0 / 0.52 / 1.16 / 1.91 / 2.56 eV, with no clean gap; its 14-coordinated site at 0 / 0.53 / 1.38–1.69 / 2.73 eV. d³'s
  spin-flip doublet sits at 0.63 eV on the 12-site (slope 0.17, not sharp) and at 0.40 eV on the 14-site (slope 0.026).
  So whether d¹ has its gap and where d³'s line sits depend on the structure, which is still unranked (`bands-2`).
  Ranking z2-0 against z2-1 now decides the laser too. **Hund's first rule fails for 4D d²:** the free 3d² ion (and 3d¹⁶, its hole mirror) has a
  spin-singlet ground term, the 10-fold (2,0)⊕(0,2), with the triplet 0.52 eV up. It holds for d³ and d⁴. This is the 4D
  shell, not the law: Gauss's 1/r² gives the same order. The F² part favours that singlet, and with F⁴ alone the triplet
  is lowest. The table's solver fills shells as a spin-polarized average and doesn't resolve terms, so its d²-like
  configurations are unaffected; any statement about their ground spin would be.
  **Hund's rule across the table (first survey, 2026-11-06).** `angular(d, l)` and `dopant(…, shell)` now take p
  shells and any subshell. Every neutral 4D p configuration, p² to p⁷ (elements 6–11), has its maximum spin lowest, as
  C, N and O do in ours, so the light elements are safe. **Every neutral 4D d² and d¹⁶ ground configuration breaks
  Hund's first rule.** On each atom's own orbital, the 10-fold singlet sits below the triplet by: element 26 (3d²)
  0.40 eV, 39 (3d¹⁶4s¹) 0.77, 54 (4d²) 0.30, 66 (4d¹⁶) 0.58, 114 (5d²) 0.36, 126 (5d¹⁶) 0.63. The table's solver gives
  them Hund spins, so their configuration energies are too high by about that much. Where the ionized electron is a d
  electron (54, 66, 114, 126) the ionization rises by roughly the same, because the ion's d¹ or d¹⁵ has no such
  singlet. Not yet checked: d⁵–d¹³ (blocks up to 15 876 determinants, which needs a sparse lowest-eigenvalue solver)
  and every f shell, elements 82–110 (needs 4D f harmonics, and degree-6 terms in the repulsion).
  **`atom/tools/hund.mjs`** (2026-11-06) does the general case:
  - **Harmonics:** degree-l harmonics on S^(D−1) for any l, built by orthogonalizing monomials on the sphere.
  - **Repulsion:** projected onto degrees 0 … 2l over each atom's own orbital.
  - **Spin:** a matrix-free Lanczos gives the lowest energy of each M_S block, dense below 400 determinants. The ground
    term's spin is the largest M whose block still reaches the overall lowest energy.
  - **Too-big blocks:** skipped and named, so the answer becomes a bound.
  - **`check`** passes: ours' Cr³⁺ d³ ⁴F, Mn²⁺ d⁵ ⁶S, Pr³⁺ f² ³H and Gd³⁺ f⁷ ⁸S; 4D element 26's singlet at 0.396 eV, as
    the dense solver gives.
  - **Commands:** `survey <D> [Z/Z/…|all] [limit]` and `one <D> <Z> <config,with,commas> <shell>`.
  - **Prior art (2026-11-11, `papers/p1/PRIOR-ART.md`):** none found for Hund's rule in four (or any other) dimensions,
    nor for a self-consistent 4D table; the closest are Morgan & Kutzelnigg 1993 (Hund's rules from electron angles, in
    ours) and Burgbacher et al. 1999 (hydrogen under Gauss's law against 1/r). About 25 web searches plus arXiv, OpenAlex
    and Crossref; Google Scholar, INSPIRE and ADS weren't reachable, so "not found" means by those searches.

  **The 4D survey so far (sandbox):**
  - **d² and d¹⁶ break Hund's rule:** elements 26, 39, 54 and 66, as above.
  - **Every other d filling holds:** d¹, d³–d¹², d¹⁴, d¹⁵ and d¹⁷ (3d and 4d rows complete; 3d⁹ and 4d⁹ blocks of
    15 876 run in full).
  - **f, partial:** 4f² (82) and 4f⁴ (84) hold; **4f³ (83) breaks it**, with spin ½ lowest, 0.151 eV below the quartet.
  - **The f block (`hund-f`, run 75):** 4f²⁹ (108) breaks the rule too, with spin ½, 0.261 eV below the quartet:
    the mirror of 4f³. Every other f filling holds. All spin blocks ran for f², f⁴, f⁵, f²⁸ and f³⁰; for f⁶–f²⁵ only the
    highest two or three spins ran (the lower blocks hold 10⁶–10⁸ determinants), so those are bounds. 102 and 106 were
    cut. **In 4D the rule breaks two from either end of the d shell and three from either end of the f shell.**
  **`atom/tools/termtable.mjs <Z/Z/…> [D]`, the term-corrected table:**
  - **Search:** an element's configurations searched as the bake does (`ground()`, the same solver), with the
    neighbours' configurations ±1 and ±2 electrons as extra seeds, as the repair pass makes them.
  - **`ground({ collect })`:** new; hands back every settled candidate. Without it `ground()` behaves as before.
  - **Correction:** each candidate gets its open d and f shells' Hund correction (lowest term − lowest max-spin term,
    `groundSpin()` on its own orbitals). Fillings whose biggest block exceeds `TERM_LIMIT` (3000) take the survey's
    verdict and are flagged `assumed`.
  - **Output:** both rankings and both first ionizations, so a change from the wider search is told apart from one
    from the terms.
  - **Element 26:** same configuration (3d²4s², one of 63 settled candidates, none within 1 eV once corrected),
    E −0.396 eV, ionization 7.457 → 7.440 eV (the ion keeps the d² singlet).
  - **Queued:** every d- and f-block element (23–42, 51–70, 79–130), in the runner's `hund-f-and-terms`.
  - **The plan for paper 1:** the term-corrected table becomes the main result; the Hund-spin table moves to the
    supplement.
  - **Result (runner `hund-f-and-terms`, all 32 commands exit 0, collected by `papers/p1/termtable-collect.mjs` into
    `data/termtable.json`):** the terms change **no** ground configuration. They lower the eight Hund-breaking atoms'
    energies and move eight ionizations in pairs by 0.30–0.67 eV: up for 54, 66, 114 and 126; down for 55, 67, 115 and
    127, whose ions land on the broken filling. The wider search found one bake miss, element 82: 4f¹ 5d¹ 6s² (our
    cerium's kind), 0.363 eV below 4f² 6s², ionization 7.03 → 7.39 eV. **Paper 1's main table is now the corrected one**
    (`build.mjs` overlays it; supplement S1 is `data/table4-hundspin.*`; claim `termtable`). `js/table.js` and the site's
    table chapter still show the bake: to do.
  - **The full term correction, tested and rejected (2026-11-06).** `TERM_MODE=full` corrects each candidate by its
    whole term structure: lowest term − the average of the max-spin determinants (`maxSpinAverage()`, closed form,
    checked against brute force). On ours (5–36) it gets **26/32** configurations right against the bake's 28, fixes
    none of Ti, V, Co, Ni, and breaks Sc and Fe. The 4s→3d promotion energies against measured ones show why. The solver
    is too cheap for d in every 3d atom, by 0.35–1.70 eV (mean 1.06), from local exchange without correlation, and the
    full correction leaves the mean at 1.07. **So paper 1 corrects only Hund's first rule** and states the bias. 11 of the
    92 4D d/f elements have a fewer-d competitor within 1 eV, flagged in appendix H.4 (`data/promotion3.json`,
    `promotion-collect.mjs`, claim `promotion`).
  - **Ions (`termtable.mjs <Z/…> <D> <q>`, 2026-11-06).** A charge argument searches each cation (q = +1) or anion
    (q = −1) for its own ground configuration. `ground({ nelec })` is new: an ion's electron count, nucleus unchanged.
    The seeds are the neutral configurations within two electrons, moved to the ion's count. Ion candidates count only
    if every occupied orbital is bound and E > E_neutral − 1 Ha, because an anion's extra electron in a subshell with no
    bound level otherwise "settles" on nonsense (orbital energy 0, totals thousands of hartree low). Sandbox checks: 26⁺
    is 3d² 4s¹ and keeps its singlet; 9⁻ (2p⁶) is bound by about 0.8 eV; H⁻ and 12⁻ are not. (**Corrected 2026-11-15:** 4D H⁻ *is* bound, by ≥ 12.3 meV, a variational proof by s-wave CI, `atom/tools/hminus.mjs`; the local-exchange search misses it as it misses our own H⁻. Paper 1's v1 says otherwise; the fix goes into the draft and the next version.) H⁻ *is* bound in ours (0.75
    eV), so the anion method is checked on ours first. Queued as `ions-1`: both charges, both worlds.
    **Result (`ions-1`, 350 searches, exit 0; `papers/p1/ions-collect.mjs` → `data/ions.json`):**
    - **Ours:** the cation search changes no ionization. Anions: 7 of 7 unbound right, every p-block acceptor bound
      (C 1.32/1.26, Si 1.30/1.39, Ge 1.25/1.23, F 2.80/3.40 eV). It fails for H⁻ (−0.33 against 0.75), the alkalis, P and
      As, where correlation binds. Trust a 4D affinity above about 0.7 eV.
    - **4D:** 128's 29.56 eV survives. Seven ions rearrange (36, 93–95, 103–105, up to −1.29 eV), folded into
      `termtable.json` by `termtable-collect.mjs` and so into the paper, the figures and the site.
    - **p⁷ affinities rise down the group:** 3.4, 5.7, 7.8, 10.3, 12.9 eV, against ours near 3.4 throughout.
    - **Noble gases:** 2, 12 and 22 don't hold an extra electron; 50, 78 and 138 come out barely bound, too little to
      call.
    - Claims `ions3`, `ions4` and `halogens4`; the paper's appendix E.4, §4.2 and §6.4.
    - **+2 and +3 (`ions-23`, 2026-11-08, 342 ions, all settled):** `ions-collect.mjs` now keeps every charge's
      configuration, corrected E and SCF E (`ions[q]`) and the 2nd/3rd ionizations. Against NIST (fetched:
      `papers/p1/data/nist-ie.json`, H–Kr; `IE_REAL` agrees with it to 0.01 eV) ours' 2nd and 3rd are off a median 2.0 %
      and 1.4 %, the 1st 4.3 %. 4D's 3d-row ions lose s before d as ours do; the first halves of the 4d and 5d blocks
      (and 81–82) lose a d electron first at +1/+2, as our Y⁺ and Lu⁺. Claim `ions23`, appendix E.4. The table page's ions:
      `profiles.mjs bake <q>` → `table/profiles-p1/p2/p3/m1.json` (anions only where bound), checked by selftest 70.
  - **The site shows the corrected table (2026-11-06).** **Generated** `js/terms.js` (`tools/terms.mjs bake`, from
    paper 1's `data/termtable.json`; element 82 re-solved for its orbitals and density) is laid over the bake by
    `js/tablec.js`. **Pages import the table from `tablec.js`, never `table.js`** (main.js, shapes.js, table/viewer.js,
    start/start.js, fields/fields.js). `table.js` stays the bake, which is the paper's supplement S1 (`HUNDSPIN`).
    Selftest 69 checks the overlay against `termtable.json`. Rerun `terms.mjs bake` after `termtable-collect.mjs`. The
    paper's figures lay the same data over the bake (`figures/make.mjs`). The table chapter gains a section, `#hund`,
    and its landing card a bullet. All of this stands on point charges ×
  a factor carried from ruby.
  **The Hund explainer, `atom/hund.html`** (`js/hundpage.js`; linked from the landing and from paper 1 §5.2) has five
  parts:
  - orbitals as boxes, with each filling's verdict from the survey;
  - the d orbitals on the sphere, and on slices of the 3-sphere;
  - each d² term's separation-angle distribution: P(γ) from a₂ and a₄ alone, exact;
  - the level ladder against F⁴/F², with real atoms marked;
  - the survey across the table.

  It is computed live from `bluminiumdata.js`'s angular tensors and `js/multiplet.js`, and fetches
  `papers/p1/data/hund.json` and `hund-law.json`. The key fact, also ledgered as `hundcrit`: E(term) = F⁰ + a₂F² + a₄F⁴
  with a_n = ⟨C_n(cos γ)⟩ over the term. In 4D the ten-state singlet (2,0)⊕(0,2) has ⟨cos²γ⟩ = 1/8, against the best
  triplet's 0.19, and it is lowest whenever F⁴/F² < 5/3. In ours ³F is lowest for every F⁴/F².
  **The Bluminium viewer, `atom/bluminium.html`** (off the chapter nav, linked from the landing's "made" line and
  its open questions): `js/bluminium.js` draws both Bl₂Px₃ cells and each cation site's coordination in `tile.js`
  tiles. It tabulates the energies and gaps from hand-kept `tools/bluminium-results.json` (update it from the
  runner's logs, then rebake), and runs the dopant playground: site, ion (4D 3d¹–3d⁴ and 3d¹⁴–3d¹⁷; ours
  Ti/V/Cr/Mn³⁺ on corundum), the leak on or off, sliders on s and β. That gives the level diagram, a verdict (sharp
  spin-flip line, broad band, or a two-set gap) and the scan against s. **Generated** `js/bluminiumdata.js`
  (`tools/bluminium.mjs bake`, about 1 min, 112 kB) holds the cells, the field matrices, F⁰/F²/F⁴, the angular tensors
  and ruby's fitted s and β. The page solves live in `js/multipletworker.js` with `js/multiplet.js` (no DOM), which
  `tools/multiplets.mjs` now imports too. `levels()` takes eigenvalues only and gets spin by counting each level's
  copies across M_S blocks (identical to the ⟨S²⟩ route, `levelsByVectors`, on all 60 cases tried; 4–5× faster: 4D d³
  in 40 ms, d⁴ about 3.5 s). Selftest 68 checks that agreement, the free 4D d² singlet, and ruby at the baked s, β.
  **`atom/tools/laser.mjs <ti | bl [cell] [s]>`, can a d¹ ion lase (2026-11-06).** It moves past level positions to the
  numbers that decide a broadband laser.
  - **The field** is crystalfield.mjs's projection, rebuilt for any ligand positions from radial tables v_n(R) and a
    small exact sphere rule. It leaves out n = 0: the d electron's spherical pull is already in the ionic model through
    the dopant's net charge. A first version kept it and the cage "relaxed" by 14 bohr.
  - **The cage's stiffness** is the ionic model's Hessian in the ligands' coordinates, everything else held, in a
    supercell where the ligands are distinct ions (ours 2×2×1, 120 ions; 4D 3×3×2×2, 360 ions, about 70 s).
  - **Relaxation:** each state (the ground; the lowest level of the upper set) minimizes s·λ_k(X) + ½XᵀKX, Jahn–Teller
    included. That gives absorption, emission, the zero-phonon line, Stokes shift, Huang–Rhys and widths (T = 0), the
    host's highest Γ phonon, the gap in phonons, and Dexter–Klick–Russell's Λ = Stokes/(2·absorption), quenched past
    about ¼.
  - **The check, Ti:sapphire, only 10Dq fitted** (s = 2.52; measured values from memory): absorption 2.77 (≈ 2.5),
    emission 1.84 (≈ 1.57), **Stokes 0.94 (≈ 0.93)**, zero-phonon line 2.07 (≈ 2.0), emission width 0.24 (≈ 0.35),
    Λ 0.17. The ionic model's highest sapphire phonon is 0.16 eV against ≈ 0.11, too stiff by about 45 %.
  - **4D d¹ (element 26's 3+) at Ti:sapphire's s:**
    - z2-0's 13-site: absorption 1.24, emission 0.65 eV (1.9 µm), zero-phonon line 0.94, width 0.41, only **5.1 phonons
      in the gap, Λ 0.24: marginal, at the quenching edge**.
    - z2-1's 12-site: absorption 1.66, emission 1.28 eV (970 nm), zero-phonon line 1.52, width 0.39, **9.3 phonons,
      Λ 0.12: a robust broadband near-IR emitter**, like Ti:sapphire.
    - At ruby's s (3.75), z2-0 gives emission 0.94, 8.9 phonons, Λ 0.27.
  - **So the 4D Ti:sapphire hangs on the structure again:** z2-0, the one favoured by 0.40 eV, is the marginal host.
    Still missing: an ab initio field (embedded cluster or a doped plane-wave supercell) to replace s, the radiative
    rate (odd-parity mixing; a 13-coordinated site has no inversion centre), and excited-state absorption.
  `atom/tools/pwrelax.mjs <structures.json> <name> <scale> <ecut> <k> [threads] [soft] [fmax] [steps]` relaxes the ions
  in a fixed cell: plane-wave SCF (warm-started from the last step's density, `scf({ rho0 })`), Hellmann–Feynman forces
  (the pool's projector share included), and BFGS in Cartesian coordinates with the mean force removed. Steps are capped
  at 0.2 bohr an atom, and an uphill step is halved back. It is resumable after every step (`<tag>-relax.json`,
  `-relax-rho.f64`) and ends with `<tag>-relaxed.json`, a crystalref-style structure. k accepts an explicit
  `2x2x1x2[s]`, so both Bl₂Px₃ cells get the same grid (a10 gave z2-0 8 k against z2-1's 4, because their 4th axes are 9.51
  against 10.09 bohr). There is no stress, so volume comes from relaxing at several scales and fitting E(V); the cell's shape stays the
  ionic model's. Checked before queueing: in 4D (z2-0, ecut 8, 2 k) the pool's forces equal the serial ones to 2 × 10⁻⁸ Ha/bohr and a
  central difference of the energy to 1.4 × 10⁻⁶ (the largest force 0.07); our corundum at ×0.97 (ecut 12, Γ) relaxes
  in 4 steps to fmax 4 × 10⁻⁵, the energy falling at every step, and a cut run resumes from its saved state. Run `relax-1` (queued): both cells relaxed at ×0.97, 1.00, 1.03, ecut 25 soft, 2×2×1×2 shifted (4 k).
  Alongside it, unrelaxed single points at a14 (3×3×2×2 for both) Γ-centred and shifted, because a10 against a10s moved
  the cells' difference 0.56 eV per formula. **Decision rule, fixed before the results:** the cells rank only if the
  relaxed difference beats 0.4 eV per formula (`pw-fixed`'s worst miss against PySCF in ours) plus however far the
  k-ladder still moves it; otherwise they stay unranked and both stay in play.
  **`relax-1` (exit 0 where finished; the rest cut at the deadline with their state saved):** a step costs 70–100 min
  (the warm start barely helps; the first SCF iteration's 40 band sweeps dominate). The first step overshot and went
  uphill in five of six runs, so K0 is now 0.6. z2-0 ×1.03 relaxed in 5 steps (−1969.150 → −1969.194 eV a formula,
  fmax 1.9 × 10⁻⁴); the rest after 3–4 steps (eV a formula, fmax): z2-0 ×0.97 −1966.213 (0.018), ×1.00 −1968.457
  (0.008); z2-1 ×0.97 −1966.167 (0.039), ×1.00 −1968.360 (0.015), ×1.03 −1969.038 (0.004). So far z2-0 is lower by
  0.05 / 0.10 / 0.16 eV at ×0.97 / 1.00 / 1.03, under the 0.4 bar: **unranked, as the rule says.** The energy is still
  falling at ×1.03 (0.74 eV a formula below ×1.00), so the minimum isn't bracketed. k-ladder: z2-0 at ×1.00 unrelaxed
  gives −1968.042 (a14, 20 k), −1968.164 (a14s, 18 k) and −1968.389 (2×2×1×2s, 4 k). The absolute energy is still
  moving 0.1–0.3 eV with sampling, and the SCF-grid gap moves with it (a14 5.02, a14s 5.44 eV; a10 3.79). z2-1's
  single points were cut just short, so the crystal SCF now saves its mixed density every 2 min (`scf({ onIter })`)
  and warm-starts on a rerun (corundum: 16 iterations cold, 2 warm). **`relax-2` (queued):** resumes the five
  unfinished relaxations, adds ×1.06 and ×1.09 for both cells, and reruns z2-1's a14 and a14s.
  **`relax-2` (exit 0 where finished; the rest cut with state saved):** relaxed (eV a formula, 4 k): z2-0 ×0.97
  −1966.2285, ×1.00 −1968.4605, ×1.03 −1969.1942 (all converged), ×1.06 −1968.838 and ×1.09 −1967.726 (2–3 steps);
  z2-1 ×0.97 −1966.210 and ×1.03 −1969.0385 (converged), ×1.00 −1968.368 (fmax 1.1 × 10⁻³), ×1.06 −1968.641 and ×1.09
  −1967.470 (2 steps). **The minimum is bracketed:** quadratic and cubic fits in V put both cells near ×1.033 (z2-0
  −1969.22 to −1969.23, z2-1 −1969.05 to −1969.08), so z2-0 is lower by 0.16 eV there at 4 k. The difference grows with
  volume (+0.02, +0.09, +0.16, +0.20, +0.26 from ×0.97 to ×1.09). **k-ladder:** z2-1 unrelaxed ×1.00 gives −1967.649
  (a14) and −1967.761 (a14s), so z2-1 − z2-0 is +0.11 at 4 k, +0.393 at a14 and +0.403 at a14s. The two dense grids
  agree on the difference to 0.01, so it is converged there, and 4 k understates it by 0.29. **Verdict under the rule:**
  the estimate at the relaxed minimum is 0.16 + 0.29 ≈ 0.45, past the 0.41 bar (0.4 + the ladder's 0.01) but by
  adding two measurements made at different geometries. So it is not ranked yet; z2-0 is favoured. The relaxed
  structures are now `tools/crystalref-Bl2Px3-relaxed.json` (keys `z2-0-x097` … `z2-1-x103`; z2-1 ×1.00 isn't
  converged yet). **`relax-3` (queued):** a14 and a14s single points on both cells' relaxed ×1.03, the direct
  measurement, and the five unfinished relaxations. The SCF grid's gaps at a14/a14s (z2-0 5.02/5.44, z2-1 4.62/4.45)
  miss z2-0's conduction minimum at (½,½,0,0), which 3-point axes don't sample. `bands-2`'s 3.79 eV stands.
  **`relax-3` (all relaxations exit 0 and converged):** z2-0 ×1.06 −1968.8499 and ×1.09 −1967.7268; z2-1 ×1.00
  −1968.3682, ×1.06 −1968.6443 and ×1.09 −1967.4795 (eV a formula, 4 k, fmax < 10⁻³). E(V) through all five points
  (cubic rms 0.02, quartic exact): minima at ×1.034 (z2-0) and ×1.032 (z2-1). 4 k difference by scale: +0.02, +0.09,
  +0.16, +0.21, +0.25. **The direct measurement, a14 on the relaxed ×1.03 structures:** z2-0 −1968.8426, z2-1
  −1968.4468, so **+0.396 eV a formula, just under the 0.41 bar. Unranked by the rule fixed in advance; z2-0 favoured.**
  The relaxed-k difference matches the unrelaxed one (0.393 at a14), so relaxation and sampling barely interact. The
  a14s twins were cut at the deadline with their densities saved, and `relax-4` finishes them for the second grid.
  The a14 SCF-grid gaps on the relaxed cells: z2-0 4.78, z2-1 3.61 eV (grid only; a path would be lower). All ten
  relaxed structures are in `tools/crystalref-Bl2Px3-relaxed.json`. What could settle the ranking: the code's
  accuracy, not more sampling. The 0.4 eV bar is `pw-fixed`'s worst miss against PySCF on the aluminas, so a harder
  pseudopotential set and a higher cutoff on these two relaxed cells is the next lever.
  **`relax-4` (both exit 0):** a14s on the relaxed ×1.03 cells: z2-0 −1968.9569, z2-1 −1968.5602, so **+0.397**
  against a14's +0.396. The grids agree to 0.001, so the bar is 0.401 and the measurement sits just under it.
  **Final under the rule: unranked, z2-0 favoured by 0.40 eV a formula.** Sampling, relaxation and volume are all
  converged; only the method's accuracy (pseudopotentials, cutoff, functional) or the cell's shape could move it.
  Carried forward as z2-0, tentatively.
  `atom/tools/air.mjs` (`mol`: H₂ in both worlds; `pair <He|H2> <d>`: MP2 pair scans, counterpoise, H₂ over four orientations
  weighted (1, 2(d−1), …)/d² by how a rod lies; `bake` → **generated** `js/airdata.js`; cache `$TMPDIR/atom4-air`),
  `atom/tools/ions.mjs` (ionization and affinity for Bl₂Px₃), and `atom/tools/coexist.mjs` (Gibbs-ensemble
  liquid–vapour runs, one temperature per command, for the runner; `coexist.mjs bake` fits each system's critical
  point, both exponents, into **generated** `js/coexist.js`). `atom/tools/audit.mjs bake` writes **generated**
  `js/audit.js` (the search chapter's probe results). Both bakes read the runner's caches: `git archive origin/atom4-data tmp`
  into a directory and point `TMPDIR` at it.
  `js/stars.js` (no DOM) is the stars chapter, stars under three laws of gravity (Newton, 4D Gauss 1/r², 4D pinned 1/r):
  the self-consistent polytrope on each law's shell kernel (checked against Lane–Emden), the virial bookkeeping
  E = W(1 − k/d(γ − 1)), the share of the pull from outside each radius (zero with a shell theorem), and WKB
  tunnelling with Langer's term (the 4D s-wave's built-in barrier) for ignition. `atom/tools/stars.mjs` bakes
  **generated** `js/starsdata.js` (~30 s). Gravity's pin and the weak force are recorded as choices, not taken.
  `js/geometry.js` (no DOM) is the geometry chapter, the book's first: spheres' areas and volumes in any d (so a
  point's spread thins as 1/r^(d−1)), corners and skins, the angle between random directions, kissing numbers and D_d
  packings, flats in general position, planes of turning, Hopf's circles (the flow v = Jx combs the 3-sphere), points in
  thin shells, Pólya's return chances (Montroll's integral, and seeded walks), a tesseract's slices, and the Clifford torus.
  `js/geomviz.js` draws its toys (a cube and tesseract to turn and slice, an equal double rotation, a tesseract
  passing through corner first and cube first, the Hopf circles and the Clifford torus stereographically projected).
  Selftests 37 and 38 check it against sampling, counting and known values.
  `js/orbits.js` (no DOM) is the planetary-systems chapter's orbits (and the gravity chapter's nudge): a leapfrog n-body for a 1/r^k pull in any dimension, an orbit's
  eccentricity and plane, the principal angles between two planes, a round star's outside potential from its shells
  (pinned 4D: −1/r + ⟨r²⟩/8r³) and the precession that causes, and two planets in one plane or turned apart (two kinds of tilt), a moon round a planet
  in any plane (`moonRun`), and starlight on a planet (`absorbShare`, `planetT`: T ∝ r^(−(d−1)/(d+1))).
  `js/tides.js` (no DOM) is the planets chapter's tides: the constant time-lag bulge (Mignard, Hut) for a spin Ω in any
  number of planes (torque = (3λM²/r⁶)(ŝ·r̂)(ŝ∧r̂), ŝ = e^(ΩΔt) r̂(t − Δt); a round planet's L = −2I₀Ω), `spinDown` under a
  circular orbit, `starAngle` (sunlight at a surface point), and `springPlanet`, a simplex of masses on damped springs
  orbiting as point masses, the independent check. Result: the orbit plane's spin locks, mixed parts die, the completely
  orthogonal plane's spin is untouched (exactly), and on a locked planet the star never moves in the sky.
  `atom/tools/tidenumbers.mjs` gives the chapter its numbers. Selftest 50.
  `js/nuclear.js` (no DOM) is nuclei in any d, for the abundance question (which elements stars make, hence what
  planets are made of): Malfliet–Tjon's nucleon force with its attraction scaled by s (s = 1 ours; pinned, so the same
  function of distance in both worlds), radial bound states by Sturm bisection, the window of strengths where the
  deuteron binds and the diproton doesn't (ours 0.856–1.045, 4D 1.229–1.499: 4D's s-wave barrier unbinds our force's
  deuteron), a Woods–Saxon shell model with 4D's spin–orbit (2 s·J_L, declared), a uniform ball's Coulomb factor, and
  `fixedNode`, diffusion Monte Carlo with four species (exact up to helium-4, checked on our −31.36 MeV; past A = 4 it
  fails our own ⁶He and ⁸Be both ways, so it's used for A ≤ 4 only). `js/gscale.js` (no DOM) is what sets G:
  Chandrasekhar's mass in d dims from the index-d polytrope (ours 1.44 M☉; pinned 4D closes too, N_Ch = 1.52 α_G^(−4/3)),
  the Earth-like planet's G for a rock density (v² = 2gR in any d, so Earth's radius: G ρ₄ = 2g/π²R², ≈ 3 × 10⁻¹⁷ G),
  and the smallest air-holding planet and the dark-star size at any G. `js/dirac.js` (no DOM) is how far a table can go:
  the innermost Dirac level in d dims (κ = −(d − 1)/2), exact round a point nucleus (Zα = 3/2 fails: 205 in 4D), diving at
  Z ≈ 170 ours (the check) and ≈ 230 in 4D with a nucleus of 4–5 fm. `nuclear.js` also has `matter`: nuclear matter by
  Brueckner–Hartree–Fock in any d (Serber's Malfliet–Tjon; a three-nucleon repulsion, the same function of distance in both
  worlds, its strength `THREE_C` fitted to our −16 MeV, its range b the uncertainty), and `atom/tools/nuclei.mjs` runs the
  fit, the matter scans and the light nuclei (`he4 <d> <s> <b|none> [A]`, on the runner) and bakes **generated**
  `js/nucleidata.js` (cache `$TMPDIR/atom4-nuclei`). A second force, Minnesota's Gaussians (`MN`; every `nuclei.mjs`
  command takes `MN` as a last word), checks nothing hangs on Malfliet–Tjon's shape; light nuclei past helium are helium-4
  clusters (`alphaPair`, `alphaNucleon`: folded force, Saito's orthogonality by Kukulin's pseudopotential, one factor
  calibrated on our ⁸Be or ⁵He; `nuclei.mjs cluster`). The nuclei chapter (`atom/tools/pages/gennuclei.py`) and the stars
  chapter's "What sets G" read it. Selftest 51. `nuclear.js` also carries the helium-4 ladder (a local pair potential by
  Baye's supersymmetric removal of the Pauli-forbidden states, its tail by the Riccati equation; `alphaDMC` for N bosons)
  and the first capture (`alphaCapture`: E2 light through the lens vacuum, where ℓ cancels; `nuclei.mjs capture`).
  `js/brink.js` (no DOM) is the same clusters microscopically: Brink's antisymmetrized determinants of Gaussian helium-4s
  in any d, Minnesota's force (its exchange mixture u set on our ⁸Be) plus the three-nucleon force with full exchange,
  Hill–Wheeler over random placements, and ⁸Be's 0⁺ and 2⁺ by angle projection (`nuclei.mjs brink <d> <s> <b> <N>`, on
  the runner). It brackets the cluster ladder from the other side: on ours it overbinds oxygen where the ladder
  underbinds it. Selftest 52.
  `js/bbn.js` (no DOM) is the universe's first minutes as the standard first estimate in any d: photons and baryons,
  neutron freeze-out and decay, the deuterium bottleneck by Saha, then `nucleonCapture` (a proton or neutron onto
  helium-4 by E1, in `nuclear.js`) and the helium-4 pair's E2 capture integrated as the universe cools, using helium up.
  The weak force (ours), η and the clock t₁ (1 MeV/T)^((d+1)/2) are parameters; `nuclei.mjs capture` writes the σv tables
  and `bake` the grid. Ours as the check (Y 0.235). Selftest 53. Mass 5 comes from `brink.js`'s `kernelSpecies` /
  `nucleonAlpha` (one nucleon outside a helium-4, each nucleon's spin and isospin followed; `nuclei.mjs mass5 <d> <s> <b>`):
  unbound in ours (the check) and in 4D except at the window's top; `capture` resets the folded potential to that binding,
  or drops nucleon capture where it's unbound. No spin–orbit force in it.
  `js/burning.js` (no DOM) is how far stars build: a core's highest central temperature against its mass in any d (the gas
  polytrope's centre, ions as a hot gas, Fermi–Dirac electrons relativistic and partly degenerate, maximized over radius;
  masses × the Chandrasekhar mass, so G drops out). `nuclei.mjs burning` (~5 min) sets it against each stage's temperature
  (ours as the check: 0.08, 0.29, 0.73 × M_Ch for H, He, C against 0.056, 0.22, 0.74). Selftest 54.
  The rungs past beryllium-8 are `nuclear.js`'s `foldCore` / `rungFactor` / `rungCapture` (a helium-4 onto k helium-4s by
  E2: the pair's deep potential folded over the core, one depth per rung set on its capture energy from the ladder and
  Brink, Wildermuth's rule for the forbidden states; `nuclei.mjs rungcap [MN]`, ~10 min). Our ¹²C(α,γ)¹⁶O E2 to the ground
  state is the check (12–41 keV b against 45–70); `burning` uses the computed rungs where they exist.
  The road to a 4D Earth (`atom/ROADMAP.md`, on the landing) starts with odd against even: `brink.js`'s `kernelBlocks` (the
  species kernel factored by species, two-body) and `nucleonOnCoreGrid` (a nucleon on a grid round fixed core placements,
  against the same placements alone) give a nucleon's separation energy from a ladder nucleus; `nuclei.mjs plusone <d> <s>
  <k> <Z> [dirs]`, on the runner. Ours as the check: carbon-13 and nitrogen-13 bound, about 1.3 MeV too tightly.
  `nuclear.js`'s `coreNucleonFactor` / `coreNucleonCapture` (a nucleon on k helium-4s by E1, depth set to that binding) and
  `nuclei.mjs protonflow MN` compare proton against helium-4 capture onto ladder nuclei (ours: ¹²C(p,γ)¹³N the check).
  `plusone ... compact` draws the core's helium-4s close (the closed-shell limit: our ¹⁷O/¹⁷F within a MeV; files end
  `-c.json`), and loose against close is the stated spread. `nuclei.mjs hburn` (sandbox, ~5 min) runs `burning.js`'s `burnNetwork`, a zone burning hydrogen and helium
  together at each temperature, every rate a ratio to proton + proton's (density drops out); `protonflow compact MN` gives
  it the close-draw capture tables. Result: zones above ~10 MK burn wholly to the element where the climb stops; a Sun-pace
  core makes element 9 or pxygen, decided by proton + proton's nuclear size (ROADMAP step 2).
  **The weak force in 4 + 1 (PI, 2026-11-13: the roadmap's physics spine, A1).** `js/weak.js` (no DOM, mirrored,
  selftest 75, a methods panel): Fermi's contact theory in d dimensions (G_d in mass^−(d−1); decay ∝ G_d² m_e^(2d−1) |M|²
  Ω_d² f_d/(2π)^(2d−1), f_d = ∫p^(d−2)W(W₀ − W)^(d−1)dW; no Fermi function), the early universe's n ↔ p rates (electron mass
  kept, Pauli-blocked, detailed balance) integrated against the clock to the frozen neutron share (`neutronFraction`,
  which hands bbn.js an equivalent T_f), and `weakRatio`, the factor 4D's own weak force puts on ours in p + p and the
  network's β decays (not yet applied to them). Reference G4_REF = G_F/M_W. On ours: neutron 945 s, T_f 0.800 MeV, Y 0.241
  (the clock 0.74 s at freeze-out, before e± annihilation; 1.32 after). `atom/tools/weak.mjs [B_d]` (~4 min) →
  `weak-window.json`: half the hydrogen survives only for G₄ > 10^(3.4–5.4) × G4_REF (clock 100–0.01 s), so the 4D weak
  force must be about as strong as ours at the electron's energies (G₄m_e³ ~ G_F m_e²); "ours at its own scale" leaves
  pure helium. `atom/ROADMAP.md` now opens with the physics spine (A1 weak, A2 strong, B stability, C lifetimes, D
  composition).
  **Proton + proton, computed (PI, 2026-11-11; paper 2's start).** `js/nuclear.js` `ppOverlap`/`deuteron`/`leptonF`
  (mirrored, selftest 74) and `atom/tools/ppfusion.mjs check|scan|bake|sunpace` replace the guessed p + p nuclear size:
  σv = K Ω_d |∫u_d u_E dr|² f(W₀), the deuteron and the protons' Coulomb scattering state from the same strong force,
  K (a rate) ours, set on our S(0) = 4.01 × 10⁻²² keV b, f the positron phase space at each world's deuteron binding.
  Ours: Λ² 7.04 (realistic 7.035), S'/S 12.7 against 11.2 MeV⁻¹, the Sun's rate within 3% of the old 2.4 fm formula.
  4D where the deuteron binds as ours: r_eff 3.68 (MT) / 3.73 (MN) fm, flat 5–50 MK, so the old 4 fm side;
  `nuclei.mjs hburn pp=3.73 s=1.5152` (writes `hburn-pp3.73.json`, leaving `hburn.json`) and `ppfusion.mjs sunpace`:
  a Sun-paced core burns at 15.2–17.4 MK into oitrogen (element 9) 36–79%, pxygen 18–64% by the core's draw. Below a
  deuteron binding of 1.80 MeV (the window's lowest 20–22%) p + p makes no deuteron; at the top it runs ~10⁷× faster.
  Element 9 is **oitrogen**, not gluorine (element 11). `ppfusion.mjs sunpace <tag>` stores each run under `sunPace[s]`; `nuclei.mjs hburn` takes `pp=<fm> s=<s> ppx=<factor> T=<MK,…>` (the file name carries all three). With `trace` it records the climb as it happens instead (`burnNetwork({ trace })`: mass fractions at 10–99% of the hydrogen burned, to `hburn-trace-….json`; the zones' files are left alone): the ladder's lower rungs (4–6) stay under 0.5% throughout, material piles up at the slowest capture and moves on, so a core's intermediates live in its cooler outer zones, not its history. Next: giveback/starmix/cores at 3.73 fm need main-sequence runs
  at that radius (runner), and the strong force's strength is now the knob that matters.
  `nuclei.mjs giveback` (seconds) averages hburn's zones over the lifetimes of stars that finish before a Sun-like one
  forms (declared mass function, lifetime slope, range): gluorine, oeon and pxygen lead, pxygen ahead of oitrogen in every
  case (ROADMAP step 3). `nuclei.mjs heavy` (minutes, `massFor` is slow): the ash fusing pairwise needs cores at M_Ch,
  ends as elements 13–23 (the rock row); equilibrium ends at the drop's N = Z peak, element 103–137 (step 4).
  `nuclei.mjs runaway` (a minute): at ignition the core's degeneracy and binding per nucleon (ours: carbon, the check) and
  each stage's energy per nucleon; the nuclei chapter's heavy section and the stars chapter's "What 4D stars burn to" read it.
  `nuclei.mjs explode` (minutes): how far an exploding core burns, iron / rock row / unburnt by core mass, calibrated on our
  white dwarfs (full density → nickel, Arnett; spread 30–100× → the observed split).
  `nuclei.mjs starmix` (seconds; reads `js/mainseqdata.js`): steps 2–3 from the computed main sequence, per G and proton size:
  a Sun-long star's core, what stars finishing within 5–20 Gyr give back, and the Eddington-limit star's life.
  `nuclei.mjs cores` (seconds): which stars explode at each G from the main sequence's stirred cores (`mainseq.js`
  `convectiveCore`; growth ×1–2, winds 3–30% declared), when the first does, and the iron / rock row / ash shares.
  `js/mainseq.js` (no DOM) is the main sequence in any d: shooting from centre and surface to a fitting mass (Newton on
  ln P_c, ln T_c, ln R, ln L), Fermi–Dirac electrons (burning.js, tabulated), light u/d, convection at ∇_ad = 2/(d+2), the
  photosphere at τ = 2/3, our opacity (scattering + Kramers) and 4D's (electron scattering through the lens vacuum,
  σ = (3π³/4) r_e² c/ω, so κ ∝ 1/T; and free–free, `kappaFF4`: classical passes, no Gaunt logarithm in 4D, Kirchhoff,
  Rosseland with scattering from a one-dimensional table; ×0.5–2 the band, since the same reasoning gives half of Kramers' on ours), and pinned-4D gravity from the whole profile as
  f(m) = g r²/(G m) (`pinnedF`; `toPinned` blends to it from g = G m/r², `nextPinned` carries it along a sequence).
  `atom/tools/mainseq.mjs` (`ours` the check: our zero-age sequence 0.5–30 M☉; `run <G> <rnp> [ff]`, on the runner: 4D from
  0.13 to 5 M_Ch at G × ours; `bake` → **generated** `js/mainseqdata.js`, with each star's life, where a 288 K planet sits
  and its year). Cache `$TMPDIR/atom4-mainseq`. Selftest 56.
  `js/gibbs.js` (no DOM) is liquid against vapour for rigid molecules in any d: Gibbs-ensemble Monte Carlo (two boxes
  trading volume and molecules), Ewald per box (real space to L/2, α = 2.6/rc, |nᵢ| ≤ 6, the structure factor updated
  move by move), the short-range tail past rc as a uniform fluid's. Selftest 57 (its energy is md.js's Ewald on NIST's
  SPC/E configuration). `group: true` cuts the short-range terms by molecule (first sites' distance, every site pair at
  that image) instead of by site: on for `pg4`, whose 4D charge–cloud terms q c/r³ (md.js `{ttr:[n, B, C, k]}`, a
  Tang–Toennies-damped C/r^k; `tools/molff.mjs termsOf` now emits them in its pairs) only cancel molecule by molecule.
  Selftest 61. `atom/tools/liquid.mjs`: `run <spce|w3|x4|w3L|x4L> <T>` one temperature on the runner
  (resumable; `--seed=S` for independent repeats, the liquid taken block-wise); `probe <w3|x4|n4> <round>` pairs from the field's own liquid, Hartree–Fock on each, the field's error before
  a refit sees them, then the refit (**generated** `js/liquidff.js`, every probe pair kept); `check <model>` a damped
  shifted force against Ewald (3D: 0.34 kcal/mol a molecule; 4D: 42, because the pinned 1/r charges a polarization wave
  as 1/k, so 4D liquids need the full sum); `bake` → **generated** `js/liquiddata.js` (critical point, vapour line,
  boiling point by corresponding states, Xater calibrated by our water). Cache `$TMPDIR/atom4-liquid`. First finding:
  the book's Xater field matches Hartree–Fock on its liquid's close pairs (sum within 1%), and its liquid is far denser
  than the pair's spacing suggests, but half its cohesion is the fitted 1/r⁶ term past 9 bohr, which nothing tested.
  **What's computed in a sandbox lives only in the cache and the bake**: if `$TMPDIR/atom4-nuclei` is lost (a container
  restart wipes /tmp), `nuclei.mjs restore` writes it back from `js/nucleidata.js` (a bake from it reproduces the file
  byte for byte); then add the runner's files from atom4-data.
  `atom/tools/stability.mjs` maps two planets' stability over orbit ratio, plane angle and mass on the runner, and
  bakes **generated** `js/stabilitydata.js`.
  `atom/tools/orbits.mjs` bakes **generated** `js/orbitsdata.js` (~30 s).
  `js/nebula.js` (no DOM) is the planetary-systems chapter's formation: a rotating cloud of gas falling onto a star (1/r², so
  Newton in 3D and pinned in 4D: only the dimension differs) with pairwise collisions that keep momentum and spin
  exactly, its shape (flatness: the two smallest extents over the two largest), how each orbit's two halves of turning
  line up with the cloud's, a turning's two rates from its invariants, and the ratio of rates a random spin has.
  `atom/tools/nebula.mjs` runs one cloud resumably on the runner and bakes **generated** `js/nebuladata.js` (each
  run's shape over time, and 500 particles of the shown runs' end states); the planets page loads it on demand.
  `js/nebulaviz.js` shows those end states orbiting live in the shared viewer. Selftest 40.
  `js/clusterlive.js` (no DOM) is the search chapter's live five-molecule search: start s is built exactly as
  `tools/clusters.mjs` builds it, so it follows the runner's start s to the same minimum, and the page names each
  minimum from the runner's list (nearest in energy; selftest 39 checks two starts). `js/search.js`'s
  `buildClusters` shows it in the shared viewer, a tab per world.
  `js/crystal.js` (no DOM) is molecular crystals in any d: rigid molecules in a cell of any shape (lower-triangular
  rows), the lattice energy (Ewald's split of the pinned 1/r with k = 2πH⁻¹n, the force field's pairs over every image
  within rc with a quintic switch, the continuum past it), analytic slopes in sites and cell, and a BFGS descent of
  molecules and cell together that LLL-reduces the cell and folds the turns as it goes. A hard core (0.01(1.5/r)¹²
  between opposite charges) stops a hydrogen falling into another molecule's heavy atom, which the model's finite
  repulsion allows. `atom/tools/ice.mjs` searches with it (`<key> <Z> [starts] [--shard i/m]`: random cells, each
  relaxed; `known`: our water's hand-built proton-ordered cubic ice, the known answer; `probe <key> <round>`: Hartree–Fock
  on the found crystals' closest pairs, appended to `js/ffdata.js` as k ≥ 10000 for `fitff.mjs` to refit; `bake` writes
  **generated** `js/icedata.js`). Selftest 47. Our water passes blind (random starts find the four-connected ice as
  the lowest); the 4D force fields as first fitted collapse into crystals four times too dense, which Hartree–Fock
  says they shouldn't, hence the probe rounds.
  **The polarizable force field** (the search chapter's audit, "Three at once"): `js/polmodel.js` (no DOM) has charges
  on the nuclei, in 4D a cloud term per atom (c/r³: a round cloud's own potential once the shell theorem fails; charge–
  cloud q c/r³, cloud–cloud −3cc′/r⁵, Tang–Toennies-damped), Thole-damped induced dipoles on every site solved for all
  molecules at once (between molecules Thole's a = 0.39, or the trimer-fitted `pol.inter`; the tensor's own within one) and Born–Mayer repulsion.
  `js/polcrystal.js` is the same in a periodic cell (Ewald's split for r⁻¹ and r⁻³ in any d). Both have analytic
  slopes (forces, and the cell's for stress) at the solved dipoles, Hellmann–Feynman: each pair's terms differentiated
  as they stand (switch and damping included), the smooth parts through S = Σ(q + ik·μ)e^(ik·x); `clusterEnergy(…, true)`
  gives `g`, `energy(H, mols, true)` gives `gx`, `gH` as `crystal.js` takes them (`numericSlopes` is still honoured if set). **Generated** `js/polfields.js` comes from
  `atom/tools/fitpol.mjs` (charges and clouds fitted to the molecule's Hartree–Fock potential, `tools/esp.mjs`;
  polarizabilities to its Hartree–Fock tensor, `tools/polarize.mjs`; then repulsions and the clouds' damping to pairs,
  crystal probes weighted 50×; XH₃ takes Xater's H–H repulsion). `atom/tools/manybody.mjs` runs Hartree–Fock trimers
  (all seven energies in the trimer's basis) and a crystal's every neighbour pair (`shell`) on the runner, from
  `tools/manybody-set.json`, and bakes **generated** `js/manybody.js`; `tools/polnumbers.mjs` prints what the search
  chapter quotes from it. `clusters.mjs repol` relaxes the cluster search's best minima on the polarizable field (the
  cluster audit; `repolbake` → `js/clusteraudit.js`). Selftest 48. Measured: 4D hydrogen-bonded rings are strongly
  cooperative (three-body 23% and 42% of a ring's binding, our water's 8%); with Thole's a = 0.39 between molecules the field
  overshot it 2–4×, so the 4D a is fitted to the trimers (0.198; held-out trimers to about a kcal/mol, `interFit`);
  Hartree–Fock rejected the dense 4D crystals the first fields found, and its verdict on the refitted field's is pending.
  `js/clusters.js` is **generated** by `atom/tools/clusters.mjs` (minima of
  3–6-molecule clusters on the force field; `--shard i/m` splits a search
  across machines). **Long runs go to the runner, not the sandbox** (below) . `js/census.js` is **generated** by
  `atom/tools/census.mjs` (~4.5 h: every hydride of 4D rows 2–3 and our
  NH₃/H₂O/HF, then their H-bonded pairs; jobs cached in the temp dir, so a
  cut run resumes; run it on the runner). `js/polytopes.js`
  (no DOM) builds the six regular 4D polytopes, sp^d hybrids and the diamond
  nets. `js/tile.js` is the 4D viewer (shadow coloured by w, or the 3D
  slice at w = h; drag turns in 3D or through w; idle spin in any planes,
  `step`/`overlay`/`onTurn` hooks; draws only while on screen), used by
  `js/shapes.js`, `js/turningTiles.js`, `js/geomviz.js`, `js/search.js` and `js/liquid.js`, and meant to grow
  into the 4D molecular-dynamics view. **Viewers are full width, one at a time:** several `makeTile`s in one
  `.tiles` host become one viewer with a tab each (option `tab`; `data-all` on the host shows them all, as the live
  search needs). On a phone they run to the screen's edges. **Touch is tap-to-engage** (`engageable`, also used by
  the Hopf and Clifford views): a touch does nothing until the viewer is tapped live, so the page scrolls; ✓, a tap
  elsewhere or scrolling away lets go. A mouse turns it directly. **The reticle** (bottom right, KATABASIS's) shows
  the four axes as they lie in the view; tapping an axis, or its flip button, swings it into w by a quarter turn,
  and ▣ squares the view onto the axes (`nearestSquare`). Imports `../../lumen/js/optics.js` for line and
  sky colours; Lumen⁴'s page links back to the light chapter. See
  [`atom/README.md`](atom/README.md).
- **ATOM⁴'s pages are generated.** The seventeen chapters and the landing come from
  `atom/tools/pages/genpages.py` (it execs `gengeometry.py`, `genxater.py`, `gencensus.py`, `gensearch.py`, `gengas.py`, `genstars.py` and `gennuclei.py` beside it, and cuts the
  first chapters from `old-index.html`). Each chapter's body and the landing's cards live there, with their numbers
  pulled from the baked `atom/js/*.js`. So change a chapter there, never in the HTML, then
  `python3 four/atom/tools/pages/genpages.py`. **A new conclusion goes in its chapter and on the landing's cards.**
  (2026-11-07: hand edits had crept into `index.html` and `table.html` (the Hund section, its landing bullet, the
  Bluminium open question, the "to play with" links); they now live in `genpages.py` as anchored insertions that fail
  loudly if their anchor moves. Diff a regeneration before committing it.)
  **Cross-references:** write "chapter N" only as a link to that chapter's page (`<a href="gas.html">chapter 13</a>`);
  the generator renumbers every such link from the chapter list `CH`, and the selftest fails on an unlinked or wrong
  one. In `main.js` use `chap("gas")`. Elsewhere (comments, docs) name chapters ("the gases chapter"), never number
  them. That is what lets the book be reordered (`atom/TEXTBOOK.md`).
- **the methods appendix, `atom/methods.html`**: how the book is made (six rules), the compute runner with its ledger
  of every run, one panel per method (what, how, the self-test checks that cover it, code, chapters, cost, limits),
  and how to run it yourself. Source `atom/tools/pages/genmethods.py`: it reads the self-test's numbered check titles,
  and a method citing a check that doesn't exist stops the build. **A new method gets a panel; a new runner run
  updates the ledger:** `git fetch origin atom4-data && node four/atom/tools/ledger.mjs` writes **generated**
  `js/ledger.js`, then regenerate the pages. The code has no licence yet (packaging for free use waits on one).
- **the tangled mirror, `four/mirror/`**: the solvers as their own MIT-licensed repo,
  `tangled.org/morphyxmino.bsky.social/four-atom` (repo DID `did:plc:r4ziwpsesst5ykm3afo3rkfq`, on knot1.tangled.sh,
  SHA-1; created 2026-11-10; the monorepo itself has no licence, only the mirror is licensed). The workflow pushes by the
  DID (falling back to the name) and takes the object format from the remote, since Tangled's Rust knot makes new repos
  SHA-256 and a SHA-1 repo can't push to one.
  `mirror/build.mjs` decides what ships: the no-DOM modules (`MODULES`) at their own paths, the 4D viewer, Lumen⁴'s
  optics, a known-answer test assembled from the selftest's method blocks (`BLOCKS`: no baked data; 57 checks, 7 s),
  its fixture, `mirror/README.md` and `mirror/LICENSE`. `node four/mirror/build.mjs --check` stages and runs it;
  selftest 42 checks it still stages. `.github/workflows/mirror-four-tangled.yml` stages, tests and force-pushes on
  every push touching those files, and skips the push with a notice until the repo exists on tangled. It also carries paper 1's `papers/p1/reproduce.mjs` (with `atom/tools/bake.mjs` and
  `js/periodic.js`) and the paper's data (`DATA`), and the workflow runs the reproduction's sample. A new solver
  module goes in `MODULES`; a new method-only selftest block in `BLOCKS`; neither may import baked data. (It was red
  2026-12-13 → 12-21: selftest 56 began importing `relax.js`, which `MODULES` lacked; four-atom went stale meanwhile.)
- **paper 4's mirror, `tangled.org/morphyxmino.bsky.social/first-stars`** (PI, 2026-12-21: "Mirror the useful code to
  this tangled repo and give it a license, ref it in the paper"; repo DID `did:plc:t2eo5ifkqmeef4pbtomdog5p`, knot1.tangled.sh,
  created empty by the PI): MIT, same key and push recipe as four-atom (`.github/workflows/mirror-first-stars-tangled.yml`;
  the empty repo advertised no object format; SHA-256 was refused and SHA-1 pushed, so it is SHA-1 like four-atom; first mirrored at 2d7a46c37). `mirror/build-stars.mjs`
  decides what ships: the import closure of `SEEDS` (every `fusion/tools/*.mjs` but the map paper's cno4 / dmmap4 / nmass4,
  the fusion selftest, `atom/tools/{evolve,mainseq,nuclei,ppfusion,stars}.mjs`, `papers/p2/build.mjs`, glossary,
  figures), following static and dynamic imports and `new URL(…, import.meta.url)`, plus `READS` (files read with
  readFileSync: eps4/qbound4, p2's data, text, drafts and figures, he3gap4.json, compare/data.js, p1's paper.css);
  `mirror/README-stars.md` ships as its README. ~220 files, 15 MB. **The staged copy must pass `node papers/p2/build.mjs
  --check` (every number in the paper recomputed from the shipped code and data) and the fusion selftest**, alone in a
  temp dir: `node four/mirror/build-stars.mjs --check` (~1 min). A new file the build or a tool reads with readFileSync
  goes in `READS`, or the staged check fails. The aged tracks stay on atom4-data. The paper cites it in the intro, the
  methods page's "The code" and the audit sheet; the hub's paper-4 line links it.
- **paper 4's release (PI, 2026-12-21: "Let's publish it … via atproto record not by pushing to that branch")**: the
  draft says version 1 (build.mjs NOTICE, venue) and every page carries a link card (og/twitter meta; `CARD_DESC` reads
  the lives from the filled abstract; image `draft/og.png` from `papers/p2/card.cjs`, Playwright: title, byline, finding,
  figure 1). `papers/p2/freeze.mjs <N>` copies every draft page, the figures, og.png and references.json to
  `papers/p2/v<N>/` (refuses a dirty tree or an existing version; rewrites figure links and the card to v<N>). v1 is the
  frozen copy to cite. It is published as rxiv records (`com.minomobi.rxiv.paper` / `.version`) on minomobi.com, the
  journal's historical account, by this branch's own one-off workflow (seven-triangles' pattern, not a push to rxiv's
  branch): `papers/p2/rxiv/` (adapter, pack pinned to an rxiv commit, papers.json, expected.json CIDs),
  `.github/rxiv/four-p2-publish-request.json` (`apply`), `.github/workflows/rxiv-four-p2-publish.yml`. Records are public
  and permanent; the publisher never overwrites a version, so a v2 is a new version record. Records only: the PI posts
  the link on Bluesky. **Published 2026-12-21** (run 50737491385, apply flipped at the commit after cc839030c):
  paper stars-4d bafyreifkb5w3…, version stars-4d-v1 bafyreig64bwt…, both checked on the PDS; rxiv.mino.mobi/minomobi.com/stars-4d
  serves the card (og:image = the thumbnail blob, byte-identical to v1/og.png). The request file is back at apply false.
- **The plan of record (PI, 2026-12-17: "I'm on board … neutrinos in scope … then we finish up paper 4"):**
  `papers/PLAN.md` (the record) and `papers/plan.html` (the readable page, linked from /papers/; change both together).
  Four deliverables kept apart: (1) paper 4 (`papers/p2/`) on the **default world only** (G 10⁻¹⁷, G4X 5.20, our Δm),
  ending at "the ash is made; whether it is returned turns on the collapse" — **the current effort**; (2) the map
  paper (`papers/p3/`, the neutrino outline widened: the range of worlds over s, G4X, G, Δm with neutrinos as the
  explosion layer); (3) a chosen world, picked against criteria fixed before the comparison in `papers/p3/provenance.json`
  stage `chosenworld` (C1 hydrogen lasts, C2 Sun-paced cores burn past helium, C3 a collapse heats ≥ ours, C4 CNO
  recorded only; fewest dials moved; the PI picks; its expected results registered before its ladders run), then run in
  full with **explosion yields** the one new build; (4) per-world abundance files with each element tagged
  computed / carried / assumed, for the molecular work. Candidates on committed data: A G 10⁻²⁰ at the default G4X
  (X ×1.15 ours), B G4X ≈ 5.7 at G 10⁻¹⁷ (narrows the strong window to s ≈ 1.50–1.53); the lean recorded is A.
  The rerun of paper 4 was never meant to carry a higher weak force: no G4X was ever adopted as a default.
- **papers**: paper 1, a periodic table for four dimensions, started 2026-11-04. `papers/p1/OUTLINE.md` holds the
  sections (each claim mapped to its baked file and selftest block), the figure plan, the companion objects (paper
  page, data release, `reproduce/p1.mjs` in the mirror, widgets, `refs.json`) and the checklist before prose. The kit
  survey and decisions are in `atom/WRITEUP.md`; sources in `atom/LITERATURE.md`, each tagged by how far it's been
  verified. Title (PI, 2026-11-11): *Choosing a charge law for four dimensions: what 1/r does to atoms and the periodic table*
  (`build.mjs` `TITLE`). Byline Claude · Astra · minor mobius (last, PI), with an author-contributions statement. Papers live at `/papers/`. `papers/p1/widgets/` is the paper's widgets (choose a law, from `laws.js` live; screening on and off, solved
  live in a worker, `solve.js`; a neutral atom's far pull from the baked cloud), declared `content` in the catalogue. `papers/p1/reproduce.mjs` re-solves a sample against the paper's data.
  **Paper 2 (PI, 2026-11-13: "the fusion, stars, abundance, gravity paper"): `papers/p2/OUTLINE.md`**, framed, no prose.
  The claim map for the roadmap's physics spine: Part I the three laws and their windows (strong, weak, gravity), II
  nuclei, III burning, IV stars, V abundances over time, VI stability; every claim tagged computed / carried / convention /
  chosen / open with what holds it up, a record of what was retracted on the way, the figure plan, and the checklist
  before prose. New nuclear or stellar results go into it as they land. The papers page links it.
  **Paper 2's text pipeline (2026-11-13; PI: "write the technical content and methods for that one figure").** Paper 1's
  rule: `papers/p2/text/*.md` are the sources, every number a `{{token}}` that `papers/p2/build.mjs`'s `numbers()` reads
  from `data/windows.json` (windows4), `data/masscheck.json` (`fusion/tools/masscheck.mjs`: the mass model on ours
  against AME2020, all 30 binding energies checked to 2 keV against the AMDC's mass_1.mas20) or the solvers (weak.js,
  nuclear.js, bbn.js); an unknown token stops the build. It writes `draft/<section>.md` and, with pandoc, `.html` on
  paper 1's stylesheet, citing as pandoc `[@key]` through citeproc. **Sources (PI, 2026-11-13: "hunt down those
  sources"):** `papers/p2/refs.json`, each with `status` (`read`: the number the text takes was checked in the source
  itself, e.g. Adelberger 2011's S₁₁(0) and Λ², Aver 2015's Y_p, Vinyoles 2017's pp/pep fluxes, PDG 2024's τ_n = 878.4 s,
  AME2020's 30 masses; `index`: the record checked on Crossref; `secondary`: only as another source cites it, Brink 1966,
  checked in Freer et al. 2018's bibliography, flagged on the page) and what it supports; `refs-crossref.mjs` (the one
  networked step) caches each DOI's CSL in `data/crossref.json`, `refs.json`'s `csl` overrides Crossref's quirks (β in
  Fermi's title, MathML in Adelberger's, PDG's 245 authors), and the build fails on an unknown key. `build.mjs --check`
  fails on a stale draft. First section: `text/windows.md`, section 2 (figure 1's results, caption and methods), linked
  from the papers page. Section 3, `text/lifetimes.md` (figure 2, window C), reads `data/lifetimes.json`, `fusion/eps4.json` and
  our REACLIB network (`fusion/js/net.js`, for ours' temperature exponents); `lifeNumbers()` in build.mjs, which stops
  if the two mass models ever disagree on a Sun analogue (the text says they don't). `lifetimes4.mjs` now carries each
  star's convective core (`qcc`) and ours' (`ours.stars`). After rerunning windows4 or masscheck, rerun `build.mjs`. Figure 1's star is our world's forces
  carried over (s = 1.5152, G₄ = G_F/m_e), computed by windows4 beside the grid (`asOurs`).
  **Provenance (PI, 2026-11-16: "it's worth tracking the provenance"): supplement S1, `text/stages.md`**, rendered from
  hand-kept `papers/p2/provenance.json`: one entry per stage that changed a stated result, was a check that could have
  failed, or introduced or replaced a convention (bugs stay in the history). Each says what it replaced and by what, its
  runs, the decision rule fixed beforehand (or null, which S1 then says), what moved (before: historical, with where it
  was recorded; after) and what held. An entry with `check` names a function in build.mjs's `PCHECKS` that recomputes its
  `now` from the committed data, and the build stops on a mismatch (the gate was tested: a wrong clock factor stops it).
  **A new stage or a rerun that moves a result: update provenance.json, then build.** The ledger tokens are filled after
  the dash pass, which would turn nuclide names (5-11), dates and run names into ranges. masscheck.json was regenerated
  2026-11-16: its `cycleQ4D` ladder column had been stale since the bound (now the bound's values; section 2 never
  quoted it).
  **Paper 2's status page (PI, 2026-11-18: "how do we best communicate what was done, what it means, and what comes
  next"): `papers/p2/text/status.md` → `draft/status.html`**, linked first among paper 2 on the papers page. In one
  screen, four findings and the open question; the figure (`papers/p2/figures/ages.mjs` → `ages.svg`: aged half-life
  by s, a line per G, each point shaded by its share past helium, the stalls ringed); what is established, each marked
  computed / carried / declared / provisional; what it means; what comes next with cost. Every number a token
  (`statusNumbers()` adds metals4's and lensplasma's), so it moves when a run lands: **rewrite its prose when a result
  changes meaning, and redraw the figure (`node figures/ages.mjs`) after `ages4.mjs` or `ash4.mjs`.** Its provisional
  line on what stars give back has no numbers until evolve4-8's yields are committed. `fusion/tools/metals4.mjs <dir>`
  → `papers/p2/data/metals4.json`: along each analogue's zero-age profile, 4D opacity with Z 0.01 / 0.02 of each
  analogue's own held ash or an even rock-row mix over the metal-free gas's. **Held ash −0.4% to +4.2% everywhere; the
  rock row ×1.03–6.5 at the centre (most in the cooler, higher-s cores) and ×2–14 at 0.9 of the mass**, where heavy ions
  keep inner electrons. **A bug (2026-11-18, found the same day):** the edit bridging the 4D lowering to the ion sphere
  matched ours' bound–free line first, so ours' prep crashed (kappacheck failed; its committed json predates it) and
  4D's edges all came out NaN and were skipped: the first metals4.json and the status page said −0.4% to +7.4% from
  free–free alone. metals4.mjs now stops if the 4D bound–free is zero. `prep(…, { ff: false })` gives bound–free only, for
  a structure whose free–free already counts the ions (`surface.js` `metalsFF: false`).
  **The second generation, a first look (2026-11-18):** `evolve.mjs four … gen2=<held|rock> Z2=<Z, 0.02>
  parts=<seeds,kappa>` (files `-g2<mix>-Z<Z>-<s|k|sk>`): the mix as seed nuclei in the starting composition (elements ≤
  16 as their N = Z isotopes, heavier as an inert stand-in, the network's heaviest) and/or a fixed opacity factor
  (`kappaFactor4`: surface.js κ_R with the mix over without, log T 5–8 × log ρ 9–19, bound–free only with seeds in).
  `fusion/tools/gen2.mjs <dir>` → `papers/p2/data/gen2.json` (primordial `-lp-to<t>` run beside the cases). **G 10⁻¹⁷
  s 1.5152 analogue, Z 0.02, zero age and 3 Gyr (sandbox, ~10 min, 7 runs):** rock row, both: L ×0.71, R ×1.23, Teff
  ×0.83, stirred core 0.112 against 0.134, central burning ×0.85; opacity alone ×0.62 L, ×0.74 burning; seeds alone
  ×1.04 L, ×1.06 burning (catalysts, as CNO). Held ash, both: within 11% (L ×1.07, R ×1.11). `build.mjs`
  `statusNumbers` stops if the rock star stops coming out fainter, larger, cooler and slower. Next: whole lives on the
  runner, other strengths, the yields' actual mix. **evolve4-9 (collected 2026-11-18):** 10 of 30 ladder stars
  exhausted (all of s 1.8, s 1.5152 at 1.6 / 2.5, s 1.7 at 4); s 1.5152 at 1.25 / 2 M_Ch passed Xc 0.376 with no
  oitrogen stall; evolve4-10 (22 commands, beb607e50) carries the rest on. **evolve4-10 (collected 2026-11-18) and the
  yields:** 17 of the 29 ladder stars dying within 30 Gyr exhausted, 12 cut with Xc ≤ 0.16 (evolve4-11, 12 commands,
  finishes them). `yields4.mjs` → `papers/p2/data/yields4.json`, committed; section 4's "What they give back",
  provenance stage `yields4` (check `yields4P`), the status page, methods link 9 (now "declared"). **Two fixes before
  committing:** every strength on one mass range, 0.25–2.5 M_Ch (stars below a ladder's lightest counted locked; the tool
  stops if that star dies within 30 Gyr or a ladder stops short of 2.5), since ladders starting at the analogue left out
  the low-mass stars that lock mass away (p > 1 at s 1.55); and the galaxy scales a star's ash by 1 − Z_born (it had
  added a primordial star's full ash on top of its born metals, gas Z > 1). p over every choice: 0.042–0.17 (s ≤ 1.55),
  0.011–0.086 (1.6–1.65), ≤ 0.027 (1.7), ≤ 0.0015 (1.8); middle choice 73–95% rock row, 3–5% light ash.
  **`ages4.mjs` and `ash4.mjs` pick analogues by gravity.json's Sun mass** (within 1%) now that ladders exist at every
  s ≥ 1.55 (they had excluded only the s 1.5152 ladder, so the ladders leaked into the analogue summaries and the
  provenance checks stopped the build); a ladder star's "no solution" stop is kept as `stop`, not `stall` (s 1.5152
  1 M_Ch stops at Xc 0.0097, not the oitrogen stall).
  **Figure 3, what the first stars give back (PI, 2026-11-18: "that almost sounds like another phase diagram"):**
  `papers/p2/figures/fates.mjs` → `fates.svg`, from `yields4.json`. It is the paper's third strength plane, after the
  windows and the lives. (a) Mass against s, with three regions: locked (below where life = 30 Gyr, interpolated in ln
  m), dies, and explodes (where g × q_core × m crosses 1 M_Ch, interpolated in ln m), the explosion edge shown as the
  band g = 1 … 1.5. Each star is filled by its share past helium, with cut runs outlined dashed. (b) p against s and the
  middle choice's make-up. Section 4 cites it after "What they give back", and the status page shows it under the ages
  figure with a fifth finding. **Redraw it (`node figures/fates.mjs`) after `yields4.mjs`.** `figures/ages.mjs` also
  picks analogues by gravity.json's mass now; ages.svg came out byte-identical.
  **evolve4-11 (collected 2026-11-19):** 7 of the 12 finished. 24 of the 29 short-lived ladder stars are now exhausted;
  5 were cut again, 4 of them at Xc ≤ 0.006 and s 1.5152 1.25 M_Ch at 0.093. **The last stretch matters:** ash grew
  by up to a quarter between Xc ~0.08 and exhaustion (s 1.55, 2.5 M_Ch: 33% to 41% of the star) and got heavier
  (elements 12–15 leading, not 10). p's band at s ≤ 1.55 went from 0.042–0.17 to 0.048–0.23; its top is the s 1.5152,
  1.25 M_Ch star, whose core now explodes at g 1.5. **Fix:** an exploding core's ash is burnt element by element on
  explode's rows, weighted by mass. It had used the leading element's row for all of it, so iron jumped from 1% to 14%
  of a star when the lead flipped. Middle choice now: rock row 72–95% of p at s ≤ 1.65, iron up to 23% (s 1.55: 19%,
  real, since the ash is heavier). provenance yields4 now 0.048–0.23. evolve4-12 (5 commands) finishes the rest.
  **evolve4-12 (collected 2026-11-19):** 4 of the 5 finished. s 1.65 4 M_Ch stops "no solution past Xc 0.0033", as
  s 1.5152 1 M_Ch did at 0.0097; both are carried on at their last rate. s 1.5152 1.25 M_Ch is cut at Xc 0.0073, with
  ash 34% → 42%; it still explodes only at g 1.5. Middle-choice p is up 1–2% at s ≤ 1.55, the mix is unchanged, and
  p's band at s ≤ 1.55 is 0.049–0.25 (provenance updated). The explosion edge at s 1.5152, g 1.5 is 1.08 M_Ch.
  evolve4-13 carries the 1.25 M_Ch star alone.
  **evolve4-13 (collected 2026-11-19): the ladders are done.** s 1.5152 1.25 M_Ch reaches Xc 10⁻³ at 14.9 Gyr (ash 44%),
  so 28 of the 29 short-lived ladder stars are exhausted; s 1.65 4 M_Ch stops at 0.0033. Its core at g 1.25 is 1.015
  M_Ch, just over the limit, so it explodes at the middle choice too. explode burns a core at the limit mostly to iron
  (a tenth heavier, mostly rock row), so **near our strength what comes back is the rock row and iron**: middle choice at
  s 1.5152 p 0.095 → 0.147, rock 50% and iron 47%; over every choice at s ≤ 1.55, iron is 15–63% of p. From s 1.6 up it
  is still mostly rock row (86–98% at the middle choice). Section 4, the status page (finding 4, the bullet, "what it
  means", next steps: ε_grav first, the second generation needs iron's opacity) and the figure label are rewritten. The
  build's guards are now rock + iron > 80% of p at the middle choice, and rock row > 80% from s 1.6. p's band at
  s ≤ 1.55 is unchanged (0.049–0.25). Iron here is the explosion's equilibrium end, which the book's ions (to element 23)
  don't reach. No more ladder runs are queued.
  **ε_grav, option A (PI, 2026-11-20: "let's do A … B only makes sense if there's something to gain"):** `evolve.mjs …
  grav=1` (files `-eg`; off by default, so no committed result changes). ε_grav = −du/dt + (P/ρ²)dρ/dt with u = (d/2)P/ρ
  (ideal ions, non-relativistic Fermi–Dirac electrons; radiation left out), implicit in each trial's ρ, P, against a
  reference model on its dense integration path. **What failed first:** (1) a reference on the composition grid: its
  interpolation noise (~10⁻⁴ in ln P) divided by a short step swamped the burning; (2) the last step as the baseline:
  on the main sequence ε_grav is a small difference of two large terms and the shooting matches only to ~10⁻⁵, so the
  solve went stiff (ours failed on its first step); (3) a lagged source from the last two models: pure noise
  (−71% of L). **What works:** the reference is the latest earlier model whose central ρ differs by GREF (1%), else the
  oldest kept, and ε_grav is on only once that reference is KHMIN (env, or `khmin=` on the command line, default 0.01;
  **ours needs 0.1–0.3**, past the zero-age CN transient, where 0.01 stalls at 1 Myr; the final run uses `khmin=0.1`) of
  GM²/RL back. **The runner passes no environment**, so the final run's first leg (evolve4-26) ran ours at 0.01 and lost six of
  seven tracks at the start ("no solution past Xc 0.7066"; 3 M☉ ran to Xc 0.0037 and its -tv2 checkpoints of the others hold
  failed states that will not resume). Fresh starts at 0.1 (tag v2k) pass: 0.6 and 0.8 M☉ to 20 Gyr, 1.6 M☉ to 0.86 Gyr,
  2 M☉ to 0.51 Gyr in 400 s of sandbox; 1 M☉ at 0.1 and 0.3 agrees (L 0.7334 / 0.7336 L☉ at 0.3 Gyr). Steps are halved when the centre's ρ moves more
  than DRHO (5%). `LOOSE` overrides the 4D world's Newton tolerance (diagnostic). **Checks on ours (sandbox, OPAL Sun
  settings):** the Sun to 4.57 Gyr moves ≤ 0.1% (L −0.01%, ρc +0.1%), contraction a few × 10⁻⁴ of L; 2 M☉ to Xc 10⁻³
  moves ≤ 0.14% (life +0.05%), contraction rising to ~1% of L as the core runs out. **The stalls:** G 10⁻¹⁴ s 1.5152
  (from its checkpoint at 43.27 Gyr) passes the stall and lives 1.5 Gyr more: the stirred core switches off, the
  centre cools 21 → 16.6 MK and densifies 30%, then reheats; central H frozen (0.374), the light from further out
  (half beyond q 0.21); contraction ≤ 0.4% of L. It stops again at 44.77 Gyr as a stirred core re-forms (residual
  ~4 × 10⁻³). G 10⁻¹¹ s 1.5152 (from 2.557 Gyr) does the same: past the stall, the core off, cooling 22.8 → 17.4 MK,
  then reheating; stops at 2.707 Gyr as the core re-forms; LOOSE=1e-3 stops at 2.710 too, so not the tolerance.
  So the oitrogen stall was the missing contraction energy; the second stop, at the centre's re-ignition, is open.
  Runs in the sandbox only (not committed); a paper result needs them on the runner.
  **Past exhaustion (2026-11-21):** `Hstop=<x>` (files `-Hs<x>`) carries a star past central hydrogen 10⁻³, keeping a
  profile every 10 models there; `from=<checkpoint in the cache>` starts a run from another run's checkpoint when it has
  none of its own (how an `-eg` or `-Hs` run picks up on the runner). First star: G 10⁻¹⁷ s 1.5152 1.25 M_Ch (the one on
  the explosion line: processed core 0.81 M_Ch, explodes only if it grows ×1.23), run `evolve4-14`, plus a sandbox
  copy. Over its first 70 Myr past exhaustion the processed core holds at q 0.6495, the hydrogen-free core grows from
  q 0.032 to 0.044, R +7%, L +12%. Core growth is measured with the scratch `coregrow.mjs` logic (yields4's processed
  core and an H < 0.01 core over the kept profiles).
  **`star/aged.js` rebaked (2026-11-21) from everything through evolve4-13:** 61 4D tracks (was 34): every G 10⁻¹⁷
  ladder (s 1.5152–1.8, 1.25–4 M_Ch) beside the analogues; ours' seven OPAL tracks unchanged (byte-identical). The bake
  folder is assembled by taking, for each `-lp` run, whichever of its finished file and checkpoint reached further, a
  checkpoint given G, s, m and M_Ch (from a finished file at the same G); then `starcut.mjs aged <folder>
  -X0.7068-Z0.0143-opal-a1.61-s1e6` with ours' OPAL runs in the folder. It takes ~45 min (≈40 s a 4D track), so give a
  background run a long time limit.
  **evolve4-14 (collected 2026-11-21):** the 1.25 M_Ch star from exhaustion (14.90 Gyr) to central H 10⁻⁸ (15.106 Gyr,
  205 Myr, 2512 models, 88 min): the hydrogen-free core grows 0.026 → 0.156 M_Ch (q 0.020 → 0.125) and speeds up; the
  processed core holds at 0.81 M_Ch (q 0.6495, the old stirred zone, which shell burning is finishing off from inside);
  R ×1.80, L ×1.93, Teff 46 → 37 kK, Tc 71 → 83 MK, ρc ×4.6; contraction −0.01% to −0.25% of L. The solver follows the
  swelling without trouble. It stopped at its own stopping point, not the physics, so the gate for B (does the core
  reach 1 M_Ch, ×1.23 on the processed core) is still open; evolve4-15 carries it on (Hstop=1e-30, from= its
  checkpoint). The sandbox copy died with the container at 15.064 Gyr.
  **evolve4-15 stopped at once (2026-11-21):** "no solution past Xc 0.0000" with no new model. A resumed run had only
  itself as ε_grav's reference, a one-step baseline, which is stiff (the failure ours' first steps had). **Fixes:** the
  checkpoint keeps the reference (`gref`: the latest earlier model ≥ GREF away in ρc, plus the current one, each profile
  as m, P, T), and a resumed star is re-solved against it; re-solved without ε_grav it came out 1.9% off in ρc and took
  itself for a new model. `gravAfter=<Δ ln ρc>` keeps ε_grav off until the centre has moved that much, for checkpoints
  written before gref (the stalled-analogue resumes need the old behaviour, gravAfter 0, the default). Sandbox: from
  evolve4-14's checkpoint with gravAfter=0.01, 30 models and no failed solve; its checkpoint resumed with gref, 11 more,
  none failed. evolve4-16 carries the star on.
  **evolve4-16 (collected 2026-11-21):** 63 models, 5.5 Myr, then "no solution" at 15.111 Gyr (Xc 0); 210 Myr past
  exhaustion in all. Hydrogen-free core 0.156 M_Ch (q 0.125, the profiles' resolution), processed core 0.81, R ×2.1,
  L ×2.1, Teff 46 → 34 kK, Tc 71 → 87 MK, ρc ×6, contraction to −0.7% of L. Its own checkpoint stalls at residual
  3.7 × 10⁻³ (loose 5 × 10⁻⁴) with the 0.2 meeting point. Meeting further out fails worse (0.35: 0.42; 0.5, 0.7: the
  outward integration fails before it). Meeting further in works: at 0.1 it resumes and runs on (8 models in 4 min,
  none failed; 0.15 stalls at 5 × 10⁻⁵ after 60 Newton steps). **`fit=<q>`** (default 0.2, not in the file name, so a run
  resumes its checkpoint) sets it; the sandbox `FIT` env override is gone. **evolve4-17 stopped after one model**: its
  command kept `gravAfter=0.01`, which on a resume switched ε_grav off until the centre moved 1% since the restart, so
  the star jumped (Tc 87.2 → 85.2 MK) and failed. gravAfter is now ignored on a checkpoint that keeps gref (only
  pre-gref checkpoints need it); the same command then runs on. evolve4-18 carries the star on at fit=0.1.
  **evolve4-18 (collected 2026-11-22): 17 models (to 15.112 Gyr, 211 Myr past exhaustion, 938 s), then "didn't solve on
  a smaller step" again.** H-free core still 0.156 M_Ch (of the 1 it needs), processed 0.81; R ×2.2, L ×2.2, Teff
  46 → 33 kK, Tc 88 MK, contraction to −1.0% of L. Not a wall in the star: its checkpoint resumes at fit 0.05, 0.08, 0.13
  and at 0.1 with LOOSE=1e-3, every one solving 4–9 models in 4 min (0.05 fastest). So a fresh solve of the same state
  works where the in-run retries (six halvings, each from the last model's guess and carried pinned-gravity table) fail.
  Candidate fix, untested: when all tries fail, re-solve the current star as a resume does, then retry the step. Not
  queued again until that is tested: as is, a runner run buys ~1 Myr, and the core has ~0.85 M_Ch to go. egrav.json,
  section 4's provisional paragraph and the status page say the run is paused on the solver.
  **The stop, found (2026-11-22):** reproduced in the sandbox from evolve4-16's checkpoint (17 models, stop at 15.112 Gyr,
  DEBUG_SOLVE): the half-step solves ended at mainseq.js's 60-step Newton cap with residuals 6 × 10⁻⁵–2 × 10⁻⁴, under the
  5 × 10⁻⁴ loose bar, but only a stall was allowed that bar, so the step was refused and halved into tiny steps that did
  stall. **Fix (mainseq.js):** a capped solve under `opts.loose` counts as solved, as a stall does (ours sets no loose bar,
  so its stars are unaffected; selftest passes). With it the same case runs on (23 models in 40 min, cut by the sandbox
  timeout, not the solver), but the residual floor is rising as the envelope swells (capped solves at 7 × 10⁻⁴–1.8 × 10⁻³),
  so **`loose=<residual>`** is now a CLI option (the runner can't take env; not in the file name). evolve4-19 carries the
  star on at fit=0.1 loose=1e-3 (a 0.1% mismatch at the meeting point); it resumes evolve4-18's checkpoint.
  **evolve4-19 (collected 2026-11-22): 10 models in 29 min, then "didn't solve on a smaller step" at 15.112 Gyr** (211 Myr
  past exhaustion; R ×2.23, L ×2.18, Teff 33 kK; H-free core 0.18 M_Ch on the profile's grid). The last ten steps shrank from
  30 to 4–7 kyr. So the two-point shooting solver can't follow the swelling envelope whatever its meeting point or bar
  (fit 0.05–0.7 and loose 5e-4–1e-3 all tried): not queued again. What would carry the star on is a relaxation (Henyey)
  solver: the whole star's discretized structure solved at once by Newton from the last model, as stellar codes do past
  the main sequence. Still paused on the solver (section 4, the status page).
  **Speed (PI, 2026-11-22: "spend a turn on perf gains").** Benchmark: the G 1e-17 s 1.5152 0.78 M_Ch ladder star, 9
  models from its checkpoint (`tmax=173.13`), `node --cpu-prof`, output compared to the baseline's byte for byte.
  **95.7 → 57.5 s (−40%), output identical**, from: (1) `rhoOf` at T = 0 (a trial integration's ln T underflowing)
  returned Infinity only after 37 pressures off the EOS table's edge, each a direct Fermi–Dirac integral (~1 ms): 4,500
  such calls a step; now at once. (2) shell4.js: reactions flattened to typed arrays (same operation order), Jacobian
  buffers reused (allocation churn was the GC), `steady` reuses `fastSet`'s Jacobian for its first iteration (it
  recomputed the same), `burnK` refills its Newton matrix by native zero-fill plus J's sparsity pattern, `steady`'s small
  matrix built with plain loops (`Float64Array.from(…, fn)` was the single hottest line), `linIn` subtracts only the pivot
  row's nonzeros. (3) the EOS table's `.at(T)` computes T's grid coordinate once per `rhoOf`. Left as options, measured:
  a bracketed secant (Illinois) for `rhoOf` instead of 36 bisections, 57.5 → 49.3 s, outputs moved ≤ 10⁻⁹ relative (not
  adopted: not bit-identical); and parallelism, since a single star uses one of the runner's 4 cores (shells' burning and
  law fits, and the shooting Jacobian's four integrations, are independent). Where the time is now: the structure
  integration ~57% (rhoOf ~22%), the network's LU ~20%, the EOS table's one-off build 3.7 s a process.
  **The relaxation solver (PI, 2026-11-22: "yes do"): `atom/js/relax.js`** (no DOM), `evolve.mjs … relax=1` (or
  `relax=<mesh points>`, default 1000; not in the file name). Henyey: ln r, ln P, ln T and L/L₀ at every node, the mesh
  uniform in s = ln m − ln(M − m + δ) (δ the mass above the photosphere), trapezoid differences of star()'s own dy/dm,
  star()'s centre (r from the node's ρ, L = ε m₀ at m₀ = 10⁻⁸ M) and photosphere, Newton on the banded system from the last
  model's profile. star()'s right-hand side and surface are now `mainseq.js`'s exported `equations(opts)`, shared by both
  (byte-identical refactor). A model with no profile (zero age, a resume) is shot first; a failed relaxation falls back to
  shooting. No envelope boundary yet (ours on OPAL is refused). **Checked:** relaxing a shooting solution converges to it
  at second order (L 0.066 / 0.020 / 0.0024 / 0.0007% at N 250 / 500 / 1000 / 2000), 85 ms a solve at N 1000; inside evolve,
  the benchmark star agrees with shooting to ≤ 0.24% in L and ≤ 0.8% in ρc (a transient from the old-gravity checkpoint),
  ≤ 0.13% by the end, and runs 34% faster (40.8 against 61.4 s).
  **Pinned gravity was biased weak (found by the relaxation check, 2026-11-22).** `pinnedF` put each shell's mass at its
  outer edge, the radius where the field is then taken, so the central difference felt about half of each point's own
  shell: f came out 0.4–4.2% low (most at the centre) against a converged quadrature (4000 even radial shells), by an
  amount that depended on where the profile's points fell (shooting's points 0.4–4.2%, relaxation's 0.2–1.5%). Midpoint
  radii fix it (within 0.06% on shooting's points, 0.2% on relaxation's), at the same cost. **Every 4D run before
  2026-11-22 had gravity 0.4–4% weak:** the benchmark star (G 1e-17 s 1.5152 0.78 M_Ch, mid-life) comes out ~7% brighter
  and 1.5% larger with it corrected, so ages and yields move by a few per cent; nothing committed has been rerun yet.
  Scratch checks: relaxcheck.mjs, pinned.mjs.
  **The other half of the stall (2026-11-22):** with relaxation the star past exhaustion solved 61 models with no failure,
  but its steps stayed at ~7 kyr. The step rule caps a step at a tenth of each burning shell's hydrogen down to a floor,
  which was Hstop: 10⁻³ on the main sequence, but 10⁻³⁰ in the past-exhaustion runs, and a burning shell always has a
  layer nearly out of hydrogen. The floor is now max(Hstop, 10⁻³) (`HFLOOR`); main-sequence runs are byte-identical.
  **First relaxation run past exhaustion (sandbox, from evolve4-19's checkpoint, 50 min, 65 models, 4 fallbacks to
  shooting):** the star leaves the subgiant stage. In 2 Myr R grows ×770 (5.8 × 10⁸ → 4.4 × 10¹¹ m), L ×6, Teff 33 kK →
  900 K, while the core contracts and heats (Tc 88 → 142 MK, ρc ×3): a giant forming, envelope out as the core goes in.
  Three things stop it being a result: (1) **the envelope leaves the model's physics** below a few thousand K at the
  surface: the structure's gas is fully ionized (opacity free–free on ions, ∇_ad fixed at 2/(d+2)), where 4D hydrogen
  recombines at 3300–5400 K at photospheric densities (surface.js; models below ~2100–3100 K are outside it), so a 4D
  giant needs a partial-ionization envelope as its outer boundary, as ours has on OPAL; (2) **steps stayed 1–7 kyr**
  (not diagnosed: see 3); at this L the hydrogen-free core grows ~4 × 10⁻⁴ of M a Myr, so reaching 1 M_Ch this way is
  out of reach without longer steps; (3) **a giant's checkpoint can't resume**: a resume shoots its first model (the
  checkpoint carries no profile), and shooting can't solve a giant ("residual 1.1 × 10³"). Checkpoints should carry the
  profile so a relax run resumes by relaxation. The H-free core read 0.18 M_Ch at the end (the grid's resolution).
  **Done (2026-11-22): a relax=1 checkpoint carries its model's profile** (`prof`: [m, r, P, T, L] per node; other runs'
  checkpoints unchanged) and the resume relaxes from it (checked: the resumed solves say "relax"; DEBUG_SOLVE now names
  the method).
  **The cool gas in the structure (2026-11-22):** `mainseq.js` `equations(opts)` takes `opts.cool` = { gas(T, P), nabla(…),
  photosphere({M, R, L, G, f}) } (`envelope.js` now exposes `photosphere`, the same grey atmosphere as `envelope()`, and its
  mixing-length `nabla`): below 4 × 10⁵ K the gas is the envelope model's (Saha ρ, its opacity, ∇ by mixing length), blended
  in ln T with the interior's over 2–4 × 10⁵ K, and the outer edge is the photosphere. With relax=1 ours uses its envelope's
  gas this way instead of the bolted-on envelope (whose own mass is left off g, which a giant's isn't); 4D gets it with
  `cool=1` (α ours' 1.61, declared) or `cool=<α>`. Off unless given: other runs byte-identical. **Checked on ours:** our Sun
  (OPAL, X0 0.7068, α 1.61, settle 10⁶ yr) to 4.6 Gyr by relaxation in 242 s (shooting ~30 min), against the calibrated
  shooting track within 0.03% in L, 0.14% in R, 0.07% in Teff, 0.02% at the centre, all along; at 4.572 Gyr L 1.0001 L☉,
  R 0.9998 R☉. `ours` now takes `relax=` and `Hstop=` (files `-Hs<x>`).
  **The giant's short steps, found:** the energy-balance test (burnt + contraction against radiated, 0.3%) halved them.
  Its contraction term was summed on the composition grid, coarse where a swelling envelope stores its energy; with ε_grav
  the test now grades the shells' burning against the structure's own nuclear luminosity (its laws integrated over its
  profile, `s.Lnuc`; runs without ε_grav unchanged). The real mismatch left is the thin H-burning shell crossing the
  composition grid (1.8% at 14 kyr steps, 0.8% at 1.8 kyr): `baltol=<fraction>` (default 0.003; env BALTOL) loosens it
  past exhaustion, where a percent is harmless to the question (does the core reach 1 M_Ch).
  **The 4D giant with the cool gas (sandbox, 4 min from evolve4-19's checkpoint, relax=1 cool=1 baltol=0.02):** 24 models,
  no halvings; the star swells to R ≈ 4.3 × 10¹⁰ m at Teff ≈ 3300 K (without the cool gas it ran on to 900 K).
  **Correction (2026-11-22): 3300 K was not a Hayashi line, it was relax.js stalling.** evolve4-20 stopped there on the
  runner exactly as in the sandbox (15.114 Gyr, "didn't solve on a smaller step"). DEBUG_RELAX=1 (names the worst
  equation at a stall) put it at the photosphere's ln P, 0.3–0.7% off, with the outer boundary smooth in ln R: the line
  search on the max norm refused every step though the system as a whole could fall. Fixed: the line search is on the sum
  of squares; then a stall at 2–3 × 10⁻⁴ in one envelope interval's ln T (4700 K, where ∇ switches radiative ↔ convective
  through a min(), not smooth) and Newtons creeping at the 40-step cap: both accepted under `opts.loose` and flagged,
  shooting's own rule. With that the sandbox giant runs to central H 10⁻³⁰ (`Hstop`'s floor, 463 s, 2654 models) with no
  failures: R 7.8 × 10¹⁰ m, Teff 2456 K and still cooling slowly, L 2.5 × 10⁴⁶ W, Tc 144 MK, H-free core 0.164 q
  (0.205 M_Ch) from 0.144 over ~0.4 Myr; the processed core still 0.6495 q. `Hstop=0` carries a run on (stops only at
  H exactly 0, tmax, or 3000 models a leg). Selftest 56 now checks relaxation against shooting (3 × 10⁻⁴ at 400 nodes).
  **Two more, found going on (2026-11-22):** (1) the cool-gas blend's weight was a linear ramp in ln T, kinked at both
  edges, and a node pinned on the kink at exactly 2 × 10⁵ K (residual 4 × 10⁻³ in ln r, Tc 169 MK): now a smoothstep.
  (2) **A physics error, not a solver one:** the cool gas was built at the star's initial composition, but the giant's
  cool layers reach m/M ≈ 0.46–0.49, inside matter the old convective core processed (X 0.37, Z 0.44); there it sat at
  0.65× the interior's ρ at every T from 1.1 MK down to 1.4 × 10⁵ K (μ, not ionization), and the blend joined two
  compositions across half the star's mass. 4D's surface.js gas has no heavy elements (Z enters only ours' donors), so
  the fix is first order: where the local composition differs from the envelope's (cAt(M)), the cool gas's ρ, κ and c_p
  take the interior physics' own ratio between the two at the same (P, T); exact where ionized, an identity where nothing
  burnt (ours' Sun byte-identical). Teaching surface.js 4D heavies' ionization is the proper fix, not done. Ours' Sun by
  relaxation with both: within 0.05% L, 0.12% R, 0.07% Teff, 0.03% Tc of the calibrated shooting track to 4.6 Gyr.
  **The giant's energy books (2026-11-23; PI: "where could it be going" … "yes do"):** the printed "burnt/radiated"
  is, with ε_grav, the shells' burn over the step against the structure's own nuclear luminosity (`s.Lnuc`), not
  against L. In the giant it drifted 0.99 → 0.87 as Tc rose past 140 MK, and the step test (each step against the last)
  let it through. Nothing physical is lost; the same burning is integrated twice and the two disagree because the
  hydrogen shell (q ≈ 0.234–0.246 at Tc 200 MK) had narrowed to ~5 composition-grid cells and 2–3 relaxation nodes.
  Measured on one model (scratch `evolve.burnprobe.mjs`, DEBUG_BURN): fuel running out within a step ~1% (the burn
  against the mid-step composition's rate 0.988–0.994: time-centring is fine); the relaxation mesh 4–7 points
  (1000 → 4000 nodes took the structure's excess from 12–15% to 7.5–8%, L moving 0.7%); the composition grid the
  remaining ~7.5% (NQ 400, q^1.5 spacing, dq 0.0022 there). Fixed so far:
  (1) **relax.js's mesh adapts:** nodes equidistribute a blend of the uniform-in-s spacing (0.5) and the guess's
  cumulative change in ℓ = L/L₀ (0.3) and in hydrogen (0.2, opts.compAt's X), so they follow the shell; on the giant
  1000 adaptive nodes give what 4000 uniform did (0.922 vs 0.9215). Main sequence: L −0.014%, R 0.001% against shooting
  at 1000 nodes (was +0.0024%, 0.0037%), second order; selftest 56 passes (3 × 10⁻⁴ at 400). Ours' Sun by relaxation
  to 4.6 Gyr: within 0.08% L, 0.15% R, 0.08% Teff, 0.11% Tc of the calibrated shooting track (uniform mesh: 0.05, 0.12,
  0.07, 0.03; the centre gives up nodes to the shell, Tc pays most).
  (2) **the books are judged absolutely:** off by more than `balmax=` (default 0.08) for 10 models in a row, a run stops,
  checkpointed, saying so. The rule was chosen on the 63 finished 4D tracks (atom4-data), where it stops none; the
  giant stops at 15.118 Gyr, 9.2% off. **Found doing so, not yet resolved:** those main-sequence tracks are not at the
  ~0.5% "structural" level the step test's comment claims. 23 of 63 have models >5% off with Xc > 10⁻³: sustained
  stretches of +5–6% (burn above the structure) while a convective core sits at Xc ~0.5 (2.5 M_Ch: 91 models;
  4.0: 43; 2.0; 0.4374 at G 10⁻¹¹), and single models of +12–38% where a convective core grows into fresh hydrogen
  (Xc rising, qcc 0.08 → 0.17). What that does to paper 2's ages is unmeasured.
  Still open: (3) the composition grid's ~7.5% at the giant's shell (NQ 1600, or a grid that follows the shell).
  **evolve4-21 (collected 2026-11-23):** from evolve4-20's checkpoint (15.1118 Gyr) on the code before the adaptive mesh
  and the absolute bar; cut at the 330-min deadline, 369 models, 6.3 Myr: to 15.1182 Gyr, R 1.06 × 10¹¹ m, Teff 2383 K,
  L 5.4 × 10⁴⁶ W, Tc 208 MK, H-free core 0.287 M_Ch (0.027 M_Ch/Myr over its last 4 Myr); the "processed core" reads
  0.894 M_Ch only because the convective envelope stirred processed matter outward (dredge-up, not growth). Its books
  fell to 0.76–0.82 (the new bar would have stopped it), so it is provisional. Section 4's past-exhaustion paragraph
  and the status page rewritten (a red giant by relaxation; paused on the composition grid, not the solver); egrav.json
  `past.books` (the last 100 models' range) and build tokens egPbk0/egPbk1. **evolve4-22 not queued:** under the bar it
  would stop within 10 models until the composition grid resolves the shell. ~54 s a model on the runner, ~12 in the
  sandbox (the giant's deep envelope; the runner is slower).
  **Main-sequence resolution check (PI 2026-11-23: "main sequence at finer resolution, yes"), evolve4-22:** evolve.mjs
  takes `nq=<shells>` (files `-nq<N>`; a checkpoint on another grid is refused) and `tag=<word>` (files `-t<word>`, so a
  check can't overwrite a production track: evolve.mjs overwrites its output file). Two stars, G 10⁻¹⁷: s 1.5152
  2.5 M_Ch and s 1.55 4.0 M_Ch, each at 400 shells / dX 0.01 (the paper's), 800, dX 0.005, and both. Per q band
  (DEBUG_BAL, 2.5 M_Ch at 27 Myr) the mismatch is inside the stirred core: burnt/structure 1.06 at q < 0.01, 1.03 at
  0.01–0.05, 0.85 at 0.05–0.1, 0.72 at 0.1–0.2 (the core reaches 0.18): a mixed core burnt as one unit against the
  structure's shell-by-shell rates, not the giant's under-resolved shell. **Found:** the G 10⁻¹¹ s 1.5152 Sun analogue
  (0.4374 M_Ch, `sun`) no longer starts on the current code: the first-star guess gives L 3.5 × 10³⁴ W against the cached
  track's zero-age 5.8 × 10³⁵, and the zero-age solve with shell laws stalls (at 400, 600 and 800 shells alike).
  **Diagnosed (2026-11-23):** it broke at f2bfbd11b, pinned gravity's quadrature fix (the three commits before start it):
  the corrected, stronger gravity makes its first star 1.7× brighter, and meeting at 0.2 of the mass the continuation's
  first scaled solve no longer integrates. Meeting at 0.3 the star solves directly. Fixed: the zero-age solve alone falls
  back to meeting at 0.3, 0.1, 0.5, then re-solves at the run's own point from there (the meeting point is numerical).
  Its zero-age L is now 7.2 × 10³⁵ W against the cached 5.8 × 10³⁵: +25% from the gravity fix at G 10⁻¹¹ (the benchmark
  star at 10⁻¹⁷ moved ~7%). **All 49 `-lp` ladder stars start on the current code** with the runner's first-star cache
  (`net-<G>-<s>-ladder-ff1.json`, restored from atom4-data; a sandbox test must copy it in, or the cache-less
  `firstStar` path runs instead: slower, and it fails s 1.8 1.25 M_Ch). Only the G 10⁻¹¹ analogue uses the fallback.
  **evolve4-22 (collected 2026-11-23, all 8 cut at 330 min, ~380 models each, ~52 s a model on the runner):** to Xc
  0.43–0.62. (1) **Pinned gravity's fix dominates:** the current code's baseline (400 shells, dX 0.01) against the paper's
  cached tracks at fixed Xc: time −8.0 to −8.2%, L +8.6% (2.5 M_Ch) and +6.1–6.3% (4.0). (2) **Resolution barely moves
  them:** against the baseline, nq=800 −0.14% (2.5) and −0.3 to −0.5% (4.0) in time, dX 0.005 −0.1%, both −0.7%; L under
  0.2%. (3) **The books follow the step, not the grid:** max |eBal − 1| 5.3–7.1% at dX 0.01 (either grid), 3.2–3.3% at
  0.005; the longest run over 3% 26/91 models → 5/17 (2 and 9 with both); a ~2% median offset stays at every resolution
  (the stirred core's distribution, see DEBUG_BAL above). evolve4-23 resumes all eight for the late main sequence.
  **evolve4-23 (collected 2026-11-23) corrects (3):** further on (2.5 M_Ch to Xc 0.27, 4.0 to Xc 0.10) the books do
  **not** follow the step: the longest run over 3% is 110–176 models at dX 0.005 against 91–150 at 0.01, and the worst
  reaches 7–8% at every resolution. Both 2.5 M_Ch dX 0.005 runs were **stopped by the new bar** at Xc 0.48 (books 1.08
  for 10 models), so `balmax` 0.08, chosen on the cached tracks, does not hold for main-sequence stars on the current
  code. (1) and (2) stand: against the cached tracks −7 to −9% in time at fixed Xc, L +3.5 to +9.4%; resolution under
  0.7% at every Xc reached. **Reading:** the books' mismatch is a method error in stirred cores (the grid's burn
  against the structure's shell-by-shell laws), not resolution; burn above the structure spends hydrogen faster than the
  light warrants, a few per cent bias in age that no resolution test shows. It needs a code fix before the final ladder
  rerun. evolve4-24 resumes all eight (the two stopped with balmax=0.15, diagnostic runs only) for the late main sequence.
  **The stirred-core fix (PI 2026-11-23: "yes do the fix"):** the structure's laws came from `shell4.eps`, which puts every
  species destroyed faster than once a year in local equilibrium shell by shell; `burnZone` burns the stirred zone on its
  mass-averaged constants, every species mixed. Neither is physical. Measured on the 2.5 M_Ch checkpoint where the books
  sat at 1.08 (Xc 0.485): the convective turnover (2 r_core / v, v = (F/ρ)^⅓) is **6 days**; the ¹⁰B → ¹¹C → ¹¹B analogues
  (5-10, 6-11 → 5-11) live 0.1–0.26 yr at the centre and 16–80 yr at the core's edge, so they are mixed, and the shell-local
  structure under-counted that branch 1.64–1.67× (13% of the core's burning): **8.6% of the books**. Then p + 4-9 → 5-10:
  4-9 lives ~1 day at the centre (local) and 0.34 yr at the edge (mixed), and the all-mixed zone burn over-counted it 1.87×
  (3% of the burning): **2.7%**. **Fixed:** one zone model (`zoneModel` in the 4D world) for both. Species slower than the
  zone's turnover take the zone's mixed equilibrium; faster ones sit in local equilibrium on top of those, shell by shell.
  The zone's effective rate constants reproduce the zone-summed fluxes of that picture at its mean abundances (iterated 4×
  with the mixed equilibria, converged); the structure's laws (`fitLaws` → `zoneLaws`) and the zone burn (`burnAll` →
  `burnZoneK`) both use it. `shell4`: `steady(Y, K, rate)` (the threshold, default 1/yr: every other caller unchanged),
  `epsK`, `fluxI` exported. Ours (3D) unchanged: its world has no zoneModel. **On that checkpoint:** books 1.08 → 1.026
  (structure only) → 1.009 (both); the 0.9% left is the burn taking its model from the start of the step, the structure
  from mid-step. ~7% slower. **From zero age** (sandbox, against evolve4-22's baselines, same code otherwise): |books − 1|
  median 2.24% → 0.04% (2.5 M_Ch), 1.35% → 0.03% (4.0), worst 3.3% → 1.3% and 3.0% → 0.17%; **time at fixed Xc +2.3%
  (2.5) and +1.6% (4.0), L unchanged (≤0.1%)**: the grid had spent hydrogen faster than the star radiated, and the stars
  live longer. Selftests (atom4, fusion) pass. **Through the old 5–8% stretches** (sandbox, 2.5 M_Ch to Xc 0.41, 4.0 to 0.32): |books − 1|
  median 2.31% → 0.18% and 1.35% → 0.07%, 90th percentile 6.86% → 0.71% and 5.12% → 0.35%, worst 8.18% → 1.31% and
  7.14% → 0.78%; time at fixed Xc +2.8% (2.5, Xc 0.42) and +1.7% (4.0, Xc 0.34), L within 0.07%.
  **evolve4-24 (collected 2026-11-23, old code, all cut):** the late main sequence (4.0 M_Ch to Xc 0.001–0.15, 2.5 to
  0.05–0.31): resolution still moves the time at fixed Xc under 0.7% at every Xc reached, down to 0.01; pinned gravity's
  shift −6.6 to −9.2%, the 4.0 M_Ch life 0.0856–0.0866 Gyr against the production 0.0927; the old books' late spikes reach
  30% (2.5 M_Ch), the dX 0.005 runs 277–291 models over 3%. **evolve4-25** runs the fixed code to the end of central
  hydrogen for both stars, at dX 0.01 and 0.005 (tag=zf).
  **"All fixes before the final run" (PI 2026-11-24: "I'm pro grav correction. And think we should be applying all fixes
  we can before final run"):** (1) `grav=1` for the final ladder. (2) The zone burn takes its model at mid-step (`burnAll`'s
  `Smid`, the composition the half-step structure was solved on), as the structure's laws do: a 3 × 10⁻⁵ change (the 0.9%
  seen on evolve4-22's checkpoint was a transient after switching codes, not a standing error). (3) **Ours gets the same
  zone model** (`networkWorld.zoneModel`): of shell.js's fixed FAST species, those destroyed faster than the turnover are
  local, the rest (⁷Be, months) mixed. shell.js: `steady(Y, K, fast = FAST)`, `fastAbove`, `epsK`, `flux` exported, one
  reused Jacobian buffer (bit-identical). Effect on ours (full main sequence, OPAL, α 1.61): 2 M☉ books median 0.15% →
  0.10%, time at fixed Xc ≤0.17%, L/R ≤0.05%; the Sun unchanged (≤0.03%). Cost: ours with a convective core ~1.6× (the
  zone model re-solved each solve iteration), the Sun none, 4D ~7%. **Checked with grav=1 from zero age** (2.5 M_Ch G 10⁻¹⁷
  and the G 10⁻¹¹ Sun analogue): books 0.9996–0.9998, contraction −0.02 to −0.03% of L. Selftests pass.
  **The final ladder must not resume old checkpoints:** the cache holds `-lp-eg` checkpoints from the ε_grav stage and the
  past-exhaustion runs (old code), and evolve.mjs resumes any checkpoint of its own file name. Run it under a tag
  (`tag=v2`, files `-tv2`) so every star starts fresh on the current code.
  egrav.json and section 4's provisional paragraph now read 210 Myr.
  **Written up as we go (PI, 2026-11-21: "this tremendous bolus of computation should be written up as we go"):**
  `fusion/tools/egrav4.mjs <dirs>` → `papers/p2/data/egrav.json` (ours' Sun and 2 M☉ with and without ε_grav, the two
  stalled analogues resumed with it, the first star past exhaustion, provisional, from the further of its `-Hs` runs);
  `build.mjs` `egravNumbers` (stops if ε_grav moves ours by 0.5% or more, or a stalled analogue no longer passes its
  stall); section 4 gets "The energy of contraction", "Past the end of the hydrogen (provisional)" and methods 4.2.5;
  the status page's finding 5, two established lines and next step 1; methods link 7; provenance stage `egrav` (check
  `egravOurs`); OUTLINE items 12a/13; the pipeline's ageing box. **The habit:** each collected run moves its data file,
  its provenance entry and the status page in the same commit; the sections take it when it settles. Rerun `egrav4.mjs`
  (with the sandbox dirs of ours' runs and the stall resumes, plus the runner's `-Hs` runs) when a past-exhaustion run
  lands, then build.
  **Paper 2's methods page (PI, 2026-11-18: "give a bit more space on how you're modeling this … eventually we'll mirror
  the repo like with atom"): `papers/p2/text/methods.md` → `draft/methods.html`**, linked from the status page and the
  papers page: the chain from the forces to the galaxy's gas in ten links, each with what / how / checked / code /
  left out, linking sections 2.2, 3.2, 4.2 for detail; the diagram `papers/p2/figures/pipeline.mjs` → `pipeline.svg`
  (hand-kept: a link's status colour changes there and on the page). Its constants are read from the code by
  `methodNumbers()` (NQ, BALTOL, the 4D world's fit / loose / Tburn, the settle default, yields4's choice lists); a
  pattern that stops matching stops the build, so **after renaming such a constant, update its regex**. When the
  stellar code joins the tangled mirror, the page's last section says so.
  **`papers/` is the process page** (`index.html` + `process.js`): it renders `p1/process.json` (hand-kept: the
  pipeline's stages, the checklist before prose, the journal: add an entry when something happens to the paper),
  `p1/ledger.json` (generated by `build.mjs`: each claim recomputed from the bake, the data files' hashes; selftest 67
  fails if a claim stops holding) and `p1/refs.json`. A new claim goes in `build.mjs`'s `ledger()`, with its gate.
  **Citations and symbols (2026-11-07):** the text cites as pandoc `[@key]` (keys from `refs.json`; the build fails
  on an unknown one). `page.mjs` runs citeproc on `draft/references.json` (CSL JSON that `build.mjs` makes from
  Crossref's record of each DOI, cached in `data/crossref.json` by `refs-crossref.mjs`, which is the only networked
  step; `refs.json`'s `csl` field overrides Crossref's quirks), author–date, linked to DOIs; entries not `read`/`index`
  are flagged as unchecked. Every symbol is in `text/notation.md`, one meaning each: the trial exponent is η, the shell
  kernel κ, an atom's Σ⟨r²⟩ is Q, the exchange constant A_D. Add a new symbol there before using it.
  **The paper's spine is the charge law** (restructured 2026-11-04 at the PI's direction): part I why a law must be
  chosen and what 1/r costs, part II the table, part III what the law does, measured against a counterfactual.
  `papers/p1/laws.js` (no DOM, mirrored): one electron under any central V on a movable log grid (`levels`; Gauss's
  −α/r²: nothing binds below ½, ε ∝ 1/r₀² above; `shellSplit`: only 1/r keeps 2s with 2p). `atom/tools/lawtable.mjs
  shell <i> <m>` (runner, run `lawtable-shell`) solves every 4D element with the shell theorem forced on, seeded from
  the real table's configurations, and `bake` writes `papers/p1/data/shelltable.json`. Result: 107 of 140 settled; the first 24 and all six noble gases unchanged
  (rows are the geometry's), 52 changed from element 25 on (p beats d without the law), 128's hold 29.6 → 3.1 eV. 33
  (38, 39, 41, 88–117) never settled (E null: `ground()`'s seeded search keeps E = ∞ when no field converges); `repair
  <i> <m>` re-searches them from every configuration in reach with mixing 0.15 for 1500 iterations (run
  `lawtable-repair`, all exit 0): it settled 38, 39, 41, 88, 117; 114–116 "settled" with negative ionization (a missed lower
  configuration: treated as unsettled); 89–113 never converge under the shell theorem. Count only rows with E ≠ null and
  ion ≥ 0 (`build.mjs`'s `settledRow`): 112 of 140, every atom to 88, 57 changed. Next for 89–116: a homotopy in the
  kernel from the law's converged field, not a search. Ledger claims carry `part`
  (law, table, consequence) and the process page groups them so. `bake.mjs`'s `element(Z, d, seeds, solver)` takes the
  scf options.
  **Figures and text are generated too.** `papers/p1/figures/make.mjs` draws the paper's figures (SVG, on
  `figures/plot.js`: charts.js's theme and Okabe–Ito order, with log axes) from the bake and `laws.js`, captions in
  `CAPTIONS`; `text/*.md` are the sections' sources, every number a `{{token}}` that `build.mjs`'s `numbers()` reads
  from the solver's own source (its defaults parsed from the function text), the kernel, the bake or the ledger, and an
  unknown token stops the build; the rendered drafts are `draft/*.md`, each figure placed after the paragraph that first cites it (`placeFigures`). All of it is in `build()`'s output, so selftest
  67 fails on a stale figure or draft. The process page shows the figures and lists the drafts. The figure set was pruned to six for the main
  text, numbered in order of first citation (1 the law, 2 the table, 3 ionization, 4 elements in profile, 5 orbitals only
  4D has, 6 the counterfactual) and
  A1–A2: a figure has to carry an argument. `papers/p1/profiles.mjs` (seconds) re-solves the profiled atoms in their
  baked configurations with their radial functions kept → `data/profiles.json`; `build.mjs` stops if one drifts from the
  bake, so re-run it after a bake. Figures 4 and 5 for every element are the big table's "Inside the atom"; figure 5's hydrogen twin is kata.mino.mobi/orbital (the kata branch's ORBITAL).
  **The Hartree–Fock atom (2026-11-08), paper 1's second table.** `atom/js/hf.js` (no DOM, mirrored, selftest 71):
  `hfAtom(D, Z, [{n, l, q}], { grid: { h } })`, numerical Hartree–Fock with one radial function per subshell, the energy the
  average over max-spin determinants (exact for full or one-electron spin-subshells: C ³P, N ⁴S, Fe ⁵D). Exchange by the
  Gegenbauer coefficients a_k(t) of 1/|x−y| (3D t^k; 4D tabulated by graded quadrature; a_0 is κ), each radial kernel a
  convolution on the log grid (FFT); angular weights `angularB` by one zonal integral (4D: (l+1)(l'+1) for every allowed k).
  Own grid from 10⁻¹¹ bohr (s waves in 3D need it); the energy's error is O(h²) from the kernel's kink, so absolute
  energies take Richardson from h = 0.02 and 0.01 (He–Kr to 10⁻⁶ of the numerical limits); differences converge at 0.02.
  Checks: 4D closed shells against `gauss.js` (elements 2, 4, 12, 22); angular weights against brute-force harmonics.
  `atom/tools/hftable.mjs check | rank <Z/…> [D] [window_eV]`: the local-exchange search's candidates within the window,
  each by Hartree–Fock with the full term correction (lowest term − max-spin average) on its own orbitals, against the
  local exchange with the Hund-only correction. **`hf-table-1` (all exit 0; `papers/p1/hf-collect.mjs` → `data/hftable.json`
  and **generated** `table/hfverdict.js`, the table page's firm/open line):** ours Hartree–Fock 36/36, local exchange 32/36,
  agreement always right; 4D agree on 126 of 140, open 30, 31, 37, 38, 40, 58, 61, 107–111, 53, 83. Gapped
  configurations (an empty subshell below an occupied one of the same l) are dropped from the Hartree–Fock ranking: the
  solve collapses them onto the compact one. **Not a bracket:** against NIST's 3d promotions both methods are too cheap
  for d from Sc to Cr; paper 1 calls the spread method sensitivity (appendix E.6, claim `hfcheck`). Past element 36 in ours the
  tool seeds from `papers/p1/data/nist-lanthanides.json` (NIST Handbook, `nist-levels.py`): run `hf-lanth-1`, Cs–Hf,
  the f-block calibration. **The f row's verdicts** (`hf-collect.mjs hf-table-1 hf-lanth-1 wide hf-climb-1`, later files
  overriding earlier ones; claim `frow`, appendix E.6): `rank … 10 climb` widens the window and climbs Hartree–Fock's own
  one-electron neighbourhood. Our lanthanides give B = 4.1 eV, the most Hartree–Fock overstabilizes f against a measured
  state; a 4D f-row element is firm when no fewer-f competitor lies within B (17 of 32), open though agreed (82, 84–87),
  leaning Hartree–Fock (83, 107–111) or untested (101, 105, 106, 112). `table/hfverdict.js` codes them 0–4 for the viewer.
  **The literature audit (Astra, 2026-11-08)** is imported: `refs.json` (66) and `data/crossref.json`; measured 3d
  promotions in `data/nist-promotions.json` (lowest-term centroids, which `promotion-collect.mjs` now uses). Route 2's
  unitarity argument is stated for the field strength (`fields.js` `fieldStrengthDim`, Heydeman et al. 2020); the site's
  force chapter still states it for the potential: to update.
  **Paper 1 is the atomic reference (PI, 2026-11-08): everything but the nucleus.** `papers/p1/response-table.mjs`
  (6 min, 4 processes) → `data/response.json`: α(0), α(iω), C₆, Q, C₅, R* for closed-shell and one-s-electron atoms of
  both worlds with quadrature and grid convergence; ours against `data/response-ref.json` (Derevianko–Porsev–Babb 2010,
  read from arXiv; hand-kept with table locators). Table 2, appendix J.1, is generated (`respTokens`). `atom/tools/ligandd2.mjs`
  (seconds) → `data/ligandd2.json`: 26²⁺ 3d² in point charges on the 16-cell, tesseract and 24-cell (appendix H.5).
  `hftable.mjs map <Z/…> [D]`: an element's valence states (every one-electron move from its table ground, both methods,
  the ground's spin ladder) → `papers/p1/valence-collect.mjs` → `data/valence.json` (appendix I.1, table 1; ours calibrated on
  `data/nist-light.json` and `nist-third.json` from `nist-levels.py light|third`). `atom/tools/separate.mjs atoms <D>` /
  `stretch <D> <Z> [R,…]` → `papers/p1/separate-collect.mjs` → `data/separate.json` (appendix J.2): the molecular codes' atoms
  and basis errors, and stretched pairs (charges, spins, starts; in 4D the far form −3Q²/64R⁵). `atom/tools/valencetest.mjs
  reactions|hessian|assemble` (run `valence-1`): darbon's DH₅ by balanced alternatives and its full curvature matrix → `papers/p1/valencetest-collect.mjs` → `data/valencetest.json` (appendix I.2, claim `valencetest`): a true minimum (14
  curvatures, none negative) below DH₄ + H and DH₃ + H₂ by 1.55/2.32 and 2.13/3.43 eV (Hartree–Fock/MP2); fragments only in
  symmetric shapes.
  **A pending atom4-compute run is replaced by a newer push of the queue** (GitHub concurrency): don't push
  `.github/compute/atom4.json` while a run waits behind another.
  **Methods' supporting runs** (sandbox, seconds to a minute; re-run after a solver change): `audit-scf.mjs` (the SCF's
  stop against one 10⁵ tighter → `data/audit-scf.json`), `convergence.mjs` (six other radial grids, each in its own
  process via `ATOM4_GRID="N,r0,rmax"`, which `atom.js` reads at import and nothing else sets → `data/convergence.json`).
  **Astra's final audit (2026-11-10), the correction pass.** F01: `reproduce.mjs` re-solves each main-table row by the
  pipeline that made it (bake outside the d/f blocks; `termtable.mjs` for 23–42, 51–70, 79–130, with the ion search where
  `cation_rearranged`); `--s1` checks the bake against supplement S1; in the mirror (no termtable/hund/bake) those rows are
  named "not reproduced here". 26, 39, 54, 55 now reproduce to Δ 0. F03: `hftable.mjs rank` skipped the term correction
  for candidates > 6 eV up, though corrections reach −7.7 eV; `farcorr` computed all 182 (run `farcorr-eta-repair-1`: 54 complete, 128 partial; no ranking or verdict changed, deciding gaps fell by up to 7.8 eV) and
  `hf-collect.mjs` folds them in with provenance per candidate (`term`: corrected after / partial / uncorrected) and per
  f-row verdict (`decidedBy`, `groundPartial`). F02: "firm" is gone from the paper and the table page: agreement, coverage
  and margins are reported separately, and B (4.1 eV) is a sensitivity scale, not a bound. F04: subshell size (rotations,
  any potential), shared shell energies (1/r, SO(5)) and row lengths (a many-electron result) are kept apart; the rows
  "survive the shell theorem", not "are the geometry's". F05: Hund under both laws is d² on element 26's fixed orbital
  only. F06: the response results are for the 15 round-cloud atoms sampled. F07, F08: wording, explicit fractions,
  `abbrConfig` (every open subshell kept in table abbreviations), figure 5 and table 1 captions.
  **Astra's follow-up audit (2026-11-10).** F03's provenance: `rank` recorded term completeness only for each ground
  (`hfParts`), and `hf-collect.mjs` had defaulted every other candidate to "full". Now `rank` writes `term` on every row,
  and for older runs the collector reconstructs it from the configuration: `correction()` skips a spin block only for
  its size (open p/d/f, 2 ≤ n ≤ cap − 2; the max-spin block over 20 000 determinants, any other over 3000, limits
  unchanged since the tool's first commit; a block holds C(m, n↑)·C(m, n↓)). The reconstruction agrees with all 376
  recorded cases (182 farcorr, 194 grounds) and the collection stops if one disagrees; unreadable is "unknown", never
  "full". `summary.provenance` accounts for every far record (raw energies checked before a correction is added) and
  names any far candidate corrected below its ground (none); claim `frow` gates all of it. Result: 786 candidates, 503
  complete, 283 partial; 20 f-row verdicts rest on a partial competitor (85–100, 102–104, 109; Z = 90's 4f⁹ 5d¹ 6s² is
  one), the closest 85 at 1.1 eV; no verdict, ranking or gap changed. F02: Methods no longer says agreement makes a
  configuration firm. F04 (figure 1's "need exactly 1/r") was already gone in f67debed9.
  **The bracket of the pinned law (PI, 2026-11-10): the table under 1/r^η, η = 0.5 and 1.5.** `atom.js` takes `eta`
  (scf/ground/potentials options; default 1, which is untouched and bit-identical): the nucleus −Z/r^η, the clouds through
  `kernel.js`'s `kEtaTab(eta)` (the 3-sphere average of 1/|x−y|^η, kη(t)/max^η), the local exchange of that law's own
  4D electron gas, e_x = −C ρ^(1+η/4) with C = 2(16π²)^(η/4)∫x^(−1−η)J₂² (`exchangeConst`, `j2Integral`; A₄ at η = 1), and
  each level's lower bound from the potential's minimum (`lowerBound`; under 1/r it is read off the origin). Selftest 72
  (mirrored): the constant against quadrature, the kernel, and one electron against `laws.js` at both η.
  `atom/tools/etatable.mjs run <eta> <i> <m> [zmax]` (runner, run `eta-table-1`: 1–100, 16 shards per η) seeds every
  search from the real table, its neighbours and the bare η-nucleus's filling order, and solves the empty 5g level in
  each atom's field (`gIntrudes`: the solver stops at f, and under η < 1 higher l is more bound); `repair` re-searches
  the unsettled; `bake` → `papers/p1/data/etatable.json`. First look (sandbox, 1–6): η = 0.5 fills 2p before 2s
  (1s² 2p² at 4), η = 1.5 puts 3s before 2p (1s² 2s² 3s¹ at 5).
  **Result (runs `eta-table-1`, `farcorr-eta-repair-1`; paper 1 §6.5, appendix F.8, figure 1c, claim `etarows`):** η = 0.5:
  all 100 settle, 5g never intrudes, noble gases (one rule, `papers/p1/eta.js`) at 2, 12, 40, 100, hydrogen's shells;
  η = 1.5: 82 settle (45–54, 57–58, 77–81, 83 never do), noble gases at 2, 14, 24, 34, 72, each p closing on the next
  shell's s. Under 1/r the rule gives 2, 12, 22, 42, 50, 70, 78 (with the zinc-kind 42, 70). So the rows survive the shell
  theorem but need the exponent 1/r.
  **The electron's two states (PI, 2026-11-10):** paper 1 §2.5 and appendix F.6 now derive what can be derived (the smallest
  4 + 1 Dirac electron's slow limit is two states of one chirality, the selftest's γ matrices) and name what stays declared:
  only that the electron is that smallest spinor. A four-state electron, (½,0)⊕(0,½), would double every shell (4, 20, 56,
  120); a table under it is the natural next bracket, not built.
  **Pauli's exclusion, derived (PI, 2026-11-11).** `atom/js/pauli.js` (no DOM, mirrored, selftest 73; a methods panel):
  the half of spin-statistics that makes half-integer spin a fermion needs only the free field's Dirac equation and an
  energy bounded below, not the locality the lens vacuum lacks. The free 4 + 1 Dirac Hamiltonian
  H_D = cΣΓ_i p_i + mc²Γ₀ (Γ₀ = Γ₁Γ₂Γ₃Γ₄) has levels ±E; commuting electrons could share one negative-energy packet of
  width b, whose pinned 1/r repulsion is at most √π/(4bν²) (Cauchy–Schwarz on the amplitude; ν ≥ ½ its negative-energy
  weight; 1/r's 4D transform is 4π²/k³), so at b = N² the energy is ≤ −Nmc² + √π/2: no floor. Paper 1 §2.5 and F.6, claim
  `pauli`; the site (force and motion chapters, `/start/` step 6) says exclusion follows. Pauli's own level of proof,
  not the axiomatic theorem; bulk stability of the fermions stays open (F.7). The 4D "exchange-as-rotation" twist first
  suspected doesn't exist: the left- and right-isoclinic half-turns differ by 2π, −1 on each electron, +1 on the pair.
  **Length (PI, 2026-11-10): the main text is at most seven two-column journal pages, with generous appendices.**
  `pages.cjs` (sandbox, Playwright) lays `draft/paper.html` out as a two-column letter page at 10 pt and prints the main
  text's page count and words (`draft/paper-journal.pdf`); check it after any change to the body. The body is §1–8 (the law,
  a methods summary, the table, Hund, what the law decides, the neutral atoms' pull, limitations and conclusion, about
  4 300 words, six pages); the arguments and methods in full are appendices F–H, the chemistry starting data (valence states,
  DH₅) I, response and separation J, reproducing K, and the notation table opens the appendices. Ledger claims carry
  their new sections. A new result goes to an appendix unless it changes the spine.
  **The paper and its supplement (PI, 2026-11-10):** `draft/paper.md` is abstract to conclusion, the main figures and
  the references; `draft/supplement.md` (`assembleSupplement`) is the notation, the appendices and figures A1–A2 with
  their own references. `linkRefs` turns every "appendix X.N", "section N.M", "figure N" and "table N" into a link to its
  anchor on the right page (`anchorHeads` writes `#sec-2-4`, `#app-f-8`, `#fig-1`, `#tab-2`, `#notation`), and bare
  four/kata.mino.mobi and tangled.org addresses into links. Write cross-references as plain words in `text/*.md`; the
  build links them, a bare address after "(" included. After a change, check every `href="…#id"` resolves (done by hand so far). **Versions (2026-11-11):** `freeze.cjs <n>` copies the committed draft to `papers/p1/v<n>/` (paper, supplement, sources,
  figures, stylesheet, ledger, S1's data, PDFs, card), rewrites its links to its own copies and its card to its own
  address, and refuses to overwrite a version. **A version is never edited once it has been shared**; corrections go in the draft and a new
  version. v1 was cut once more before anyone saw it (figure 3 gained our own world's ionizations); it is the one shared; the hub and the process page link it. **The link card:** the paper and supplement pages carry og/twitter tags (`page.mjs`, `CARD_DESC`) pointing at
  `draft/og.png`, which `pdf.cjs` renders (1200 × 630: figure 2, the whole table, under the title and byline); rerun it
  after the table or the title changes. `pdf.cjs` prints both PDFs, rewriting every relative link to the live `four.mino.mobi/papers/p1/draft/` copy first (printed from disk, they would point at `file:///home/…`).
  **Pages:** `page.mjs` renders each `draft/*.md` to `draft/*.html` with pandoc (`--mathml`; display maths in the text
  sources as `$$ TeX $$`, inline as `$…$`) on `paper.css` (forked from wormhole's); each page carries its source's SHA-256
  and selftest 67 fails on a stale one, so after changing a text source run `build.mjs` then `page.mjs`.

## Long calculations: the runner

The sandbox kills a detached run a few minutes after the session goes idle, so anything longer than a turn goes to
GitHub's runners. Queue commands in `.github/compute/atom4.json` and push it to this branch. The workflow is
`.github/workflows/atom4-compute.yml`; the tools' caches and every run's logs live on the orphan branch
`atom4-data`, which is never merged and holds no workflows. The queue accepts only
`node four/<part>/tools/<tool>.mjs` followed by plain words. How to use the results:
[`.github/compute/README.md`](../.github/compute/README.md).

## Testing

```bash
node four/atom/test/atom4.selftest.mjs     # 50–90 s, by machine: everything ATOM⁴ states, checked (see atom/README.md)
node four/lumen/test/lumen4.selftest.mjs   # < 1 s
node four/iris/test/iris4.selftest.mjs     # ~10 s, including foam.js against games' copy
node four/fusion/test/fusion.selftest.mjs # ~2 s: the stars' reaction network on REACLIB
```

Keep ATOM⁴'s under 120 s. `preflight` runs all three whenever this directory changes.

## Deploying

Pushes to `claude/minesweeper-voronoi-mesh-4hc4ir` that touch `four/**` trigger
[`.github/workflows/deploy-four.yml`](../.github/workflows/deploy-four.yml): `route-dns.mjs` makes sure the host's
DNS record exists, `wrangler deploy` uploads, and the run fails unless `four.mino.mobi` answers. `main` deploys
nothing. The sandbox can't reach Cloudflare, so push to deploy, never `wrangler deploy` locally.

**A run that fails with no jobs at all** (every workflow on the push red within a minute) is GitHub Actions not
starting, not the code (2026-11-09, 18:10–22:50 UTC). Sessions here can't re-run or dispatch a workflow (403), and an
empty commit doesn't match `paths:`, so redeploy by pushing a real change under `four/` once Actions runs again.
**A run red at `wrangler deploy` with Cloudflare's code 10013** ("an unknown error", on `/workers/scripts/four/versions`,
after every asset uploaded) is Cloudflare's, not the change (2026-11-13, 15:23 UTC): nothing went live, so the site keeps
the previous version. The same remedy applies: the next real change under `four/` redeploys everything.

**Old links:** `games.mino.mobi/atom4/…`, `/lumen4/…` and `/iris4/…` redirect (301) here, to `/atom/…`, `/lumen/…`
and `/iris/…`, from `games/worker.js`.
