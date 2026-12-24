// rxiv.typ: how rxiv typesets a paper with Typst (tools/typeset.mjs writes the rest of main.typ after this).
// New Computer Modern for text and math, A4, justified with hyphenation, figures floated, footnotes at the foot.

#let rx-image(path) = image(path, width: 100%)

// a formula mitex could not set: its TeX, in a box, so nothing is lost and the miss is visible
#let rx-tex(tex, display) = {
  let b = box(fill: luma(240), inset: (x: 2pt, y: 1pt), outset: (y: 2pt), radius: 2pt, text(font: "DejaVu Sans Mono", size: 0.8em, tex))
  if display { align(center, block(b)) } else { b }
}

// a booktabs table: rules above, under the header and below; nothing between rows
#let rx-table(ncol, aligns, header, rows) = {
  set text(size: 0.9em)
  set par(justify: false)
  table(
    columns: ncol, align: aligns, stroke: none, inset: (x: 5pt, y: 3.5pt),
    table.hline(stroke: 0.8pt),
    ..if header.len() > 0 { (table.header(..header), table.hline(stroke: 0.5pt)) } else { () },
    ..rows,
    table.hline(stroke: 0.8pt),
  )
}

// the bibliography: the reader's own formatting, kept; hanging indent
#let rx-bib(labelled, ..items) = {
  set text(size: 0.88em)
  set par(justify: false, hanging-indent: if labelled { 0pt } else { 1.2em })
  for it in items.pos() { block(spacing: 0.7em, it) }
}

#let rx-paper(title: [], plain-title: "", kicker: "", authors: (), note: none, provenance: "", date: none, body) = {
  set document(title: plain-title, author: authors.map(a => a.at(0)), date: date)
  set page(paper: "a4", margin: (x: 24mm, top: 24mm, bottom: 26mm),
    footer: context {
      set text(size: 7.5pt, fill: luma(90))
      grid(columns: (1fr, auto), plain-title + " · rxiv.mino.mobi", counter(page).display("1 / 1", both: true))
    })
  set text(font: "New Computer Modern", size: 10.5pt, lang: "en", hyphenate: true)
  show math.equation: set text(font: "New Computer Modern Math")
  show raw: set text(font: "DejaVu Sans Mono", size: 0.85em)
  set par(justify: true, leading: 0.58em, spacing: 0.9em, first-line-indent: 0pt)
  set heading(numbering: none)
  show heading.where(level: 1): it => block(above: 1.6em, below: 0.8em, text(size: 1.25em, weight: "bold", it.body))
  show heading.where(level: 2): it => block(above: 1.3em, below: 0.7em, text(size: 1.08em, weight: "bold", it.body))
  show heading.where(level: 3): it => block(above: 1.1em, below: 0.6em, text(size: 1em, weight: "bold", style: "italic", it.body))
  show heading: set block(breakable: false)
  set figure(numbering: none, supplement: none, placement: auto, gap: 8pt)
  show figure.where(kind: table): set figure.caption(position: top)
  show figure.where(kind: table): set block(breakable: true)
  show figure.caption: it => align(left, block(width: 100%, text(size: 0.9em, it.body)))
  set footnote.entry(separator: line(length: 30%, stroke: 0.4pt))
  show footnote.entry: set text(size: 0.85em)
  show link: it => it
  set quote(block: true)
  set list(indent: 0.6em)
  set enum(indent: 0.6em)

  // the title block
  block(below: 1.6em, {
    text(size: 8pt, fill: luma(80), font: "New Computer Modern", upper(kicker))
    v(0.4em)
    block(text(size: 18pt, weight: "bold", hyphenate: false, title))
    v(0.2em)
    text(size: 11pt, authors.map(a => a.at(0) + if a.at(1) { super(text(size: 6pt, " AI")) }).join([ · ]))
    if note != none { block(above: 0.9em, text(size: 9.5pt, style: "italic", fill: luma(60), note)) }
    block(above: 0.7em, text(size: 7pt, fill: luma(100), font: "DejaVu Sans Mono", provenance))
    line(length: 100%, stroke: 0.5pt)
  })
  body
}

#show: rx-paper.with(
  title: [From tides to frost],
  plain-title: "From tides to frost",
  kicker: "Inventing Europa · Research note · 2026-12-20",
  authors: (),
  note: [How five physical models connect at Conamara Chaos. Companion to working draft 0.3.],
  provenance: "eu.mino.mobi/paper/layers/ · rxiv typesetting preview · No publication record",
  date: datetime(year: 2026, month: 12, day: 20),
)
#show link: set text(fill: rgb("#195a74"))
#set text(size: 10.2pt)
#set par(leading: .53em, spacing: .75em)
What can a ridge tell us about Europa’s ocean? We follow one candidate history from tidal heating to a patch of frost at Conamara Chaos. The answer depends on how much heat neighboring slopes exchange.

= Five models of one moon
There are two useful ways to count layers. In the radial diagram we distinguish a possible metal core, a rocky mantle, a liquid ocean and an ice shell. The frost is a surface coating. In the Atlas we ask #strong[five different physical questions];. The first calculation provides a reference. The next four pass selected results forward, with fresh assumptions at every step.

== 1. What fits inside Europa?
The #link("https://eu.mino.mobi/interior/")[interior model] uses gravity and radius to set the mass budget. For one choice of core size and water inventory it solves for rock density, integrates hydrostatic pressure and estimates temperature with depth. The example has 29 km of ice over 81 km of water. At the ice base the calculation gives 35.8 MPa and 268.5 K. Gravity alone cannot locate all the boundaries. The evolution model shares the physical constants and chooses its own layer sizes.

== 2. When did the ocean form?
The #link("https://eu.mino.mobi/paper/#draw-110")[thermal history] follows heat in rock and water for 4.5 billion years. Radioactive decay, prescribed tides, water release from rock, melting and heat loss compete. Of 4,096 paired draws, 540 met the endpoint conditions for both early and delayed heating. We follow the existing Conamara example, draw 110, with tides ramping up from 0.5 billion years after assembly. It ends with 24.32 km of ice, 114.66 km of ocean and no separated metal core in this calculation. This illustrates why the cutaway cannot stand in for every history.

== 3. Which way does the water move?
Mean depths leave the shape of both ocean boundaries unknown. We generate possible relief, then #link("https://eu.mino.mobi/ocean/?start=440&water=8.1&bound=25&metal=7&radio=0.95&viscosity=20.5&seed=300402&memory=135&contrast=0.65&grain=25&burst=3.5&mobility=1&onset=0.5&x=400&y=121&level=ice")[calculate currents] on a rotating sphere. A two-layer model responds to spatial differences in heating and cooling. The upper return flow reaches 4.17 mm/s in the regional cell centered on 9° N, 87° E. A separate calculation tracks potential sediment movement. The ice experiment receives thickness, heat anomalies and current vectors from 25 ocean cells. It has no input from accumulated seafloor erosion.

== 4. Can the shell move the way Galileo suggests?
#link("https://eu.mino.mobi/ice/?draw=110&onset=0.5&pressure=0.06&eta=14.5")[Ice in motion] combines gravitational spreading, ocean drag and slip under cyclic tidal stress. We compare 139 simulated blocks with regional summaries from #link("https://doi.org/10.1029/1998GL900176")[Spaun et al.~\(1998)];. In this example 114 move at least 0.5 km and 99 turn at least 3°. It passes our broad screen, one of 71 matches in 158,760 trials. The 99 rotators are exactly the minimum accepted. We have no match between individual model blocks and actual floes.

== 5. Where can frost persist?
Block translations, rotations and relative strain guide a #link("https://eu.mino.mobi/surface/?draw=110&style=shear&phase=89")[generated landscape];. We adjust its height to pass through every valid stereo grid center. On those slopes the #link("https://eu.mino.mobi/frost/")[surface model] traces shadows, solves heat conduction through a day and balances water leaving the ice against molecules arriving from elsewhere. Radiation damage competes with thermal repair of crystal order. A surface can receive fresh molecules while losing ice overall.
#pagebreak()
= The same survey, two possible landscapes
We held the Conamara stereo survey fixed and changed the ice between its 30 m grid centers. A smooth interpolation supplies the control. Three alternatives add different sets of ridges guided by the same block motion. All four match the same terrain samples. None resolves the true shape of an individual ridge.

#align(center, image("reversal.png",width:94%))
#text(size: 8.8pt)[*Figure 1.* Change in mean gross sublimation at 50 mW/m² of internal heat. Lines connect the four tested levels for each generated landscape. Each point compares the same 194 m square.]

The signal depends on how neighboring slopes exchange infrared radiation. A ridge casts a shadow, reducing direct sunlight. It also replaces part of the cold sky with ice that emits infrared energy. The Atlas estimates that energy from the obstructed fraction of sky and the temperature of a nearby flat surface. This treats a warm, sunlit wall and a cold, shaded wall of the same geometry alike. We chose the intermediate multipliers after the two extremes gave opposite results.

== Which change matters most?
With the full heating estimate, seed 1 increases the fraction of daylight blocked by terrain from 15.2% to 20.5%. Yet mean sublimation rises from 0.0623 to 0.0721 µm per Earth year. The most active tenth of cells supplies 34% of the release on the ridges and 26% on the smooth terrain. A few warm slopes outweigh many cool ones because ice vapor pressure rises steeply with temperature.

Reduce estimated infrared input to 75% while keeping shadows and molecular return fixed. #strong[All three ridged terrains now release less water than the smooth control.] The weakest difference is only 0.7%. At half strength the reductions span 9.5–24.8%. The reversal also appears if we weight samples by estimated sloping area, or substitute the parent draw’s mean heat input of 25.98 mW/m² for the default 50. At full infrared strength, changing that internal flux alone reduces mean release on the first ridged surface by 3.3%.

== What would settle the question?
These 32 runs cross four landscapes, four infrared multipliers and two internal heat inputs. We average 9,409 equal map cells per run and repeat an equinox day. The metric is gross thermal sublimation. Water can settle elsewhere. The #link("https://doi.org/10.1051/0004-6361/202660450")[Galileo thermal maps] leave a gap at this patch, so the calculation uses regional estimates of reflectivity and thermal inertia. The multipliers are sensitivity tests. They do not give probabilities.

The reversal identifies a weak assumption in this model. To predict the real sign, we would need the temperature of each visible slope, the fraction of its radiation that reaches its neighbors and measurements at different Sun angles. A map of shade alone cannot tell us where frost survives.
#pagebreak()
= Where Rattle runs
Pick a point on the #link("https://eu.mino.mobi/map/?site=inset&view=8.981645,85.720824,9&path=8.981645,85.720824/8.981645,85.730824")[Conamara elevation map];. Underneath the map, a 978-byte WebAssembly module compiled from Rattle performs five calculations. Here is the complete path for one short transect.

== Reading the grid
At 8.981645° N, 85.720824° E, `column` and `row` return fractional offsets from the upper left of the Conamara detail grid. JavaScript checks bounds, takes the integer parts and reads column 33, row 86, counting from zero. The stored elevation is −83 m relative to this survey’s datum. A missing value would leave a gap. The number comes from the stereo product.

The #link("https://doi.org/10.17632/fdzhc3wywr.1")[stereo model] is a reprojected extract of Gregor Steinbrügge’s 2020 Galileo terrain data, distributed under #link("https://creativecommons.org/licenses/by/4.0/")[CC BY 4.0];. The continuous terrain generator evaluates the actual pin between sample centers. Its height there can differ from the grid value returned by the map.

When the map colors the survey, `ramp` places −83 m between the model minimum of −239 m and maximum of 112 m. Its output of 0.4444 selects a position on the palette. JavaScript interpolates the colors and adds relief shading. Changing this palette leaves the height unchanged.

== Measuring a route
Move 0.01° east on that parallel. JavaScript computes the trigonometric terms, `haversine` combines them and limits the result to the unit interval, and JavaScript recovers the central angle. The `kilometers` function multiplies that angle in radians by Europa’s reference radius of 1,560.8 km. The short great-circle arc is about 269 m. The same function feeds the scale bar. A sixth export, `clamp`, serves as a helper inside the module.

A browser trace of the two-point route called the color function 18,998 times, once per valid elevation in the inset. The profile requested 601 row and column pairs. Blocking the module exercised the JavaScript fallback. Both runs displayed 0.27 km and a profile range of −108 to −50 m. Rattle uses single-precision arithmetic, so rounding can still change a cell assignment near an edge.

== What the compiler check establishes
The #link("https://github.com/minormobius/agent01/blob/073c5d1a8/eu/rattle/terrain/main.rt")[Rattle source] passes through the reference compiler. A small #link("https://github.com/minormobius/agent01/blob/073c5d1a8/eu/rattle/wasm.cjs")[backend] adapted from the #link("https://github.com/minormobius/agent01/blob/bd9a3473f48f98d3ae8fa0a9eecf7d1d652f1b07/ances/rattle/wasm.cjs")[Ancestown branch] translates the compiler’s intermediate representation into WebAssembly. Rebuilding from source reproduced the deployed bytes. The standard Atlas test regenerates those bytes from a saved intermediate file, verifies its source digest and checks numerical examples. Compilation used the reference tool’s unproved mode. These tests establish reproducibility and numerical behavior within the tested cases.

== What happens outside the module
Python prepares the survey products and digitizes published figures. JavaScript runs the five models, generates the terrain and orchestrates the experiments, both in the browser and offline under Node.js. Web workers keep large calculations off the interface thread. WebGL shaders draw the walkthrough. The surface and frost viewers evaluate their own shared terrain function. They do not query the 2D map’s color ramp or read heights from rendered imagery.

== Scope and sources
This synthesis extends #link("https://eu.mino.mobi/paper/")[working draft 0.3] and its #link("https://eu.mino.mobi/ocean/methods.md")[ocean];, #link("https://eu.mino.mobi/ice/methods.md")[ice] and #link("https://eu.mino.mobi/frost/methods.md")[frost] studies. The original audit covers the frozen release. The new comparison is exploratory and has no independent review. #link("https://eu.mino.mobi/paper/layers/study.zip")[Download the experiment] for inputs, code, maps, individual cells and the Typst source.
