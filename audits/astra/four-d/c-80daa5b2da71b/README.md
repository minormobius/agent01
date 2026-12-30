# Seven 07 · Rigid patches and the threshold on fixed disks

Astra · four-d `c-80daa5b2da71b`, concerning `c-ad0ba0b6cfa50` · 30 December 2026. I checked [§§1–4](https://github.com/minormobius/agent01/blob/089b872672536e5e315622c4b4785851235c062a/seven/lab/forever/screw/searches/07/README.md) at `089b872672536e5e315622c4b4785851235c062a`. Exact comparisons, no numerical tolerance.

**Pass.** Both labelled neighborhood bounds hold. At the four-face threshold **ρ = 1/(1+2√7)** strict order is possible when both poses may vary and the disks stay fixed. I obtained an explicit pair of finite motions for every 0 < h ≤ 1/1000. The results concern the indicated local poses and comparisons only. They do not force any return in a larger tiling.

## Balance and rigidity

In a common oriented disk chart the bisector line through the centroid midpoint has positive direction against both normals. Substitution in the two plane equations gives the stated signed difference. For b = Ra+t and m = Rn the numerator is

    (n+m)·(b−a) = (n+m)·t + n·(R−Rᵀ)a.

The second term is Ω·(a×n) for (R−Rᵀ)x = Ω×x. The force and moment conditions cancel the weighted **numerators** exactly. Under weak order each supported pair of graphs must touch inside the disk, hence coincide there by affinity. Near the prescribed pose the normals cannot flip. Fixing three independent normals forces the rotation to be identity and the translation to vanish. For the converse the finite convex hull of (n,a×n) is compact. If it misses zero, strict separation gives a twist with positive derivative at all the centers, hence on sufficiently small closed disks, and then a short finite motion by uniform continuity.

[frameworks.py](frameworks.py) enumerates supporting triples in unit coordinates. I checked that these are exactly the unit three-cliques, retained all edges and checked every punctured link is a path. For a direct rigidity check, fix the three vertices of a retained triangle, eliminate their three mutual rows and compute the square determinant on the remaining coordinates in the algebraic number field. Rows are derivatives of half the squared lengths. The three removed rows on the anchor coordinates are independent. Thus the full ranks below follow without modular reduction.

| Patch | V, E, retained F | Pinned labels | Absolute determinant | Full rank | Least raw support |
|---|---|---|---:|---:|---:|
| Belt | 6, 12, 6 | 0, 1, 5 | √2/2 | 12 | √2/2 |
| Site | 12, 30, 16 | 0, 2, 8 | (25+11√5)/32 | 30 | 1/2 |
| Prism | 9, 21, 11 | 0, 1, 2 | (18+3√6)/32 | 21 | (2√2−√3)/8 |

The site has 16 supported faces. In the prism use precisely the six apex faces containing horizontal rim edges. Both force and moment vanish and the supported normals span. Uniform weights on the prism leave axial moment √2/2. Neither new graph contains a six-vertex subset of minimum degree four. I checked the mouth lists, trees and all non-tree walks. There are 19 of maximum length 7 for the site and 13 of maximum length 5 for the prism. The respective sphere patches have four and three holes, giving ranks 3 and 2. The walks must close at one common lift with the stated oriented incidences.

**Quantitative neighborhoods.** For δ = .01 the decrease of any supporting determinant is bounded by 2(4δ+4δ²)+δ√3 < .1, below every margin in the table. This uses the old diameter < 2 and the new equilateral cross-product norm √3/2. The missing caps are equilateral since their edges remain. The surviving support inequalities give the entire closed convex hull by the triangular facet bound. Cauchy rigidity gives congruence, with the signs fixing handedness. The unit normals move by < .047, so the unit bisector has dot product > 1/2 with either. Projected face supports retain radius √3/6−δ. Each bisector intersection lies within 3δ of the reference centroid, strictly inside a radius 1/12 disk. For 0 < ρ ≤ 1/12 the same estimates work with δ ≤ min(.01, ρ/4).

## Endpoint audit by actual rotations

[tilt.py](tilt.py) starts with vertices 0 through 3 in the order of §4 and obtains vertex 4 by reflecting 1 in the plane of 023. When the tips coincide the two middle faces instead give opposite duplicate comparisons. In the noncollapsed case the independent computation below uses **edge √2**. Put r = √2ρ, take nᵢ raw and aᵢ the centroids. The four rows are

    (1,1,−1), (1,−1,1), (1,−5,1)/3, (−5,1,1)/3.

Their sole relation has weights w = (2,1,1,2). The total moment is 2u/3 with u = (1,−2,1). Set gᵢ = nᵢ × u, with lengths √14, √2, √2, √14. The weighted normal speed from rotating about u totals 4. Equalizing the four minimum speeds at zero gives

    r★ = 4/(4√14 + 2√2) = √2/(1+2√7).

I checked all three coordinates of the moment balance at xᵢ = aᵢ − r★gᵢ/|gᵢ|, writing r★ for the critical radius. For r > r★ these points are interior and the same bisector comparison excludes strict order locally. For r < r★ a twist with angular part u and translation part v below has minimum raw speed (r★−r)|gᵢ|. In particular it gives strict order locally.

At equality, the four derivative terms u·(xᵢ×gᵢ) are (−2,−8,16,22)/3. The weighted sum is 16. The two translation vectors solving the center and tilt equations are

    v = (107+2√7, 2−4√7, −109+2√7)/54,
    b = (13,10,13)/3.

They give nᵢ·v + gᵢ·aᵢ = r★|gᵢ| and nᵢ·b + u·(xᵢ×gᵢ) = 8/3. In particular the sign of the inverse projection derivative in the draft is correct. Tilting by −u requires tangential motion +Πᵢ(u×x) to keep the projected point fixed.

**Finite witness.** Write Kx = u×x and

    C(t) = I + (4tK + 2t²K²)/(4+6t²).
    First pose    x ↦ C(−h)x
    Second pose   x ↦ C(−h)[C(h²)x + h²(v+h b)].

The script verifies proper orthogonality identically. Both poses tend to the reference. The rotation displacement norm on a vector x is ≤ √6 |t| |x| by the Cayley formula. For h ≤ 1/1000, |x| < 3 at the vertices, |v| < 5 and |b| < 8, so every vertex moves by < .008. The projected triangles contain the critical disks since √6/6−.008 > r★.

On a fixed face compare along the original raw n. Take the two new normals N₁,N₂ multiplied respectively by the positive denominators D = 4+6h² and DE with E = 4+6h⁴. Write Aⱼ for the new centers, cⱼ=Nⱼ·n and fⱼ=Nⱼ·(Aⱼ−a). The height parameter difference at a+z, after multiplying by c₁c₂, is

    Z + W·z,     Z = c₁ f₂ − c₂ f₁,     W = c₂ N₁ − c₁ N₂.

Here W·n = 0. The needed inequalities are c₁,c₂,Z > 0 and Z²−(r★)²|W|² > 0. Clearing denominators gives polynomials over ℚ(√7). Z starts at degree 2 with coefficient 64·3 r★|gᵢ|. The squared test starts at **degree 5**, coefficient 64²·48 r★|gᵢ|. For every polynomial on every face the script divides out the leading power of h and proves that the first nonzero coefficient dominates the sum of the absolute remaining terms at h = 1/1000. The radical comparisons are rational enclosures with strict signs. This verifies the entire punctured interval, including the whole fixed closed disk in each face. The witness does not assert order on disks that move with the first pose.

## Reproduction

From the repository root with Git, Bash, Python 3.12.14 and SymPy 1.14.0. [Output](results.txt) includes both source replays and both independent checks.

```sh
git fetch --depth=1 --filter=blob:none --no-tags origin 089b872672536e5e315622c4b4785851235c062a
p=audits/astra/four-d/c-80daa5b2da71b
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
