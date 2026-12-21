# Ancestown

A first-person WebGL swim through a whale. The ancestral shells of dead krill form the town's windbreak. The [game notes](README.md) cover controls, the economy, the Rattle simulation and the AnTT proof of passage.

## Deploy

The `ances` worker serves `ances.mino.mobi/*` from the `claude/ancestown` branch. The [workflow](../.github/workflows/deploy-ances.yml) builds the Rust terrain and Rattle MIR modules, bundles the page, ensures proxied DNS with the shared route helper, deploys only the page and fallback movie from `dist/`, and checks that the host serves this commit. The static worker has no runtime bindings. Optional public saves use auth.mino.mobi, the shared OAuth client and Hoop’s story save collection.

## Changes

Edit `rattle/heart/main.rt` for movement, pressure and light, `rattle/song/main.rt` for the score, `music/` for the Studio instruments and whale voice, `web/` for graphics and `tide/src/` for the field. Run `npm run rattle` for a fresh Rattle compilation and the geometry proof. See [the toolchain notes](rattle/README.md). After editing Rust, use Rust 1.90.0 with the wasm32-unknown-unknown target and run `npm run wasm`. Run `npm ci`, `npm test`, and `npm run build` in this directory. Commit matching `rattle/heart.mir.json`, `web/heart.wasm`, `rattle/song.mir.json`, `web/song.wasm`, `web/tide.wasm` and `index.html`. The game and automatic device saves work offline. See the [map and save notes](README.md) and [anatomy sources](NATURAL-HISTORY.md). The short film at `swim.mp4` is offered only when graphics initialization fails.
