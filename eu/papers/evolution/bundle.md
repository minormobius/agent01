# Inventing Europa

**From tidal heating to frost at Conamara Chaos** · Working draft 0.4 · 20 December 2026

[Read the PDF](Inventing-Europa.pdf) · [Interactive paper](https://eu.mino.mobi/paper/) · [Review guide](REVIEW.md) · [Sources](eu/papers/evolution/SOURCES.md)

**Awaiting independent audit.** How much of an ocean history can survive in a patch of broken ice? Explore [draw 110](https://eu.mino.mobi/paper/#draw-110), inspect the [ice motion](https://eu.mino.mobi/ice/?draw=110&onset=0.5&pressure=0.06&eta=14.5) and [change the heat exchanged between slopes](https://eu.mino.mobi/paper/layers/?ir=0.75&seed=1&heat=default). The calculated effect of extra ridges on sublimation changes sign while the stereo survey stays fixed.

This package includes the five models, the manuscript, eight figures, 4,096 paired draws, 158,760 ice trials and 32 terrain runs. These are conditional calculations. Map imagery and visualization textures are hosted separately. No photograph is needed for the numerical experiments.

| Stage | Interactive view | Implementation and data |
|---|---|---|
| Reference interior | [Cutaway](https://eu.mino.mobi/interior/) | eu/public/interior/model.mjs |
| Thermal history | [Time evolution](https://eu.mino.mobi/evolution/) | eu/papers/evolution and eu/public/evolution |
| Currents and sediment | [Ocean](https://eu.mino.mobi/ocean/?view=bed) | eu/public/ocean and eu/papers/ocean |
| Block motion | [Conamara](https://eu.mino.mobi/ice/) | eu/public/ice, eu/papers/ice, scenarios.csv and neutral-forcing.json |
| Water exchange | [Global coverage](https://eu.mino.mobi/frost/?scope=world&layer=mapped) · [Frost](https://eu.mino.mobi/frost/?layer=net&cell=4704) | eu/public/frost and eu/papers/frost |
| Connections | [Survey](https://eu.mino.mobi/map/?site=inset) · [Walkthrough](https://eu.mino.mobi/surface/?draw=110&style=shear&phase=89) · [Slope comparison](https://eu.mino.mobi/paper/layers/) | eu/public/data, eu/public/surface, eu/papers/layers and eu/public/paper/layers |

## Check the results

Use Node.js 22 or later. Run from the repository root or the unzipped folder.
The tests use local files and require no npm dependencies.

```sh
sha256sum -c SHA256SUMS
node eu/papers/evolution/verify.mjs
node eu/interior.test.mjs
node eu/evolution.test.mjs
node eu/ocean.test.mjs
node eu/ice.test.mjs
node eu/frost.test.mjs
node eu/layers.test.mjs
node eu/rattle/wasm.cjs --check
node eu/papers/evolution/build.mjs --check
```

The first command checks file integrity on Linux. The second recomputes
the reported selection counts and key thermal and circulation comparisons
from the CSVs. The remaining commands exercise the solvers and regenerate
the small sweep in memory.

See [REVIEW.md](REVIEW.md) for full numerical replays, including the ice, frost and terrain comparisons. Byte comparisons used Node 24.22.3 on Linux x86-64. The [Rattle build notes](eu/papers/layers/README.md) document the compiler for regenerating intermediate code.

## Repeat the thermal and circulation experiments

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
python eu/papers/layers/figures.py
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
The reprojected Conamara detail and four additional extracts use Gregor Steinbrügge’s [Galileo terrain models](https://doi.org/10.17632/fdzhc3wywr.1), Mendeley Data v1, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The other elevation grids are from [USGS Astrogeology](https://stac.astrogeology.usgs.gov/api/collections/galileo_usgs_photogrammetrically_controlled_dtms). See eu/public/data/sites.json for attribution per grid. Thermal inputs were digitized from [Lange et al.](https://arxiv.org/abs/2604.14374v2). Vendor licenses accompany their files.

No new reuse license is granted with this snapshot. Cited third-party
materials retain their own terms.
