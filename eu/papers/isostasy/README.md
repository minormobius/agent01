# Inventing Europa · Flexural isostasy

[Explore the map](https://eu.mino.mobi/map/?layer=flex&te=2&guide=1) · [Model note](https://eu.mino.mobi/map/isostasy.pdf) · [Methods](https://eu.mino.mobi/map/methods.md)

The supplement explores a constant-rigidity elastic plate supported by a liquid ocean. It leaves the reference simulations, measured elevations and archived paper unchanged. Start with public/map/isostasy.pdf. The attached paper code and charts are in papers/isostasy/note.typ. The browser and batch study share public/map/flexure.mjs.

## Offline replay

From the root of the unpacked isostasy.zip, use Linux, Node 24, Python 3.12 with NumPy 2.3.5, Bash and GNU core utilities. No network or site credentials are needed. Use a new output directory. The last argument is the number of workers. All commands run locally.

~~~bash
sha256sum --quiet -c SHA256SUMS
node flexure.test.mjs
bash papers/isostasy/run.sh --bundled run 3
for f in results/*.csv; do cmp "$f" "run/$(basename "$f")"; done
~~~

Floating-point rounding can differ across platforms. To recompile the two-page PDF, use Typst 0.15.1 with Noto Sans and Libertinus Serif.

~~~bash
typst compile papers/isostasy/note.typ new-note.pdf
~~~

To run against the complete original study from an agent01/eu checkout use the following commands. The driver verifies the original ZIP and all its manifest entries. The last command creates the distributable ZIP from the run.

~~~bash
bash papers/isostasy/run.sh public/paper/europa.zip /path/to/new-run 3
python3 papers/isostasy/package.py /path/to/new-run
~~~

## Numerical comparison

- aggregate.py computes exact spherical areas for overlaps of archived angular cells with the atlas grid using longitude width times the difference of sine latitude. Each pixel has a constant height over its footprint. Missing heights are excluded. See results/support.csv and results/cells.csv.
- generate.mjs synthesizes each parent field once and evolves both onset times. For each endpoint the global solver runs at 0, 1, 2, 5 and 10 km effective elastic thickness. The driver stores modeled heights on the cells with survey data in part*.jsonl. Amplitudes use the control atlas freeboard formula and Float32 grid values. There is no interpolation to stereo resolution.
- score.py removes the area-weighted survey mean separately for predictions and observations. It then pools the sum of squared differences over all eligible cells, divides by the valid area and takes the square root. The flat comparison predicts only the survey means. The scaled comparison multiplies each demeaned free-flotation field by the ratio of flexed to free root mean square relief on the same support. That multiplier uses no observed heights. Positive changes in error mean a worse fit.
- results/endpoints.csv gives RMSE in metres for every paired history and amplitude control. results/summary.csv uses the same eligible cells for all candidates in each row group. The main case requires two cells per survey, each with at least 50% area coverage. The omission test drops Agenor. The quarter and three_quarters tests use 25% and 75% thresholds. The matched and plane tests use the same 86 cells in three surveys with at least four cells and a full-rank plane design. Only plane removes linear trends in latitude and longitude as well as the offset. None of the tests are independent regional validation. The counts are descriptive.
- flexure.test.mjs checks the discrete equation by applying a separate spatial operator, longitude wrap, conservation of mean, energy attenuation, local flotation, thickness and convergence toward an analytic spherical harmonic response.

## Sources

The inputs directory contains unmodified files selected from [Inventing Europa 0.4](https://eu.mino.mobi/paper/europa.zip), agent01 at 5d728ace0a32987f89226e24e1ac3ce6e5130e68. The SHA-256 of that archive is 029fca1e094c6e1f62facf090df3ad9c6e4ed835a823fc139c871aecc8323337.

Five terrain grids are from USGS Astrogeology. See [Bland et al.](https://doi.org/10.3390/rs13245097) on stereo uncertainty. The other five are derived from [Gregor Steinbrügge, Digital Terrain Models of Europa from Galileo stereo images, Mendeley Data v1, 2020](https://doi.org/10.17632/fdzhc3wywr.1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original atlas extracted grids and reprojected the Conamara detail with nearest-neighbor sampling. The new comparison calculates areas, means and model residuals. Source URLs per survey are listed in results/support.csv and inputs/eu/public/data/sites.json. Individual ridge mechanisms are discussed with references in public/map/methods.md.
