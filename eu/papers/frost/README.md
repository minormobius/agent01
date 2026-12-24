# Frost and shadow on Europa

Research supplement 3 to [Inventing Europa](https://eu.mino.mobi/paper/) · eu-frost-1

Read [the methods](eu/public/frost/methods.md) for assumptions, attribution, figures, limitations and quantitative comparisons. The [live experiment](https://eu.mino.mobi/frost/) also connects to the first-person terrain viewer. This supplement is separate from the previous audited release.

## Verify the calculations

From the directory containing this README and SHA256SUMS, run the following. The numerical tests and builds require only Node.js on a little-endian machine. We tested the exact stored outputs with Node.js 24.22.3 on Linux x86-64. Other engines and math libraries can differ in final digits.

```sh
sha256sum -c SHA256SUMS
node eu/frost.test.mjs
node eu/papers/frost/build.mjs --check
node eu/papers/frost/sensitivity.mjs --check
node eu/papers/frost/conamara.mjs --check
```

Omit --check to regenerate the outputs in that order. To serve the included water-cycle viewer locally, run `python3 -m http.server 8080 --directory eu/public --bind 127.0.0.1` and visit http://127.0.0.1:8080/frost/ . Other Atlas pages, social assets, the download itself and the full walkthrough are outside this archive. The shared terrain code and forcing data required by the water-cycle viewer are included. A fresh archive can be made with `python3 eu/papers/frost/bundle.py`.

## Optional source digitization

The recovered measurements are already in galileo.json. The original article is available separately from [Lange et al., arXiv 2604.14374v2](https://arxiv.org/pdf/2604.14374v2). To repeat the extraction, use the exact PDF identified by the SHA-256 check in digitize.py. We tested with Python 3.12, PyMuPDF 1.26.6, NumPy 2.3.5, SciPy 1.17.0 and Pillow 13.0.0.

```sh
python3 eu/papers/frost/digitize.py /path/to/2604.14374v2.pdf --check
```

## Data layout

- eu/public/frost/galileo.json contains triples [cell index, inferred Bond albedo, inferred thermal inertia] and four pairs [local hour, brightness temperature in K] read from the published plots.
- orbit.bin and clear.bin contain the reference and no-eclipse fields respectively. Read each as 13 consecutive planes of 90 rows × 180 columns of little-endian float32. The field order in globe.mjs is albedo, inertia, figure coverage flag, radiation index, maximum, minimum and mean temperature, gross sublimation, crystal order, fraction at ≥115 K, incoming water, net mass balance and signed energy residual. Temperatures are K, exchanges are µm of compact ice per Earth year and residuals are W/m². Inertia is J m⁻² K⁻¹ s⁻½.
- Row 0 is centered at 89° N. Column 0 is centered at 1° E. Cell index = 180 × row + column. Latitude decreases by 2° per row, east longitude increases by 2° per column. All positions are planetocentric.
- orbit.u8 and clear.u8 contain 144 successive temperatures per cell encoded as round(2 × (K − 40)). Phase zero is mid-eclipse for the reference calculation. Only the global viewer uses this lossy series. The numerical results use full-resolution temperature samples.
- budget.json contains area-weighted summaries and the four-point temperature comparison. sensitivity.json contains individual screening trials, convergence checks, regional comparisons and alternative budgets. conamara.json contains local percentiles and the default probe results. To export any chosen map, use the CSV button in the viewer. A change to a terrain control triggers a new local calculation.
- eu/public/data/sites.json describes the stereo grids, sources, native spacing and extent. Elevations are float32, in relative meters with −32768 denoting missing data. Five USGS grids and five adapted grids by Gregor Steinbrügge (2020) are credited in the methods, including the [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/) and [source DOI](https://doi.org/10.17632/fdzhc3wywr.1). The Conamara detail was reprojected using nearest neighbors.
- eu/public/ice/forcing.json and the mechanics and scene modules are inputs from the [previous ice study](https://eu.mino.mobi/ice/study.zip). The bundled fonts carry their own licenses in eu/public/vendor.
