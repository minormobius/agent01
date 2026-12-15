# Reproducing the audit

Run these commands inside this directory in an agent01 clone. They create a fresh temporary directory and print its location. Only pinned inputs are read from the owner. No build, paper generator, Git branch switch or external service is needed beyond fetching missing Git objects.

```bash
bash run.sh check
bash run.sh ring
bash run.sh cities
```

`check` redoes the exact problems and recomputes the comparisons from the included event counts, equilibrium outputs and wave solutions. `ring` regenerates A10 including the worker probe, 34 microscopic runs and the continuum calculation. `cities` regenerates A3–A6, including the sensitivity runs. `bash run.sh all` runs both expensive parts. The default worker count is three. Use `WORKERS` and `OMP_NUM_THREADS` to control concurrency. The calculation can take tens of minutes.

The run used Node 24.22.3 for A3–A6 and Node 22.23.5 for A10, matching the archived ring runtime. Set `NODE22` to the absolute path of the latter for `ring` or `all`. The default is `node`. Python 3.12.14 with NumPy 2.3.5 and SciPy 1.17.0, and g++ 14.2.0 with OpenMP were used. Small floating-point differences across platforms are possible. The main comparisons use unrounded values. Run `python figure.py` in the generated run directory to regenerate the optional chart with Matplotlib (tested on 3.10.8).

## What is independent

- [Geometry](geometry.py) enumerates coordinate supports, checks explicit cell occupancies, solves an exact cover and validates a connected counterexample. It uses only the Python standard library.
- [The city observer](events.mjs) calls the owner's low-level microscopic step functions. It counts new grants and their elapsed waits for A3–A4, observes active-set additions and removals, distinguishes abandoned departures from completed trips and verifies the population balance. Arrival timestamps and distance counters are DICE state. [City calculations](cities.py) pool by vehicle event and apply the thresholds independently. This is a replay with separate measurement. It cannot catch every shared car-following, routing or collision bug.
- [Equal demand](equal_demand.mjs) compares woodpile runs at the six-way trip rate. [Demand](demand.mjs) solves free-flow paths by Floyd–Warshall from geometry, constructs the first-draw joint probabilities and computes total variation, half the sum of absolute differences. [Paired runs](paired.mjs) supply the short-road weights to the long-road microscopic engine. These are additional sensitivity tests.
- [Input extraction](inputs.mjs) takes only the physical road descriptions and sampled home and job fields for A6. [The independent C++ solver](assign.cpp) constructs directed arcs, applies BPR and signal or entry delay, uses a two-endpoint shortest-path tree per origin, balances both gravity marginals and loads the paths in reverse tree order. Endpoint connectors are charged separately and never serve as shortcuts. It uses fresh shortest paths and a 10⁻¹⁰ balancing tolerance. The stopping criterion is absolute relative cost gap below 0.001 after at least three updates. It verifies that the loaded shortest paths account for the full trip cost. Different equal-cost paths can move the last digits.
- [The worker probe](worker_probe.mjs) launches one actual paper worker. [The ring observer](ring.mjs) runs the archived microscopic engine directly, counts grants and line entries separately, and tests three measurement windows on the same trajectories. [Theory](theory.py) independently computes the IDM peak, cycle cuts and free-car motion. [The wave solver](wave.cpp) integrates the conservation law with both fundamental diagrams. [Cross-checks](check_ring.py) evaluate the declared thresholds and separate the effects of flow measurement and calibration.
- [run.sh](run.sh) pins both the paper revision and the original A10 run revision. The newer paper still points to the archived A10 numbers. Its worker argument parsing is unchanged. For A3–A6 I used the paper revision's engine and compared against the saved runs on that branch. No simulations for the held A7–A9 items are part of this audit.
