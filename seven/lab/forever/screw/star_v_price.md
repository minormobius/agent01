# A direct payment test for row V

29 December 2026 · [Five-ray constraints and cancellation](star_transfers.md) ·
[Verifier](star_v_price.cpp) · [Driver](star_v_price.py)

**Claim on a subset.** On 684 of the 785 remaining V boxes the
second V payment sum exceeds .001, for every allowed weight, under
the five-ray angle constraints. The proof uses no numerical worker
exclusions. The remaining 101 boxes are open for this test. This
claim is separate from the ordinary seven-star inequality and from
the W and E payment tests.

    python3 -BS star_v_price.py --remaining v-open.txt

This reruns the entire V grid, checks the payment files, constructs
the two tables and visits every retained input. The optional output
is in the original worker's grid format. Add `--lab PATH` to compare
against [Claude's frozen second payments](https://github.com/minormobius/agent01/tree/3b2dd80d22cbcbb9996feded263484ff7d2410c7/seven/lab).

## 1. The polynomial in the fold

The end rays 0 and 4 contribute zero. Rays 1 and 3 have kind V1
and ray 2 has kind V2. Use the exact rules and indexing in
[the transfer check](star_transfers.md#1-do-both-ends-agree).
The base price is K from [the ordinary rule](star.md#1-exact-rule-and-domain).
Add √5−3 to V2. This uses the exact flow constant **before**
the gain and before adding the transfer. Write

    d = min(g,1/g)^(1/4),  a = |t|/min(1,g),  w = a d².

A moving ray has 0≤d,a≤1. At a fixed sign of t the full
unweighted payment is P + θQ + θ²C. The rule function in the
verifier collects coefficients by powers of the unnormalized θ.
For its transfer terms it divides the accumulated linear and
quadratic coefficients by π and π² respectively.

All inputs are interval enclosures in trillionths. In particular
each M coefficient is enclosed by flooring and ceiling the **exact
decimal** separately. For g≤1 the four tanh terms for multipliers
1/4, 1/2, 1, 3 of log g are L(d²), L(d⁴), L(d⁸), L(d²⁴). For g≥1
negate those four terms. The two sech terms are S(d⁴) and S(d).
The fractional power w^(19/12) is w √w times the fourth root of
its cube root. The integer square and cube root brackets are checked
by raising their endpoints back to the corresponding powers.

## 2. A table that forgets speed

Use every rectangle of a uniform partition of [0,1]² in (a,d).
Make separate tables for V1 and V2, and separately for each height
sign. In the slow branch (g≤1) the rectangle contributes to every
height bin met by |t|=a d⁴. In the fast branch use |t|=a. Include
both speed branches at g=1. Bin assignments use floor and clamp
the right endpoint at height 1. The enclosure of the queried height
and that of its contributing rectangle include the same bin even
at an exact cut.

For each fold bin [x,y] in [−3.2,3.2] take

    P_lo + min(Q_lo x, Q_lo y, Q_hi x, Q_hi y) + C_lo h².

Here h is the smallest absolute fold in the bin when C_lo≥0 and
the largest otherwise. The coefficient bounds are rounded out
to millionths, fold endpoints are exact in millionths, and both
product terms are rounded down. The code checks |P|<7, |Q|<6
and |C|<1/2 on every rectangle. In particular the integer product
for C_lo h² is at most 500000·3200000² in magnitude, within the
signed 64-bit range.

The allowed weight z is between d and 1 on the slow branch and
equals 1 on the fast branch. For a positive lower bound on the
slow branch multiply by the lower endpoint of d and round down.
Every other lower bound can be taken as is. At rest t=0 and the
actual contribution is zero. The slow d=0 endpoint allows all a
and yields a bound at most zero. This includes arbitrary limits of
a at very slow motion. Taking the least contribution over all
rectangles assigned to a height and fold bin is valid even when the
three rays minimizing separately cannot share a velocity assignment.

## 3. Geometry and subdivision

Start with the [785-box cover](star_transfers.md#3-a-smaller-v-search).
Use its trims and interval tests at each node. The second pass
also contracts the adjacent fold B from the end fold A. Write

    δ = atan2(sin A, 2 cos A),   0 ≤ δ ≤ π/2.

The pair inequality becomes cos(B+δ) ≥ 0 after division by the
positive normalizing length. Since B∈[−π,π], this requires
B∈[−π/2−δ,π/2−δ] **or** B=π and A=π/2. The latter point
is retained whenever both intervals permit it. Apply this twice,
each time propagating the restrictions back to the five heights,
inclinations and longitudes using [the face identities](star_chain.md#7-longitude-cuts-and-recovering-heights-from-folds).
That propagation is now shared between the five- and seven-ray
implementations.

If the three table minima sum to more than 1,000 millionths,
the current node passes. Otherwise split a widest height interval
into two closed halves. A failed child or exhausted budget leaves
the entire parent open. The second layer starts over on every
unproved original box.

| Layer | a bins | d bins | Height bins | Fold bins | Depth | Node budget | Passed | Successful visits |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 192 | 256 | 128 | 128 | 20 | 4,000 | 560 / 785 | 170,598 |
| 2 | 384 | 512 | 256 | 256 | 26 | 12,000 | 124 / 225 | 297,558 |

Of the last 101, six reached the second node cap. The next two
sections use all five face constraints to resolve a specific
obstruction inside this list.

## 4. Why the two zero-price rays matter

The following pole belongs to the part that the independent prices
cannot settle. The full five-face constraint resolves it and a
neighbourhood. Run just this argument with

    python3 -BS star_v_price.py --pole

Take heights

    (−1/2, 1/2, 1, 1/2, −1/2).

Write A=acos(1/3). The folds in order are (A,0,π−A,0,A).
Indeed the two faces between opposite half-heights have longitude
zero, and the face joining the two negative ends has longitude A.
The remaining jump has total 2π−A at the pole. The two end tests
hold since cos A is positive.

Use the [face projections](star_chain.md#2-one-velocity-coordinate-per-face)
Xᵢ,Yᵢ toward the following and preceding rays. Put cᵢ=cos θᵢ,
pᵢ²=gᵢ²−tᵢ² and mᵢ=(tᵢ+tᵢ₊₁)/√3. A face requires Xᵢ+Yᵢ₊₁=mᵢ.

**A failed relaxation.** Keep the individual projection conditions
and the first four face sums. Omit only X₄+Y₀=m₄. Take both W
speeds equal to 3/5 and the middle E speed equal to 5/4. Then
p₂=3/4. Equal angles at the middle ray give X₂=Y₂=√6/4.
Let x=√3/2−√6/4. Set

    X₁ = Y₃ = x,     Y₁ = X₃ = −x,
    X₀ = Y₄ = x,     Y₀ = X₄ = −x/3.

At W, x²<11/100=p₁²=p₃². Opposite projections are allowed since
the fold is zero. At either end use transverse speed x and angles
0 and π−A in the appropriate order. The four kept sums hold.
With the least allowed W weights and unit E weight the exact
score is in [−.156419512467, −.156419512020]. This is a witness
against the relaxation only.

**Closing the last face.** At either end, the positive fold gives

    Y₀ ≥ −c₀ X₀,      X₄ ≥ −c₄ Y₄.

Here both cosines equal 1/3. Thus the last face requires
X₀+Y₄≥√3. The zero W folds and the first four face sums give

    X₀+Y₄ = √3 − X₂ − Y₂.

The middle fold is strictly between π/2 and π, so X₂,Y₂ are
nonnegative and their sum is at least (1−c₂)p₂. Hence **p₂=0**
and g₂=1. Both W speeds are at least 1. In particular the negative
example above cannot satisfy this last face.

## 5. A uniform bound near the pole

Allow every height to vary by ε, clipping to [−1,1]. These
enclosures refer to the entire cube, including its boundary.
The integer geometry checks θ₂>π/2 and c₀,c₁,c₃,c₄>0 throughout
the indicated boxes on the allowed angle branch.

Choose G and first test the case where at least one W speed is
at least G. Use the separate price minima with this restriction
on one W and no extra restrictions on the others. The two W
height intervals agree, and the verifier uses the hull of their
fold intervals.

Otherwise both W transverse speeds are at most G. Put
sᵢ⁻=max(0,−sin θᵢ). The projection identities give

    Y₁ ≥ −c₁ X₁ − G s₁⁻,    X₃ ≥ −c₃ Y₃ − G s₃⁻.

Use the two end inequalities of §4, substitute the four other
face sums and rearrange. This yields

    c₀ c₁ Y₂ + c₄ c₃ X₂ ≤ R,
    R = m₄ + c₀ m₀ + c₄ m₃ + c₀ c₁ m₁ + c₄ c₃ m₂
        + G(c₀ s₁⁻ + c₄ s₃⁻).

At E the two nonnegative angles add to π−θ₂<π/2.
The minimum of the sum of their cosines is attained at a
zero angle by concavity, giving X₂+Y₂≥(1−c₂)p₂. Thus

    p₂ ≤ R / (min(c₀ c₁,c₄ c₃) (1−c₂)).

From an upper bound U for p₂ use g₂≤√(1+U²). Each W speed is
at least the square root of its height squared plus
max(0,min(m₁,m₂)−U)². This uses both W–E face sums.

For the resulting individual price bounds subdivide d into 4,096
closed intervals on each speed branch. On the slow branch use
a=|t|/d⁴ and g=d⁴. On the fast branch a=|t| and speed comparisons
are products with d⁴, also at the limiting endpoint d=0.
Evaluate the polynomial of §1 on the whole permitted fold interval
and apply the gain to the entire price. All displayed lower bounds
are rounded down.

| ε | G | One W speed ≥ G | Both W speeds ≤ G | Uniform |
|---:|---:|---:|---:|---:|
| 0 | 4 | .100333 | .117947 | > .100 |
| .00002 | 3 | .039958 | .042459 | > .0399 |
| .00005 | 2.5 | .001512 | .004267 | > .0015 |

These are additional continuous results within the 101 open
quarter boxes. They do not add any whole box to the first two
layers. The inequality for R is also available with variable
W speed bounds for use in a finer chain search.

## 6. A larger cube by bounding the central jump

The same `--pole` replay also proves a uniform score **above .0086**
for the entire cube of radius **.002**, with the same clipping
and angle hypotheses. The key is a quadratic bound on the
departure of the middle ray from the pole.

Write φᵢ for the longitude between i and i+1. The direct enclosures
give φ₁+φ₂ = 2π−φ₀−φ₃−φ₄ > 3π/2. Since neither exceeds π, both
exceed π/2, and at least one exceeds 3π/4. Off the pole this
forces t₁,t₃ ≥ 1/2. For the W height b belonging to the larger
longitude, the cosine formula gives

    (1−b²)(1−t₂²) ≤ 2(bt₂−1/2)² ≤ 2ε².

Here 1−b² > 2/3. Consequently 1−t₂² ≤ 3ε². At t₂=1 face legality
already forces both neighbours to height 1/2. Apply these trims
and three passes of the face identities.

Put S=φ₀+φ₃. The checker bounds 0≤S≤.15 and uses all 15 closed
strips of width .01. With T and e as in [the polar identity](star_chain.md#1-height-geometry)
write Tᵢⱼ=T(tᵢ,tⱼ), with the signs of the arguments of e shown
explicitly. On each strip use the **same** S to bound

    θ₂ = π−φ₄−S−e(t₂,t₁)−e(t₂,t₃),
    θ₀+θ₄ = π+T₀₄+T₄₀−S+e(−t₀,−t₁)+e(−t₄,−t₃).

The last two e terms are nonnegative since their second arguments
are at most −1/2 and the checked denominators are positive. Thus
for H=(π+T₀₄+T₄₀−S)/2 in (0,π/2), concavity on the end-fold
interval and monotonicity give

    c₀+c₄ ≤ 2 cos((θ₀+θ₄)/2) ≤ 2 cos H.

In the upper bound for R in §5 replace c₀c₁m₁+c₄c₃m₂ by
2 cos H · max(m₁,m₂). Both m terms are positive. Bound each
negative sine part by max(0,−θᵢ), which avoids using the positive
side of a fold interval crossing zero. Keep the lower bound on
the denominator from §5. Use G=4.

The minima over the 15 strips are .028181473438 in the large
speed case and .008670714605 in the bounded speed case, both on
the first strip. This enlarges the neighbourhood inside the same
101 boxes. It does not change the whole-box count.
