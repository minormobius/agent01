# GROW

A city's streets grown by slime mould, live: the plans of paper 1's section 8.3, stepped one iteration at a time.

Every candidate street in the 300 m cube a 4 × 4 × 4 DICE city fills is a tube of conductance D. The land's homes, at
every node, push one unit of flow to a sink drawn by its jobs (64 sinks), the flow splits by Kirchhoff's laws, and each
tube relaxes toward the flux it carried, D ← D + dt(|Q|^μ − D) (Tero, Kobayashi & Nakagaki 2007; Tero et al. 2010).
After 300 steps, or once no tube changes by 10⁻⁵ of itself, the strongest tubes are kept until the streets add up to
the grid's 21.6 km, dead ends dropped.

- `js/grow.js` (no DOM): the city's constants, the lattices of table 9 and the paper's medians (`PAPER`), the land from
  centres you can move (`landParts`/`makeLand`: assign.js `sampleLand`'s draws and formulas), `start` (a fresh
  `grower` on a lattice), `axisOf`, `plan` (physarum.js `selectRoad` + `mergeStraight`, with its counts).
- `js/main.js`: the page. The growth runs at a chosen rate (10, 30, 90 steps a second, or as many as fit in 12 ms a
  frame); every tube drawn as thick as it is against the 97th percentile, depth-sorted on a 2D canvas; the centres of
  jobs as pink glows whose handles drag in the plane of the screen (the demand changes and new sinks are drawn; the
  tubes carry on); the plan drawn as streets with its junctions. `#seed=<n>&k=48|36|72d` is the link.
- The growth is `../dice/js/physarum.js` `grower`, the same code `grow` (and so the paper) runs.

```bash
node ana/grow/test/grow.selftest.mjs   # ~18 s: the land is sampleLand's; 300 steps equal the paper's grow bit for bit on all three lattices; the 48 m plan on seed 1 is physarumCity's skeleton on the city's road; the quoted capacities are the paper's medians; moving a centre keeps the tubes and draws new sinks
```

Next: drive traffic on the plan in the page (DICE's net.js on `patternNetwork` of the plan), and the junction-size cap
of the README's *Grown, not drawn* list as a toggle.
