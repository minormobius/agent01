# Europa evolution experiments

From the eu directory run these commands with Node 22 or later.

```sh
node evolution.test.mjs
node papers/evolution/build.mjs
node papers/evolution/build.mjs --check
python papers/evolution/figures.py
```

The last step requires Matplotlib 3.7+ and NumPy. The code uses the Atlas
solver directly. No network or external data files are needed to run it.

- experiments.csv contains model settings, final states and first crossings
  for the four presets and the controlled early and delayed pair.
- histories.csv samples those six runs every 10 Myr. Exact crossings use
  all 4501 points. Empty times mean the threshold was never reached.
- refinement.csv compares final values and crossing times at 1 and 0.5 Myr.
  The residual column is the maximum absolute fractional energy imbalance
  over the coarser run.
- sensitivity.csv changes total water, bound fraction and onset relative
  to the reference. The screen requires liquid water, 19 to 39 km of ice
  and a hydrostatic inertia factor from 0.3523 to 0.3571. These are rough
  consistency checks on synthetic examples, with no likelihood or priors.

Control units follow the online sliders. The start is rock temperature in
kelvin, water is wt% of the body, bound is percent of all water, metal
is percent of dry mass, radio is the radioactive inventory multiplier,
ecc is eccentricity, onset is in Gyr, viscosity and permeability are
base-ten logs in Pa s and square metres. The rock and porous Rayleigh
tests are independent. Only rock transport affects thermal evolution.

The --fields switch streams two native-endian 32-bit float arrays, rock
then ice, with 270 rows by 540 columns, starting northwest at the dateline
and moving east by cell centres. Units are km above each mean surface.
These fields use the reference preset at 4500 Myr and seed 1610. They are
entirely synthetic. Geographic fields never change the thermal model.

## Working paper

The draft at /paper/ is public on Europa Atlas. No article or version has
been submitted to rxiv. References are CSL-JSON. See SOURCES.md for a guide.
The source ZIP includes the editable paper, data, solver and Typst input.

The first-depth analysis in crossings.csv uses both members of every pair
inside the endpoint intervals, including the liquid requirement. It
records the first crossing of 0.1, 1, 10 and 50 km on the original 1 Myr
grid, with the early crossing time subtracted from the late crossing time.
The same 11 pairs contribute to all four thresholds. build.mjs compares
the extremes with Table 4 in paper.md.

Run python papers/evolution/render.py --typst /path/to/typst from eu to
regenerate /paper/ from reader.html and the manuscript. This requires
Typst 0.15.1 with mitex 0.2.7, Python 3, Node 22+, tar and Git access to
the rxiv revision pinned in the script. The script uses a disposable copy
of its pack, prerender and typeset tools with a local draft adapter. The
draft URL replaces the unpublished record identifier in the print header.
The PDF and SVG pages use the same generated Typst source. The Text view
uses the same HTML with local citations, MathML and figures.

## Draft 0.3 ensemble

From eu, use Node 22 or newer. The complete ensemble takes several minutes.
The checked-in CSVs retain all draws in generation order. No packages or
network access are needed for the calculations. Set WORKERS=2 to use two
worker threads instead of four. To regenerate the plots install pandas,
Matplotlib and NumPy in the Python environment.

```sh
node ocean.test.mjs
node papers/ocean/bench.mjs > papers/ocean/results.csv
node papers/evolution/ensemble.mjs
node papers/evolution/stress.mjs
python papers/evolution/plots.py
```

Use --check with either numerical script to recompute and compare instead
of writing. The ensemble accepts --thermal-only to verify or regenerate the
thermal table alone. Use --flow-only to read thermal.csv for the paired
subset. Adding --neutral-only to --flow-only runs only the ice control.
Xorshift32 starts with 0x4555524f. Left, logical right and left shifts by
13, 17 and 5 update the state before every sample. Divide its unsigned
value by 2^32, multiply by the number of levels and round down. The exact
input order is start, water, bound, metal, radio, viscosity, seed, memory,
contrast, grain, burst and mobility. All ranges are inclusive.

- thermal.csv has one row per draw. Early and late columns use 0.5 and
  3.5 Gyr onsets, terminal eccentricity 0.0094 and permeability 10^-10 m².
  The third history copies the early parameters and switches both tidal
  power terms off at 4 Gyr. Fractions use spherical liquid volume relative
  to the volume then. rock_support compares rock power then with the loss
  through a fully frozen layer at 268 K. Blank crossings never occurred.
  Blank fractions mean no initial liquid. Wet duration counts 1 Myr
  samples with at least 1 km liquid. A frozen state has zero liquid.
- stress.csv joins on id. The first four fields after id use the lower
  silicate threshold on the uninterrupted early history for all draws.
  strong_loss multiplies the loss after cutoff by two only in the 540
  matched cases. refined columns use half steps within 0.05 of heat
  balance, in the two baseline melt cases and for IDs divisible by 64.
  Empty fields in these last two tests indicate runs outside the subset.
- circulation.csv pairs the first 128 passing IDs in draw order. Each has
  two onsets per ocean setting. fixed uses the settings in methods.md,
  with one new geographic seed per pair. varied uses that seed and the
  five ocean draws. matched fields substitute only the early final
  integrated tidal power in the roof at the delayed endpoint. The two
  histories retain their own time-varying maps for sediment transport.
- neutral.csv repeats the fixed experiment with the tidal integral in
  the roof set to zero for every sample of both arms. No orbital or
  thermal input changes. cap_hit records a cell within 0.1 mm of 100 m
  cover at a sampled epoch. export_m counts repeated crossings.
  relocated_m is the spherical area mean of final positive deficits.
- maps.mjs streams ten float32 fields for Figure 5. plots.py makes
  Figures 4–6. The numerical results, including those of the additional
  tests, are conditional on these exploratory choices. The maps are
  invented. All scripts use relative paths and the same Atlas solver.

## Draft 0.4

The combined manuscript reuses the frozen 0.3 thermal and ocean tables.
See REVIEW.md for the subsequent trials and their provenance. The last
two figures come from public/paper/layers. Install requirements.txt for
the proof builder, which uses PyMuPDF to carry URL annotations from the
PDF to the scalable web pages. Check chapters.json against the final page
breaks when editing. The review package is built by package_study.py from
the same proof, the local experiment sources and the archived ice table.
