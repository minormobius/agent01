# sev.mino.mobi: the triangle ball

One object to look at and walk on: the 20-layer sheet that [`seven/roll/far.cpp`](../seven/roll/README.md) grew by leaving corners behind.
153,351 corners, 202,888 unit triangles, one piece, no holes, no crossings (proved by `seven/roll/farcheck.py`).
The problem behind it, and everything exact, is in [`seven/`](../seven/CLAUDE.md) and at `proofs.mino.mobi/seven/`. This page is for play.

**Wording.** A finite sheet settles nothing about "for ever", and corners were given up on purpose. Never present the ball as progress on the open problem. Say "left behind" for a corner that never got its seven triangles.

## Run this first

```bash
node sev/sev.selftest.mjs     # 5 s, 30 checks: the ball as loaded, rays, the ant's walk, the map, the water
```

To look at it: any static server on `sev/` (`python3 -m http.server -d sev`). It needs WebGL 2. `window.sev` holds the state for browser tests; with software rendering set `sev.S.antView = 1` to skip the flight down.

## Files

| file | holds |
|---|---|
| `ball.bin.gz` | the ball, 2.0 MB. Written by `build/bake.cpp` from `seven/roll/data/far_20.bin.xz`; the command and the format are at its top. Places are rounded to 1.3e-6 of an edge |
| `ball.js` | reads it, works out who touches whom, ring counts, `makeGrid` (rays) |
| `walk.js` | `Ant`: walks straight over creases and round rims onto the other face; `frame()` turns the head gradually near a fold; `steps` |
| `flow.js` | the water: `solve(ball, 'both' or 'source' or 'sink', layers)`, `stream` (one streamline, exact per triangle) |
| `lines.js` | streamlines as ribbon pieces for the GPU; `ways` are the long ones from home |
| `map.js` | the ant's surroundings unfolded into the hyperbolic plane, laid out afresh round the ant each time, so no error builds up |
| `water.js` | the worker that solves off the main thread |
| `shaders.js`, `main.js`, `index.html` | drawing, camera, controls, words |
| `build/bake.cpp` | not served. Orders the triangles by growth and works out the soft shadow over each corner of each triangle on both faces (about 2 minutes of one core) |

## How it works

- **Growth.** Triangles are stored in the order they grew, so `n` layers are the first `ball.upto[n]` triangles. The replay uses the final places; while growing, older rings moved by about 0.1 of an edge (median).
- **`n` layers** means every corner of ring `n-1` has been asked. Ring 7 is the first that loses any, so bar 8 is the first red one.
- **The water, `both`.** The origin triangle pushes water over one side and takes it back over the other two. Edges of the sheet are walls. The sheet has no holes, so there is a stream function on the corners: 0 at every corner that never closed, the mean of its seven neighbours at every closed one, and a source of +1 and -1 at the ends of the pushing side. Streamlines are its contours, so all are loops and all cross that one side (tested). Its size falls by about 4 a ring, to 1e-12 in the last; after the conjugate gradients come 60 sweeps corner by corner, which make the far rings right in themselves.
- **`source` and `sink`** need the pressure on the triangles, which takes 1 to 2 s at 20 layers. Pockets with one way in are cut off first.
- **The ant's eye** is at 0.42 of the room above it, at most 0.15. The mean gap between sheets is about a quarter of an edge. The view turns by no more than 260 degrees a second and the ant slows down while it catches up.
- **Slow machines** get fewer pixels (`crisp` in `main.js`).

Plain route, no custom domain; `deploy-sev.yml` makes the DNS record, deploys, and fails unless the host serves the page and the committed ball byte for byte.
