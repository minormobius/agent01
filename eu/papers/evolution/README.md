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
