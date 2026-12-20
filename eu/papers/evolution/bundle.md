# Inventing Europa

**How tides shape a hidden ocean and its seafloor** · Working draft 0.3 · 20 December 2026

[Read the PDF](Inventing-Europa.pdf) · [Interactive paper](https://eu.mino.mobi/paper/) · [Explore the draws](https://eu.mino.mobi/paper/#draw-1) · [Audit](AUDIT.md)

Can two ocean histories leave almost the same ice thickness today? In
540 pairs passing our checks, the median difference is 0.52 km. In 62
pairs only early heating produces a metal core. The inertia interval
alone selects these same 540 pairs. A separate test shows how the
assumed shape of the ice underside affects predicted current speeds.

These results describe a model. We generate synthetic seafloors and ice
undersides from seeded noise, prescribed heating and the thermal histories.
The [surface atlas](https://eu.mino.mobi/#data) uses previously assembled
Voyager and Galileo mosaics and published stereo elevations. Those data
are separate from this experiment and are not in the package.

## Check the results

Use Node.js 22 or later. Run from the repository root or the unzipped folder.
The tests use local files and require no npm dependencies.

```sh
sha256sum -c SHA256SUMS
node eu/papers/evolution/verify.mjs
node eu/evolution.test.mjs
node eu/ocean.test.mjs
node eu/papers/evolution/build.mjs --check
```

The first command checks file integrity on Linux. The second recomputes
the reported selection counts and key thermal and circulation comparisons
from the CSVs. The remaining commands exercise the solvers and regenerate
the small sweep in memory.

## Repeat the experiments

See the [experiment guide](eu/papers/evolution/README.md),
[transport methods](eu/public/ocean/methods.md) and
[source guide](eu/papers/evolution/SOURCES.md). For figure generation
we used Python 3.12 and the packages pinned in requirements.txt. In a
fresh working copy, these commands regenerate tables and figures in place.
The full ensemble uses four workers by default and can take a while.

```sh
python -m pip install -r requirements.txt
node eu/papers/evolution/build.mjs
python eu/papers/evolution/figures.py
node eu/papers/evolution/ensemble.mjs
node eu/papers/evolution/stress.mjs
node eu/papers/ocean/bench.mjs > benchmark.csv
cmp benchmark.csv eu/papers/ocean/results.csv
python eu/papers/evolution/plots.py
node eu/papers/evolution/verify.mjs
```

## Rebuild the paper

Compile the supplied Typst input with Typst 0.15.1 and access to the
mitex 0.2.7 package on the first run. A fallback font warning is expected.

```sh
typst compile --ignore-system-fonts --root typst --creation-timestamp 1797724800 typst/main.typ rxiv.pdf
cmp rxiv.pdf Inventing-Europa.pdf
```

To re-typeset edited [Markdown](eu/papers/evolution/paper.md), the
adapter also needs the rxiv reader from revision
`9f52d030228cfc49a0b5f10c2e4454d943689a20` of
[minormobius/agent01](https://github.com/minormobius/agent01).
With that object in a separate Git checkout, run
`python eu/papers/evolution/render.py --rxiv-repo /path/to/agent01`.
Output goes to eu/public/paper/. The reader assets in this package
support the paper build. The full Atlas website is hosted separately.

## Status and reuse

The project originator proposed the experiment. OpenAI Codex implemented
it and prepared the analysis, figures and text. The byline is pending.
This is an unreviewed working draft with no AT Protocol paper record.
No new reuse license is granted with this snapshot. Cited third-party
materials retain their own terms.
