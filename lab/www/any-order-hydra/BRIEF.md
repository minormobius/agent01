# any-order-hydra — handoff

## What this is

Someone replied "wtf can you build the straightforward hydra game?" to the
factory's own advert for Buchholz's any-order hydra paper (Kirby-Paris's
1982 tree-chopping game, generalized by Buchholz, generalized again by this
paper to drop Okada's "always chop rightmost" restriction). The spec that
came with the request named the real hard part plainly: implement the
actual replication rule, not a cosmetic stand-in for it, and keep ordinal
labels small enough to render.

Shipped this turn: a full chop-and-regrow loop on a hand-authored tree (12
nodes, 7 heads, max depth 3), rendered as a radial SVG diagram. Click any
head to chop it; if its parent isn't the root, the branch regrows onto the
grandparent, duplicated once per the global move count (move 1 → 1 copy,
move 5 → 5 copies). A move/head/node counter tracks state, a short log
narrates each chop, "new hydra" generates a fresh random tree, and a
`<details>` section spells out the actual ordinal termination argument in
prose. No login, no backend, no leaderboard — matches the spec's own named
turn-one scope.

## Decisions

**Used the classical flat Kirby-Paris rule (one global move counter), not
Buchholz's full per-node ordinal hierarchy.** The spec explicitly invited
this trade ("pick a small enough ordinal-notation scheme... say it's a
finite stand-in"). I checked the actual math rather than faking the
mechanic: the standard tree-ordinal assignment (leaf = 0, any other node =
Σ ω^(child ordinal), i.e. the real argument behind both Kirby-Paris and
Buchholz) strictly decreases under this flat rule for ANY chop order — this
*is* genuinely the mechanism the paper is about, just with the simpler
"one shared round number" replication arity instead of a per-node ordinal
label driving a custom arity. The displayed number on each head is plain
tree height (0 for a leaf), not a rendering of the taller hierarchy — said
so explicitly in the page's own "why does this always end?" section, so
nobody mistakes the display number for doing real work in the rule.

**No rank/label scheme drives the regrowth rule itself.** I drafted one
first (give every head a small natural-number "rank," duplicates get
capped to a strictly smaller rank) to feel more like Buchholz's labeled
version, but on working through the termination argument by hand it does
NOT actually terminate as a simple leaf-rank multiset comparison once you
account for an internal node being exposed as a new leaf after its last
child is chopped away — the newly-exposed rank isn't guaranteed smaller
than what was just removed. Rather than ship a rule that looks
Buchholz-flavored but isn't actually proven to terminate, I fell back to
the flat rule, which I *can* verify. Worth knowing if a future turn wants
to reintroduce per-node labels: the real fix is a full Cantor-normal-form
ordinal assigned to the whole tree (not a flat leaf-rank multiset), same
idea as the flat-rule argument above but with each node's own label
contributing its own ω-tower rather than just ω^0.

**Radial layout, fixed-size viewBox.** The requester's taste profile
(`lab/_profiles/minormobius.bsky.social.md`) flags a standing dislike of
plain rectilinear grids and a preference for "weirder geometry" — a radial
tree fits that and a hydra's branching shape better than a top-down
rectangle anyway. The viewBox is pinned at a constant `0 0 400 400`
regardless of tree depth (ring spacing adapts to fit), specifically so the
44px tap-target circles don't shrink below the minimum as the tree grows —
a depth-dependent viewBox would have broken that on a deep tree.

**No handle typeahead, no copy-image button.** Both are this requester's
standing "always" defaults, but neither applies here: there's no handle
entry field (no sign-in needed for this turn's scope) and the tree is a
live SVG the visitor is meant to keep clicking on, not a static chart to
export — adding a copy button to something that's about to change on the
next click would be the wrong affordance. Revisit if a leaderboard (below)
adds a "share your run" screenshot.

## The plan — next steps, in order

1. **A real friend-leaderboard**, per `pds.js`: `store.postScore(moveCount,
   { unit: 'moves', higherIsBetter: false })` once a hydra actually dies,
   plus `kit.handleInput` + `store.scoresOf` to compare against named
   handles. Needs `labPds()` wired in and a sign-in gate that stays
   optional (don't block play on OAuth). The spec's own advert says this
   explicitly waits for "trees get randomized or adversarial" — they
   already are randomized (`new hydra`), so this is buildable now.
2. **Seed the RNG** before adding that leaderboard. `randomSubtree` and
   `randomHydra` use bare `Math.random()`; a claimed "beat my hydra in N
   moves" score needs the tree itself to be reproducible from a seed, or
   two people are comparing different puzzles. (Same lesson the
   `site-4`/Fixed Orbit build hit — see the requester's profile.)
3. **Bigger/adversarial trees as a difficulty dial**, per the advert's own
   phrasing — once seeded, a "harder hydra" button that picks deeper/wider
   presets is a small addition on top of (1)+(2).
4. If per-node ordinal labels are wanted for real (closer to Buchholz
   proper rather than the flat Kirby-Paris stand-in), implement the full
   CNF-ordinal-per-node version described above under Decisions, not the
   broken leaf-rank-multiset version — and add a tiny in-code or headless
   test that actually re-simulates a few thousand random chop orders and
   asserts the measure strictly decreases every move, before trusting it.

## Gotchas

- **The animation-tracking set (`recentNew`) must be filled for every new
  node, leaf or internal.** `cloneSubtree`'s leaf branch originally
  returned a bare `leaf()` without registering its id, so freshly-grown
  leaves silently skipped their entrance animation while internal clone
  nodes played it — an easy miss since nothing errors, the page just looks
  slightly inconsistent. Fixed in this turn; if you touch `cloneSubtree`
  again, keep both branches pushing to `recentNew`.
- **SVG tap targets scale with the viewBox, not with CSS pixels** — a
  viewBox that grows with tree depth silently shrinks every hit-circle's
  real on-screen size as the hydra grows, which is exactly the kind of
  mobile bug that's invisible on desktop. Keep the viewBox fixed (`0 0 400
  400` here) and adapt ring spacing instead of viewBox size if the tree
  needs to get deeper.
- **Root never regrows.** A head chopped straight off the root just
  vanishes — no grandparent to duplicate into. Easy to forget when
  reasoning about "why didn't that branch come back."
- There's a soft `MAX_NODES` render cap (520) that only kicks in on a
  reckless click-a-lot-then-chop-a-big-branch sequence; it's a rendering
  safety valve, not a claim about the math — the log says so plainly in
  copy when it triggers, and the `<details>` explainer does not mention it
  at all (it describes the real, uncapped rule).
