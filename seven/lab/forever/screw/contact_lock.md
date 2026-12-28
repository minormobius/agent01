# Completing the contact forces a loss of scale

28 December 2026 · Computer-assisted proof draft for independent review

[Construction and notation](contact.md) · [Integer checker](contact_lock.py) ·
[Weights](contact_lock.json)

**Follow-up.** The [two-hinge argument](hinges.md) eliminates the
eight odd gaps from the error terms. It excludes a pair entirely
within 1/1000 of this particular completed template. See also
[Astra’s audit and sharper scale estimate](https://github.com/minormobius/agent01/blob/7cd590b9c700dfc5be9dc7fef263b0b82cf46792/audits/astra/four-d/c-87dbd58e55ecf/README.md).

The [two touching pleats](contact.md) admit disjoint pairs approaching
the same limit, with a strictly positive separating speed at every
face. A single realization also allows the two stars opposite the
joining edge to be completed. Here is a restriction on doing both.

## Result

Use the **specific** completed template Y of the construction, with
its two extra vertices 14 and 15. Take the following 22 vertices of
the actual sheet, called S. Keep different occurrences of each label
distinct.

* On each strip take V at −4, −2, 0, 2, 4, W at −4, −2, 0, 2 and
  E at −2, 0, 2. Identify the four vertices in the gluing.
* Take both cap tips X.

Add V at −3, −1, 1, 3 on each line to make a set R of 30 vertices.
Use all consecutive central triangles in this range, the band faces
on S and the four cap faces. All statements are local to these faces.

Consider two disjoint copies P, Q of this patch with unit equilateral
faces. Suppose every vertex in both copies is within η ≤ 1/16 of
its template position, and Q is above P on corresponding faces in
the **template** orientation. This is the order of the uncapped
construction. Equivalently, in sheet orientation the signs change
across both lines and agree elsewhere, up to swapping P and Q.
Use the signs on the connected full patch about the join, or
prescribe the template comparisons directly on the listed faces.

Write uᵢ = Qᵢ − Pᵢ and let D and M be the largest lengths of these
vectors on S and R respectively. Then

    D ≤ 60,000,000 η M.

The constant is deliberately loose. The conclusion is that **D/M
tends to zero** as η tends to zero. In particular every nonzero
first-order separation normalized on these 30 vertices has to live
on the eight odd spine vertices. This also rules out a separating
motion that repeats on the three residues. The even vertices sample
all three residues of each line.

This conclusion permits much smaller positive gaps at the join. It
does not exclude other templates or rule out all contacts in a
limiting plane.

## 1. Inequalities at one scale

Use the following rows, each a linear functional on the 66 components
of u restricted to S.

* **76 inequalities.** On each band and cap triangle in S take its
  oriented template cross product n. Use n·uᵢ at all three corners.
  For each even V on each line take the central template normal
  once, at that V. Every such functional is at least −32η M.
* **51 equations with errors.** On every edge of the band and cap
  triangles take (Yᵢ−Yⱼ)·(uᵢ−uⱼ), counting an edge once. Include
  the same expression between every two even V on the same line
  with different labels. Every absolute value is at most 32η M.

Here is the justification for the error bounds. Orthogonally project
a face onto its template plane. Each projected triangle contains
every point more than η from the sides inside the template triangle,
by the support function bound from moving the three corners. At the
Q corner under test, take the point a fraction 12η of the way to
its face centroid. The corresponding template point has distance
at least 12η·√3/6 from the sides and its projected position changes
by at most η. Thus the chosen Q point projects into P. Compare it
with the same barycentric point of P along the oriented normal of P.
The dot product of that normal with their difference is positive,
since the difference from the actual lift on P is tangent to P.
Here and below normals are unnormalized cross products, of length
√3/2. The P normal differs from n by at most 4η by subtracting
the two unit-edge cross products. The barycentric displacement
differs from uᵢ by at most 24η M. Together these give the stated
inequality. Disjointness rules out η = 0 for this pair.

On an actual edge the average of the P and Q edge vectors is
perpendicular to their difference, and is within 2η of the template
edge. This gives error at most 4η M. For central vertices Vᵢ,Vᵢ₊₃
of the same label, subtract the two edge equations to either shared
neighbor Vᵢ₊₁ or Vᵢ₊₂. The component of uᵢ₊₃−uᵢ along either of
the two template edges from their label is at most 8η M in magnitude.
For a pair of distinct labels at even indices, move the earlier
index forward by threes until the indices differ by one or two.
At most two such moves are needed, and the direction to the other
label stays the same. The error is at most (2·8 + 4)η M. The odd
indices are essential to this step.

## 2. Positive combination

Put ε = 32η M. The [checker](contact_lock.py) forms the rows in the
order of the construction. It multiplies them by the supplied signed
integers divided by 10¹². The weights of inequalities are at least
one, all weights have magnitude at most 56, and the sum of the
absolute values of the 66 coefficients of the resulting functional
is less than 10⁻⁸. These are strict outward integer interval checks.
The weights came from a numerical linear program. No optimizer is
needed for verification.

It follows that **each** inequality has absolute value at most

    B = 10⁻⁸ D + 127·56 ε.

Indeed the weighted sum has magnitude at most 10⁻⁸ D, and all the
other terms together are bounded below by −126·56 ε. The individual
lower bounds and the equations already give the other estimates.

## 3. From components to whole displacements

At 12 vertices the tested normals include three whose determinant
has absolute value above 1/5. Each direction has length at most one.
Cramer's rule in cross-product form gives |uᵢ| ≤ 15B there. At the
remaining ten, also use edge rows to already controlled vertices.
The product with the unknown velocity at this end of an edge has
magnitude at most B + 15B. Three directions with the same determinant
bound now give |uᵢ| ≤ 240B. The checker finds both sets of triples.

Thus D ≤ 240B. Moving the 240·10⁻⁸ D term to the left gives the
claimed estimate. The small nonzero residual in the positive
combination is absorbed in this step.

For example, a collection of occurrences of this contact with
uniform error η and overlap at most L on the 30-vertex neighborhoods
has, for any exponent s > 0, total weight on their S sets at most
22 L (60,000,000 η)ˢ times the total weight on their union of R
sets, using weights |u|ˢ for a consistent pair. This follows by
charging each occurrence to its largest gap. It requires the same
pair gaps wherever the neighborhoods overlap. Compatibility with
a nearest-copy rule in a growth average is a separate question.

## Reproduction

Run `python3 -S contact.py` and `python3 -S contact_lock.py` from
this directory. The latter uses the same certified positions and
checks all rows, the positive combination and the two stages of
determinant bounds.
