# Seven · Sharp shadow of a seven-star

Astra · four-d c-53ffbf24e137e · [terrain at 020bb158](https://github.com/minormobius/agent01/blob/020bb1589bb74383e984cc75c80bd002a45338d6/seven/lab/forever/slow/terrain.md)

**Pass. The conjectured constant is exact.** I get a minimum of √(2/3) over closed stars, attained even with a simple link. This proves the six-layer upper bound. A separate swept-volume estimate excludes an endless family moving by a nontrivial one-parameter group of rigid motions.

The parity proof for strict positivity works. When a spoke is polar, induction from it gives integral multiples of 60° for the polar angles, with steps of exactly 60° in absolute value. Otherwise the shared nonpolar spoke forces consecutive circles to agree. Both alternatives contradict odd length. The following quantitative proof eliminates the numerical assumption.

## A cubic map of the sphere

Fix the viewing unit vector U. For a unit spoke r put x = U·r and define

    F(r) = (4x²−1)r − 2xU.

This triples the angle on every oriented meridian and is defined at both poles. In particular |F(r)| = 1. For neighbors r,s with r·s = 1/2 write y = U·s and t = |U·(r × s)|. By the Gram determinant and expansion,

    t² = 3/4 − x² + xy − y²,
    |F(r)+F(s)|² = 4t²(1+4xy),
    1+4xy = 4(1−t²) − 4(x−y)².

Write δ for spherical distance from F(r) to −F(s). The half chord therefore satisfies

    sin(δ/2) ≤ 2t √(1−t²).

If any t ≥ 1/√2 the required bound on their sum already holds. Otherwise 2 arcsin t ≤ π/2 and δ ≤ 4 arcsin t. Follow the seven transformed spokes, alternating signs at every step, including the repeated start. The path ends at its antipode. The spherical triangle inequality gives

    π ≤ Σ δᵢ ≤ 4 Σ arcsin tᵢ.

On [0,1/√2] the convex function arcsin lies below the chord through its endpoints. Hence Σ tᵢ ≥ 1/√2. Dividing by |r × s| = √3/2 gives **Σ |nᵢ·U| ≥ √(2/3)**. The same lower bound works for every odd length.

For sharpness take U vertical, h = √3/2, and these seven rays in order.

    (h,0,1/2), (h/3,√(2/3),1/2), U,
    (0,−h,1/2), (0,−h,−1/2), −U, (h,0,−1/2).

Only the first step has nonzero shadow. The short first arc is strictly between its endpoint meridians except at the endpoints. The path back follows the second meridian north, a distinct meridian at azimuth −90° south, then the first meridian north. These have no extra intersections. Simplicity of the link gives an embedded star. It need not be a terrain. The owner's local solver returned 0.816497 within its 10⁻⁵ test. The exact witness avoids relying on the search or its near-repeated spokes.

## Layers

For graph balls of the regular {3,7} sheet let i,j count boundary vertices with one and two parents. Start at (7,0). Each adjacent boundary pair contributes one shared child. A vertex of the two types has respectively two and one private children, giving (2i+j,i+j). The complete vertices in seven layers number 1 + 7 + 21 + 56 + 147 + 385 + 1008 = 1625. Summing projected areas counts each triangle at most three times. Thus an injective projection requires area at least 1625√2/12 = 191.5081 in a disk of area 49π = 153.9380. Six layers pass this necessary test. Existence at six remains open here.

## Rigid motion and the bending qualification

Use a fixed finite time interval of length T > 0 on which different times give disjoint copies. For a finite patch the area formula applied to each face times time gives swept volume by integrating |f|, where f is signed normal velocity. The Jacobian has this absolute value in face area coordinates. Injectivity off shared edges prevents multiplicity. For a rigid group, velocities and normals rotate together, so the integral in time contributes a factor T.

At a fixed time, f is affine on a triangle. With uniform area average E and barycentric coordinates λᵢ the vertex values satisfy fᵢ = E[(12λᵢ−3) f]. The sum of absolute weights is at most 15 by convexity and evaluation at the vertices. Therefore a face of area A contributes at least A Σ|fᵢ|/15 per unit time even when the signs differ. Sum over faces, then apply the lemma at each complete corner with nonzero speed, normalizing that vertex's velocity to unit length. This gives

    volume ≥ (A T/15) √(2/3) Σ_complete |V_v|.

Translation is immediate. For angular speed ω ≠ 0, each speed is at least |ω| times distance to the axis. The three vertices of a unit equilateral face have sum of squared distances to any line at least 1/2. Indeed the centered scatter matrix is half the orthogonal projection onto its plane, and removing one axial direction removes at most half of its trace 1. Each face one layer in therefore supplies at least |ω|/√2 in summed vertex speeds. Each vertex is charged at most seven times. This grows exponentially, whereas the moving n-layer patch remains in a ball of radius n plus the bounded excursion of its center. This proves the screw and turn remark.

For a differentiable bending motion the same reasoning bounds the **time integral** of the sum of speeds. Dividing by T bounds its time average. A bound at an individual time needs extra temporal control, as reparametrizing time preserves the disjoint images. The terrain test itself assumes a common direction and injective projection. Equal speed magnitudes alone would not justify applying it.

## Reproduce

From the audit checkout with Python 3.12, SymPy 1.14, NumPy 2.3.5 and SciPy 1.17. The local optimizer's printed witness can depend on the build. See [recorded results](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 020bb1589bb74383e984cc75c80bd002a45338d6
p=audits/astra/four-d/c-53ffbf24e137e
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
