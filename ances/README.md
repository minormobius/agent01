# Ancestown

A short first-person story in the bowel of a whale. The playable build is `index.html`. It embeds the engine, shaders, simulator and scenery. Open it in a modern WebGL 2 and WebAssembly browser with hardware acceleration. Audio starts on entering the game. Play is self-contained with no persistent saves. If graphics initialization fails on the live site, a 14-second capture of the game is available at `swim.mp4`.

## A first crossing

Read *The shell ledger* on the title screen, then leave the nest. You start with 72 lights. Press E in town to hire Pip for 24, F to keep facing her, and W to swim. Release W and hold Shift when the crumbs reverse. Gold fat droplets refill up to 27 light. The quick route takes roughly half a minute if you swim continuously. Both sides of the first fork eventually meet. Several mines go nowhere.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Swim, strafe | WASD | Left pad |
| Look | Drag or use arrows | Drag the water |
| Dive, rise | Q, R | Dive, Rise |
| Tail kick | Space, 8 light | Kick |
| Brace against current | Hold Shift | Hold Brace |
| Borrow against your shell | B in town | Tap the pledge |
| Hire Pip | E in town | Tap the offer |
| Keep facing Pip | F to toggle | Face Pip |
| Signal from the salt vent | E | Tap the signal |
| Leave alone | Space at vent | Leave |
| Pause or resume | P or Escape | Pause or Resume |
| Sound | M | Speaker |

## Life in the lee

The settlement keeps accounts in *lights*. A light measures enough oil to run a lamp through a heartbeat. Light can become shelter, speed, passage, or a message. A family whose lamp goes dark risks losing its place behind the windbreak. Pip has priced a crossing in meals for her brood.

A clerk will advance up to 28 lights against your shell. At sea the lender loses a future building, so the advance plus eight is due at departure. Your sister guarantees the difference if you leave short. Signalling back to the town consumes another 36 lights. These are the prototype's implemented trades. The lamp rent and mining customs in the ledger are story material.

The flight path weaves through 22 connected sections. The simulated whale has a dive, tail beat, eddies, and a traveling contraction with a 14-second period. Each part of the passage experiences a small pull before the shove. The town admits about 3.5 percent of the exposed flow. Teach a new swimmer to notice the floating crumbs before watching the pressure gauge.

## Build and test

Run `npm ci`, `npm test` and `npm run build` with Node.js. This rebuilds the offline HTML using the supplied simulation module. To rebuild the module first, install the Rust target with `rustup target add wasm32-unknown-unknown` and run `npm run wasm`. Native tests run with `rustc --edition=2024 --test test.rs -o tide-test && ./tide-test`.

- `tide/src/lib.rs` contains the water field, whale, drag, and light arithmetic. The ABI wrapper in `abi.rs` exposes them to JavaScript.
- `web/flesh.js` turns the water field into a continuous surface with surface nets. It synthesizes the capillary, color and bump texture and lights the folds in GLSL. Vessels dilate on a 2.7-second double heartbeat. A 14-second pressure wave moves the wall inward along smoothed normals. Collision uses an approximation of the squeeze on the rest surface.
- `web/world.js` builds shells, antennae, torsos, luminous organs, and the lashings. Some large shells and baffles obstruct movement. Small details such as antennae, nets and lamps are decorative.
- `web/navigation.js` supplies the pathfinder's route graph. `web/main.js` handles movement, light, bargains and endings. `web/sea.js`, `web/ledger.js`, and `web/audio.js` supply the ending, reading room and sound.
- This is a hand-authored maze. The whale's movements and the krill economy are fictional.

## Rattle

The scalar model is written for [Rattle's Rust dialect](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/dialect). The optional Bazel files assume a checkout of anthropics/rattle alongside the agent01 repository at that commit, bootstrapped following its build instructions. The proposed command from this folder is `bazel build //tide:tide`. The shipping browser build uses Rust 1.90 to compile to WebAssembly. The Rattle target has not been compiled or verified. The release targets x86-64 Linux and its guarantees do not transfer to WebAssembly or GLSL.

One experiment would be to bound the drag update under a specified input range. Another would be to check whether the pilot's recommended turns always leave space for a body as the wall moves. The current tests sample both routes at their centerlines.

Three.js is distributed under the MIT license. The bundled JavaScript includes the license text.
