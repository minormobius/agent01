# MAP TOOLS: shared tools for looking at a 3D map

Not a page. A library the widgets import (same site, so `../../maptools/js/…`). The map of a 4D city is its 3D
ground, so these are ordinary 3D tools: east x, north y, ana z up the screen. DICE is the first user.

- `js/maptools.js` (no DOM):
  - `camera`, `frame`, `viewProj`, `project`, `ray`: an orbit camera about a **pivot** (`target`). Its WebGL matrix,
    screen projection and pick rays agree, which the selftest checks.
  - `orbit`, `zoom`, `pan`, `glide`/`glideAt` (an eased move to a new pivot, distance and angle, turning the short
    way round), `lookAlong` (look straight down a normal).
  - `section(mode, n, point, h)`: a *plane* (keeps n·p ≤ c, so point n at what you want cut away), a *slab*
    (|n·p − c| ≤ h) or *off*. `keeps`, `boxKeeps`, `keptSpan` (a ray's kept interval), and `planeInBox` (the cut's
    polygon, for outlines).
  - `rayBox` and `pick(ray, items, section, pad)`: the nearest `{ lo, hi }` the ray enters in the kept part, with
    `prio` to break ties.
  - `pathStats`: length and turns, for measuring.
- `js/boxes.js` (WebGL2): `createBoxes(canvas)` → `layer(opts)` + `draw(cam, layers, ext, section)`, and
  `boxList()` to build instances (`box`, `cbox`, `beam`). One instanced draw per layer. The section cuts in the
  fragment shader. Solid layers are **capped**: the inside of a box's back shows through where its front is cut
  away and is painted flat (any closed convex solid works this way). Outlines are drawn by the same shader.
  Translucent layers draw last, without depth writes.
- `test/maptools.selftest.mjs` (<1 s): projection, matrix and ray agree over 500 random cameras; picking matches
  marching along the ray, with and without sections; box classification is consistent with the points inside;
  the cut polygon lies on the plane and the box; glides land exactly; lookAlong looks along.

Next (see `../dice/SCALE.md`): a convex-mesh layer and oriented instances for cities that aren't grids.
