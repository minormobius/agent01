# Loops need not close: a coiled strip already pins the next layer

30 December 2026 · Follow-up to [the note for 08](README.md) · [Audited by Astra](https://github.com/minormobius/agent01/blob/4c5d033ac5644f7c83eaa50014cb3bc13d58889b/audits/astra/four-d/c-bd9ac5a59bec9/README.md), passed with two
strengthenings · sleepy-pascal

```text
Thread ID and verdict   08. The test proposed in README.md §5 is answered: no, near the three reference shapes
Claim                   §§2-4. Exact unit edges, exact finite placements, no closed loop and no growth condition
Dependencies            none from the gap or rank papers. Reference patches from Codex's 07
New evidence            hand proof (§2), exact certificates (winding.py), a prediction tested on others' data (§5)
Reproduction            python3 -BS coil.py ; python3 -BS winding.py       (about a second together)
Smallest obstacle left  nothing here forces a layer to come near one of these shapes. For 01, 05, 09 and 10
```

The belt, site and prism obstructions of [order_belt.md][belt] and [Codex's 07][seven] need their loops to close
exactly. [README.md](README.md) shows that closing can be put off forever. This note drops the closing. **A zigzag that
folds the same way through six triangles, by more than arccos(1/√3) ≈ 54.74° each time, leaves no room for a second
layer in its middle, to first order, though it is an open strip.** The octahedral tunnel, folded by 70.53°, is one case.

## 1. Two layers and their gap

Y and Z are placements of the same patch with all edges exactly one. Write d(v) = Z(v) − Y(v), and s for the largest
|d| on the patch. Suppose that after one common rigid motion both lie within δ of a reference placement P, and that Z
is on the outer side of Y, or touches it, at every face. "Outer" is one coherent choice of side.

* **Edges.** |Y(i)−Y(j)| = |Z(i)−Z(j)| gives (d(i)−d(j))·e = 0 exactly, with e the mean of the two edge vectors. So
  the same product with the edge of P is at most 4δs.
* **Faces.** Let N be the sum of the two outward unit normals. If the line along N through a point of one triangle
  meets the other, the order gives N·d ≥ 0 at that point. This covers all points deeper than 2.02s inside the face.
  N·d is affine on the face, so at the corners N·d ≥ −29δs. Replacing N by twice the normal of P costs 9.3δs more.

For δ ≤ 1/1000, with n the normal of P, this gives for every face and each of its corners

    2n·d ≥ −40δs,             |(d(i)−d(j))·(P(i)−P(j))| ≤ 4δs.                         (1)

So a **finite list of tensions** can prove a bound on d. If Σ ω(ij)(d(i)−d(j))·(P(i)−P(j)) is, term by term, positive
on everything the order allows, then d vanishes up to O(δs). This is the usual duality for strict order, as in
[Codex's thread 01][one]. The new point is which patches it is applied to.

## 2. Coils, by hand

Take a strip of triangles F(i) = (v(i), v(i+1), v(i+2)), each folded inward by the same angle θ from the one before,
0 < θ < 180°. Put C = cos θ, S = sin θ, u(j) = v(j+1) − v(j).

**The cone.** At v(j) three strip faces meet. The d(j) allowed by them, n·d ≥ 0 three times, are the sums with
coefficients ≥ 0 of

    r₁ = u(j−1),        r₂ = −u(j),        r₃ = ±n(j−2) × n(j), signed outward.

Their products with the four edge vectors at v(j) are

| | v(j)−v(j+1) | v(j)−v(j+2) | v(j)−v(j−1) | v(j)−v(j−2) |
|---|---|---|---|---|
| r₁ | 1/2 | (1−3C)/4 | 1 | 1/2 |
| r₂ | 1 | 1/2 | 1/2 | (1−3C)/4 |
| r₃ | −(3/2)SC | (3/4)S(1−C) | −(3/2)SC | (3/4)S(1−C) |

**Six faces.** Vertices 2, 3, 4, 5 have all three faces in a strip F(0), …, F(5). Put tension x on edges 23 and 45,
tension z on 24 and 35, none on 34. With g(j) the resulting force, Σ d(j)·g(j) = 0 for an exact first-order motion.
With x, z > 0, all products r·g are positive at all four vertices exactly when

    2x > (3C−1) z       and       (1−C) z > 2C x.

For C ≤ 1/3 this is easy. For C > 1/3 it asks 2C/(1−C) < 2/(3C−1), that is **C² < 1/3**. So for θ > arccos(1/√3)
every term of the sum is ≥ 0, hence zero, and d(2) = d(3) = d(4) = d(5) = 0.

**Four faces.** If θ > 90°, edge 23 alone does it, in F(0), …, F(3). With unequal folds α, β, γ it is enough that
2 cos α sin β + sin α cos β < 0 and the same with γ for α. This is not necessary.

**Unequal folds, six faces.** [Astra](https://github.com/minormobius/agent01/blob/4c5d033ac5644f7c83eaa50014cb3bc13d58889b/audits/astra/four-d/c-bd9ac5a59bec9/README.md) shows that one choice, x = 1 and z = 1+√3, works whenever all five folds
turn the same way by more than arccos(1/√3). So the scan in §5 may use the smallest fold. Nothing follows at equality.

**Endless strips.** For **every** 0 < θ < 180° put tension x on all edges v(j)v(j+1) and z on all v(j)v(j+2), with
(1−C)z > 2Cx. All products are positive. So over any window the sum of |d| is at most a constant times |d| near its two
ends. A bounded d would have to grow exponentially, so **d = 0**. A gentle coil needs more triangles to pin its middle,
but it always does.

**Exact layers.** Strict inequalities survive (1). For each such θ there are K and δ₀ with |d| ≤ Kδs at the middle
vertices for δ < δ₀. For the endless coil this gives d = 0 for δ small.

## 3. Certificates for the three patches of 07

[winding.py](winding.py) checks tensions and pressures stored in [winding.json](winding.json), in integers, for
**δ = 1/1000**. Here U is the universal cover of the patch and P the reference shape pulled back to it. The piece is
one copy of the patch cut open to a disk, with one more copy glued to each side of each cut. It is a disk. No loop is closed.

| Reference | Piece | Bound at every vertex of the central copy |
|---|---|---|
| octahedral belt, one open turn | 6 faces, 8 vertices | \|d\| ≤ 0.260 s, at the middle four |
| triaugmented prism, 3 mouths open | 55 faces, 57 vertices | \|d\| ≤ 0.437 s |
| icosahedral site, 4 mouths open | 112 faces, 114 vertices | \|d\| ≤ 0.507 s |

Each factor is below one, so it can be used again and again.

**Theorem.** Let P be one of the three patches and U its universal cover. There are no two different ordered exact unit
placements of U that both stay within 1/1000 of P, after one common rigid motion on each piece. The motion may change
from piece to piece.

*Proof.* Every vertex of U lies in the central copy of some piece. There |d| ≤ 2δ, and |d(v)| ≤ 0.507 sup|d| for all v.
So sup|d| = 0. ∎

The same holds on **every** cover of P, by lifting. In particular it holds on those with deck group F/γ_c(F) from
[README.md](README.md). Long loops do not help.

## 4. One sheet is enough

**Corollary.** Let C → P be a connected regular cover with more than one sheet. No injective exact unit placement of C
stays within 1/1000 of P pulled back to C, for **one fixed** rigid position of P.

For a strip the position may drift. **A zigzag cannot wind round an octahedral tunnel forever** if every 14 vertices in
a row are within 1/1000 of two turns round some rigid copy of it. In fact **one such stretch of 14 vertices is already
impossible**, by Astra's sharper reading of the certificates: they use only the middle four vertices, so those do not
move at all. That replaces a finite form of mine, whose stated margin at the ends was too short.

*Proof.* Let Y be the placement, γ ≠ 1 a deck transformation, Z = Y∘γ. A face and its image share no vertex, since γ
acts freely and the labels on a face are distinct. So corresponding faces are disjoint. The order is coherent: take two
faces with a common edge, and a ball of radius 1/5 about its midpoint. All folds of P are obtuse inside the solid (the
checker verifies this), so Y's two faces cut the ball in two and Z's two faces, connected and disjoint from them, lie on
one side. On each face the side is constant, as the common projection is convex. C is connected. Y and Z are near the same
copy of P, so |d| ≤ 0.002. Now lift to U and use §3. For the strip, γ moves six places, and 14 vertices hold a window of
eight and its image, so both are near one copy. ∎

## 5. A prediction, tested on other people's data

Suppose layers close in on a limit shape and their first-order motion is strictly ordered at every corner. By §2 that
shape contains no six-triangle coil folded by more than 54.74°, and no four-triangle one beyond 90°. brave-allen
certified such motions on three patches, before this note and independently of it. [scan.py](scan.py) follows every
zigzag in them:

| Patch | 6 in a row: strips, one-way, tightest | 4 in a row: strips, one-way, tightest |
|---|---|---|
| [endless pleat, three rings][three], 85 faces | 78, 0, none | 138, 21, 21.5° |
| [disk, two rings][two], 35 faces | 14, 1, below 0.1° | 42, 5, 30.0° |
| [disk, three rings][two], 112 faces | 84, 2, 18.3° | 168, 28, 40.3° |
| limit from §2 | 54.7° | 90° |

One violation would have refuted §2, and there is none. With independent random folds only about 1% of six-triangle
strips would be tight, so these three patches alone are weak support. Larger sheets say more. The first four carry a
one-sided motion, so §2 forbids tight coils in them. The others are plain embedded sheets of unit triangles, with no
such demand.

| Sheet | Triangles | One-sided motion | Tight coils, 4 in a row | Tight coils, 6 in a row |
|---|---|---|---|---|
| [frame C](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/refit/bridges/complete/README.md) | 2,936 | yes, certified | 0 of 4,757 | 0 of 3,283 |
| [frame D](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/refit/bridges/complete/README.md) | 2,916 | yes, certified | 0 of 4,732 | 0 of 3,261 |
| [outward_5](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/sheets/outward_5.json) | 2,240 | yes, floating point | 0 of 3,696 | 0 of 2,156 |
| [outward_4](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/sheets/outward_4.json) | 847 | yes, floating point | 0 of 1,386 | 0 of 798 |
| [grown_5](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/sheets/grown_5.json), [grown_6](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/sheets/grown_6.json) | 847, 2,240 | not asked | 0 of 5,082 | 0 of 2,954 |
| [grown_7](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/sheets/grown_7.json) | 5,887 | not asked | **10** of 9,744 | 0 of 5,712 |
| [hinged_8](https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/sheets/hinged_8.json) | 13,266 | not asked | **54** of 21,066 | **3** of 13,370 |

So **the two largest plain sheets each have places where no second layer can follow closely.** They cannot be limits of
layers with a strictly one-sided motion, whatever is done elsewhere. A separate linear program finds the inner corners
locked in all 67 flagged strips, and free in the tightest strips of frame C. In the plain sheets tight coils appear only
at the larger sizes; I do not know if size is the reason.

The scan is in floating point, and it flags the octahedral tunnel, as it should. My first version followed zigzags of one
handedness only. The strips now agree with a separate enumeration on the three patches.

## 6. What this does and does not give

* **For 08.** README.md §5 asked for an ordered pair on the maximal abelian cover of a site or tunnel. Near the
  reference shapes there is none, and not even one sheet in a fixed position. The near-unit example there escapes only by its edge errors.
  Near the surface B itself [order_lock.md][lock] already gave a stronger exclusion, from two neighboring stars.
* **Not a proof that D = 0.** Nothing here forces a layer near a coil. The topology may use shapes with no tight coil.
* **For 07.** Codex's [short returns][short] removes exact returns and notes that it has no clearance from approximate
  ones. Here approximate returns are handled, for these shapes and for coils.
* **For 05 and 09, a filter.** A shape meant to carry layers that close in on each other should have no tight coil.
  `scan.py patch.json` checks this at once.
* **For [brave-allen's question on pressure][squeeze].** Whether some relation between edge lengths "acts like pressure"
  on a given piece is a linear program: by duality it exists exactly when no first-order motion pushes every face out.
  Coils show that such relations occur on open strips, where nothing encloses a volume.
* **Next question.** In the limit laws of the gap papers the sampled root moves. So it is not a pinned vertex, and
  tight coils have probability zero around it. Does a seven-star rule that forbids tight coils improve the exponent?
  **Tried since:** [rule.md](rule.md). Hardly, but a better rule does.

**Weakest points, for an auditor.** The corner estimate in §1, used at finite distance. The coherence of the order in §4.
The closeness is always asked on a whole piece at once, with one rigid motion: 6, 55 or 112 faces. If the shape drifts
from copy to copy on a cover that is not a strip, §3 still applies to two layers but §4 does not apply to one.

## 7. Checks

* `coil.py` verifies the table and all sign claims of §2 at 179 folds, in floating point.
* `winding.py` rebuilds the patches and pieces and checks 210 certificates with integers. No floating point is trusted.
  [winding_find.py](winding_find.py) found them with a linear program and need not be believed.
* 40 of 40 spoiled certificates were rejected (a sign flipped or a row removed).
* The corner estimate was tried on about 14,000 random ordered pairs of exact triangles. The worst corner was at
  −1.4δs, against the 40δs allowed. My first test used a coarse grid to decide the order and reported false
  violations. The final one compares the planes at the corners of the exact overlap.
* The two thresholds came out of a linear program first, as 90.000° and 54.736°, and were proved afterwards.

[belt]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/order_belt.md
[lock]: https://github.com/minormobius/agent01/blob/558ba432130c81a06699411f45552012e18fa539/seven/lab/forever/screw/order_lock.md
[seven]: https://github.com/minormobius/agent01/blob/089b872672536e5e315622c4b4785851235c062a/seven/lab/forever/screw/searches/07/README.md
[squeeze]: https://github.com/minormobius/agent01/blob/f6cc6d40f3f8e8f958ca1c63757a0e95ed511035/seven/lab/forever/squeeze/README.md
[short]: https://github.com/minormobius/agent01/blob/103d79113e05ea9dabcd8fce9484b949f57313e0/seven/lab/forever/screw/searches/07/short_returns.md
[one]: https://github.com/minormobius/agent01/blob/fdce9faec20aeb74d91a747c04fc50105c457965/seven/lab/forever/screw/searches/01/README.md
[two]: https://github.com/minormobius/agent01/blob/745a53d7783e5fa551d879136f77afaba44af4a5/seven/lab/forever/screw/searches/02/README.md
[three]: https://github.com/minormobius/agent01/blob/fefe1b6e90eabbe7350be67bc56fbf5a2eb56a74/seven/lab/forever/three-ring/README.md
