# Ancestown

A first-person WebGL swim through a whale. The ancestral shells of dead krill form the town's windbreak. The [game notes](README.md) cover controls, the economy, the tide model and the optional Rattle experiment.

## Deploy

The `ances` worker serves `ances.mino.mobi/*` from the `claude/ancestown` branch. The [workflow](../.github/workflows/deploy-ances.yml) builds the Rust simulation and bundles the page, ensures proxied DNS with the shared route helper, deploys only the page and fallback movie from `dist/`, and checks that the host serves this commit. No runtime bindings or accounts.

## Changes

Edit the files in `web/` and `tide/src/`. After editing Rust, use Rust 1.90.0 with the wasm32-unknown-unknown target and run `npm run wasm`. Run `npm ci`, `npm test`, and `npm run build` in this directory. Commit the matching `web/tide.wasm` and `index.html`. The game works offline. The short film at `swim.mp4` is offered only when graphics initialization fails.
