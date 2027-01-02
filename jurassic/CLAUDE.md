# jurassic — jurassic.mino.mobi

<!-- SEEDED by scripts/gen-surface-docs.mjs, then written properly. HAND-OWNED —
     the script will not overwrite it. Repo-wide rules live in ../CLAUDE.md;
     the index of all surfaces is ../docs/SURFACES.md. -->

Seven things on one host, sharing nothing but fonts and links:

| path | what | its section below |
|---|---|---|
| `/` | **the fossil map**: every dinosaur, pterosaur and sea reptile on record, on a globe whose continents move. The front door; everything else is a place on it | The map |
| [`/dilophosaurus/`](dilophosaurus/) | a sourced page about one animal, and a game in which you are it | `dilophosaurus/` |
| [`/kansas/`](kansas/) | the Kansas sea: a page you dive through, from Pteranodon to the sea floor, and a game with two lives in it | `kansas/` |
| [`/valley/`](valley/) | the Valley of the Moon: a page that is one year long, and a game in a 12 × 5 km valley that is saved on the device and remembers every life lived in it | `valley/` |
| [`/jungle/`](jungle/) | Titanoboa's jungle: a page that starts among the last dinosaurs and lets a rainforest close over you, and a game as the snake or as a small relative of the crocodiles | `jungle/` |
| [`/hellcreek/`](hellcreek/) | Hell Creek: a page that counts down to the asteroid and out the other side, each screen ten times closer, and a game as Tyrannosaurus, Triceratops or the small digger whose family got through | `hellcreek/` |
| [`/forest/`](forest/) | a Middle Jurassic forest floor walked by ear: the nine ensiferans of Gu et al. 2026 sing and you move among them. It was `/` until 2027-01-01, so `/?plot=7` still redirects there | The forest |

New deep dives (a kart race, a fight) get their own directory and a `live`
entry in `atlas/js/sites.js`; the map is how people find them.

## Facts

| | |
|---|---|
| Surface | `jurassic` |
| Dir | `jurassic/` |
| Endpoint | `jurassic.mino.mobi` |
| Type | frontend (pure static; all computation client-side) |
| Owning branch | `claude/focused-euler-jb7e1v` |
| Deploy | [`.github/workflows/deploy-jurassic.yml`](../.github/workflows/deploy-jurassic.yml) |
| Engine build | [`.github/workflows/build-jurassic-wasm.yml`](../.github/workflows/build-jurassic-wasm.yml) |
| Uses | — |
| Provides | — |

Machine-readable entry: [`deploy-registry.json`](../deploy-registry.json) →
`surfaces[]` where `surface == "jurassic"`.

## The map

`index.html` + `atlas/`. No build on the server and no libraries.

| file | holds |
|---|---|
| `atlas/data/finds.json`, `earth.json` | **generated** by `tools/atlas.mjs`: the Paleobiology Database gathered into places, and today's coastlines cut up by plate with each plate's turn every 5 million years |
| `atlas/js/sites.js` | the fifteen places with a story. Hand-written; `tell` rests on the `refs` under it |
| `atlas/js/silhouettes.js` | **generated** by `tools/silhouettes.mjs` from PhyloPic (public domain and CC BY only, credited on the page) |
| `atlas/js/data.js`, `time.js` | unpacking, counting, plate turns; stages and their colours. No DOM, so the selftest runs them |
| `atlas/js/globe.js` | the WebGL2 globe: camera, drawing, picking |
| `atlas/js/app.js` | the page: clock, pins, panels, search, hands |

```bash
npm i --prefix <cache> mapshaper earcut
NODE_USE_ENV_PROXY=1 node jurassic/tools/atlas.mjs --cache <cache>   # refetches whatever the cache lacks
node jurassic/tools/silhouettes.mjs
node jurassic/test/atlas.selftest.mjs
```

Things to keep:

- **Locations are coarse on purpose**: a tenth of a degree, half a degree on and around the
  Navajo Nation. `atlas.mjs` rounds before anything is written and the selftest checks it.
  Do not sharpen them, and do not put a quarry in the text.
- **The outlines are today's coasts carried along**, not ancient shorelines, and the page
  says so. So is the fact that a blank is often just a place nobody has dug.
- **Everything that moves rides a plate.** A find, a site, a tapped spot and a continent's
  name each hold a plate number and a position today; `spin(E.q(plate), v)` puts it where
  it was. The four known answers in the selftest came from GPlates separately.
- **When an animal lived** is the span of its well-dated finds without the odd one out at
  either end (`data.js`). Raw, one doubtful bone makes Stegosaurus fifty million years longer.
- **The clock outlives the finds.** It runs to 56 million years (`YOUNG`), the end of the Paleocene,
  so that Titanoboa has somewhere to live. The finds stop at 66 (`END`), and the map says so rather
  than showing an empty world as if nothing lived in it. Birds after that are not counted. A place
  younger than `END` has no `stars`, and `known` instead, so the search still finds it.
- **A panel never covers what it is about.** `fit()` gives the globe the space the panel
  leaves, and the globe slides there: a sheet below on an upright phone, a column beside it on
  a phone lying down and on a desktop. A tap on the sea puts it away.
- **The sea is the colour of the age** (ICS colours, calmed a little), so dots carry a paper
  ring and group colours are only ever used for groups. The five named groups were checked for
  colour blindness, every pair; recheck all pairs if you change one.

## The forest: the one thing to understand before changing anything

**The Rust kernel contains no palaeontology, and `forest/js/fauna.js` contains no
physics.** That line is the design.

- `engine-rs/` knows about resonators, files, impulse trains and air. It has
  never heard of an insect. Every voice is pushed in at runtime by `add_voice`
  plus `set_voice_file` and `set_voice_stroke`.
- `forest/js/fauna.js` is the palaeontology: the nine taxa, their carrier frequencies,
  quality factors, tooth counts and file shapes, plus four audiograms. Every
  value carries a `from` tag and the page renders it beside the number.

Keep them apart. If you find yourself wanting a species constant in Rust, or an
absorption coefficient in JavaScript, something has gone wrong.

### The provenance tags, and why the selftest guards them

| tag | means |
|---|---|
| `published` | printed as a number in Gu et al. 2026 — carrier frequencies and Q from their Fig. 4D, wing resonances from their Fig. 3 |
| `digitised` | read off one of their figures rather than a printed number — tooth counts and inter-tooth spacing profiles, their Fig. 4B |
| `measured` | a measurement of a living animal (the human audiogram) |
| `modelled` | ours: source levels, chirp rhythm, abundance. Not results |
| `hypothesis` | a claim about something that does not fossilise — the three Jurassic ears |

The paper predicts syllable *rates* with a Gaussian-process model but reports
them in its SI Appendix, which we do not have. So the pitch, sharpness and file
of every call is theirs and the **rhythm is ours**, and the site says so.
`test/soundscape.selftest.mjs` asserts the tags stay honest — that every
carrier claims `published`, that exactly one species is ultrasonic and it is
*Sigmaboilus peregrinus*, that five call below 7 kHz and three above 10 kHz.
Those are the paper's own summary sentences, turned into assertions. Do not
loosen them to make a change pass; change the roster or the claim.

## How it works

Three layers, in the order sound travels:

1. **`engine-rs/src/synth.rs` — the instrument.** Elytral stridulation is a row
   of teeth (the file) dragged past a scraper, and the impacts drive a resonant
   membrane in the wing. So the synthesiser is literally those two objects: a
   **bandlimited impulse train** at the tooth-strike rate feeding a **two-pole
   resonator** at the mirror-cell frequency. The syllable length is not a
   parameter — it falls out as `teeth × mean spacing / strike rate`, because the
   note lasts exactly as long as the traverse.

   **The file is a shape, not a number.** Gu et al. publish the distance between
   every adjacent pair of teeth for all nine fossils (their Fig. 4B), and that
   is the result — their whole argument that these animals had already evolved
   elaborate files for an elaborate repertoire lives in those curves. So
   `FileShape` consumes them: `sweep`/`flare` for a rise toward the basal end,
   `ripple`/`rippleCycles` for a regular rise-and-fall, `pegs`/`pegRatio` for a
   bipartite file. The scraper crosses at constant velocity, so the strike rate
   goes as 1 / spacing and all three shapes reach the ear on their own:

   - *Bacharaboilus curvus* and *Gurenia caii* glide downward as the spacing
     widens at the basal end;
   - *Archaboilus polyneurus* warbles, because its spacing rises and falls three
     times along the file — which the authors read as deliberate frequency
     modulation, seen in all three specimens;
   - *Allaboilus gigantus* clicks then bursts, because its file is bipartite:
     ~8 pegs at 400–600 µm before ~35 teeth at ~100 µm.

   **Both strokes.** These wings are symmetric, and the paper reads that as the
   ancestral condition — sound radiated on the opening phase as well as the
   closing one. A syllable here is a hemisyllable pair, the file run down and
   back up. Set `opening` to 0 for a modern closing-only katydid.

   The impulse train is the Dirichlet kernel, not a spike. A literal spike train
   at a 22.5 kHz strike rate folds its whole spectrum back into the audible band
   at 48 kHz, and the "ultrasonic" singer would betray itself as a buzz. The
   selftest measures this: with the detector off, the audible band holds
   0.001 % of the carrier's energy.

2. **`engine-rs/src/air.rs` — the journey.** ISO 9613-1:1993 atmospheric
   absorption (classical plus O₂/N₂ vibrational relaxation), ISO 9613-2:1996
   dense-foliage scattering, and spherical spreading. `audible_radius_m`
   inverts that by bisection, which is what the map's circles are.

3. **`engine-rs/src/lib.rs` — the room.** A fixed array of voices, equal-power
   panning plus an interaural delay, gains ramped across each block so walking
   does not zip, and a `tanh` knee on the bus.

`forest/js/engine.js` runs **two instances of the same module**: one in the
AudioWorklet that renders, one on the main thread that answers the map's
questions. Every mutation goes to both from one place. Do not let the map do its
own propagation arithmetic — a second implementation is a second thing that can
be wrong.

## Things that will surprise you

- **Absorption is not monotone in humidity.** Water vapour catalyses the
  relaxation of the air's own oxygen and nitrogen, so each frequency has a
  *worst* humidity in the middle of the range and a saturated night is often
  kinder than a merely damp one. At 22.5 kHz and 24 °C the ridge sits near 27 %;
  at 5 kHz it is near 9 %. The first version of the selftest asserted "dry air
  is worse" and was wrong; the test now pins the ridge instead.
- **The detector divides pitch, never physics.** With it on, a >14 kHz voice is
  *synthesised* an order of magnitude down, exactly like a division bat
  detector. Propagation still uses the true frequency, so the circles do not
  move. There is a test for that.
- **The default view shows no circles, on purpose.** Selected species is
  *S. peregrinus*, selected ear is human, and that radius is about a metre —
  smaller than a pixel. The caption under the map says so in words rather than
  drawing a circle at a size it does not have.
- **A carrier above the output's ceiling renders as SILENCE, not as a squashed
  tone.** `REPRODUCIBLE_FRACTION` is 0.49, so *S. peregrinus* at 22.5 kHz fits a
  48 kHz context and does not fit a 44.1 kHz one — where it goes completely
  quiet until the detector is engaged, exactly as a real recording of it would.
  An earlier version clamped the resonator to just under Nyquist instead, which
  put an audible 19.8 kHz buzz where a 22.5 kHz call belongs: a lie in precisely
  the direction this page exists to correct. There is a test.
- **The FEA wing resonance and the call are not the same number.** Both are in
  the roster (`feaHz` and `carrierHz`). Where they differ the file is driving
  the wing off its own resonance — most dramatically in *Allaboilus gigantus*,
  8.8 kHz wing, 4.93 kHz call. The dossier says so when the gap exceeds 12 %.
- **Q is the other half of the argument.** The paper puts mammalian directional
  resolution at Q 9–13 (`MAMMAL_LOCALISATION_Q`); a much sharper call is hard to
  place. Four of the nine are more than twice as sharp; two sit at or below the
  band. That is the "How hard each call is to locate" panel, and it does not
  depend on pitch at all.

## Working on it

```bash
cd jurassic/engine-rs && cargo test --release     # the acoustics: ISO table, A. musicus, aliasing
node jurassic/test/soundscape.selftest.mjs        # the COMMITTED artifact + the roster + the ecology
node jurassic/test/atlas.selftest.mjs             # the map: catalogue, plates, places, coarse locations
node jurassic/test/dilophosaurus.selftest.mjs     # the page and the game: citations, bake, endings, anatomy
node jurassic/test/kansas.selftest.mjs            # the same for the Kansas sea, plus two bots that live whole lives
node jurassic/test/valley.selftest.mjs            # the same for the Valley of the Moon, plus the valley itself: size, water, memory
node jurassic/test/jungle.selftest.mjs            # the same for Titanoboa's jungle, plus the snake: weight, length, never in the ground
node jurassic/test/hellcreek.selftest.mjs         # the same for Hell Creek, plus the last day: the clock, and who gets through it
node scripts/preflight.mjs                        # runs the selftests as part of the sweep
```

After **any** change under `engine-rs/`, rebuild and commit the artifact:

```bash
cd jurassic/engine-rs
cargo test --release
cargo build --target wasm32-unknown-unknown --release
cp target/wasm32-unknown-unknown/release/jurassic_engine.wasm ../forest/engine/jurassic.wasm
node ../test/soundscape.selftest.mjs
```

CI does this too (`build-jurassic-wasm.yml`), but the site has **no JS
fallback** — the module *is* the audio — so a stale `forest/engine/jurassic.wasm` is a
broken site, not a degraded one. The selftest gates the artifact rather than the
source precisely to catch that.

To change the acoustics of a species, edit `forest/js/fauna.js` and nothing else. To
change how stridulation works, edit `engine-rs/src/synth.rs` and rebuild.

## `dilophosaurus/`: the page and the game

`/dilophosaurus/` is prose, seven interactive figures and a bibliography.
`/dilophosaurus/play/` is the game. No build step on the server, no libraries.

**`index.html` is baked. Do not edit it.** Edit `tools/page.html` (the words,
with citations written `[[key]]` or `[[key;key]]`) or the data modules, then:

```bash
node jurassic/dilophosaurus/tools/bake.mjs        # page.html + js/*.js → index.html
node jurassic/test/dilophosaurus.selftest.mjs
```

| file | holds |
|---|---|
| `js/sources.js` | the bibliography. `read` says how much of each source was read (`full`, `part`, `abstract`, `via`) and the page prints it. Never promote one without reading it |
| `js/specimens.js` | the five skeletons and two other fates, with the bones each keeps (Marsh & Rowe 2020). These are also the game's endings |
| `js/notes.js` | the 26 field notes, and `INJURY`, the eight injured bones (Senter & Juengst 2016) |
| `js/bones.js`, `js/skeleton.js`, `js/arms.js`, `js/figures.js` | what each bone is, and the drawings as SVG strings. No DOM, so the bake can print them |
| `js/page.js` | enhancement only. The page reads without it |
| `engine/` | WebGL2 renderer, world, rig, simulation and sound, all written here. `stage.js` puts a `Sim` on a canvas; the game and the page's hero both use it |
| `engine/animals.bin.gz` | the seven sculpted animals, built by `tools/sculpt.mjs` and committed. `--check` compares it with its recipe |
| `js/outlines.js` | silhouettes, from `tools/outlines.mjs`; re-run it after `sculpt.mjs` |

Things to keep:

- **A claim needs a source, and a number says what kind it is** (measured,
  modelled, argued). Colour, skin, eyes and the keratin on the crest are ours,
  and the page says so.
- **No quarry coordinates.** General areas only. The bones belong to the Navajo
  Nation; UCMP and TMM hold them in trust.
- **Figures** are cropped from CC BY or public-domain papers and credited in
  their captions. Figure 66 of Marsh & Rowe and figure 5 of Milner et al. are
  artists' work used by permission and are not ours to reuse.
- **Feet do not slide.** The toe is pinned where it lands and the leg is solved
  back from it. The selftest measures it at five speeds.
- **Phones.** `play/stick.js` is the thumbstick, `css/play.css` places it: it has a home
  (bottom left, inside the safe area), follows a thumb that lands elsewhere on the left,
  trails a thumb that passes the rim, and always returns home. `shape()` is the whole feel:
  dead zone, analogue walk inside the dashed ring, run past it. Every way a touch can end
  (lift, cancel, lost capture, blur, pause, rotation) must let go of it, via `drop()` or
  `stick.reset()`. Controls follow the last input used, so touch and keys both work on a hybrid.
  The HUD has one layout upright and one sideways; smell labels are kept in the space between
  (`clear()` in `play.js`). Check real multi-touch with CDP `Input.dispatchTouchEvent`
  (its `touchEnd` lists the fingers that *lifted*), not synthetic `PointerEvent`s.
- **Popups on a phone** lie over the gauges at the top, never over the animal. A field note
  (`.card.note`) stays until tapped; news and injuries are a strip that leaves by itself or
  when tapped, and keeps the health bar in view. Sideways, a note is a wide shallow band.
  On a desktop they keep their corner and their timers. Browsers send no `click` for a second
  finger, so `play.js` sends one: anything tappable during play must work with a thumb on the stick.
- `?still` keeps the page's hero a photograph; `?touch` forces the touch layout
  in the game; `?keep` lets a test read the canvas back.

## `kansas/`: the page and the game

`/kansas/` is one world with two lives in it. `/kansas/play/` is the game: fly as Pteranodon or
swim as Tylosaurus, endlessly, carrying on as your own young. `/kansas/` is the page, and it is a
dive: the same live sea sits behind the text and scrolling takes the animal down through it.
No build on the server, no libraries. It borrows only fonts from `dilophosaurus/`.

**`index.html` is baked. Do not edit it.** Edit `tools/page.html` or the data modules, then:

```bash
node jurassic/kansas/tools/bake.mjs          # page.html + js/*.js → index.html
node jurassic/kansas/tools/bots.mjs 4        # two patient players live whole lives; tuning shows here
node jurassic/test/kansas.selftest.mjs
```

| file | holds |
|---|---|
| `js/sources.js`, `js/notes.js`, `js/fossils.js`, `js/neighbours.js` | the bibliography (with `read`, as above), the 41 field notes, the 13 endings and `MEALS` (the food web: every arrow is a fossil), the nine animals you can call up |
| `js/skeleton.js`, `js/figures.js`, `js/words.js` | the drawings as SVG strings, and the words that go with them. No DOM |
| `js/dive.js` | the sea behind the page: scroll to depth, which animal, where on the screen it goes |
| `engine/bodies.js`, `tools/clay.mjs`, `tools/sculpt.mjs` | skeletons and sculpture → `engine/animals.bin.gz` (committed; `sculpt.mjs --check`). Re-run `tools/outlines.mjs` after it |
| `engine/sim.js` | both lives and everyone else. No DOM and seeded, so the bots and the selftest run it |
| `engine/sea.js` | the swell, the floor and the thermals, once in JS and once as GLSL from the same numbers |
| `engine/stage.js`, `render.js`, `shaders.js`, `rig.js` | a `Sim` on a canvas |
| `play/` | the shell: input, cards, labels, endings. `stick.js` steers, it does not walk |

Things to keep:

- **Each scene is seen from one side of the surface.** The camera never sits half in the water;
  it crosses with a wash of foam (`stage.on.cross`).
- **The page's text sits on a scrim, not in boxes,** and the scrim lifts where there is a `.gap`.
  The animal goes to the clearest gap on the screen. Keep a gap between sections or nobody sees it.
- **Popups** follow the Dilophosaurus rules: over the top of the screen on a phone, never over the
  animal, closed by a tap, also with a thumb on the stick. News waits while a note is open.
- **The 2010 Platecarpus implied a tail fluke from its bones; the 2013 mosasaur from Jordan showed
  one.** No Tylosaurus has an outline. Ours is borrowed and the page says so.
- Without WebGL 2, with reduced motion, or with `?still`, the page is plain colour and two
  pictures, and loses nothing else. `?life=tylo|ptera` starts the game at once.

## `valley/`: the page and the game

Ischigualasto, Argentina, 231 million years ago. The real basin was about 120 × 50 km; ours is a
tenth of that each way, closed by hills and a lake, with the animals, trees and rivers at full size.
`/valley/play/` is the game: Herrerasaurus by day or Chiniquodon by night, in **one valley that both
lives share and that is never reset** (bones, burrows, nests, herds and the year are saved on the
device). `/valley/` is the page: scrolling it takes one year, with the same live valley behind the words.
No build on the server, no libraries. It borrows fonts and the sound engine from `dilophosaurus/`, and the
sculpting tool from `kansas/`.

**`index.html` is baked. Do not edit it.** Edit `tools/page.html` or the data modules, then:

```bash
node jurassic/valley/tools/bake.mjs          # page.html + js/*.js → index.html
node jurassic/valley/tools/bots.mjs 4        # two patient players live whole lives; tuning shows here
node jurassic/test/valley.selftest.mjs
```

| file | holds |
|---|---|
| `js/sources.js`, `js/notes.js`, `js/fossils.js` | the bibliography (with `read`, as above), the 52 field notes, the 13 endings and `fate()`, which turns a death into one of them |
| `js/words.js`, `js/figures.js`, `js/seasons.js`, `js/chart.js`, `js/skeleton.js` | the words, the drawings, the year and the map. Only `chart.js` needs a canvas |
| `js/vale.js` | the valley behind the page: scroll position to day of the year, which animal, where on the screen |
| `engine/land.js` | **the ground is a function**, `heightAt(x, z)`: no map file. Rivers, pools, fans and hills are all in it, and so is `table(y)`, the height of the river through the year |
| `engine/world.js` | what lasts: the clock, herds, bones, burrows, nests, `save()` |
| `engine/sim.js` | one life in that world. No DOM and seeded, so the bots and the selftest run it |
| `engine/anatomy.js`, `tools/sculpt.mjs` | skeletons and sculpture → `engine/animals.bin.gz` (committed; `sculpt.mjs --check`). Re-run `tools/outlines.mjs` after it |
| `engine/stage.js`, `render.js`, `shaders.js`, `terrain.js`, `flora.js`, `rig.js` | a `Sim` on a canvas |
| `play/` | the shell: input, cards, labels, map, endings |

Things to keep:

- **A year is 600 seconds and everything hangs off `World.y`.** Rain, river, colour of the ground,
  where herds go, when eggs are laid. Add a season effect there, not in the renderer.
- **Do not change the numbers in `land.js` lightly.** Saves hold positions, not ground, so a new
  river would run over somebody's old burrow. If the land must change, raise `v` in `World.save()`
  and refuse older saves.
- **The sun crosses the north.** It is the southern hemisphere.
- **The count of fossils is Martínez et al. 2012's**, and it is a count of what was preserved and
  collected, not of who lived there. The page says so. So are the herds in the game our model.
- **Colour, fur, nests, family life and the numbers of young are ours**, and the page says so in "Ours".
  Fur on Chiniquodon is a guess with evidence on both sides; both sides are on the page.
- **Each `.gap` carries the animal of the section after it** (`data-y` year, `data-d` day, `data-who`).
  On a phone the gap is the only place an animal is seen whole. Year and day never run backwards
  down the page; the selftest checks it.
- **Popups, thumbstick and labels** follow the Dilophosaurus rules.
- `?still` or reduced motion gives two pictures and no live valley. `?life=herrerasaurus|chiniquodon`
  starts the game at once.

## `jungle/`: the page and the game

Cerrejón, Colombia. `/jungle/` is the page: it opens in an open conifer forest with dinosaurs in it,
66 million years ago, and scrolling carries you through the asteroid, the dark, and six million years
of trees until the roof has closed and there is a thirteen-metre snake in the river. `/jungle/play/`
is the game: Titanoboa, or Cerrejonisuchus, in a flooded forest of 2.4 × 3.2 km, 58 million years ago,
which both lives share and which is saved on the device.
No build on the server, no libraries. It borrows fonts and the sound engine from `dilophosaurus/`, maths
from `valley/`, and the sculpting tool from `kansas/`.

**`index.html` is baked. Do not edit it.** Edit `tools/page.html` or the data modules, then:

```bash
node jurassic/jungle/tools/bake.mjs          # page.html + js/*.js → index.html
node jurassic/jungle/tools/bots.mjs 2 titanoboa 60   # a patient player lives a whole life; tuning shows here
node jurassic/test/jungle.selftest.mjs
```

| file | holds |
|---|---|
| `js/sources.js`, `js/notes.js`, `js/fossils.js` | the bibliography (with `read`, as above), the 57 field notes, the 14 endings and `fate()` |
| `js/words.js`, `js/figures.js`, `js/skeleton.js`, `js/chart.js` | the words, the drawings and the map. Only `chart.js` needs a canvas |
| `js/grove.js` | the forest behind the page. `data-a` on a `.gap` is the scene (0 to 1 the day before and the impact, 1 to 6 the years after it, 6 the closed forest), `data-d` the time of day, `data-who` the animal |
| `engine/snake.js` | **a body with no legs.** On land it goes where the head went; in water the bends travel back along it; it can lie in a coil and wrap round somebody |
| `engine/land.js`, `engine/world.js` | the ground as a function, the river's height through the year, and what lasts |
| `engine/flora.js`, `engine/leaves.js` | every plant from its square of ground, near ones as leaves and far ones as cards; the leaf sheet is drawn in code. `uCanopy` closes the roof |
| `engine/sim.js` | one life in that world. No DOM and seeded, so the bots and the selftest run it |
| `engine/anatomy.js`, `tools/sculpt.mjs` | skeletons and sculpture → `engine/animals.bin.gz` (committed; `sculpt.mjs --check`). Re-run `tools/outlines.mjs` after it |
| `engine/stage.js`, `render.js`, `shaders.js`, `terrain.js`, `rig.js`, `sound.js` | a `Sim` on a canvas, and to the ear |
| `play/` | the shell: input, cards, labels, map, endings |

Things to keep:

- **Dinosaurs are only in the opening,** and there are none in the game. Colombia has a few scraps of an
  abelisaur from those years; the long-necked ones are our guess, and the page says so.
- **Titanoboa is known from backbones, ribs and pieces of skull.** Colour and blotches are an anaconda's,
  litters are a living boa's, and "What we made up" says so. The published estimate is 12.8 m and
  1,135 kg, and the game treats that as full grown; the later 14.3 m (Head et al. 2013) is a conference abstract.
- **A living boa gives birth and leaves.** So family means a litter you never see again and carry on
  from. Cerrejonisuchus guards a nest because living crocodiles do.
- **No closer than the mine.** Cerrejón is the name of a working coal mine; give no pits, seams or coordinates.
- **Do not change the numbers in `land.js` lightly**, for the same reason as in the valley: saves hold positions.
- **Popups, thumbstick and labels** follow the Dilophosaurus rules, and did from the first day.
- `?still` or reduced motion gives pictures and no live forest. `?life=titanoboa|cerrejonisuchus`
  starts the game at once.

## `hellcreek/`: the page and the game

Dakota, a river plain near the shore of what was left of the Kansas sea, 67 to 65 million years ago.
`/hellcreek/` is the page, and it is a countdown: every section is about ten times closer to the
asteroid than the one before, down to the last minute, and then ten times further away again, out to a
million years after. `/hellcreek/play/` is the game: Tyrannosaurus, Triceratops, or a small digging
mammal, in one valley of 4 × 3.2 km that all three share and that is saved on the device.
No build on the server, no libraries. It borrows fonts and the sound engine from `dilophosaurus/`, maths
from `valley/`, and the sculpting tool from `kansas/`.

**`index.html` is baked. Do not edit it.** Edit `tools/page.html` or the data modules, then:

```bash
node jurassic/hellcreek/tools/bake.mjs          # page.html + js/*.js → index.html
node jurassic/hellcreek/tools/bots.mjs 4 3      # patient players, three years each; add `digger last` for the last day
node jurassic/test/hellcreek.selftest.mjs
```

| file | holds |
|---|---|
| `js/sources.js`, `js/notes.js`, `js/fossils.js` | the bibliography (with `read`, as above), the 72 field notes, the 21 endings and `fate()` |
| `js/words.js`, `js/figures.js`, `js/skeleton.js`, `js/chart.js` | the words, the drawings and the map. Only `chart.js` needs a canvas |
| `js/clock.js` | the page's clock: `secs('-850ky')`, and a scale that is logarithmic both ways out from contact |
| `js/brink.js` | the country behind the page. Each `.gap` or section carries `data-t` (time), `data-d` (time of day), `data-y` (season) and `data-who`; `data-eye` tilts the camera up. `data-t` never goes backwards down the page |
| `engine/studio.js` | **copied from the Chicxulub explorer** (`studio.mino.mobi/chicxulub`, branch `claude/studio-chicxulub`): the path, the size, the phases and when things reach a place. If that model changes, copy it again; don't edit it here |
| `engine/sky.js` | the last day as seen from here: where the asteroid is, shaking, glass, heat, the two waves, the dark |
| `engine/world.js` | what lasts. `T` is seconds from contact (null on ordinary days), `since` the years after it |
| `engine/sim.js` | one life in that world. No DOM and seeded, so the bots and the selftest run it |
| `engine/land.js`, `flora.js`, `leaves.js`, `terrain.js` | the ground as a function; the forest, and how it burns, ferns over and grows back (`age`) |
| `engine/anatomy.js`, `tools/sculpt.mjs` | skeletons and sculpture → `engine/animals.bin.gz` (committed; `sculpt.mjs --check`). Re-run `tools/outlines.mjs` after it |
| `play/` | the shell: input, cards, labels, map, endings |

Things to keep:

- **The asteroid comes only when the player asks for the last spring.** Ordinary years go on for ever.
- **No dinosaur gets through the day, and nobody can buy their way out of it.** The digger can, by being in
  a hole that is above the water. After it, a thousand, a hundred thousand
  and three hundred thousand years can go by at a press.
- **Tanis is a real place with an argument attached.** The page says what the University of Manchester
  found in 2023 and leaves names out of it. The burrow is known from a conference abstract, and we say so.
- **What nobody knows is ours**: the time of day, colours, nests, family life, how many of everything, what
  the digger was. "What we made up" lists it. Spring has evidence; late afternoon does not.
- **No closer than the county**, as everywhere on this host.
- **Do not change the numbers in `land.js` lightly**, for the same reason as in the valley: saves hold positions.
- **Popups, thumbstick and labels** follow the Dilophosaurus rules, and did from the first day.
- `?still` or reduced motion gives pictures and no live country. `?life=tyrannosaurus|triceratops|digger`
  starts the game at once, and `&last=1` calls the last spring.

## Deploying

Pushes to `claude/focused-euler-jb7e1v` that touch `jurassic/**`
trigger [`deploy-jurassic.yml`](../.github/workflows/deploy-jurassic.yml).
**`main` does not deploy this or anything else** — see ../CLAUDE.md. The sandbox
cannot reach Cloudflare, so push to the branch rather than running `wrangler
deploy` locally.

`jurassic.mino.mobi` did not exist before this surface. The first deploy
provisions the custom domain and its DNS record from the `routes[]` entry in
`wrangler.jsonc`; expect what `plant/` recorded for its own first run — no DNS
for ~10 s, then Cloudflare error 1104 for ~60 s while the certificate issues.
That is not a failure. **A run that does not bind `jurassic.mino.mobi (custom
domain)` in its log has not shipped, whatever colour it went**
([`docs/DEPLOYS.md`](../docs/DEPLOYS.md) §4).

## Attribution

The forest: Gu, J.-J., Montealegre-Z, F., Jonsson, T., Woodrow, C., Celiker, E., Islam,
M. N., Linde, J. B., Sarria-S, F. A., Shi, F., Song, H., Robert, D. & Ren, D.
(2026) *Reconstruction of an extinct soundscape reveals ultrasonic
communication in the Jurassic*, **PNAS 123(36):e2615107123**. Open access,
CC BY 4.0. Their carrier frequencies, quality factors, wing resonances, tooth
counts and file profiles are used here with attribution on the page itself.

Also: Gu, Engel & Ren (2012) *PNAS* **109**:3868, on *Archaboilus musicus* —
the precedent this assemblage extends.

The map: Paleobiology Database (CC BY 4.0), Merdith et al. 2021 by way of the GPlates Web
Service, International Commission on Stratigraphy by way of Macrostrat (CC BY 4.0), and
PhyloPic's artists, all credited under "How it is made".

The forest is not a reproduction of the paper's figures and does not claim to be
one; it is an instrument built to think with, and it labels every number by
where it came from.
