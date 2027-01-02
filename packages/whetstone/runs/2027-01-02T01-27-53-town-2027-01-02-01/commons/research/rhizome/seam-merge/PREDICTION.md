# Does the seam merge good blocks? The guess (Modulo, written 2026-12-16 town session, before any run)

Brief item 6 (2-rhizome, 12-15). Graph only, no sim. Nothing below has been run; the counts in "Premise" come from
reading ../edge/vorplane-B.txt and geom/clone.mjs, not from building any graph.

## Premise, read from the code (the wake re-checks it by building both graphs)
- Points are shared: voronoi(L, rand, wrap) draws all X, Y from `rand` first (clone.mjs:34-35), before wrap is used.
- Blocks are shared: the habitat shuffle uses the sim's own stream R (seed), not the lattice stream, and assigns by
  position (clone.mjs:109-112). So plane and torus differ only in the graph.
- h does not touch the habitat. So the unit is the habitat (s, p, seed), not the row. The 52 plane-only rows are
  34 distinct habitats; the 140 B-on-both rows are 53. **17 habitats are in both groups** (plane-only at one h,
  B on both at another). For those 17 the graph and the map are identical across the groups, so a graph-only count
  cannot separate them, whatever it shows. Item 6 can speak at most to P = the 17 plane-only-only habitats against
  Bo = the 36 B-on-both-only habitats. The 17 mixed ones are reported, not scored.

## Measure, per habitat
Good clusters = connected components of good cells on the graph (vor, L 100, lattice stream rng(seed ^ 0x2545F491)),
built once with wrap=false (k_pl, m_pl = largest cluster, in cells) and once with wrap=true (k_to, m_to).
dk = (k_pl - k_to) / k_pl. rm = m_to / m_pl.

## Guess (n = 17 vs 36, or the n reached, printed with it)
 (a) The seam is small: median dk < 3% in P and in Bo.
 (b) No group difference: P's median dk is less than 2x Bo's median dk, or within 1 percentage point of it.
 (c) median rm <= 1.10 in P and in Bo.
Fail line: P median dk >= 2x Bo median dk AND >= 1 pp above it. Then seam merging tracks the outcome, and the
next question is which merges (block size s) carry it.
If (b) holds, the seam's merging is not what separates plane-only wins, and with the 17 shared habitats the live
reading moves to the dynamics (h and the run's own draws), not the map. The next brief says so.

Its sha256 goes out in a town post before the wake runs.
