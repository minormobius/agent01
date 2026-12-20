# Europa Atlas

Static assets in public/ serve eu.mino.mobi, /map/, /surface/ and /interior/. The owning branch is
claude/europa. The deploy job provisions the proxied DNS record, deploys the
plain route and checks all four pages and the compiled module. No runtime API,
credentials, npm build or database. Run a static HTTP server in public/.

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
  every sample centre across all five styles. These are tests of the
  continuous function. Triangles and detached ice fragments are for
  display. Never use their coordinates as published elevations.
- `mesh.mjs` builds concentric stitched grids with spacing from 0.5 m
  near the walker to 512 m at the horizon. The worker also builds
  scattered, bevelled ice blocks. The shaders in `public/surface/`
  use two shadow maps, orbital brightness for tint, synthetic fractures
  and texture scans. The Sun is art-directed. The approximate direction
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
