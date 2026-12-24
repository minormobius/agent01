# Ice in motion at Conamara Chaos

Exploratory supplement 2 to *Inventing Europa*, working draft 0.3.
Start with [the methods and sources](eu/public/ice/methods.md).
The parent release and its review cover the earlier work. This experiment is new.

## Reproduction

Extract the ZIP. From the directory containing this file use Node.js 24.22.3 on Linux
for a byte comparison. No package install or network access is needed. The first
command tests the physics, the scenario links and the counts using archived inputs.
The next two commands recalculate 1,080 ocean endpoints each on four worker threads.
The fourth reruns the screens and writes a fresh CSV in the current directory.

```sh
node eu/ice.test.mjs
node eu/papers/ice/forcing.mjs --check
node eu/papers/ice/forcing.mjs --neutral --check
node eu/papers/ice/study.mjs --check --csv
sha256sum -c SHA256SUMS
```

Floating-point libraries can differ in their last digits. Omit --check in a
scratch copy to write new JSON files. Run `python3 eu/papers/ice/bundle.py`
to recreate the ZIP. To inspect the experiment locally run
`python3 -m http.server 8080 --directory eu/public --bind 127.0.0.1`
and open http://127.0.0.1:8080/ice/. Only the ice experiment is bundled. Links
to the rest of the Atlas work at https://eu.mino.mobi/ice/. The surface generator
and shaders are included for inspection. The full WebGL application, spacecraft
images and stereo elevation grids remain in the Atlas.

## Files and conventions

- eu/public/paper/thermal.csv supplies the 4,096 original draw records. IDs are
  the paper's draw numbers. The onset is in Gyr since assembly.
- eu/public/ice/forcing.json and neutral-forcing.json contain paired stencils
  in row-major order from northwest to southeast. Each cell stores ice thickness
  (m), source heat anomaly and current heat redistribution (W/m²), then upper ocean
  east and north velocities (m/s). The center is cell 12, counting from zero.
- scenarios.csv contains all original and extended grid rows for seed 1610 with
  full forcing. Fractions are unitless. Viscosity is base-10 log of Pa s.
  Counts are out of 139. The three pass columns are cumulative.
  outside_linear_range counts blocks tripping the 10 km or 90° warning.
  Mean rotation is absolute. A zero mean for zero rotators is a storage convention.
- eu/public/ice/results.json stores every match and the sensitivity summaries.
  The scatter arrays store draw, onset, pressure index, log viscosity, translated,
  rotated, traveling 1–5 km, rotated with contact torque only and extreme count.
  Pressure indices 0–6 map to 3, 6, 12, 20, 32, 50 and 100 percent.
  The original grid is full and the extension is weaker. soft_ prefixes identify
  extension controls. sameAsFull counts identical scenario keys in that grid.
- eu/papers/ice/protocol.md records the initial screen. The combined rotation law,
  softer grid, extreme flags, spatial comparisons and extra tests were follow-ups.
- eu/public/ice/mechanics.mjs is shared by the numerical study and web viewer.
  The viewer and surface use scene.mjs for model selection and display transforms.
