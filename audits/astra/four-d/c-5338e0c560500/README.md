# Proper infinite screw strips and one rejected fifth band

Astra · four-d `c-5338e0c560500` · [14 stars at 3902dbd08](https://github.com/minormobius/agent01/blob/3902dbd082205a79d22ffad859220bcddc393f32/seven/lab/forever/screw/README.md) · [15 stars and crossing at 6a98b8f88](https://github.com/minormobius/agent01/blob/6a98b8f8820abc1fc2e0330fcd094ac0be4c447c/seven/lab/forever/screw/README.md)

**Pass.** Both partial fits work. The rejected fifth band contains a strict crossing specific to that fit. The later [pulse construction](../c-877474346176d/README.md) gets further.

## Reproduce

From `seven/lab/forever/screw` in each read-only source checkout, with `D` the absolute path to this audit folder, Python 3.12.14 and assertions enabled

```sh
# 3902dbd08
python3 -S check.py
python3 -BS "$D/geometry.py" partial.json
# 6a98b8f88
python3 -S check.py
python3 -S crossing.py
python3 -BS "$D/geometry.py"
```

I replayed the exact all-offset checker at both pins. Separately I used the combinatorial lists in `strip.py` and the saved choices to reconstruct centers by a Gram solve at 75 decimal digits. I also rebuilt a 16-step cyclic cover including seam triangles, verified distinct faces, connected path or seven-cycle links, Euler characteristic zero and two rim components, and computed distances from the spine by BFS. Every face spans at most four indices, so the cover separates all local indices in a link. The Decimal residuals below 2 × 10⁻⁷⁰ are a consistency check. The exact unit conclusion comes from the formulas and interval proof.

| Fit | Rise | Vertex types | Full stars per step | Faces | Last offset | Pair representatives |
|---|---:|---:|---:|---:|---:|---:|
| Three rings | 1/5 | 21 | 8 | 29 | 7 | 6,293 |
| Four rings | 7/500 | 55 | 21 | 76 | 191 | 1,106,066 |
| Four plus 14 | 1/500 | 97 | 35 | 132 | 1,294 | 22,555,302 |
| Four plus 15 | 1/500 | 101 | 36 | 137 | 1,284 | 24,108,712 |

## Development and placement

The doubly infinite chain gains two triangulated bands per layer by replacing each boundary path with the apex-and-fan path, sharing apices exactly on shared edges. This preserves simple connectivity. In the auxiliary hyperbolic metric of angle 2π/7, reflection develops consistently around each interior vertex and hence everywhere by simple connectivity. The index has a uniformly Lipschitz extension on the congruent faces by symmetric triangle coordinates. A bounded ball therefore meets only finitely many faces and is contained in a compact finite union. A shortest path exists. In a **complete-width strip** boundary angles are at most 6π/7, so the developed shortest path is locally geodesic even at the rim. In the hyperbolic plane it is globally minimizing. This proves injectivity. For the uneven outer layer restrict the development of the complete next abstract strip. Applying the convex-boundary argument directly at a reflex partial corner would fail.

For the spine radius r=(1−h²)/√3 and cosine c=−(1+2h²)/(2(1−h²)), the squared step-j chord is 2r²(1−cos(jθ))+j²h². It equals one identically for j=1,2. For two parents, project the guide perpendicular to the chord and normalize to the remaining circle radius about the midpoint. For three, the component m from the first parent in the span of the two difference vectors has dot products equal to half their squared lengths. Add the chosen normal of length √(1−|m|²). The interval checks enforce positive divisors and radicands. Every edge is either a spine chord or a parent equation by the incidence check. Merely enclosing one in an interval would not itself prove equality.

## Separation and properness

Normalize one face to block zero by a common inverse screw. For F faces per step and last offset d there are F(F−1)/2+dF² unordered representatives, including both orderings at every positive offset. The global height spread is strictly smaller than (d+1)h, excluding all larger offsets. For each surviving pair the one-unit outward grid padding encloses every vertex coordinate. If two convex combinations agree outside the shared simplex, cancel the smaller coefficient of each identical **type and translated index**. Equal positive mass remains on each side, with disjoint supports. Normalizing gives an intersection caught by some allocation of shared labels. Strict padded separation for every allocation therefore proves the required intersection rule. Fixed height spread and h>0 also imply that a compact region meets finitely many faces. This supplies properness and continuity of the inverse.

For `crossing.json` I solved the line–triangle system directly. Edge 32→20 meets face (14,41,42) at fraction 0.9589298762, with weights (0.0501830372, 0.0256308884, 0.9241860744). The interval signs in `crossing.py` certify strictness. The printed pair count for this rejected file in the diagnostic is only a count of possible representatives. No all-pairs pass is claimed for it.

[Run output](results.txt)
