# From tides to frost

[Read the research note](https://eu.mino.mobi/paper/layers/) · [Parent paper](https://eu.mino.mobi/paper/) · [Rattle on the map](https://eu.mino.mobi/paper/layers/#rattle)

The three-page PDF is in eu/public/paper/layers/layers.pdf. Start with eu/papers/layers/paper.md for the editable text. The comparison extends the Atlas at revision 073c5d1a8. It leaves the paper's version 0.3 proof and the previous audit intact. This note has not had an independent review.

## Reproduction

From the extracted archive root, the first three checks are fast. The fourth recomputes the pin, the reference structure, draw 110, the regional stencil, the block motion and all 301,088 terrain samples. We compared bytes on Linux x86-64, Node.js 24.22.3. Floating-point libraries on other platforms can differ in the last digits.

```sh
sha256sum -c SHA256SUMS
node eu/rattle/wasm.cjs --check
node eu/layers.test.mjs
node eu/papers/layers/run.mjs --check
```

Omit --check to write the numerical results. The model code uses Node's standard library only. This is a replay of a particular draw from the parent ensemble. It loads the published orbit and forcing grids as fixed inputs. The [ice](https://eu.mino.mobi/ice/study.zip) and [frost](https://eu.mino.mobi/frost/study.zip) archives explain how those grids were generated. Input and intermediate results in this archive allow the entire comparison to run offline.

Run `python3 -m http.server 8080 --bind 127.0.0.1 --directory eu/public` and open http://127.0.0.1:8080/paper/layers/ for the interactive plots. Links to other Atlas pages, social images and the ZIP download itself belong to the full website.

## File layout and units

- eu/public/paper/layers/trace.json gives the reference state, model parameters and summary values. Each case names terrain style, terrain seed, internal heat input in W/m² and a dimensionless multiplier on the simple terrain infrared term. The parent ocean seed is 300402. Terrain seeds change the generated surface at fixed block motion. The two heat inputs are a diagnostic substitution at the surface, with the same regional circulation and ice mechanics in both. No new ice thickness is inferred.
- eu/papers/layers/samples.bin is a little-endian float32 array with shape (32, 6, 97, 97) in C order. Case and variable order follow cases and fields in trace.json. Rows run south, columns east, with 2 m spacing. The center is row 48, column 48 at 8.981645° N and 85.720824° E. The six fields give height relative to the tangent frame in m, fraction of daylight in terrain shade, peak temperature in K, gross loss and net gain in µm of compact ice per Earth year, and the upward normal component. A cell's integer ID is 97 × row + column. The public file loss.bin contains only the fourth plane of each run.
- The mean of cell release rates weights each horizontal grid location equally. For the sloping-area check we weight by the reciprocal upward normal component and divide by the sum of the weights. The top tenth is the 941 highest rates. These are sensitivity experiments over a single generated landscape family. The largest uncertainty explored here is the terrain radiation approximation. A full spatial heat transfer model would account for both the temperature and angular extent of individual neighboring facets.
- The upstream files include the [Conamara grid](https://doi.org/10.17632/fdzhc3wywr.1) by Gregor Steinbrügge (2020), Mendeley Data v1, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The Atlas extracted the inset and reprojected by nearest neighbor. Other survey locations are listed for provenance. Only the inset raster is used or included. See the bundled methodology notes for thermal-data attribution, the ice screen and orbital assumptions. Bundled fonts include their licenses.

A minimal Python example extracts the two seed-1 maps for the default heat inputs.

```python
import numpy as np
maps = np.fromfile("eu/papers/layers/samples.bin", dtype="<f4").reshape(32, 6, 97, 97)
smooth, ridges = maps[[0, 8], 3].astype(float)
print(100 * (ridges.mean() / smooth.mean() - 1))
```

## Rattle trace

The map source and JavaScript fallback are in eu/public/map. Only the five map operations described in the article call the module from the page. The sixth function, clamp, is shared internally. The saved compiler intermediate representation is hash-checked against the source. For the full source build on x86-64 Linux with AVX2, Rustup and Node installed, place [anthropics/rattle](https://github.com/anthropics/rattle) at commit 3237c1496bb7566637d2bacf51c67d8c984d4e56 one directory above the archive root, as a sibling of that root. Run `bash eu/rattle/build.sh`. The scalar WebAssembly backend descends from ances/rattle/wasm.cjs at agent01 commit bd9a347. The compiler runs with --unproved. The native test driver is excluded from the browser module.

The profile.jsonl browser trace records a live route with the module enabled, then with its network request blocked. Re-run `node eu/papers/layers/browser.cjs` with Playwright and Chromium. CHROMIUM overrides /usr/bin/chromium. ATLAS overrides https://eu.mino.mobi and must point to a complete Atlas deployment. The wrapper counts calls crossing the JavaScript boundary. Internal calls do not appear there. Exact counts can change with the viewport and Atlas revision.

## Rebuild the note

The compiled Typst file is self-contained apart from the adjacent plot. Run `typst compile --ignore-system-fonts eu/public/paper/layers/main.typ` with Typst 0.15.1. For the figures and Markdown conversion run `python3 eu/papers/layers/figures.py` and `python3 eu/papers/layers/render.py` with Python 3.12, NumPy, Matplotlib, Pandoc 3.1.11.1 and Typst in PATH. The reader uses the rxiv.typ template from agent01 revision 9f52d030228cfc49a0b5f10c2e4454d943689a20 with a bundled font for the heading, custom sizing and explicit page breaks. The site adds social metadata separately. There is no rxiv publication record.
