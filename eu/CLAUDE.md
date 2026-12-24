# Europa Atlas

Static assets in public/ serve eu.mino.mobi, /map/, /surface/, /interior/, /evolution/, /ocean/, /ice/, /frost/, /paper/, /paper/layers/ and /vent/descent/. The owning branch is
claude/europa. The deploy job provisions the proxied DNS record, deploys the
plain route and checks the Atlas pages and the compiled terrain module. No runtime API,
credentials, npm build or database. Run a static HTTP server in public/.

## Publishing Europa results

Follow [AGENTS.md](AGENTS.md) for the owner's standing delivery preference. Publish results and field notes on eu.mino.mobi, link them from the relevant experiment, verify the live route and send its public URL. Private chat artifacts have been inaccessible to the owner.

## Sources and refresh

Use Python 3.12 with rasterio, pyproj, pyshp, numpy, requests and Pillow.
Run `python etl/build.py /path/to/cache` with an empty external directory to
download and rebuild the layers, then `python etl/cards.py` to crop regional
previews. Verify the counts in the tests and landing copy after a refresh.
The cover is NASA/JPL-Caltech/SETI Institute PIA19048 from
https://images-assets.nasa.gov/image/PIA19048/PIA19048~orig.jpg.
Leaflet 1.9.4, Inter and IBM Plex Mono are vendored with their licenses.

All positions use planetocentric latitude and positive east longitude. The
500 m USGS mosaic has gaps and variable source resolution. Regional Galileo
mosaics are contrast-stretched independently and retain transparent masks.
Their step is an image pixel size. The relative elevation grids are separate
little-endian float32 arrays with -32768 for no data. Each has a distinct
reference. Keep the USGS and Steinbrügge (2020, CC BY 4.0) source links and
uncertainty notes in the landing page. Never derive height from brightness.
Only the orthographic Conamara inset needs nearest-neighbor reprojection.

## Rattle

From agent01/eu, run `node atlas.selftest.mjs`. The deploy check rebuilds
WebAssembly in memory using the checked-in reference MIR. After changing
Rattle, clone anthropics/rattle next to agent01, check out
3237c1496bb7566637d2bacf51c67d8c984d4e56 and run `bash rattle/build.sh`
on x86-64 Linux with AVX2, Rustup, Bash and Node. Commit the new snapshot
and binary. The scalar backend is adapted from ances/rattle/wasm.cjs on
claude/ancestown (bd9a347). The reference bootstrap's --unproved flag
means the program has no formal proof of source contracts. Native and
browser tests check numerical behavior.


Only /map/ loads the Rattle module. It calls column, row, ramp, haversine
and kilometers. Clamp supports the last two bounded operations, ramp and
haversine. Host code handles trigonometry, index rounding and masks. The
JavaScript reference is a fallback. The terrain generator, physical
solvers and WebGL shaders are separate from this map computation.

## Simulated surface

Select the walking icon on /map/ and click anywhere, or start at
/surface/ on the Conamara detail grid. Requires WebGL 2 and module workers.
The scene runs locally. Shared URLs include the camera, grid, seed, terrain
style, lighting and tangent frame. Use the chain icon to copy the current
view. The browser address alone can be stale after walking.

- `world.mjs` evaluates seeded relief in body-fixed Cartesian coordinates
  on a 1,560.8 km sphere. A local tangent frame keeps WebGL coordinates small.
  For each valid elevation grid centre subtract the synthetic height from
  the published value. Interpolate this residual with a separable Catmull–Rom
  cubic or a bilinear fit and add it to the continuous synthetic height.
  Taper residuals towards their mean over eight samples outside the mask.
  Smooth survey uses a zero synthetic amplitude. Interpolation and
  extrapolation can overshoot and have no associated accuracy estimate.
- The fit uses one local datum at a time. Prefer a selected model, then
  the finest valid grid, then a nearby survey within 16 km. Source arrays
  and no-data masks are read-only. Run `node atlas.selftest.mjs` to check
  every sample centre across all five global styles and two ice motion scenarios on both Conamara grids. These are tests of the
  continuous function. Triangles and detached ice fragments are for
  display. Never use their coordinates as published elevations.
- `mesh.mjs` builds concentric stitched grids with spacing from 0.5 m
  near the walker to 512 m at the horizon. The worker also builds
  scattered, bevelled ice blocks. The shaders in `public/surface/`
  use two shadow maps, orbital brightness for tint, synthetic fractures
  and texture scans. Sun controls are manual unless the link specifies an orbital phase. The approximate direction
  of Jupiter assumes synchronous rotation with zero libration.
- `jupiter.jpg` is NASA/JPL/Space Science Institute PIA07782
  (https://images-assets.nasa.gov/image/PIA07782/PIA07782~orig.jpg).
  Earth analog textures are CC0 from Poly Haven, 1K JPG versions.
  `slab.jpg` and `veins.jpg` are Normal GL and Diffuse from
  https://polyhaven.com/a/marble_cliff_05 by Amal Kumar.
  `frost.jpg` is Normal GL from https://polyhaven.com/a/snow_03
  by Rob Tuytel.

## Inside Europa

The /interior/ page and landing thumbnail share a canvas diagram with
orthographically projected, perpendicular cut planes. The surface image is
the natural-color panel of NASA/JPL/DLR Galileo PIA00502, fetched from
https://images-assets.nasa.gov/image/PIA00502/PIA00502~orig.jpg.
Textures inside the cutaway are illustrative. The page exports PNG
diagrams and CSV depth profiles. Share links carry model settings, depth,
zoom and local ridge height. Update the default static exports
`inside-europa.png` and `profile.csv` via Save diagram and Profile CSV
from a desktop viewport after changes to the model or drawing.

The four-layer, spherical scenario uses JPL JUP365 gravity and radius and
solves for bulk rock density by mass balance. The normalized inertia
comparison assumes hydrostatic equilibrium. A 29 km conductive ice shell,
110 km combined ice and ocean layer, 450 km candidate core radius, 225 GW
power in rock and 1.8 K freezing point depression are example inputs.
Fit core size only minimizes the discrepancy with the 2021 inertia estimate
over the displayed core-radius steps. It does not infer a unique structure.

Pressure is analytic within each shell. Ice and rock have uniform volume
heating with independent conductivities. Ice power is inferred from the
temperature boundary conditions. The model uses a mixed ocean adiabat,
an isothermal core and no phase change within layers. See the page for
equations, sources and omissions. Local draft is an independent illustration
of hydrostatic compensation with no flexural support. Run
`node interior.test.mjs` for the physics checks or `node atlas.selftest.mjs`
for all Europa checks. Keep calculated values out of the survey data.

## Evolution experiment

The interactive /evolution/ page runs a two-reservoir enthalpy model from
assembly to 4500 Myr. Its controls, definitions and four scenario presets
live in public/evolution/history.mjs. Time is measured forward from
assembly. The nominal orbit is prescribed. Ice and water use a common
reference density. Do not feed these results into observed elevation maps
or treat the current-day texture as an ancient surface reconstruction.
The Rayleigh tests are conditional screens. No seafloor fault mechanics,
magma transport, plate motion or hydrothermal vent locations are solved.
The atlas links use ?case=reference, quiet, active or late, with optional
overrides named after each control. Terrain is deterministic at a given
seed, thermal history and time. Positive relief points radially outward
on both interfaces. Coordinates are cell centers on a 540 by 270 grid.

Run node evolution.test.mjs to check budgets, phases, step refinement,
first crossings, repeatability and local layer ordering. Run
node papers/evolution/build.mjs after changing the solver or presets
to refresh the CSV experiments and the landing page sparkline.
Use --check to verify these files. Run python papers/evolution/figures.py
with NumPy and Matplotlib to render the plots locally. The Atlas at /paper/ preserves the audited 0.4 files and links to
https://rxiv.mino.mobi/minomobi.com/inventing-europa/v1/. Keep the archive
and the separately published rxiv preprint distinct. See
papers/evolution/README.md to rebuild the proof, HTML and source archive.
Run node papers/evolution/build.mjs --check and node paper.test.mjs before
shipping. The field names, section anchors and page count are checked.

The 0.4 draft retains a 4,096-draw Monte Carlo study and an interactive
reader at /paper/#draw-1. Rebuild the ensemble, stress tests and plots as
documented in papers/evolution/README.md before rendering if the model
changes. The ocean archive also ships the thermal model.

## Ocean currents

The /ocean/ page imports the thermal history and candidate maps from
/evolution/. Send the current basin, probe and epoch with the link in
the geography section. The ocean worker coarsens the grid to 2°, solves
two-layer circulation and integrates sediment volume and the ice response.
All results are hypothetical. Keep the assumptions, test cases and
limitations in public/ocean/methods.md current. After changing the model,
run `node ocean.test.mjs`, update the table with
`node papers/ocean/bench.mjs > papers/ocean/results.csv` and then run
`python3 papers/ocean/bundle.py` to refresh the reproducibility archive.

## Paper distribution

The Tangled repository at https://tangled.org/morphyxmino.bsky.social/inventing-europa
contains the extracted study. Draft 0.3 and its earlier computational review
remain at e6cf9de9662226369c353dfa96470311d06de62f. The previous PDF and ZIP
are also available in /paper/0.3/. The independent audit of 0.4 is complete.
The Atlas reader carries two qualifications. Keep the reviewed files intact.
Its package includes the thermal and ocean studies, ice, frost, slope comparison,
Rattle code, the PDF and its Typst sources. Follow papers/evolution/REVIEW.md.
Rebuild with the pinned dependencies in papers/evolution/requirements.txt.
Use --rxiv-repo /path/to/agent01 when running render.py from a standalone study.

The mirror-europa-tangled workflow verifies the ZIP hash, the existing
repository identity and the expected parent before a fast-forward. An
identical tree is a no-op. Pin both the release digest and parent for
subsequent authorized mirrors. Deployments are independent of the mirror.

## Ice in motion

The /ice/ viewer and Conamara walkthrough share public/ice/scene.mjs.
The walkthrough defaults to shear inside the 100 km patch around 9 N, 87 E.
Older shared links with an explicit style keep that style. The
plate locations, contact directions and cracks are synthetic. Never use them
as fiducials for the published reconstruction. See public/ice/methods.md
for the screen, follow-up models, sources, uncertainties and controls.

Use Node 22+ (reference build 24.22.3) and Python 3. From eu, save the
absolute directory and work from an empty temporary directory outside Git.

```sh
repo=$PWD
work=$(mktemp -d)
cd "$work"
node "$repo/papers/ice/forcing.mjs"
node "$repo/papers/ice/forcing.mjs" --neutral
node "$repo/papers/ice/study.mjs" --csv
node "$repo/ice.test.mjs"
python3 "$repo/papers/ice/bundle.py"
cd "$repo"
node share/build.cjs ice surface
node atlas.selftest.mjs
```

The scripts accept --check to compare the two forcings and results against
existing files. The ZIP includes both forcings and the full primary CSV.
The 0.4 package includes this supplement. The /ice/ card build
also produces the thumbnail for the home page.

## Frost and shadow

The /frost/ experiment and /surface/ use the same local ice geometry and
water-cycle worker. Global fields are periodic equinox scenarios. The
Galileo inputs are approximated from published figures. Keep the coverage
mask and the measured versus modeled temperature discrepancy visible.
See public/frost/methods.md for scope, provenance and uncertainty.

From eu, the optional first command requires the exact Lange v2 PDF and
Python dependencies listed in papers/frost/README.md. Omit --check to
regenerate the corresponding data. Bundle after rebuilding and formatting.
The supplement is separate from the archived 0.3 release.

```sh
python3 papers/frost/digitize.py /path/to/2604.14374v2.pdf --check
node papers/frost/build.mjs --check
node papers/frost/sensitivity.mjs --check
node papers/frost/conamara.mjs --check
node share/build.cjs frost surface
node atlas.selftest.mjs
python3 papers/frost/bundle.py
```

## From tides to frost

The /paper/layers/ research note uses a separate, three-page Typst proof.
Keep papers/evolution/mirror.html and the paper reader links in sync.
The archived 0.3 manuscript, independent audit and earlier bundles are unchanged.
See papers/layers/README.md for reproduction. After editing the note, run
`TYPST=/path/to/typst python3 papers/layers/render.py` then
`node share/build.cjs layers`, `python3 papers/layers/bundle.py` and
`node atlas.selftest.mjs`. To rebuild the comparison first run
`node papers/layers/run.mjs` and `python3 papers/layers/figures.py`.
Add --check to the numerical run for a byte comparison without edits.

## Link cards

Every route has a static Open Graph and large-image Twitter preview, including
shared links with camera or model parameters. The image describes the tool
itself. Edit share/metadata.cjs for the card text, share/card.css for the
layout and share/art.js for the map projection and model views.

From eu, run `node share/build.cjs` to render all ten JPEGs and refresh
the HTML heads. Pass one or more names such as `map paper` to render a subset.
Use Node 22+, Playwright (tested with 1.62.1) and Chromium with WebGL 2.
Set CHROMIUM to the executable path if it differs from /usr/bin/chromium.
The renderer uses only local Atlas assets. The map card projects the USGS
tiles onto a globe and places markers using the IAU coordinates in places.json.
Its shading and tint are decorative.

After rebuilding the paper, run `node share/build.cjs paper` to capture the
new proof, checking the version and page choices. For an unchanged proof,
`node share/metadata.cjs --write` restores just the HTML metadata without a
browser. Keeping this site step separate preserves the frozen source ZIP.
Run `node atlas.selftest.mjs` to check metadata and image sizes before deploying.

## Map layers and flotation

The atlas at /map/ keeps spacecraft imagery and local stereo distinct from
the 41 additional fields in public/map/catalog.mjs. Share links use layer,
draw, onset, t (Myr), level, motion and opacity alongside view, pin and path. The
default is early draw 110. The 540 paired parent settings come from
public/ice/forcing.json. A worker evaluates the endpoint and selected ocean epoch
and only integrates sediment history when needed. The frost grid is the
independent fixed run. The Conamara regions show nearest synthetic blocks.
Mean Jupiter geometry uses east-positive longitude and the walker's local
east/up/south frame. Run node map.test.mjs and node atlas.selftest.mjs.
For touch regressions, serve public/ and run
`node map.mobile.test.cjs http://127.0.0.1:8126` with Playwright.
Set CHROMIUM or WEBKIT to the browser executable to test that engine.
The history editor at /map/?edit=1 accepts start, water, bound, radio and
reliefSeed as overrides. The walk uses seed separately for local texture.
Edited Conamara stencils must match papers/ice/forcing.mjs. Check the
mapping with node history.test.mjs and the UI with
`node map.history.test.cjs http://127.0.0.1:8126`.

Use /map/?globe=1 to open the north-up orthographic globe. Its view tuple
is latitude, east longitude and log2 magnification from a full disk. Check
sphere.mjs with node globe.test.mjs. Serve public/ and run
`ALL_LAYERS=1 node map.globe.test.cjs http://127.0.0.1:8126` to compare pins
across all fields. The globe, flat view and walk share the same inputs.

The flotation sensitivity check is a separate follow-up to frozen 0.4.
From eu run node papers/flotation/study.mjs --check to test the archived
result. To prepare a new comparison run without --check and rebuild with
python3 papers/flotation/package.py. Keep public/map/methods.md, the map
legend and the tests consistent. The original paper archive is unchanged.

## Flexural isostasy

`/map/?layer=flex&te=2&guide=1` opens the analytic wave example. Use
`flex`, `change`, `flexBase` or `flexOcean` for the four modeled fields.
The plate moves both ice boundaries over a fixed bed and preserves the
specified local thickness. The old fields, survey elevations and audited
0.4 bundle retain their original conventions. Keep the numerical plate
in public/map/flexure.mjs common to the worker and study. Run
`node flexure.test.mjs`, `node map.test.mjs` and `node atlas.selftest.mjs`.
See papers/isostasy/README.md for the paper replay, rendering and ZIP.

## The vent tree

The speculative evolution page at /vent/descent/ runs the population worker and
the selected wall in separate instances of descent.wasm. The full population
runs locally even for the example seeds. Keep regression fixtures in
papers/vent/descent/fixtures, outside public/. For build details and model
assumptions see papers/vent/descent/README.md. From that directory run
`node wall.test.mjs --full` to check 3,535 season endpoints and
`node browser.cjs http://127.0.0.1:3000/vent/descent/` for the UI with a local
static server. Regenerate the site thumbnail and link preview from eu/ with
`node share/build.cjs descent`.
