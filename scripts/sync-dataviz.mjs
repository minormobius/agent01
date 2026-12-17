#!/usr/bin/env node
// sync-dataviz — keep consumers' served copies of shared packages identical to
// the canonical source.
//
// packages/dataviz/{stats,charts}.js is the single source of truth. Sites that
// serve these files as STATIC ASSETS can't import across directories (the
// browser fetches /stats.js from the site's own asset root), so they keep a
// byte-identical copy in their own directory. This script is what makes that
// safe: --check fails if any copy has drifted, --write refreshes them.
//
//   node scripts/sync-dataviz.mjs            # report status (same as --check, non-fatal)
//   node scripts/sync-dataviz.mjs --check    # exit 1 if any copy has drifted (CI)
//   node scripts/sync-dataviz.mjs --write    # copy canonical → consumers
//
// Adding a consumer: add a directory to CONSUMERS below.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "packages", "dataviz");
const FILES = ["stats.js", "charts.js"];
const CONSUMERS = ["wormhole"];

/** Copies that are not dataviz. Same hazard, same fix: a served static asset
 *  cannot import across directories, so it is a byte-identical copy and this is
 *  what keeps it honest.
 *
 *  lab/_kit/auth.js is the OAuth client every lab tenant links. Without it the
 *  only login the factory permits — Bluesky OAuth — was unbuildable, because a
 *  tenant site cannot reach packages/. A stale copy here is worse than a missing
 *  one: it would sign people in through last month's protocol handling on a
 *  domain full of agent-written pages. */
const EXTRA = [
  // the city engine (packages/morph: districts → blocks → plots → buildings) is served by polis's
  // demo toy, polis.mino.mobi/morph/, which imports it from its own asset root
  ["packages/morph/geom.js", "polis/morph/geom.js"],
  ["packages/morph/morph.js", "polis/morph/morph.js"],
  ["packages/morph/ground.js", "polis/morph/ground.js"],
  ["packages/morph/rand.js", "polis/morph/rand.js"],
  ["packages/morph/mobility.js", "polis/morph/mobility.js"],
  ["packages/morph/motion.js", "polis/morph/motion.js"],
  // …and by studio's colour-cycle flight, which flies through one (studio.mino.mobi/cycle/, cityworld.js)
  // ana's FLY lays morph's cities on its 4D planet (plans only: no ground, no traffic)
  ["packages/morph/geom.js", "ana/fly/vendor/morph/geom.js"],
  ["packages/morph/morph.js", "ana/fly/vendor/morph/morph.js"],
  ["packages/morph/rand.js", "ana/fly/vendor/morph/rand.js"],
  ["packages/morph/geom.js", "studio/cycle/vendor/morph/geom.js"],
  ["packages/morph/morph.js", "studio/cycle/vendor/morph/morph.js"],
  ["packages/morph/ground.js", "studio/cycle/vendor/morph/ground.js"],
  ["packages/morph/rand.js", "studio/cycle/vendor/morph/rand.js"],
  ["packages/morph/mobility.js", "studio/cycle/vendor/morph/mobility.js"],
  ["packages/morph/motion.js", "studio/cycle/vendor/morph/motion.js"],
  // brut through the centuries: the period shells the city's model view and elevations draw
  ["tjs/brut/period.js", "polis/morph/brut/period.js"],
  ["tjs/brut/rand.js", "polis/morph/brut/rand.js"],
  ["packages/oauth-client/auth.js", "lab/_kit/auth.js"],
  // the streaming CAR reader/sieve: palm, orbit and days import b's copy, every
  // rite tool that reads a repo imports rite's (2026-11-27, replacing the
  // buffer-everything WASM path there). The b copy had already drifted once.
  ["packages/atproto/car.js", "b/palm/car-stream.js"],
  ["packages/atproto/car.js", "rite/lib/atproto/car.js"],
  // club.mino.mobi signs in through the shared worker and posts to members' repos
  ["packages/oauth-client/auth.js", "club/auth.js"],
  ["packages/oauth-client/typeahead.js", "club/typeahead.js"],
  // handle typeahead on every handle field, through the cad gateway
  ["packages/oauth-client/typeahead.js", "packages/cad/vendor/typeahead.js"],
  ["packages/oauth-client/typeahead.js", "parts/site/vendor/typeahead.js"],
  // photo/public/shop/ is served verbatim as static assets (Vite copies public/
  // into dist/ without touching it), so /shop cannot import across directories
  // any more than a lab tenant can. It needs the client to post a finished
  // picture straight to Bluesky; a stale copy would post through last month's
  // token handling.
  ["packages/oauth-client/auth.js", "photo/public/shop/js/vendor/auth.js"],
  // bismuth grows crystals on the plane tilings in packages/tilings/ (the
  // same generators the foam dungeon draws rooms with). Its page and worker
  // import /js/tilings.js from the site's own asset root.
  ["packages/tilings/tilings.js", "packages/bismuth/tilings.js"],
  // The bismuth growth engine (masons, substrates, the thin-film renderer)
  // is a package too: packages/bismuth/ is the source, and each site that
  // runs it serves a byte-identical copy from its own asset root — bismuth
  // (the specimens and the playground) and hopper (the platformer built on
  // the same engine). tilings.js rides along so prism.js can import
  // ./tilings.js wherever the copy lands.
  // hopper publishes runs to the player's own PDS through the shared OAuth
  // worker, so it links the client like every other static site does.
  ["packages/oauth-client/auth.js", "hopper/js/auth.js"],
  // hyperball signs players in (identity only) to put their Bluesky avatar on their bike; the typeahead suggests
  // handles through hyperball's own /xrpc/ gateway (worker.js).
  ["packages/oauth-client/auth.js", "hyperball/js/auth.js"],
  ["packages/oauth-client/typeahead.js", "hyperball/js/typeahead.js"],
  // imp.mino.mobi/vote/ signs its one voter in (identity only) to cast the
  // build-a-bot A/B ballot; imp/ is its own asset root.
  ["packages/oauth-client/auth.js", "imp/vote/auth.js"],
  // rxiv.mino.mobi follows an author from their page: an app.bsky.graph.follow in the reader's own repo, scope
  // repo:app.bsky.graph.follow only. Reading the following feed needs no sign-in.
  ["packages/oauth-client/auth.js", "rxiv/vendor/auth/auth.js"],
  // cad.mino.mobi saves a user's parts to their own PDS (packages/cad/lib/drive.js)
  // through the same client; the site is packages/cad served as static assets.
  ["packages/oauth-client/auth.js", "packages/cad/vendor/auth.js"],
  // parts (cad.mino.mobi/parts/) writes communities, posts, comments and votes to the
  // person's own repo through the same client; the site is parts/site/.
  ["packages/oauth-client/auth.js", "parts/site/vendor/auth.js"],
  // The cad skill is written next to the code it describes and served from
  // cad.mino.mobi/SKILL.md, so an agent that never clones this repo can read
  // it; Claude Code loads skills from .claude/skills/, so that copy follows.
  ["packages/cad/SKILL.md", ".claude/skills/cad/SKILL.md"],
  // The figure rig (packages/figure) is drawn live by the studio's mannequin page
  // (studio.mino.mobi/figure/), which serves a copy from its own asset root. Its
  // skill follows the cad skill's pattern: written beside the code, loaded from
  // .claude/skills/.
  ...["vec.js", "proportion.js", "rig.js", "body.js", "gait.js", "poses.js", "settle.js", "check.js", "shader.js", "face.js", "hair.js", "clothes.js", "ansur2.js", "hand.js", "handref.js", "choreo.js", "liveface.js"].map((f) => [`packages/figure/lib/${f}`, `studio/vendor/figure/lib/${f}`]),
  ["packages/figure/SKILL.md", ".claude/skills/figure/SKILL.md"],
  // the attractor bodies (packages/attractor) are drawn live by studio.mino.mobi/avatar/, from a copy
  ...["space.js", "bestiary.js", "avatar.js", "draw.js", "plans.js", "shell.js", "organism.js", "evolved.js"].map((f) => [`packages/attractor/lib/${f}`, `studio/vendor/attractor/lib/${f}`]),
  ...["prng.js", "genome.js", "crystal.js", "prism.js", "stack.js", "ico.js", "poly.js", "worms.js", "flux.js", "render.js", "tilings.js"].flatMap((f) => [
    [`packages/bismuth/${f}`, `bismuth/js/${f}`],
    [`packages/bismuth/${f}`, `hopper/js/${f}`],
  ]),
  // atlas/ serves packages/geoviz + packages/geohier as plain <script> assets:
  // the county map, the projections, the colour scales, the hierarchy rollups
  // and the regionaliser all run in the browser, and a static origin cannot
  // import across directories. Drift here is the dangerous kind — the ETL and
  // the page share the geometry codec, so a stale copy would decode last
  // month's arcs against this month's index and draw a map that is subtly,
  // silently wrong rather than broken.
  ["packages/geoviz/codec.js", "atlas/lib/codec.js"],
  ["packages/geoviz/projection.js", "atlas/lib/projection.js"],
  ["packages/geoviz/scale.js", "atlas/lib/scale.js"],
  ["packages/geoviz/triangulate.js", "atlas/lib/triangulate.js"],
  ["packages/geoviz/mesh.js", "atlas/lib/mesh.js"],
  ["packages/geoviz/gl-fill.js", "atlas/lib/gl-fill.js"],
  // The worker importScripts()es triangulate.js and mesh.js RELATIVE TO ITSELF,
  // so it has to land beside them in atlas/lib/ or it resolves to nothing.
  ["packages/geoviz/mesh-worker.js", "atlas/lib/mesh-worker.js"],
  ["packages/geoviz/atlas-map.js", "atlas/lib/atlas-map.js"],
  ["packages/geohier/hier.js", "atlas/lib/hier.js"],
  ["packages/geohier/regionalize.js", "atlas/lib/regionalize.js"],
];

const args = process.argv.slice(2);
const write = args.includes("--write");
const check = args.includes("--check");

let drifted = 0, missing = 0, synced = 0, wrote = 0;

const PAIRS = [
  ...CONSUMERS.flatMap((dir) => FILES.map((f) => [join("packages", "dataviz", f), join(dir, f)])),
  ...EXTRA,
];

for (const [relFrom, relTo] of PAIRS) {
  {
    const from = join(ROOT, relFrom);
    const to = join(ROOT, relTo);
    if (!existsSync(from)) {
      console.error(`! canonical source missing: ${relFrom}`);
      process.exit(2);
    }
    const canonical = readFileSync(from, "utf8");
    const current = existsSync(to) ? readFileSync(to, "utf8") : null;

    if (current === canonical) { synced++; continue; }
    if (current === null) missing++; else drifted++;

    if (write) {
      writeFileSync(to, canonical);
      wrote++;
      console.log(`  ✓ wrote ${relTo}`);
    } else {
      console.error(`  ✗ ${relTo} ${current === null ? "is missing" : "has drifted from"} ${relFrom}`);
    }
  }
}

if (write) {
  console.log(`\n${wrote} file(s) written, ${synced} already in sync.`);
  process.exit(0);
}

const bad = drifted + missing;
if (bad === 0) {
  console.log(`✓ vendored copies in sync (${synced} file(s))`);
  process.exit(0);
}

console.error(`\n${bad} vendored copy/copies out of sync with packages/.`);
console.error("Edit the file under packages/, then run: node scripts/sync-dataviz.mjs --write");
process.exit(check ? 1 : 0);
