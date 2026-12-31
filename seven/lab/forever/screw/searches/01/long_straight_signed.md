# The signed catalogue of an equilateral seven-star

31 December 2026 · Computer-assisted proof draft for audit · [Verifier](long_straight_signed.py) · [Examples and exclusions](long_straight_signed.json) · [Forced ties](long_straight_flat.py) · [Tie certificates](long_straight_flat.json)

**Theorem.** An injectively placed star of seven equilateral unit triangles in three dimensions has exactly **242 possible classes** of joint long-chord and fold-sign data. Exactly **233** have examples without ties or flat folds. Each of the other **nine** requires a unit tie and at least two flat folds. The count with labels and both overall signs is **6,174**.

Put the center at zero. Write the unit neighbor vectors in link order as p₀ through p₆. Record the list L of pairs at distance strictly greater than one, and the seven signs hᵢ of [i−1,i,i+1], with [a,b,c] the determinant of the three rays in the indicated order. A tie is a nonconsecutive pair at distance one. A flat fold has angle π between the two link directions at a ray.

**Convention at zero.** Use any sign word obtained on arbitrarily close generic perturbations of the rays. Keep L from the original placement. These perturbations need not preserve lengths. This is the convention needed to pass signs consistently across a finite patch, where one generic perturbation of all the actual vertices works simultaneously. A sign attached to a flat fold gives no strict sidedness in the original placement. The equivalences are cyclic shift, reversal and simultaneous sign flip. Reversing traversal also flips signs, which is immaterial given the last equivalence.

| Long | Classes with strict examples | Classes requiring ties | All labeled data |
|---:|---:|---:|---:|
| 6 | 3 | 0 | 70 |
| 7 | 6 | 0 | 154 |
| 8 | 18 | 0 | 504 |
| 9 | 39 | 1 | 1,008 |
| 10 | 47 | 0 | 1,260 |
| 11 | 51 | 4 | 1,428 |
| 12 | 40 | 1 | 1,022 |
| 13 | 22 | 3 | 616 |
| 14 | 7 | 0 | 112 |
| Total | 233 | 9 | 6,174 |

Run with Python 3.10 or later, standard library only, assertions enabled.

```sh
python3 -BS long_straight_catalogue.py
python3 -BS long_straight_signed.py
python3 -BS long_straight_flat.py
```

For lookup, compare `key(L,h)` to the two disjoint sets returned by `examples(read())` in the signed verifier. The second set contains exactly the nine exceptional classes. This classification is local. Shared edges must still agree on the full fold angle and remote parts must stay disjoint.

## 1. Coverage and examples

Start with the [86 possible unsigned classes](long_straight_catalogue.md). For each, enumerate every word admitted by the [determinant constraints](long_straight_words.md) and equal signs on the two interior folds of every short three-step chord. All are necessary with the convention above. Normalize the pair (L,h) jointly under the stated symmetries. This gives **510 candidates**.

The verifier checks 233 distinct examples using the exact closing construction in the unsigned proof. Outward integer intervals give strict inequalities on every nonedge, nonzero fold determinants and a simple link. To see why nine more are needed, take two semicircles on the sphere and replace one edge of one semicircle by a two-edge detour.

Specifically, put r = √3/2, c equal to the supplied rational and s = −√(1−c²). Take the six rays

    (0,0,1), (rc,rs,1/2), (rc,rs,−1/2), (0,0,−1), (r,0,−1/2), (r,0,1/2).

Between positions j and j+1, for j = 3 or 4, let the endpoints be B,E and insert

    (B + E + d √8 (B × E)) / 3,   d = ±1.

As B·E = 1/2, the numerator has squared norm 3 + 8(3/4) = 9 and dot product 3/2 with each endpoint. Hence the new edges are unit and the bypassed chord is exactly unit. All other comparisons are strict and checked by intervals. Each pair of nonincident arcs has a linear functional strictly positive at both endpoints of one and strictly negative at both endpoints of the other. Consecutive arcs cannot overlap since their other endpoints are distinct and their lengths equal. Simplicity of the spherical link suffices for injectivity of the fan by radial projection.

After insertion, the folds at 1,2 are flat and for j = 3 the fold at 6 is also flat, by the original semicircles. All remaining folds have checked nonzero signs. The two signs at 1,2 can be prescribed independently by perturbing 0 and 3 respectively out of the plane of 1,2. In the case j = 3 prescribe the sign at 6 afterwards by moving 5 out of the plane of 6,0, as little as needed. All the earlier strict signs persist. A final generic perturbation in this open set breaks any other coplanarities. This justifies the assigned signs without interpreting an interval containing zero as a proof of equality.

## 2. Inserting a ray into the closure product

The remaining **268 candidates** have integer exclusions. Use the coordinates (Cᵢ,Sᵢ), rotations qᵢ, binary interpolation and zero equations of the [unsigned proof](long_straight_catalogue.md). Keep the first 21 equations and all the same-sign distance blocks. Apply the nonintersection inequality from that proof to **every** consecutive equal-sign pair with one marked ray u and one unmarked ray v, in cyclic order of the pair's starting index. Reflection and reversal give both orders and signs. The lifted bilinear expression is

    131 |Sᵤ| Cᵥ + 50 Cᵤ |Sᵥ| − 180 Cᵤ Cᵥ ≥ 0.

The new observation is that **all chords and triple determinants admit tests in the same 128 columns**. Let R be the real nonzero product q₀⋯q₆ at a solution. Let E(J) be the scalar part of the product with the pure quaternion √2 i inserted immediately before every qⱼ with j in J. Conjugating this pure quaternion by the preceding original factors gives the pure vector √2 pⱼ in the initial frame, since the frame's first axis is the current ray. Moving all insertions left in increasing index order therefore gives

    E(∅) = R
    E(a,b) = −2 (pₐ · pᵦ) R
    E(a,b,c) = −2√2 [a,b,c] R     for a < b < c.

Each expression remains linear in each homogeneous pair separately. With either parity of the scaled Hamilton product, right multiplication by √2 i changes the integer entries (a,b,c,d) to (−2b,a,d,−2c). All the final scalar entries have the same positive radical √3 removed.

When these rows are used, check **both** signs σ of R. In the following table write F(J) = σ E(J), H = F(∅), so H > 0. The extra rows have local indices as follows, with pairs and triples lexicographically ordered.

| Indices | Expression required nonnegative | Strict when |
|---|---|---|
| 0 | H | Always |
| 1–14 | ±(H + F(a,b)), positive sign for long | Long |
| 15–49 | −v F(a,b,c) | Unmarked consecutive turn with its forced sign |
| 50–63 | 2H + F(a,b) | Always, by distinctness |

Here v is the sign forced by the determinant constraints after fixing h, or zero when undecided. The sign solver uses only necessary constraints and does not assume the determinants are nonzero in the original star. For the projection lemma below a row can instead assume a specified weak sign for a contradiction. In that mode the row is never strict. To force a fold flat, a separate check assumes it nonflat, making its signed consecutive determinant strict.

Each leaf gives an integer sum of rows with nonnegative multipliers on inequalities. The sum must be nonpositive at all corners. Either the all-second coefficient is strictly negative, as in the unsigned proof, or a strictly positive inequality has a positive multiplier. Both alternatives are contradictions. A split at the sum of two endpoints covers both subintervals. The checker counts **304 leaves** across the 268 exclusions, including the subsidiary checks below. It reconstructs the candidate set and checks that the examples and exclusions partition it exactly.

## 3. Two antipodal exclusions

Use the cyclic labels A,B,C,D,E,F,G for these seven rays. In each record called `flats` the certificates first force the turn at B flat and then the one at C flat, fixing the first fold to its flat endpoint in the second calculation. These three unit steps run on a great circle. Thus D = −A and B − C = A.

The checker requires DF short. The path A,G,F,D between antipodes has angular length at most π, so every step has angle π/3 and they lie on a minimizing semicircle. In particular G − F = A. Hence B − G = C − F. The prescribed two chord classes disagree, a contradiction.

## 4. A projection lemma for a six-edge shortcut

Keep four consecutive rays A,B,C,D. Of the remaining three skip one unmarked ray, leaving E,G in cyclic order. The hexagon A,B,C,D,E,G has all edges unit except that the shortcut may be shorter. Assume the signs at B,C agree. After reflection if necessary they are negative. Suppose

    [G,A,B] ≥ 0,   [C,D,E] ≥ 0,   [B,C,G] > 0,   [B,C,E] > 0.

Then **B,C are flat, the shortcut is unit and G − E = B − C**.

Indeed, let u = B − C and α the angle at B. The following identity holds including the flat case.

    u − A = cot(α/2) (A × B + B × C).

To check it take B = (1,0,0), C = (1/2,r,0), A = (1/2,r cos α,−r sin α). Dot with G. It gives u·G ≥ A·G ≥ 1/2 with the first inequality strict unless B is flat. Read the chain backwards and reflect to restore the signs. This gives −u·E ≥ D·E ≥ 1/2 with strictness unless C is flat. But

    1 ≤ u·(G − E) ≤ |G − E| ≤ 1.

Thus all three edges GA,DE,EG are unit and both folds are flat. Equality in Cauchy gives G − E = u.

In the `plane` exclusion the four rays are 0,1,2,3 and the skipped ray is 5. The two weak signs follow from the determinant test. Two integer certificates exclude the negations of the two strict signs. As G = p₆ and E = p₄ are both unit from p₅, we get p₅·(p₁ − p₂) = 0. This contradicts 15 long and 25 short.

The same lemma applied to **eight of the nine exceptional examples' classes** proves necessity of both the tie and the flat folds in every realization. The [second verifier](long_straight_flat.py) checks the weak signs, the two strict signs, and the skipped ray for each whole class. The request for a strict sign is handled by ruling out its weak opposite, including zero.

## 5. Four marked turns of signs ++−−

For the ninth class, the path 6,0,1,2,3,4 has four marked interior rays of signs ++−−, and 46 is short. In fact for *any* such four marked turns, **the endpoint distance is at least one**. Equality requires the first and last folds and at least one of the middle two to be flat.

Write t = C/S with its sign, so |t| < 1. In the frame from the unsigned proof the step matrix, after conjugation by the diagonal matrix with entries 1,√3,√6, is M(t) divided by 2(1+2t²), where

    M(t) = [ 1+2t²    3(1+2t²)       0    ]
           [ 2t²−1      1−2t²       −8t   ]
           [ −2t          2t       2−4t²  ].

At the initial ray choose the frame to give the first step t = 0. The upper left entry of the five-step product is the endpoint dot product. Put the four arguments equal to a,b,−c,−d, all magnitudes in [0,1). We need nonnegativity of

    16 ∏(1+2t²) − (M(0) M(a) M(b) M(−c) M(−d))₁₁.

For each magnitude substitute x/(1+x), x ≥ 0, and clear the four positive squared denominators. This is the degree-two Bernstein expansion in each coordinate, with binomial factors included. The verifier multiplies the three coefficient matrices for each step in all 81 combinations. Of the resulting integer coefficients 63 are positive and 18 zero. In particular indices (2,0,0,0), (0,0,0,2), (0,1,1,0) are positive. Vanishing forces a = d = 0 and bc = 0, as claimed. Thus the short chord is a tie and there are at least three flat folds. This finishes the distinction between strict and exceptional classes.

## Checks and limits

As discovery controls, a separate SAT implementation returned the same 510 candidates. The inserted quantities agreed numerically with all direct pair and triple calculations on the 233 strict examples, and 4,000 direct four-turn rotations agreed with the matrix formula. Altered signs on the nine examples and deleted leaves in the special exclusions were rejected. These controls supplement the integer replay. Independent review of the geometric arguments and code is still needed.

The next question is how far this alphabet shrinks when adjacent centers must admit the **same angle** on their shared edge. A tie on a shortcut and a flat turn each prescribe an exact angle that the next center must also realize.
