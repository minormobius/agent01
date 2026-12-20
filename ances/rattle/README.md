# How a whale reaches the browser

The whale's contraction, water currents, swimming, bracing, collision allowance, main-channel flow and pinch, light arithmetic, net drift and crop growth are [written in Rattle](heart/main.rt). They run on every swim. A native executable and the browser module share the same compiler output.

The [score](song/main.rt) is a second Rattle program. It exports pitches, guitar fingerings, attack times, dynamics, whale pitch curves and a sample envelope. [The instrument host](../music/README.md) plays it through Studio’s physical models and an oscillator bank.

## Compiler

1. Anthropic's [reference compiler](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/reference/stage0) parses and type-checks the simulation in [crates](crates) and the score in [song-crates](song-crates), then lowers them to Rattle MIR. The prelude is empty. These functions need only primitive values.
2. The bootstrap backend emits a native x86-64 Linux executable. The simulation runs sixteen smoke checks and the score runs four. The build rejects skipped items, missing implementations and a nonzero exit status.
3. [wasm.cjs](wasm.cjs) is a small WebAssembly backend written for these equations. It reads the reference compiler's normalized MIR and function names. It maps local scalar storage to WebAssembly locals, adjusts branch depths, preserves binary32 constants and emits direct calls. The module needs no imports. This backend supports a narrow subset of MIR and has no formal correctness proof.
4. [motion.cjs](../web/motion.cjs) supplies a clock modulo 14 and the animal's sine waves. The game calls the module for movement and light. The vertex shader samples 337 samples along the mines and 569 pressure and displacement samples across the tract each frame. A Rust module supplies the static mine field. The browser joins it to the curved lumen in [tract.js](../web/tract.js). JavaScript, Three.js and GLSL handle the scene, controls and rendering.

[heart.mir.json](heart.mir.json) and [song.mir.json](song.mir.json) record the compiler's batches, name map and a digest of the source files. Routine deployments check the digest, generate WebAssembly again from MIR and compare the bytes. A source edit requires a fresh native compilation. The digest checks for stale inputs. For independent verification, rebuild from source.

## Reproduce

Use x86-64 Linux with AVX2, Rustup, Node.js, Bash and GNU command-line tools. Put the two repositories next to each other. These commands start in the directory containing agent01.

```sh
git clone https://github.com/anthropics/rattle
git -C rattle checkout 3237c1496bb7566637d2bacf51c67d8c984d4e56
cd agent01/ances
npm ci
npm run rattle
git diff --exit-code -- rattle/heart.mir.json rattle/song.mir.json web/heart.wasm web/song.wasm index.html
```

The first run builds AnTT from the pinned release with its specified Rust nightly. The native executables and compiler intermediates go under `.rattle/heart.*/` and `.rattle/song.*/`. Run `npm run rattle:song` to rebuild only the musical program from source. To rebuild the static terrain separately, use Rust 1.90.0 with wasm32-unknown-unknown and run `npm run wasm`.

## Is there room to pass?

[AnTT checks](proof/src/Lib.antt) two connected sequences of 11 segments each. [maze.cjs](maze.cjs) extracts the exact coordinates and radii from [the field](../tide/src/lib.rs). Equal coordinates have the same station ID. Indexed constructors require the end of each leg to match the beginning of the next, from the nest to the mouth of the wall mines. The downstream tract and the upstream return are tested separately in the browser and [simulation tests](../voyage.test.mjs). The test fails if the extracted graph and [the checked graph](proof/src/Maze.antt) disagree.

The model uses hundredths of a body length. Each segment has endpoint radii of at least 215. The proof multiplies through by the sum of two nonnegative interpolation weights. For every rational interpolation, even 74 units off axis the remaining radius exceeds 140. This is where the field bypasses surface roughness. The real-valued linear interpolation has the same lower bound by convexity. Even a full contraction needs only 49 + 64 = 113 units of clearance. Smooth joins take at least the larger of the two radii.

The proof is about the connected tube model. It assumes the declared geometry, the cutoff and the pressure bound. It does not verify floating-point execution, the generated machine code, krill steering, moving artwork, artificial obstacles, or a way to overcome any current. The required stage0 flag `--unproved` concerns source contracts. The separate AnTT route proof is checked with the cache disabled and the native natural number extension enabled. Browser tests independently sample the actual field and compare four full cycles of the Rattle equations with a numerical reference.
