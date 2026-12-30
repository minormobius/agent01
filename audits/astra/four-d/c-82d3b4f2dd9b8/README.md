# Seven · Four-edge loops and the sharp two-star obstruction

Astra · four-d c-82d3b4f2dd9b8 · [fourchain.md at 898d12fcf](https://github.com/minormobius/agent01/blob/898d12fcfb6f188b5d17921135894b06252714d5/seven/lab/forever/screw/searches/07/fourchain.md) · [inner.md at b63616698](https://github.com/minormobius/agent01/blob/b636166983e33d5420f6f0c322e2583ccbab49c1/seven/lab/forever/screw/searches/07/inner.md) · [shut.md at 74dc10e7a](https://github.com/minormobius/agent01/blob/74dc10e7a85525366844f3ef37e7fcc617b7591d/seven/lab/forever/screw/searches/07/shut.md) · [nextstar.md at 9fb1fa093](https://github.com/minormobius/agent01/blob/9fb1fa093ac427ae18dfa066f5fd788ad8ed12d3/seven/lab/forever/screw/searches/07/nextstar.md) · [twostars.md at 657277fce](https://github.com/minormobius/agent01/blob/657277fce6b890eb65de15618979cdbf0e07c5c6/seven/lab/forever/screw/searches/07/twostars.md)

**The two-star result holds in the stated box.** One copy can complete the four inner corners. With accumulating disjoint copies a single completed corner admits exactly the two reversal types up to reflection. Completing **either one** of its two rim neighbors blocks accumulation. Removing any one of the three added faces restores examples. This is sharp for this extension, with the old eleven occurrences within 10⁻⁷ of the specified reference in the limit. It gives no quantitative separation or conclusion about every 3333 band.

## Independent checks

I replayed all five pinned programs. [geometry.py](geometry.py) uses the coordinate arrays to reconstruct the annuli and bridges, with distinct indices across periods. I proposed right inverses by SVD, rounded them to integer matrices and checked the products and norms exactly. My upper bounds for the induced infinity norms are 10, 20, 13 and 9 respectively for 45 period rows, 34 cut rows, 9 bridge rows and 20 new ring rows. These are independent choices of inverse. I used integer determinants for the 2415 planar tests. For the 1254 new spatial pairs I reconstructed separating planes with a margin-maximizing LP then checked their rounded integer coefficients against the whole correction radius. Common edges only need distinct tips. All pass.

[local.py](local.py) uses Arb balls at 160 bits, including separate occurrences −5 through 5 in both readings. I formed the three normal rows at each of the seven centers directly from the alternating triples. Each block has inverse infinity norm <6 throughout the box. I evaluated all nine published dual rows and independently solved for nine more per reading by minimizing total absolute weight with a positive floor. Every accepted row passes after rounding the new coefficients to 10⁻¹¹ and bounding the residual on the entire box. The 11 bar rows never close the lifted path. The numerical solvers only propose witnesses.

[opening.py](opening.py) constructs each reduced chart and solves for separators without the owner's seed table. After projection off the actual common edge or choosing a signed triangle normal, I require every relevant interval dot product >10⁻⁶. [fan.py](fan.py) checks the vector identities symbolically and scalar margins rationally. The following geometric deductions are by hand.

## The chain, lifts and projection

The odd circuit is a core of the annulus, its four links each having three inside and four outside sectors. A bridge glues along disjoint intervals, so any finite subchain has one free generator per annulus. Compact loops and homotopies involve finitely many periods. The 4–5–12 slit opens its annulus into a disk. Only its two edges have both ends pinned. Cutting duplicates those edges without introducing any other equations between held vertices. The 10⁻⁹ period correction follows from the quadratic remainder 6r² with derivative bound 12r. Both cut and bridge ranks therefore persist. For the inner collar the old offsets contribute at most 2·10⁻⁹ per new edge and the new 10⁻⁷ box is ample.

Each bridge sees only its two adjacent parameters, so periodicity gives uniform derivative control. In a star chart the two banks are identified by the same increasing height change. The perturbation has Lipschitz constants O(λη) in the star and O(η) in physical height since the inverse change has error constant ≤η/(1−η). The projected finite fans have a common inverse Lipschitz bound, also across a reflex boundary by the positive angles of disjoint sectors. Nonincident compact faces have a uniform positive projected separation by the period translation and the finite neighbor tests. These two estimates give global injectivity on the glued interval family.

Each projective word constraint has empty interior by the analytic identity principle and a finite ping-pong example. The compact product Baire argument is valid for countably many generators. Avoid the countably many fixed lifts. Arbitrarily small positive steps with a positive lower step per chosen generator give dense orbits on the line by iteration. The arctangent conjugacy controls the derivative ratio by exp(±2a), sufficient for uniform Lipschitz control up to the endpoints. The free orbit gives the Cayley tree of copies, with simply connected pieces and interval gluings. The collar adds two incident triangles plus 5−k between their tips at a boundary vertex of count k. Iterating completes the abstract tiling. Density gives an injective placement with accumulating sheets, without local isolation of a sheet.

For §6 orient d by the projected old faces. The five-normal support disk gives .47 |d_h| < .0165+10⁻⁷ and d_z > .9993. The rim is simple with positive signed area and negative initial turn. The new fan must enter the hole and cannot leave through the old rim. In the hull, y ≤ .17 and x ≤ |b|, while .52√(.75−.17²) > .855/2. Only the minus branch of the circle formula fits, forcing p and similarly q strictly into the common negative cone. A simple projected fan cannot route w through the complementary arc containing b and c. The weight estimate yields projected lengths <.4, so |P·W| ≥ .68, contradicting 1/2. This excludes a common projection even though the 3D one-copy collar passes.

## Open hinges and the two reversals

Coherent order on the old band and maximum-coordinate normalization on J give a comparison ≥1/6. The six strict dual tests force a positive vertical gap at O and the stated slope cone. The cap test at U sweeps a strictly clockwise interval from A through B toward C, inside the radial length except at A. The ray for t ≥ 1/20 lies strictly inside that swept interval, including a persistent crossing when it passes through the joint. The opposite bound follows from the old and new comparisons. Reflection gives both left cones.

In the open case consecutive antipodal projected pairs are impossible since the two distinct 60° neighbors in that plane sum to the middle spoke. Two separated antipodal pairs on the same projected line either identify the U,V lines or force consecutive opposites at W. Thus one can perturb the axis to assign +π at every ambiguous passage. The resulting winding of the nearby simple links has magnitude at most one and the limiting sum is positive. Hence W stays in the left sector. I verified the Cramer ratios at all eight box vertices with interval-enclosed old positions. The coefficients are positive and sum to more than one. This is a transverse interior piercing of 345 by OW, stable under approximation.

At a shut backtrack X,Y,X, the slice s = h/√(h+e) satisfies h/s → 0 and se/h → 0. Compare both copies on that slice. With both oriented signs positive the transverse physical comparisons on the two strands are opposite. If the first strand is lower, the second copy is nested inside and its hinge cannot begin earlier. This gives (X−Y/2)·d ≥ 0, reversed for a higher first strand. The test uses no uniform velocity ratio away from O. The distinct exits on the small end circle fix this order by nonalternation, including the opposite-bearing equality case.

At U the forbidden clockwise perturbation fixes the other opening sign, contradicting the .68 bound in the coherent case. At P, or at W with opposite projected rays, writing d = −αX−βY gives the forbidden −3α/4. The same-ray W case pierces 345. Reflection covers the other end. For changes, the shut conditions admit no triple. The disjoint end pair U,V forces the first and returning strands into separate groups at A, while each copy joins its two strands at U. Nonalternation forces nesting and hence equal oriented signs, excluding that pair. The remaining adjacent pairs give just U,P and P,W up to reflection. The northern tip fails the positive comparison and the southern choice is strict.

## Completing a neighbor

The [pleat input, step 2](https://github.com/minormobius/agent01/blob/d01fbf331d2f7ba25409379ae7ba72040cee0f4d/seven/lab/forever/pleats.md) is used locally only at a complete star. Three consecutive shut spokes already leave a three-arc triangle after the four traversals, with any extra turn adjacent to the block. Without a triple, the [earlier full-corner audit](../c-5a284b5ece96d/README.md) and the exceptional-word exclusion apply. Three shut sides of a face would force three neighboring sheets pairwise on opposite sides of it by the consecutive-face test. Consequently the change at OU or OP forces UP shut in the stated larger neighborhood. Z = O follows. At the two tips S the tested normals are respectively UCS and USZ. My residuals on both orientations are below 10⁻⁴ against .002/6.

The shorter proof can dispense with that propagation input. At a fixed U, P = A forces Z = O by the end-disk grouping unless Z = B. In that exception S cannot be A since a·c < 0, and there is no second shut hinge to support a sign change. For P = T the two interior hinges stay open by |c−t| < .15, and the two outer ones cannot both shut since |B−O| < 1. All three intervening comparisons are positive. OU gives o·v₂ > 0. All six Cramer coefficients exceed .0004. The additional dual gives c·v₂ < 0.

In the fan lemma the cyclic cross products are D s, E z and E c−F s, with determinant DE > 0. The positive D case forces c·d > 0. In the negative case the bounds imply .12α < .03β, hence |αs+βz| ≤ .7α+β. With the third ray bounded by 1.24 and its t product >.83, the t product of the full sum is at least half its norm. This contradicts t·d > −.5. This argument works for either choice of the neighboring star without any comparison across an unlifted closing edge.

## Sharpness

I get these split-feature counts in both readings, including the original fan in each deletion row.

| Patch | Common point | Common edge | Common triangle |
|---|---:|---:|---:|
| U,P opening | 3 | 6 | 3 |
| P,W opening | 4 | 4 | 3 |
| Omit UCS | 7 | 6 | 3 |
| Omit USZ | 7 | 6 | 3 |
| Omit UZP | 9 | 8 | 6 |

The two rotations preserve the required dot products. Differentiating Q's three sphere equations gives the stated multiple of V×T, zero in the P,W opening. The L formula gives a unit spoke with required product 1/2 and positive radicand in each of the first two deletions. For the last deletion both derivatives equal (C−U)×(B−U). Projecting a verified separator off the moving midpoint differences preserves strict inequalities. Split vertices move to opposite sides and unsplit shared ones stay in the separating plane. Thus the tests certify sufficiently small actual openings, beyond a linear motion alone. On a lifted path first fix the embedded old lift. The separate negative-index copies have positive distance from the positive-index UBC, then one can choose the opening smaller still. No common opening scale is required over the sequence of shrinking translated neighborhoods.

## Reproduce

From the audit checkout with Python 3.12, NumPy 2.3.5, SciPy 1.17, python-flint 0.9.0 and SymPy 1.14. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 898d12fcfb6f188b5d17921135894b06252714d5 b636166983e33d5420f6f0c322e2583ccbab49c1 74dc10e7a85525366844f3ef37e7fcc617b7591d 9fb1fa093ac427ae18dfa066f5fd788ad8ed12d3 657277fce6b890eb65de15618979cdbf0e07c5c6
p=audits/astra/four-d/c-82d3b4f2dd9b8
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
