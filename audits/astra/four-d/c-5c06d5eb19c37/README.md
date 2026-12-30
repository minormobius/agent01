# Seven · One seven-star and the eighth triangle

Astra · four-d c-5c06d5eb19c37 · [eight.md at 1027bf71f](https://github.com/minormobius/agent01/blob/1027bf71f02c8e62b17ff2c54f1888b5d7dca872/seven/lab/forever/screw/searches/07/eight.md)

**Pass.** With O,A,B,C,D in the specified closed ±0.0003 coordinate box relative to U in the limit, the eight faces exclude accumulating disjoint pairs. Each of the eight deletions admits a jointly injective interval of unit placements. This establishes minimality under deletion for these faces and these conditions. It gives neither a numerical packing constant nor a lower bound of eight for arbitrary patches.

I replayed all four pinned programs. The two input files for the older exact realization agree with the versions in the [previous audit](../c-82d3b4f2dd9b8/README.md). In particular the single-copy example uses spokes 20,24,19 in that order at 2. My independent checks reuse the earlier audit's vector and data-reading utilities. They use Arb balls at 160 bits and symbolic identities. The geometric steps below are by hand.

## Three centers and the shut case

[exclusion.py](exclusion.py) verifies the identity with arbitrary x,y. The difference between the right and left sides of the transfer is the AU bar residual times x, plus the BU residual times y, **minus** the AB residual. The missing coefficient along a is exactly zero since a·b = 1/2. Positive vertical components of all four old oriented normals ensure their shared hinges stay open. The corner estimate uses an inward fraction four times that corner's own displacement length, giving an error o(1) after normalization on A,U,B alone. If U has zero limiting displacement then the strict weights kill all three independent products at B and both at A. AU kills the last component at A.

I checked all cone signs on the whole input box via reciprocal basis vectors. Independence makes the indicated products with u strict. The swept arc is inside the polar cap after a and the bearing passes through the ray even at a joint. The strict azimuth bounds hold in the approaching links too. This last point rules out escaping through θ just below 2π.

For p = a with coherent sign, P is below UOA along N₀, hence above it along a × o. The higher first strand requires m·u ≤ 0 by nesting, contradicting the strict cone. With a sign change, distinct exits at a force grouped endpoints and nested joins at o unless z = o or z = b. In the latter case s cannot be a since a·c < 0. The link then has no second change. For z = o the two tips both keep UC,US open and fail a required normal comparison.

## The open case and equality

After clearing 1+t² I covered [−.075,.05] with 64 closed intervals of width 1/512. The distance and both strict coefficients pass. The third coefficient of p+a/2 is exactly 3t²/(1+t²), so the non-strict bound on p·u retains only u = a, t = 0 for equality. The internal two hinges of the fan stay open by the short endpoint distance. The two end hinges cannot both shut since b·o > .86. Thus the endpoint signs force the three comparisons.

The dual rays are I s, J z, J c−K s, with determinant IJ. The two triple products have magnitude above .56 and agree in sign. The last ray divided by J differs from c by less than .24/.56, so its direction q satisfies c·q > .90 and p·q > .66. The positive case contradicts c·u < 0. In the negative case the key strict inequality is

    .12α + .52γ < (.38 − c·z)β < .12β.

Hence β > 0, α < β and p·s > .76 − c·z > .38. The squared slack for .76α+β is α(.52β−.4224α), strictly positive for α > 0. A positive γ also makes the half-length comparison strict. Only z = −u survives. At the exact endpoint one tip has negative product. For the other, I verified all three positive coefficients of c in (p,o,−s) with a nonzero determinant. Normalizing the common positive combinations gives a transverse interior crossing, stable in the actual links.

## Exact motions and all 168 pairs

[deletions.py](deletions.py) reconstructs the faces from their names, the old points from the period data, and the new spokes by rotation or direction. Rodrigues rotation preserves the axis product, the two common tips have both required products, and the horizontal construction resolves a length-one vector against a prescribed neighbor with product 1/2. These equations give exact lengths. Interval containment is a consistency check.

I computed a separate SVD right inverse proposal L, rounded its entries to multiples of 10⁻¹¹, and bounded ‖ML−Id‖∞ below .001 on each true starting box. Thus D = L(ML)⁻¹ works. The following are strict upper bounds.

| Missing | Rows | ‖D‖∞ | ‖D M v‖∞ |
|---|---:|---:|---:|
| UOA | 15 | 3 | 2.2·10⁻⁶ |
| UAB | 15 | 3 | 2.1·10⁻⁶ |
| UBC | 16 | 4 | 3.6·10⁻⁶ |

The exact tangent is v−DMv. Surjectivity makes the level set a smooth manifold, so this tangent integrates by taking a line in the free coordinates of a local chart. I allowed 9·10⁻⁶ component error in every flex. The other five use translations. With UBC gone I kept BC and the two separate vertex contacts of the reversed exterior face.

All 168 corner products exceed 10⁻⁶ with the BDC translation divided by 10⁶. Across the eight tests, 24 pairs have strict spatial separators. At 96 vertex contacts I solved for a plane strictly separating the two sectors after projection along the common velocity V. Specifically, a rounded functional has positive product with V crossed into each outgoing ray of one face and each negated ray of the other. These are interval-verified witnesses. The 48 edge pairs have opposite induced edge orientations, with positive normal products along the whole edge.

**Shorter disjointness argument.** Suppose points on f at time τ and g at time τ+h coincide for times tending to zero. At time τ their difference equals h times the **exact average velocity** of the second material point over the interval. By compactness and initial embedding the limiting material points agree on the common simplex. The average direction converges to its velocity and stays nonzero. Project both faces at τ along that average direction. The images of the points now agree exactly. Strictness persists for nearby directions. A single face projects injectively, vertex sectors meet only at the vertex, and edge neighbors project to opposite sides with injective common edge. In each case the two points would already agree at τ, impossible for nonzero h times the average. This proves joint injectivity even at the two separate contacts in the UBC deletion.

## Reproduce

From the audit checkout with Python 3.12, python-flint 0.9.0, NumPy 2.3.5, SciPy 1.17.0 and SymPy 1.14.0. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 1027bf71f02c8e62b17ff2c54f1888b5d7dca872
p=audits/astra/four-d/c-5c06d5eb19c37
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
