# Seven around: prior art

What a web search found on 2026-12-19, before any claim of novelty. About 20 queries in English, run for this
plan. **It is not a literature review.** It did not reach paywalled papers, books, or anything in Russian (where
Burago and Zalgaller's work and its followers live). "Opened" means the primary text was read; otherwise only
an abstract or a search summary was seen. The auditor should be asked to search independently.

## The question as others have put it

- **Howison**, *CS285 final report: a 7-around hyperbolic disk* (Berkeley, 2007; opened).
  Quotes personal communications from Richard Schwartz and Thomas Banchoff that whether the sheet can go on
  for ever is open. Reaches 810 triangles: four full layers and part of a fifth. Their ring table is wrong from
  the fourth entry (Euler's formula gives 315 and 847).
  https://people.eecs.berkeley.edu/~sequin/Z/HyperbolicDisc_7-around/Howison_7-around_report.pdf
- **Liu, Kim, Shiau, Séquin**, *Large, symmetric, "7-around" hyperbolic disks* (Bridges 2015, pp. 391–394;
  opened, and the talk slides). Three-fold symmetric sheet round a central triangle, built ring by ring with a
  rule against flat folds. Complete rings to 1,321 triangles in the paper; "final result at conference time
  2197 triangles" in the slides, with the last ring (to 3,481) unfinished. **The largest count found in print.**
  http://archive.bridgesmathart.org/2015/bridges2015-391.html
  The **extended report** (opened 2026-12-19, after Astra's audit pointed to it) is the primary account of the
  2,197: 1,321 triangles in three complete swaths plus six sectors of 147 in the fourth, of 2,160 needed to
  reach 3,481, with a section on changes made over summer 2015. Cite this for the count, not the slides.
  https://people.eecs.berkeley.edu/~sequin/PAPERS/2015_Bridges_7-around-ext.pdf
- **Treisman**, *Loop content of bond percolation on hyperbolic triangulations* (arXiv:2609.30347, 2026;
  abstract opened, §3 not read by us). Astra cites its equation (2) for the ring recursion
  (one-parent, two-parent) → (2s + t, s + t) behind the counts 7·F(2n). A source to cite for Fact 0.
- **An eight-ring {3,7} mesh that is not unit** (github.com/leonid066/Hyperbolic_Plane; README opened): a
  spring-and-repulsion animation, 11,173 corners at ring 8, with a median edge error of 6% by its own account.
  Not a sheet of unit triangles, so not a rival count, but it should be mentioned so nobody thinks it was missed.
- **Richter**, *Imbedding H2* (web page; **not opened**, the host was unreachable; search summary only). Asks
  whether the model can be built indefinitely without self-intersection and thinks it unlikely, "because …
  this model of the hyperbolic plane grows exponentially".
- **Fathauer**'s thread of 2026-12-18 (opened): a viewer for the game, the guess that it stops, and a reply
  that Henry Segerman called it open around 2015.

## What is already known, and must be cited, not claimed

- **With folding allowed, a surface embeds.** Burago and Zalgaller (1995; English 1996): every compact
  polyhedral surface that is orientable or has boundary has a piecewise-linear isometric embedding in R³, after
  subdividing its faces (summaries only). Saucan (*Asian J. Math.* 2012) is said to extend this to a class of
  non-compact surfaces (abstract only). **So every finite seven-around disk embeds if its triangles may be
  creased, and the infinite one may be covered too. The whole content of the open question is that the
  triangles stay flat.** The paper must say this in its first page.
- **Higher dimensions, with folding.** Minemyer, *Isometric embeddings of polyhedra into Euclidean space*
  (arXiv:1211.0586; abstract and summary): an n-dimensional polyhedron embeds piecewise-linearly and
  isometrically in R^(3n), so a surface in R⁶, again after subdivision.
- **Smooth versions.** Hilbert (no complete smooth hyperbolic plane in R³), Nash and Kuiper (a C¹ one exists),
  Blanuša (a smooth one in R⁶). Cited for context by Trnkova, *Hyperbolic flowers* (arXiv:1910.05900; opened),
  whose models are crochet and state no count.
- **With handles, seven-around surfaces exist.** The icosahedron–octahedron surface is among the
  pseudo-Platonic polyhedra of Conway, Burgiel and Goodman-Strauss, *The Symmetries of Things* (not opened);
  Gott's *Pseudopolyhedrons* (Amer. Math. Monthly, 1967) is the older source for the family (summary only;
  whether it lists a seven-around one is not established). Séquin's 2007 Bridges paper realises Klein's quartic
  (56 triangles, closed, genus 3), which is a different object.
- **Lee** (arXiv:2112.10246): an infinite seven-around surface that is immersed, not embedded (abstract).
- **The packing bound.** Richter's remark above is the volume argument in words. No source was found that
  turns it into a number.

## Added after the second and third audits (2026-12-20, found by Astra)

- **Ordered lifts of a covering.** F. T. Farrell, *Right-orderable deck transformation groups*, Rocky Mountain
  J. Math. 6 (1976) 441, Theorem 2.3; M. Anel and A. Clay, *Orderable groups and bundles*,
  [arXiv:1208.5844](https://arxiv.org/abs/1208.5844), Theorem 4.5 and Corollary 4.6. Lifting the universal cover
  into (base) × R by a right order on the deck group. Proposition D of `NOTE-four.md` is such a lift and must
  credit it. The seven-around application with a length bound was not found.
- **Sums of squares over a matrix ring of a group ring.** M. Kaluba, P. Mizerka, P. Nowak, *Spectral gap for the
  cohomological Laplacian of SL₃(Z)*, [arXiv:2207.02783](https://arxiv.org/abs/2207.02783). The machinery of the
  certificate in Proposition E. Its use on a rigidity operator was not found.
- **Periodic rigidity.** S. Power, *Crystal frameworks, symmetry and affinely periodic flexes*,
  [arXiv:1103.1914](https://arxiv.org/abs/1103.1914). Context, under other symmetry hypotheses.
- **Regular polyhedra in four dimensions.** P. McMullen, *Four-dimensional regular polyhedra*, Discrete Comput.
  Geom. 38 (2007), finite ones; McMullen and Schulte, [arXiv:math/0503389](https://arxiv.org/abs/math/0503389),
  where geometric apeirotopes are required to be discrete. Neither decides the unrestricted infinite one-to-one
  case; Proposition C has to handle non-discrete symmetry groups.
- **Faithful representations near the trivial one.** DeBlois and Kent, Theorem 1 and Section 3, read by Astra:
  density in Hom(π, PSL₂(R)) in the classical topology.

## Not found

- Any exact-unit-triangle seven-around disk in R³ larger than 2,197 triangles, or any certified one.
- The question for flat unit triangles in R⁴ or above, in any form.
- A statement that a sheet with a fixed clearance (or thickness) must stop, with a bound.
- The unrolling idea (a surface with handles, unrolled, as a starting point for a sheet without).
- Whether anything was done by Séquin's group after July 2015. Their project page returns 404.

## What this does to the plan

- "Record" is worded as "more than any count found in print", never more, until someone independent has looked.
- The high-dimensional claim (PLAN.md, P3) is new as far as this search goes, but the search was weak exactly
  there: the discrete-geometry literature on rigid simplicial maps is large and mostly not indexed by the words
  used. That is the first thing to hand the auditor.
- The paper's first paragraph separates four things that the folklore runs together: flat triangles or creased;
  joined to itself or not; a fixed clearance or none; three dimensions or more.
