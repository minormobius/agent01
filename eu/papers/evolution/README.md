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
