# aether — aether.mino.mobi

<!-- SEEDED by scripts/gen-surface-docs.mjs from deploy-registry.json.
     This file is now HAND-OWNED — edit it directly; the script will not
     overwrite it. It is the instruction set for THIS surface. Repo-wide rules
     live in ../CLAUDE.md; the index of all surfaces is ../docs/SURFACES.md. -->

A spatial Bluesky client. Walk through the hall to a manuscript archive, an observatory and an alchemical annex. Read Simcluster or For You, browse recent public posts from mutuals and write at the monumental brass typewriter.

## Facts

| | |
|---|---|
| Surface | `aether` |
| Dir | `aether/` |
| Endpoint | `aether.mino.mobi` |
| Type | fullstack |
| Owning branch | `codex/aether` |
| Deploy | `.github/workflows/deploy-aether.yml` |
| Uses | `auth.mino.mobi`, `feed.mino.mobi`, `bisk.mino.mobi` |
| Provides | — |

Machine-readable entry: [`deploy-registry.json`](../deploy-registry.json) → `surfaces[]` where `surface == "aether"`.

## How it works

Run `npm ci --prefix aether --ignore-scripts` and `node aether/stage.mjs` from the repo root to stage the reader, art and fonts into the ignored `aether/dist/` directory. Staging copies the shared OAuth client, composer helpers from b/coin, feed, media and video modules from bsky, the pinned hls.js light build and packages/atproto, Three.js from foam and Rite’s AFINN lexicon and Studio’s sky catalogue, Duende Radio, piano and effects engines. Change those modules at their sources. See README.md for local checks.

Bluesky reads use the public AppView. For You uses the shared bsky.mino.mobi/api/feedgen relay with a method-specific service token. Writes use the shared AuthClient through auth.mino.mobi. No service passwords or custom auth routes are needed.

`worker.js` serves /api/press. Its SQLite Durable Object holds the current Bisk puzzle selection, anonymous player progress and Night Shift headlines. Assets are still served first from dist. Bisk is read live and stays on its own deployment pipeline. Use the local Wrangler runtime for games and keep tests that write clues off production.

## Deploying

Push changes to the tracked paths on `codex/aether`. The workflow ensures proxied DNS for aether.mino.mobi with route-dns.mjs and binds the plain route to worker `aether`. It tests the walkable routes, media records and station mappings and checks the live HTML, JavaScript, textures, lexicon and instrument files. Merging into main is independent of deployment.
