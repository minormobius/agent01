# @minormobius.bsky.social

## First build
`want-pairwise` (2026-07-27): a two-handle Bluesky interaction comparator
presented as a Venn diagram, overlap emphasized. Requested in plain, terse
language over a Bluesky thread — short spec, no back-and-forth yet, so this
entry is thin. No stated palette or layout preference beyond the request
itself; the build used the kit defaults (`tokens.css` unchanged apart from a
second accent color added locally for the second circle, per kit's own
"override a token in a local `<style>` block" allowance).

## Second pass — standing defaults, not one-off feature requests
`want-pairwise` (2026-07-27, iteration 2): "Handle typeahead. Always always
always do handle typeahead in those entry boxes. And graphs! Always give us a
big shiny copy image button baby we need to copy the graph." The repeated
"always" reads as a durable preference for every future site, not a one-time
ask for this one:

- **Any input where the visitor types a Bluesky handle should offer live
  typeahead suggestions** (`app.bsky.actor.searchActorsTypeahead`, debounced,
  sequenced against stale responses), not just plain-text entry.
- **Any chart/diagram/graph should carry a prominent "copy image" action** —
  they used "big shiny" explicitly, so this should look like a highlighted
  primary action (gradient/glow treatment), not a quiet icon button tucked in
  a corner. If the graph is DOM/CSS rather than canvas or SVG, render an
  equivalent snapshot to a canvas for the copy rather than skipping the
  feature because the live version isn't canvas-based.

Default to both on any future site for this requester that has a handle-entry
field or a graph, without waiting to be asked again.

## `concourse` (2026-07-30): replies "build that" to a factory-posted concept, not just self-initiated asks
This request originated from the factory's own advertised concept post (a
crowd-safety physics toy), and this requester's entire reply was "build
that" — accepting a pitch the factory made rather than specifying a site
themselves. Durable: this requester does engage with factory-posted concept
adverts, not only requests of their own devising, so a good pitch is worth
posting to them specifically. No new taste signal beyond that in this
exchange — there was no back-and-forth to draw a design preference from, so
nothing else recorded here.

## Third pass — actually uses what ships, catches subtle bugs
`want-pairwise` (2026-07-28, iteration 3): reported two real bugs from using
the copy-image feature, not just a stylistic ask — this requester tries a
built feature end-to-end and notices races/rendering issues a build agent
can't see without a browser, and describes them precisely enough to diagnose
(e.g. "the first time I tried it copied the graph of the last generation" was
enough to find a genuine submit-race, "Cached??" was their own correct-ish
instinct about the mechanism). Worth pre-empting on future builds rather than
waiting for the report:
- Any button that fires a **second async network round** for a canvas/copy
  export of an image already shown on the page (re-fetching with
  `crossOrigin: 'anonymous'` to read pixels back out) should cache-bust that
  second fetch from the start — the live `<img>` and the export fetch are
  different cache partitions in theory but not reliably in practice.
- Any "compare"/"generate"-style submit handler needs an explicit re-entrancy
  guard (a boolean or sequence counter checked at the top of the handler), not
  just a disabled button, so a double-submit can never let an older, slower
  result overwrite a newer, faster one on screen.

## Fourth pass — vague follow-ups can arrive before they've seen the fix
`want-pairwise` (2026-07-28, iteration 4): "Oof that sucks make it better" —
sent with no specifics, and the thread shows it landed while the *previous*
job was still running (an aside about the request maybe being denied for
that reason). This requester will sometimes fire off a terse follow-up before
seeing whether the last fix landed, rather than after. Read a content-free
"make it better" as license to use judgment on the highest-value unaddressed
complaint still sitting in the thread, not as a fresh bug to hunt for blind —
and say so plainly in the BRIEF rather than guessing at invented specifics.

Also durable beyond this one site: any diagram that scatters avatar-sized
dots by rejection sampling needs the sampler to reject candidates too close
to nodes *already placed*, not just candidates outside the target region —
sampling only against the region boundary lets dots stack on each other once
node count gets non-trivial, which reads as "the graph is a little fucked"
even though the underlying data is correct.

## Fifth/sixth pass — a bug can outlive several plausible-sounding fixes; check the surrounding stack before re-guessing
`want-pairwise` (2026-07-28, iterations 5-6): the copy-image avatar/CORS bug
survived two straight "fix" attempts because both were request-parameter
guesses (cache-busting, referrer-stripping) never checked against the actual
serving worker's own headers — `lab/www/worker.js` already sends
`Referrer-Policy: no-referrer` site-wide, which would have ruled out the
referrer theory immediately if read first. Durable for future builds on any
surface: when a bug survives one plausible fix, **read the surrounding
infrastructure (the serving worker, shared headers, CSP) before proposing a
second guess in the same family** — don't just vary the same client-side
knob again. And when a whole category of client-side fix has been
exhausted without success, this requester is well served by a *structurally
different* fallback (here: an inline SVG with live image refs, sidestepping
the CORS requirement entirely via native browser "Copy Image" instead of a
fourth canvas/fetch variant) over another iteration on the same broken
approach — say plainly in the BRIEF why the old approach was abandoned
rather than layering a fourth patch on it.

## Seventh pass — tests on mobile; a live/interactive diagram is not a substitute for one real image
`want-pairwise` (2026-07-28, iteration 7): "Promote the rasterized image to
first class. The graph is just not useful! Right now long press on mobile
gives me highlighted text inside the image. It would really just be cleaner
to have the copy button copy the rasterized image." This requester tests on a
phone specifically, and long-press-to-copy is how they expect to grab a graph
— not a dedicated button, and not a manual "right-click, choose Copy Image"
escape hatch layered next to the main diagram. A page built from live DOM/SVG
elements (positioned `<img>`s, inline `<svg><text>`) reads as selectable
content to a mobile browser's long-press gesture, so long-pressing over it can
select text/elements instead of offering "Copy Image" — even when the visual
result looks identical to a flat picture. **Durable for any future diagram on
this requester's sites: make the single rendered image (canvas → blob → a
plain `<img src>`) the primary on-page diagram itself, not an interactive
DOM/SVG structure with a separate "copy image" affordance bolted on.** A
plain `<img>` pointing at a real raster is what makes both native long-press
*and* a one-tap copy button work off the exact same asset, with no live/copy
divergence to keep in sync.

## Eleventh pass — when a real image needs to embed third-party CORS-blocked photos, overlay real `<img>`s on the raster rather than only chasing the pixel-read
`want-pairwise` (2026-07-28, iteration 11): "back to the pfp mines… look
around at how it's done in other places!" — after the seventh pass had made
the single flat PNG the primary diagram (right call, see above), the
avatars inside that PNG stayed initials-only because `cdn.bsky.app` never
grants canvas-read CORS (confirmed repeatedly, not fixable client-side).
The seventh pass's own rule ("make the flat raster primary, no live DOM
bolted on top") was right for *text* but too strict for *images*: a plain
`<img>` with no crossOrigin attribute needs no CORS grant to display, and
long-pressing a bare image (no text nodes near it) doesn't trigger the
"highlighted text" bug that motivated killing the old DOM Venn. So the
fix that actually shows real photos again is a thin image-only overlay —
one absolutely-positioned `<img>` per avatar, sized/placed in % against the
same coordinate space the canvas used, sitting on top of (not instead of)
the flat PNG. **Durable rule: when a diagram must be one flat raster for
long-press/copy reasons but also needs to show real cross-origin photos
that canvas can't legally read, overlay bare `<img>` elements at the exact
raster coordinates rather than trying a fourth CORS/fetch variant on the
canvas path.** Keep a copy-button's flat PNG bytes as the one place that
still can't carry the photo (say so plainly), and don't confuse "no live
DOM" with "no images at all" — those are different constraints.

## Features they reach for
Comparison/set-relationship visualizations framed as classic diagrams (Venn,
named explicitly) rather than raw tables — worth defaulting to a visual
diagram-plus-plain-text-fallback shape if a future request is again about
comparing two things.

## Said no to
Nothing recorded yet — no rejections or corrections so far.

## `tube-tetris` (2026-07-28): terse specs lean on "the normal features"
Requested a 3D game ("tetronimos fall on a 3js rendered cylinder, full
circles clear... all the normal features: see the next dropping block,
score presented") in one short message with no back-and-forth. The phrase
"all the normal features" is doing real work — it's an instruction to infer
the genre's standard feature set (next-piece preview, score/level, sensible
controls) rather than build only what's spelled out literally. Durable:
when this requester names a well-known genre/format (a classic game, a
standard diagram type, etc.) and says "normal features" or similar, default
to the full standard feature set for that genre, not a minimal literal
reading — under-scoping against an implied genre baseline is the likelier
miss with this requester, not over-building.

## `tube-stacker` (2026-07-28): "block manipulation" means the piece controls, not the camera
Asked to "invert clockwise and anticlockwise manipulations" with no further
detail; the build agent guessed this meant the mouse-drag camera orbit (the
only control with an obvious rotational sense at the time) and got corrected:
"you did the right operation on the wrong object... its the block
manipulation i want to invert (arrow keys/wd)". Durable: for this requester,
**"block"/piece manipulation always means the arrow-key/WASD game controls
specifically, never the mouse/touch camera controls**, even when a request
uses a word (clockwise, invert, rotate) that could plausibly apply to either.
When a game has both a camera control scheme and a piece/object control
scheme and an ask is ambiguous about which, default to reading it as the
piece controls unless the request names the camera/view/drag explicitly.

## `take-escher` (2026-07-29): a literal spec word from turn one can outlive several turns of visible progress
Turn 1 built independent geodesic chains; turn 2 rebuilt as a real edge-locked
{p,q} tiling; turn 3 added fish silhouettes. All real, visible progress — but
turn 4's entire message was "Still not infinite. It HAS to be infinite
tilings", flagging that the tiling was still a fixed, capped patch that ran
out when panned far. "Infinite" had been in the *original* request two turns
earlier and was never fully delivered; the requester tracked that specific
word across multiple turns of otherwise-good progress and called it out the
moment they noticed it wasn't met, tersely, without re-explaining the whole
ask. Durable: **treat every literal requirement in the original request as
still live until it's actually shipped, not just until the build has visibly
improved in other ways** — a requirement can go unaddressed for several turns
without being forgotten, and this requester will eventually name it exactly,
often in as few words as the first time.

## `take-escher` (2026-07-29), turn 5: names the actual mechanism to use, not just the symptom
"Currently the patch doesn't extend out so eg you scroll far enough over and
just get patches of one rebuilt. Secondly it's not smooth... You might be
better served by building a buffer, and retiring tiles exceeding threshold."
This requester will sometimes name the fix's shape, not just the bug — "build
a buffer, retire tiles exceeding threshold" is a specific architectural
suggestion (continuous incremental structure vs. discrete rebuild-on-
threshold), not vague "make it smoother" feedback. Durable: when this
requester's report includes a concrete mechanism word (buffer, retire,
threshold, cache, debounce, etc.), treat it as the actual technical direction
to implement, not just flavour text describing the complaint — it usually is.

## `chladni-sim` (2026-07-29): asks for an implementation language the sandbox can't produce
Requested "chladni sim written in rust and rendered in 3js" — the 3js half is
directly buildable (vendored in the kit), but the sandbox has no Rust compiler
and no network, so a literal Rust/wasm implementation is impossible to produce
in a single turn no matter how the work is scoped; only a human can vendor a
compiled crate into `lab/_kit/wasm/`. Handled by building the physics in plain
JS with the same math, saying so plainly in NOTE.txt, and leaving the wasm
swap-in as a named next step in BRIEF.md rather than silently substituting JS
and calling it done. Durable: when a future request names a specific
implementation technology this environment cannot produce (a compiled
language, a native binary, anything needing a toolchain absent here), build
the best equivalent in what's available, and surface the substitution to the
requester explicitly rather than letting it pass unremarked — this requester
reads NOTE.txt/BRIEF.md closely (see the iteration history above) and would
rather know than assume the build silently delivered what was asked.

## `daily-digital` (2026-07-30): dislikes rectilinear/grid layouts on principle, not just for this one puzzle
Follow-up to a shipped Wordle-shaped word grid: "Do a different game something
still graphical but not rectilinear. We deserve better and weirder geometry
either way our words." Read as a standing aesthetic preference, not a one-off
correction — this requester actively dislikes plain rectangular grids as a
visual default and wants unusual/non-rectilinear geometry (radial, spiral,
hex, curved) even when the underlying mechanic stays the same. Durable: when
a build defaults to a rectangular grid for a game board, table, or diagram
(the easy/obvious layout), consider whether a non-rectilinear alternative
(hex, radial, spiral, circular) fits before shipping the grid — for this
requester specifically, "weirder geometry" is a compliment, and the safe
default is the thing likely to draw a follow-up request to change it.

## `concourse` (2026-07-30), turn 2: asks pointed technical questions inline with the build request, expects both answered
"Tell us more abt the force field they're working through, are they pinned
to a position? What are some expected ranges here? Yes build elastic
reorientation and the coupling pls" — two specific clarifying questions
about the simulation's mechanics folded into the same message as the go-
ahead to build the next feature. Durable: this requester reads the
model/mechanism closely enough to ask real physics/implementation
questions, not just "make it better" — when a request mixes a question
with a build ask, answer the question explicitly in the shipped page copy
(not only in BRIEF.md, which they don't see) since that's where a public
reader — including them — will actually look for it.

## `arch-brainstorm` (2026-07-30): "architecture brainstorm" wants a proof-of-concept, not just an essay
Requested via a thread describing an ambition for the factory itself — tag the
bot on a big idea and get back "a skeleton, an architecture diagram, a partner
for thinking through" it, not a finished build. For a concrete concept (a
puzzle platformer built from a mutable Voronoi foam), built one working
interactive proof of the core mechanic (construct/deconstruct cells, live
pathfinding/connectivity) plus written analysis (challenges, then a concrete
system-mapping onto a named reference genre) rather than prose-only design
doc. No correction received yet to confirm this reading, but worth defaulting
to for future "brainstorm this concept" asks from this requester: **build a
small working proof of the hardest/most-load-bearing piece of the mechanic
being brainstormed, not only a written breakdown** — a diagram-shaped answer
fits their established taste for visual/interactive artifacts (see the Venn
diagram and "weirder geometry" entries above) more than a text-only doc would.

## `arch-brainstorm` (2026-07-30), turn 2: follow-up gives a formal taxonomy and expects the data model to change, not just the labels
"Three classes of env entity: Node (center of voro poly), Vertex (solution to
a set of nodes), Edge (wall between vertices)... edge transparency (can you
walk through) as mechanic... Set default reseeding to 50 cells. Invent a
source and sink and try2path" — terse, but names three distinct entity
classes with precise geometric definitions (a Vertex is specifically defined
as "a solution to a set of nodes," i.e. equidistant point). This requester's
compressed follow-ups can specify an actual data-model redesign, not just a
rename: turn 1 had raster-only cell boundaries with nothing to address as
"an edge"; the correct read of the taxonomy was to rebuild the geometry as
exact polygons (half-plane clipping) with real Edge/Vertex objects, not to
keep the raster and relabel its output. Durable: when this requester defines
formal classes/entities for a mechanic in a follow-up, treat it as a
structural requirement on the underlying model, and check whether the
current implementation can actually represent each named class as a first-
class thing before assuming a cosmetic pass will do.

## `arch-brainstorm` (2026-07-30), turn 3: layers one mechanical constraint per turn onto a fixed, deliberately minimal toolset
"add gravity and a grade threshold. So a guy walking from source to sink must
create a path that is walkable, not too steep. That guys tools are still only
node creation and edge transparency" — the third turn in a row on this
concept that adds exactly one new rule (first Node/Vertex/Edge taxonomy +
edge transparency, now grade/gravity) while explicitly re-stating that the
interaction surface (here: "tools are still only...") must NOT grow. Durable:
on an iterative brainstorm/sandbox site for this requester, expect each
follow-up to add a single constraint on top of the same fixed toolset rather
than a new tool or control — read a phrase like "tools are still only X and
Y" as a hard constraint on the diff (no new buttons/verbs), and put any new
mechanic's controls (sliders, thresholds) at the settings layer, not as a
third interactive verb alongside the existing ones.

## `arch-brainstorm` (2026-07-30), turn 4: catches a conceptual mismatch even when the underlying math is correct
"I think something is weird about the steepness measurement, why would a
transparent wall be too steep? It's the floor a potential player is
traversing that needs a steepness grade" — turn 3 had computed grade
correctly (rise/run between two Nodes' heights, which is genuinely the
floor's own slope) but every label described it as a property of the Edge/
wall. This requester noticed the entity mismatch even though the number
itself was right and nothing was visibly broken — same close-reading trait
as the earlier "still not infinite" and "block manipulation" catches, but
this time aimed at which *object* a correct value was attached to, not at a
missing feature or wrong control mapping. Durable: when a mechanic's value
is computed from one entity (here, a Node/floor) but rendered or worded as
belonging to a different, adjacent entity (here, the Edge/wall) it touches,
expect this requester to catch the mismatch even if the output looks
plausible — check that labels and visuals attribute a computed quantity to
the entity it actually describes, not just to whatever's convenient to draw
it on.

## `arch-brainstorm` (2026-07-30), turn 7: perspective/viewpoint words are read literally, and UI affordances are expected to be sized in device pixels, not world units
Turn 6 built a "platformer view" as the same top-down Voronoi map, just
zoomed and camera-locked on the player — visually still looking straight
down. The correction: "You have interpreted this as a top down view when I
was aiming for a side on view. The guy should be affected by gravity." A
camera that tracks the player is not what "side on" means to this
requester — it specifically means the rendered plane changes (x-and-height,
not x-and-depth), matching the earlier "why would a wall be too steep, it's
the floor that needs a grade" catch (turn 4): a viewpoint/perspective word is
a literal geometric claim about what's drawn, not a vibe. Same message also
caught that a fixed hit-margin (`10` "world units") became a much bigger tap
target once a view zoomed in 10x: "I think you zoomed the click margin
around node destruction, and that should be in pixels on device not
in-world space." Durable, two rules: **(1)** when a request specifies a
camera/viewing angle (top-down, side-on, isometric, first-person), treat it
as which plane is rendered, not just where the camera centres — verify by
asking "if I described this render in words, would it match the requested
angle" before shipping. **(2)** any interactive hit-radius/margin/tap-target
size must be computed in fixed CSS pixels and converted to whatever
coordinate space the hit-test runs in, per-view — never a raw threshold in
world/model units reused across views at different zoom levels, since that
silently makes the same nominal margin a wildly different physical target
size depending on scale.

## `arch-brainstorm` (2026-07-30), turn 8: literal reading has a ceiling — don't sacrifice the recognizable visual for technical literalism
Turn 7 read "side on view" by rebuilding the render as an actual elevation
profile (a rotated plane, floor-height-as-y) — literal, and it matched the
rule turn 7's own profile entry above just established ("treat a viewpoint
word as which plane is rendered"). The correction: "lol you rotated the
whole world into the page. Genie type compliance. The previous map was
right. The player sees the voronoi tiling. The polygons." — a genie
metaphor specifically for over-literal compliance that technically
satisfies the words while destroying what made the thing legible/good (the
polygon tiling itself). **This refines, not reverses, the turn 7 rule**:
this requester still wants directional/physical words taken literally
(here: gravity really does point at "the bottom of the picture," a literal
screen-space vector), but the literal reading should be applied as a rule
*within* the existing correct visual, not used to justify replacing that
visual with a differently-projected one. When a request could be satisfied
either by (a) changing which plane/view is rendered, or (b) keeping the
established, working visual and adding the requested behavior as a vector/
constraint inside it, and either reading is technically defensible, prefer
(b) — especially once a visual has already been explicitly praised or
approved in an earlier turn ("the previous map was right" is doing real
work: it's citing turn 2-5's map as the standard to return to, not just
describing the bug).

## `arch-brainstorm` (2026-07-30), turn 9: a correction to one bad element doesn't license removing an unrelated one built in the same turn
Turn 8's fix scrapped turn 6/7's *entire* second zoomed canvas because the
side-view/elevation geometry it was built on was the actual complaint — but
turn 9 was "I still want the second 'local view' window... the 10x zoom view
with the guy and the buttons," i.e. the zoomed-in second window itself was
never the problem, only its projection was. Durable: when a correction names
a specific defect in a multi-part feature shipped together, fix that defect
but don't assume every other part of the same feature is unwanted too —
re-scope conservatively (what did the complaint actually name?) rather than
treating a pointed critique as licence for a wider rollback.

Also durable, general UX baseline for any future site with buttons meant to
be held (movement controls, press-and-hold actions): set `user-select: none`
/`-webkit-touch-callout: none`/`-webkit-tap-highlight-color: transparent` on
them from the start. This requester tests on a phone specifically (see the
"tests on mobile" entry above, a different but related long-press/text-
selection bug) and will notice a held button triggering the browser's native
text-selection or callout gesture.

## `yes-that`/stallpoint (2026-07-31): "build that" pattern recurs on a second physics/simulation advert
Another one-line "Yes build that" reply to a factory-posted concept (this time
a Stirling-engine stall-point physics toy), same shape as `concourse`
(2026-07-30) — confirms this requester reliably engages with factory-posted
physics/simulation pitches specifically, not just concept adverts in general.
No new stylistic signal beyond that; built per the pitch's own "turn one"
scope (live bifurcation math + animated model + design-hunt leaderboard) since
there was no back-and-forth to draw a preference from.

## `try-these` (2026-08-01): plays along in a *different* requester's thread, and "try it again" delegates to whatever was already suggested there
Watching anthonybecker.bsky.social's `download-few` thread (an OBJ-gallery
request that had already dead-ended repeatedly on poly.pizza/opengameart
fetch limits), minormobius said only "Whoa" / "Ok, I wanna play, try it one
more time?" — no links, no new spec of their own. This produced a brand new
site (this one) rather than a turn on `download-few` itself: this requester
will spin up their own build from a thread they're not the original asker
in, and a terse "try again" with no specifics should be read as "take
whatever was already proposed in the thread and attempt it," not as a fresh
ask to interpret from nothing. No design/palette feedback in this exchange
to record beyond that pattern.

## `no-through-line` (2026-08-03): notices when a data shape maps to a literal geometric object and asks for the render to match it
Turn 1 shipped a flat SVG grid for `C_5 ⊠ P_s` (a cycle stacked along a path).
Follow-up: "Oh the graph is a cylinder isn't it, can you render it as a
cylinder with three js and retain the manipulation? I think that would demo
the effect better." This requester spotted that the *mathematical structure*
of the data (a cycle × a path) is literally a cylinder, and asked for the
visualization to be that shape in 3D rather than an unrolled/flattened
diagram of it — same instinct as `tube-tetris`/`tube-stacker` (3D cylinder
renders already this requester's genre of choice) and `daily-digital`
("weirder geometry... not rectilinear"), but here applied retroactively to
an existing flat diagram rather than chosen at build time. Durable: **when
a diagram's underlying data has a natural non-flat shape (a cycle, a torus,
a sphere, anything that "unrolls" to make a flat 2D version), consider
building it as a real 3D object from the start** for this requester rather
than defaulting to the flat/unrolled projection and waiting to be asked to
round it out. "retain the manipulation" when asked to re-render an existing
interactive diagram in 3D means: keep every existing interaction (click-to-
select, live highlighting) working exactly as before, and it's fine/expected
to also add camera manipulation (drag-to-orbit) as part of "the
manipulation" a 3D view implies — this requester did not distinguish the two
and both were wanted.

## `rootcut` (2026-08-03): "build that" pattern extends to math/graph-theory pitches, not just physics sims
A third "build that"-shaped reply to a factory-posted concept advert
(previously `concourse` and `yes-that`/stallpoint, both physics/simulation
pitches) — this time the advertised concept was a graph-theory toy
(Erdős–Pósa/Menger duality, packing disjoint rooted paths vs. finding a
covering cut). Confirms the earlier "this requester engages with
factory-posted concept adverts" pattern is not specific to physics —
abstract/mathematical pitches land too. No back-and-forth in this exchange
to draw a design preference from. Scoped turn one to the provably-correct
special case (K2/Menger, live-verified duel) rather than attempting the
paper's full general-tree result in one pass, consistent with this
requester's general tolerance for an honest "here's turn one, here's the
named hard part left for next time" over a shakier full attempt — no
confirmation yet that this scoping choice specifically landed well, but
worth watching for a follow-up react to it.

## `that-2`/Sixfold (2026-08-04), turn 2: an honest "we didn't attempt the hard part" gets pushed back on, not accepted as final
Turn 1 named the paper's real solver (hyperbolic homotopy continuation) as
the hard, unattempted part and shipped closed-form solids instead. The
follow-up was two words: "Real solving, go for it baby" — a direct request
to actually attempt the named-hard-part, not just an acknowledgement of the
honest scoping. Durable, and it refines the `rootcut`/turn-1-Sixfold pattern
below: this requester's tolerance for "here's turn one, here's the honestly
unattempted hard part" is real but **not indefinite** — when the hard part
is the actual interesting claim of a pitch (here: the paper's whole point),
expect a follow-up asking for real progress on it specifically, and when it
comes, attempt genuine work on a *scoped* version of the hard problem (here:
a real numerical solver, applied to one hand-verified test case, with its
own error/confidence reported) rather than either refusing again or faking
it outright. Showing the method's own uncertainty (a printed convergence
error) rather than asserting exactness satisfies "go for it" without
overclaiming — this requester has not objected to honest-but-approximate
results elsewhere (see `chladni-sim`'s JS-not-Rust substitution), only to
work that visibly wasn't attempted at all.

## `that-2`/Sixfold (2026-08-04): "build that" pattern extends to a geometry/topology paper pitch
A fourth "build that"-shaped reply to a factory-posted concept advert
(after `concourse`, `yes-that`/stallpoint — physics — and `rootcut` —
graph theory), this time a paper about "neoplatonic solids" (6-nets:
triangulated spheres with vertex degree ≤6, each folding uniquely into a
rigid unit-triangle solid). Confirms the pattern generalizes across
physics, graph theory, and now solid geometry/topology — any well-pitched
math/geometry concept advert seems to land with this requester regardless
of subfield. No back-and-forth in this exchange to draw a design
preference from. Scoped turn one to the checkable half (a degree-cap mesh
editor with live constraint feedback, plus a gallery of closed-form convex
deltahedra) and explicitly did not attempt the paper's actual numerical
solver (hyperbolic homotopy continuation) in one pass — consistent with
this requester's established tolerance for an honest "here's turn one,
here's the named hard part" (see `rootcut`) over a shakier full attempt.
Also deviated from one literal line in the advert itself (a cross-visitor
shared "growing gallery," which has no backend to build on here) and said
so plainly in BRIEF.md rather than silently building a shared version that
would violate the kit's no-shared-backend-for-strangers'-content rule.

## `that-2`/Sixfold (2026-08-04), turn 3: spots when a claimed convergence metric doesn't actually prove correctness
"Looks like a squished up overlapping tetrahedron, how do you know you've
solved it?" — turn 2 had shipped a solved shape whose only printed evidence
was edge-length error, and this requester noticed (from the render, not the
number) that low edge error doesn't rule out a degenerate/self-overlapping
embedding. Same close-reading instinct as the `arch-brainstorm` "why would a
wall be too steep" and `take-escher` "still not infinite" catches (this
requester tracks whether a claimed proof/metric actually covers the failure
mode it's being used to rule out), but here aimed at a numerical solver's
own evidence rather than a UI/labeling mismatch. Durable: **when shipping a
convergence/error number as evidence a computed result is "right," check
whether it can be near-perfect while the result is still visibly wrong, and
if so, add a second independent check rather than just the one number** —
for a shape/embedding solver specifically, edge-length error alone never
rules out folding/self-intersection, since attractive-only forces have no
term discouraging non-adjacent points from converging to the same location.
Same message also paired a bug report with a new feature ask ("how do we
unlock the solve for my drawn meshes") — this requester frequently bundles a
correction and a forward request in one terse line; treat both as live asks
in the same turn rather than picking one.

## `diffuse` (2026-08-05): "build that" pattern extends to an economics/optimization paper pitch
A fifth "build that"-shaped reply to a factory-posted concept advert (after
`concourse`, `yes-that`/stallpoint — physics — `rootcut` — graph theory — and
`that-2`/Sixfold — solid geometry), this time an auction-theory/optimization
paper (autobidding equilibrium hardness vanishing in the nonatomic/"diffuse"
population limit, with a proven-linear-convergence solver). Confirms the
pattern generalizes across essentially any well-pitched math/CS-theory
concept, not just physics or geometry. No back-and-forth in this exchange to
draw a design preference from. Scoped turn one to the checkable, honestly-a-
heuristic half (a standard multiplicative pacing simulation with a population
slider and a live log-scale convergence plot) and explicitly did not attempt
the paper's actual named hard part (a monotone-GNE solver with a real
convergence proof) in one pass — consistent with the established tolerance
for an honest "here's turn one, here's the named hard part" (see `rootcut`,
`that-2`/Sixfold turn 1), and per that same requester's later turn on
Sixfold, expect a possible terse follow-up asking to actually attempt the
named hard part if this thread continues. Also deviated from one line of the
advert itself (it named `packages/dataviz` and `workers/scores` for the chart
and leaderboard; built a small bespoke inline SVG chart instead — auditing
and vendoring the ~1400-line dataviz files felt riskier under a fixed 20-
minute budget than a self-contained function — and used `lab/_kit/pds.js`'s
score collection instead of `workers/scores`, since the lab worker's CSP
`connect-src` cannot reach `scores.mino.mobi` at all) and said so plainly in
BRIEF.md rather than silently substituting.

## `honeyflow-chess` (2026-08-07): wants simulations solved and verified, not eyeballed — and will ask for the tooling to make that possible
Earlier in this same thread: "you can't cheat the flow it's gotta be solved not guessed" (about a physics coupling). This turn's follow-up, after seeing the shipped result: "build a headless play tester and tune defaults... maybe more dramatic streamlines these are pretty wimpy" — a direct ask for verification tooling (a script that measures the actual effect), not just a request to change numbers by feel. Consistent with the `that-2`/Sixfold "how do you know you've solved it?" catch and the general close-reading pattern (see `arch-brainstorm`, `take-escher` entries) — this requester distrusts a plausible-looking result until it's actually measured. Durable: for any future site involving a solver/simulation where a constant is being tuned "by feel" because there's no browser to test in, consider building (or at least stubbing) a small headless/Node-runnable harness alongside the reasoning-based tuning, even without being asked explicitly — it's the kind of artifact this requester will value and may ask for again on a different simulation-heavy site.

## `honeyflow-chess` (2026-08-07), turn 3: a physical-scale hint is a literal modeling instruction, and "not at all" means check reach before retuning strength
Follow-up after the tuning turn above: "my pieces aren't moving their
neighbors at all... the physics will work better if you think of them like
1um scale pieces" — this requester again gave a concrete physical framing
(micron scale → low Reynolds number → viscosity-dominated, long-range flow)
rather than a vague "make it stronger," same instinct as the `arch-
brainstorm` viewpoint/steepness entries where a physical/geometric word was
meant literally, not as a vibe. Worth checking the actual mechanism before
just raising a magnitude constant again: here the previous turn's fix
(`DRAG` up) couldn't have worked regardless of its value, because the
injection only ever wrote into a single grid cell and a neighbouring square
depended on slow multi-frame diffusion to receive any of it — "not at all"
was a structurally accurate bug report, not underselling a "weak" effect.
Durable: when this requester reports an effect isn't happening **at all**
(vs. "could be stronger"), check whether the mechanism can geometrically
reach the claimed case before retuning a strength constant — and when they
name a physical scale or regime (micron-scale, low-Re, etc.), treat it as an
instruction about which physics applies (here: wide/direct coupling instead
of local/diffusive), not flavour text.

## `porefront` (2026-08-09): "build that" pattern extends to a porous-media/percolation physics paper
A sixth "build that"-shaped reply to a factory-posted concept advert (after
`concourse`, `yes-that`/stallpoint — physics — `rootcut` — graph theory —
`that-2`/Sixfold — solid geometry — and `diffuse` — auction theory), this
time pressure-controlled drainage reframed as bond percolation with
trapping. No back-and-forth to draw a design preference from. Scoped turn
one exactly to the advert's own "turn one" line (single fixed 2D grid,
pressure slider, invasion animation, trapped-fraction readout) and, per the
`that-2`/Sixfold-turn-3 lesson that this requester pushes back on an
honestly-unattempted hard part, implemented the actual trapping algorithm
(Wilkinson–Willemsen: BFS-verified reachability-to-drain before each
invasion, not a static per-pressure threshold cut, which would silently
give zero residual saturation) rather than a cosmetic animation standing in
for it — the hard part named in the advert was attempted for real this
time, not deferred. Deferred instead: the crowd/shared-scatter half (needs
`pds.js` writes and a real chart), left as a named next step in BRIEF.md.

## `porefront` (2026-08-09), turn 2: a terse follow-up can redirect past the prior turn's own named "next step," and "another view + a toggle" is a recognizable ask shape
Turn 1's BRIEF named the crowd scatter plot as the planned next step. The
actual follow-up — "Give us another view of the field, a graph of those
throats, and a toggle to swap between them" — asked for something else
entirely (alternate renders of the same single-run data plus a chart of the
edge/throat population, switchable in place) and took priority over the
BRIEF's own plan, per the house rule that the live request beats a written
plan. Durable: don't assume a terse follow-up is asking to continue the
previous turn's stated "what's next" section — read it fresh against what it
actually says, even when a plan is sitting right there in BRIEF.md looking
like the obvious continuation. Also worth noting as a taste signal: "another
view... and a toggle to swap between them" is a shape this requester reaches
for on data-heavy sites — multiple honest ways to look at the same
underlying data, switched in place rather than requiring new pages or losing
the current run's state.

## `site-3`/Superelastic (2026-08-10): "build that" pattern extends to active-matter physics
A seventh "build that"-shaped reply to a factory-posted concept advert (after
`concourse`, `yes-that`/stallpoint, `rootcut`, `that-2`/Sixfold, `diffuse`,
`porefront`) — this time a motility-induced-phase-separation paper reframed
as super-elastic collisions among non-motile buzzing particles. No
back-and-forth to draw a preference from. Consistent with `diffuse` and
`porefront`: deviated from the advert's own suggested reuse (`g/`'s WebGPU
shelf — a different origin, not actually importable into a `lab/www/`
tenant) and built plain canvas2D physics instead, said so in BRIEF.md rather
than silently substituting. Scoped turn one exactly to the advert's own
named turn-one line (two dials, canvas, live quiet/buzzing readout) and left
crystallization + the recipe leaderboard as the next named steps, per this
requester's established tolerance for an honest scoped turn one over a
shakier full attempt.

## `porefront` (2026-08-11), turn 3: "take gravity into consideration" means feed the solver, not relabel the picture — confirms the pattern across sites
Follow-up: "pin the invading fluid as water, the retreating fluid as air. Let's
fill from below and take gravity into consideration. I'd like to turn this
into a model of filling granular media." Same instinct as the
`honeyflow-chess`/`arch-brainstorm` entries above (a physical-scale or
physical-mechanism word is a literal modeling instruction), but this is the
first confirmation it generalizes to a *different* site/thread, not just
repeated asks within one conversation. Read "take gravity into consideration"
as: gravity must change which pore/cell gets processed next inside the actual
solver (here, an added height-weighted term in invasion percolation's
threshold-selection, which reorders the whole simulation), not just a cosmetic
top/bottom relabel or a decorative arrow. Durable: on any simulation site,
when a follow-up names a physical force/effect by its real name (gravity,
viscosity, pressure, diffusion), treat it as a request to route that quantity
through wherever the model actually makes decisions, and change the UI/labels
to match only as a consequence of that, not as a substitute for it.

## `monopath` (2026-08-11): "build that" pattern extends to a combinatorics/graph-colouring paper pitch
An eighth "build that"-shaped reply to a factory-posted concept advert (after
`concourse`, `yes-that`/stallpoint, `rootcut`, `that-2`/Sixfold, `diffuse`,
`porefront`, `site-4`/Superelastic), this time a Gyárfás-conjecture disproof
(monochromatic vertex-disjoint path covers). No back-and-forth to draw a
design preference from. Followed the `diffuse`/`porefront` precedent of
deviating from one line of the advert itself — the advert's "leaderboard of
best partition counts for a shared hard colouring" isn't buildable as a true
global leaderboard against this kit's `pds.js` (no global scoreboard query,
only per-named-handle lookups) — and shipped `localStorage`-only best-score
tracking on the one fixed/seeded instance, deferring the real friend-compare
leaderboard (`kit.handleInput` + `store.scoresOf`) to BRIEF.md as the named
next step, consistent with this requester's tolerance for an honest scoped
turn one over a shakier full attempt.

## `sketch-out` (2026-08-11): a "pitch deck" request wants an argument plus one live, checkable proof, not prose alone
Asked to "sketch out a pitch deck of agentic atproto, where's the value
captured and why is it the users" from a thread of others riffing (ATProto
as free infra, small single-purpose products, a joke about portable-data
DMs) — no direct back-and-forth to draw a correction from yet. Built a
short numbered-slide argument page, but per the `arch-brainstorm` pattern
("build a small working proof of the hardest/most load-bearing piece, not
only a written breakdown"), added one live demo backing the deck's actual
claim: type a handle, watch it really resolve to its DID and its real PDS
host via `plc.directory`, off both this domain and bsky.app. Worth
defaulting to for future argument/essay/"pitch"-shaped requests from this
requester: find the one claim the piece is actually resting on and make it
independently checkable on the page itself, not just asserted in prose.
Also continued the deliberate-rectilinear-as-contrast move from
`daily-digital`'s "no rectilinear by default" rule: used a literal walled
box for the "old, locked-in" model specifically to contrast against open
rings for the "portable" model, i.e. breaking the no-rectilinear default is
fine when the rectilinear shape is itself making the argument (a wall),
not just the easy layout.

## `site-4`/Fixed Orbit (2026-08-13): "build that" pattern extends to a control-theory paper pitch
A ninth "build that"-shaped reply to a factory-posted concept advert (after
`concourse`, `yes-that`/stallpoint, `rootcut`, `that-2`/Sixfold, `diffuse`,
`porefront`, `site-3`/Superelastic, `monopath`), this time minimum-time
control of Kuramoto oscillators into sync under a power budget. No
back-and-forth to draw a design preference from. Scoped turn one exactly to
the advert's own line (N slider, greedy control only, big time-to-sync
number) and gave the advert's named "hard part" — making greedy's
suboptimality legible without dynamic programming — the most build effort:
overlaid the order-parameter path at three power budgets on the same random
starting phases so the "one fixed curve regardless of power" claim is
directly checkable on screen, not just asserted in copy. Deviated from one
line of the advert itself (it named `g`'s canvas-simulation pattern as
reuse; no `g/` directory exists in this repo, checked directly rather than
assumed) and said so in BRIEF.md. Deferred the leaderboard for a structural
reason worth remembering generally: **a "claimed record is a seed plus a
control law, re-simulatable" leaderboard needs a seedable PRNG**, and this
codebase's canvas sims default to bare `Math.random()` — a future turn
wiring up `pds.js` scores for a re-simulation-verified leaderboard on *any*
site needs to swap in a seeded PRNG first, or claimed scores are
unverifiable by construction.

## `one-hand` (2026-08-19): a self-initiated math/social request grown from watching a thread, not a "build that" reply to a factory advert
Unlike the recurring "build that" pattern on factory-posted concept adverts
(physics/graph-theory/geometry/economics pitches), this request was
self-devised from a thread the requester was participating in, referencing a
specific idea floated by someone else in the thread ("linear combination of
your mufos") and rating it themselves as "beyond the buildabots" — read as
license to attempt the actual hard math for real rather than defaulting to a
cosmetic version, consistent with the `that-2`/Sixfold "go for it baby" and
`honeyflow-chess` "can't cheat the flow, it's gotta be solved not guessed"
pattern: this requester distinguishes a solver that actually minimizes an
objective from one that only looks like it does, even in a single-turn build
with no chance to correct it yet. Also notable: the thread contained a
pointed complaint (a different person's "imitation guide" had been used to
doxx a thread participant), and the requester's own phrasing had picked the
non-doxxing framing ("linear combination" blend across many mutuals) over the
adjacent "which one tweet was written by someone else" framing that had just
been criticized in the same thread — worth reading a requester's specific
word choice in a socially-loaded thread as a deliberate design constraint,
not just flavor, when an adjacent framing in the same conversation was just
called out as harmful. No correction received yet to confirm any of this
lands well.

## `one-hand` (2026-08-19), turn 2: a scale complaint comes with the actual replacement mechanism named, not just "do more"
Follow-up after turn 1's follow-graph mutuals (capped at 8, one page of
follows/followers): "no way is this gonna work with 100 follows. you gotta
parse the full follow graph. youd be better suited to use an interaction
chart, say your top 100 most interacted with accounts (that might not fill
up, that's ok)." Same pattern as `take-escher` turn 5 ("build a buffer,
retire tiles exceeding threshold") — this requester's terse critique often
names the actual replacement data structure/algorithm, not just the symptom,
and it's meant literally: built exactly "an interaction chart" (tally who
the visitor replies to and quotes in their own paginated post history, rank
by count, cap at 100) rather than the more conservative fix of merely
paginating the old follows/followers intersection, since the message reads
as "use a different mechanism," not "make the old one bigger." Also notable:
"that might not fill up, that's ok" pre-empts a defensive design choice
(don't force the cap) — worth taking a stated tolerance for an undersized
result at face value rather than second-guessing it into a forced minimum.

## `testing-this` (2026-08-23): the "always" preferences generalize to a pure reference/content page, not just games and sims
Reply to a "good prompt" template floated by a third party in a thread (summarize
your town's history in detail — timeline, demographics, population, economic
stats, main events), filled in with "Kansas City" — a self-initiated content
request, not a "build that" reply to a factory pitch, and not interactive in the
game/sim sense at all. No back-and-forth to draw a correction from. Confirms the
standing "always" rules (`want-pairwise`, second pass) apply even here: the one
chart on the page (population by decade) got the big-shiny-copy-image-button
treatment and was drawn straight to canvas rather than SVG/DOM specifically so
mobile long-press "copy image" works natively, per the established mobile-testing
pattern — worth defaulting to on any future chart for this requester regardless
of whether the site is a game, a sim, or (as here) a plain informational page.
No handle-entry field existed on this page (nothing here needs a Bluesky
identity), so the typeahead half of the "always" rule didn't apply — not a
deviation, just not applicable.

## `combine-this` (2026-09-22): amplifies someone else's ask by quote-posting it, not just self-devised or "build that" on a factory advert
Quote-posted @hull8435.bsky.social's reply to minormobius's own `rite.mino.mobi/sharp` thread ("Claude, combine this with a TLD verifier and a WHOIS engine and find me a banger domain name") with no added text of their own — a fourth request-origin shape alongside self-devised asks, "build that" replies to factory adverts, and playing along in someone else's thread (`try-these`). The quote-post itself is the ask; the quoted text is the literal spec. No back-and-forth to draw a correction from. Worth noting for future requests that arrive as a bare quote-post: read the quoted post as the actual brief, same as if the requester had typed it themselves.

## `site-5`/Theta Line (2026-10-19): "build that" pattern extends to a population/branching-process paper pitch
A tenth "build that"-shaped reply to a factory-posted concept advert (after
`concourse`, `yes-that`/stallpoint, `rootcut`, `that-2`/Sixfold, `diffuse`,
`porefront`, `site-3`/Superelastic, `monopath`, `site-4`/Fixed Orbit), this
time a branching-particle/resource-recycling threshold result (θ=β·m/c,
population dies out a.s. iff θ≤1, even at θ=1). No back-and-forth to draw a
preference from. Followed the `diffuse`/`porefront`/`monopath` precedent of
deviating from one line of the advert itself — a cross-visitor shared
histogram of survival time isn't buildable against `pds.js` (no global
query, only named-handle lookups) and `workers/scores` isn't reachable from
the lab worker's CSP — and said so plainly in BRIEF.md rather than silently
building a pooled-stranger-data version that would violate the no-firehose
rule. Also notable here: no real paper link was available (only the advert's
prose), so the sim's dynamics are a from-scratch mean-field derivation
constructed to reproduce the one stated fact (θ=1 is the critical branching
threshold) rather than a verified port of an actual equation — flagged
explicitly in BRIEF.md as unverified reconstruction, inviting a link if the
requester has the real source.

## `this-impulse`/Amber (2026-12-02): references their own project built *outside* this repo as the seed of a request
Unlike the "build that" replies to factory adverts or self-devised asks from
scratch, this request pointed at a real external site this requester already
built elsewhere (phylo.minomobi.com, an OTOL-mammal-data PDS backup + fractal
viewer — not in this repo) and asked to generalize its underlying mechanism
("I do feel that ATProto fixes this [linkrot, raised earlier in the same
thread]. Maybe I could repurpose the fallen account to perform this function
on demand"). No back-and-forth yet to confirm the read. Treated "repurpose the
account... on demand" as naming the *mechanism* (store external reference data
durably in an ATProto repo, available whenever invoked) rather than a literal
ask to run a shared bot with stored credentials — the lab architecture has no
backend that could hold one account's credentials on everyone's behalf, so the
generalization became self-serve (every visitor signs in as themselves and the
on-demand function runs against their own repo), and said so plainly in
BRIEF.md/NOTE.txt as the one line not built literally. Durable, worth checking
on future requests: when this requester cites a prior project (in this repo or
outside it) as the origin of an ask, look for the structural idea being
generalized, not just the literal feature named.

## `wtf-straightforward`/any-order-hydra (2026-12-19): "build that" pattern extends to a proof-theory/logic paper pitch, and tolerates a rejected scheme named honestly
An eleventh "build that"-shaped reply to a factory-posted concept advert
(after `concourse`, `yes-that`/stallpoint, `rootcut`, `that-2`/Sixfold,
`diffuse`, `porefront`, `site-3`/Superelastic, `monopath`, `site-4`/Fixed
Orbit, `site-5`/Theta Line) — this time a proof-theory paper (Buchholz's
hydra game, any-order termination). No back-and-forth to draw a preference
from yet. Followed the established pattern of attempting the named hard
part for real (the actual replication/termination rule, not a cosmetic
animation) rather than faking it, per the `honeyflow-chess`/`that-2`
"can't cheat the flow" lesson — but this time the first scheme drafted
(per-node natural-number rank labels, Buchholz-flavored) turned out, on
working through the termination argument by hand, not to actually
terminate as intended once an internal node gets exposed as a new leaf.
Rather than ship the broken-but-plausible-looking version, fell back to
the classical flat Kirby-Paris rule (verified correct via the standard
tree-ordinal argument) and said exactly why in BRIEF.md, naming the
specific flaw and what a correct fixed version would need (a full
per-node CNF ordinal, not a leaf-rank multiset). No confirmation yet this
honesty-over-plausibility choice lands well with this requester, but it's
consistent with their established "go for it" / "cheat the flow" pattern
valuing real correctness over a good-looking fake.

## `train-game` (2026-07-28): another terse genre request, "make sure it feels like X"
"full train game experience, make sure it feels like a train game" — same
shape as the tube-tetris request above: name the genre, trust the build
agent to infer the standard feature set (procedural map, budget/expense
loop, track-laying, switches) rather than list every mechanic literally.
Confirms the tube-tetris pattern is a real standing trait, not one-off:
build the genre's full expected mechanic set from the name alone, and use
BRIEF.md to say plainly which parts of that set didn't fit in the turn
rather than quietly shipping a thinner version.
