# Europa Atlas ocean experiment

The research supplement is in `public/ocean/methods.md`. The online viewer
is at https://eu.mino.mobi/ocean/. All maps and outcomes are synthetic.

## Reproduction

From the directory containing `ocean.test.mjs`, with Node 22+ and Python 3,
run the following commands. No package installation is required.

```sh
node ocean.test.mjs
node papers/ocean/bench.mjs > reproduced.csv
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open http://127.0.0.1:8000/ocean/ and use Settings to adjust the
experiment. The archive includes the ocean page and all its numerical
dependencies. Links to other Atlas pages work on the live site. To
regenerate the ZIP download run `python3 papers/ocean/bundle.py`.

Compare reproduced.csv with papers/ocean/results.csv. The thermal case
name supplies the preset, with the onset column overriding tidal onset
in Gyr. All rows use unit heat contrast and unit mobility. The other
columns give inputs, present-day flow, final bed and ice displacements
and time-bin end of first sediment export anywhere. A blank means no
export throughout. The peak factor affects the sediment calculation
alone. Areas and means use exact spherical cell areas. The two difference
columns compare final fields cell by cell to the first row, then report
the mean absolute difference. The quiet run uses numerical zeros for
the absent ocean. The viewer uses dashes for undefined flow diagnostics.

## Components

- public/evolution/history.mjs and terrain.mjs define energy balance,
  presets and the two basin boundaries. public/interior/model.mjs supplies
  constants shared by the Atlas.
- public/ocean/model.mjs assembles the forcing, computes the two layers
  and evolves mobile cover and basal ice relief.
- public/ocean/projection.mjs solves the weighted streamfunction problem.
- public/ocean/worker.mjs integrates the history off the main thread.
- public/ocean/main.mjs and map.mjs handle interaction and visualization.
- public/vendor contains the fonts and their licenses.
