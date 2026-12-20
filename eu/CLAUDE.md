# Europa Atlas

Static assets in public/ serve eu.mino.mobi and /map/. The owning branch is
claude/europa. The deploy job provisions the proxied DNS record, deploys the
plain route and checks both pages and the compiled module. No runtime API,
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
