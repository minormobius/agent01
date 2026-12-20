# Inventing Europa

This is working draft 0.3, prepared for review at https://eu.mino.mobi/paper/.
The reader renders the current draft as a single proof version. There is no
AT Protocol paper or version record. The byline is pending scientific review.

- Read or edit eu/papers/evolution/paper.md with the local figures and references.json.
- See SOURCES.md in that folder for the source guide and README.md for experiment details.
- Run the following from the extracted folder with Node 22 or newer.

    node eu/evolution.test.mjs
    node eu/ocean.test.mjs
    node eu/papers/evolution/build.mjs --check

The data and calculation sources are included. To regenerate the tables and figures run

    node eu/papers/evolution/build.mjs
    python eu/papers/evolution/figures.py
    node eu/papers/evolution/ensemble.mjs
    node eu/papers/evolution/stress.mjs
    python eu/papers/evolution/plots.py

The ensemble uses four worker threads by default. The paired inputs and
all outputs are already in eu/papers/evolution. The extra ocean benchmarks
are in eu/papers/ocean/results.csv and can be regenerated with
`node eu/papers/ocean/bench.mjs`. See eu/public/ocean/methods.md for the
transport details. The figures require Python 3 with NumPy, pandas and
Matplotlib.

To recreate the PDF from the exact
typesetting input, use Typst 0.15.1 with access to the mitex 0.2.7 package
on the first run. Use the following Unix command from the extracted folder.

    typst compile --ignore-system-fonts --root typst --creation-timestamp 1797724800 typst/main.typ rxiv.pdf

The Typst input is generated from the rxiv reader at revision
9f52d030228cfc49a0b5f10c2e4454d943689a20 of minormobius/agent01.
The draft has its own provenance line in place of the AT record line.
Changes to Markdown require rebuilding the input from the full repository.
See eu/papers/evolution/render.py for the adapter and build steps.

All generated topography is illustrative. First crossings do not establish
the true age or persistence of an ocean. The numerical example is a
demonstration of the limits of this model and the chosen endpoint checks.
