# Seven 07 · Prescribing the crossings in a 334 stack

Draft for independent review · [Step checks](word334.py) · [Stacks](wordsample.py) · [Rates](window334.py)

**Every binary word occurs.** To estimate the best gain for a
given word, read about log n letters backwards from the end
using two small matrices. On the rest of the word just count
ones and transitions from zero to one. The result is sharp
up to absolute constant factors, even for repeated switches
at the end.

There is also a common bearing at which each choice can be
made when the next disk is added, without moving earlier disks.
The order of the best gain at this common bearing is the same
as for the all-skip word.

## 1. The estimate

Use the local 17-face problem of [omit334 §1](omit334.md#1-result).
Order the n disjoint disks from highest to lowest on ByC.
They have |x−j| = 1, tolerance η at each label and common
template at bearing π−q. Write w for a string of n−1 bits,
n ≥ 2. At position i use

* **0** for an interior crossing of segment jx of disk i
  through the relative interior of BxN of disk i+1,
* **1** for a skip of this crossing.

Let G(w) be the limit of the supremal q/η minus L =
85.80272619599… as η decreases to zero for the fixed word.
The supremum here requires the indicated crossings and skips.
The same bounds hold under either of two changes.

* In the upper bound require only the skips. Allow anything
  at zeros, and count even boundary contacts as skips when
  the two relative interiors miss.
* In the construction the hits are transverse, and **every**
  other directed comparison of jx against a different disk's
  BxN misses the whole plane. This includes the prescribed skips.

These conditions all give limits by the semialgebraic argument
of finite334 §1. No clearance against other faces is imposed
on the extra segments. The disks themselves remain embedded
and disjoint. The statement makes no assumption that a whole
tiling contains the disks.

### How to read w

Use the exact constants R,C,M and matrices A₀,A₁ of
[omit334 §§2–3](omit334.md#2-early-growth-and-the-cost-of-alternating).
For orientation,

    R ≈ 1.90686440613,     C ≈ 2.02883154712,     M ≈ 2.02222866653,

    A₀ ≈ [  3.224594    .212882 ]     A₁ ≈ [  3.414948    .212882 ]
         [ 22.307554   −.201216 ]          [ 24.345122   −.201216 ].

Start at the right end with y = .046 and product 1. On
reading bit a to the left, compute

    (1,y) A_a = d (1,x).

If multiplying the product by d would exceed n, stop before
this bit. Otherwise multiply, set y = x and continue. Call the
accepted suffix v and the remaining prefix u, so w = uv.
Let m be the length of u, j its number of ones, and b the
number of occurrences of 01 **entirely within u**. Then

    E(u) = R^(m−j) C^(j−b) M^b,
    G(w) ≍ 1 / (n E(u)).                                                 (1)

The constants in ≍ are independent of n and the whole word.
For example, if u is 010011, its early product is R³ C M².
Both the order of the late bits and the number of early
01 pairs can matter by unbounded factors. [Window334](window334.md)
quantifies how much order information is needed.

Run `python3 -BS window334.py 0100110101` for a numerical cut
and the base-ten logarithm of the scale in (1). This estimates
the order of the gain. It does not give the optimal constant
for a finite stack.

## 2. Why this cut works

For any suffix v, let D(v) denote the unrestricted product
of the d's reading just v, with D(empty) = 1. For a string
v = a₁…a_l put A(v) = A_{a_l} … A_{a₁}. Write I = [4.8,5.35]
and J = [.044,.049]. The [interval checks](window334.py)
and omit334 §3 give the two invariant intervals

    y in J      (1,y) A_a = d (1,x),           x in J,     4 < d < 5,
    t in I      A_a (1,t)ᵗ = r (1,t')ᵗ,        t' in I,    4 < r < 5.

In particular for the chosen cut, n/5 < D(v) ≤ n, since
4^(n−1) > n. The number of late steps is of order log n.
The product of r's in the forward direction starting at
**any** t in I is comparable to D(v). Indeed, evaluate
(1,.046) A(v) (1,t)ᵗ in both orders. The leftover factors
1+x t or 1+.046 t_final are between 1 and 2. This also
gives D(v₁v₂) ≍ D(v₁)D(v₂) with absolute constants for
one concatenation.

For the upper bound take limiting data with positive gain G.
Mark the ones. Keep D(v) itself in the proof of omit334 (7),
before the estimate there by counts and switches. This gives

    p_{m+1} ≤ K (1/D(v) + h₀ + √p₁ + √p₂).                              (2)

In detail, omitting a fixed number of final steps in that proof
changes the product by a bounded factor by the concatenation
estimate. The fixed initial row used to propagate backwards
can be chosen as (1,.046). The positive first-step bound at
the cut and summable losses on the remaining factors in (5)
of omit334 use only the intervals above and the bounds for
its last three weights. They give (2) directly. No lower
estimate for a mixed product by separate eigenvalues is needed.

Use omit334 (4) on u, with its actual j and b. For large n,
m is comparable to n, √p₁ + √p₂ is exponentially small by
rate334 (3), and hence

    G E(u) ≤ K' (1/n + h₀) exp(−c m h₀) ≤ K''/n.

A bounded range of shorter words is covered by finite334.
This proves the upper bound of (1).

## 3. Refitting the late steps

For the prefix replace each 01 by PQ and use E for each
remaining 0 and S for each remaining 1. The pairs cannot
overlap. By omit334 (8) their ratio product is RM. Thus
the product of the early ideal ratios is **exactly** E(u).
All these motions, perturbations and initial data are as in
omit334 §§5–6. In particular the Z split B_i is at most
e_i λ_i/10000 on entering the suffix.

The old late steps L and T supported a change from L to T.
Their respective bounds on B_i/λ_i were 4.97413… and 5.16303… .
To allow a change back we now carry a variable **upper bound**
t_i in I. It need not equal the actual split ratio. Start the
suffix with t_{m+1} = 5.

On bit a, solve the ten zero rows of omit334 §3 with p = 1
and b_i = t_i. In particular row three is g·Δ_z−κ t_i and
row four uses CZW at a = 0 or the j to N comparison at a = 1.
Write w_a(t_i) for the resulting ideal step, in the order

    (r,s,t,C,X,U,y,N,z,p,p',d)

of length334, with X = 1. The third coordinate denotes the
Y rate, distinct from the split bound. Write r* for the p'
entry and d* for the split increment. Then the new bound is

    t_{i+1} = (t_i + d*)/r*,     (r*, t_i+d*)ᵗ = A_a (1,t_i)ᵗ.          (3)

The ideal step is affine in t_i by the two linear responses
used to compute A_a. In particular the ideal suffix product
is comparable to D(v).

Use strict endpoints w_a(t_i)+V_a with these exact decimals.

    V₀ = (1.089458742, −.017727504, .01, −4.198575965, 0,
          .210150507, −1.329606832, −.01, −3.096304701, 0,
          .246142465, 1.012000668)
    V₁ = (.262248506, −.040144549, .01, −2.203193728, 0,
          .049143954, −.824279848, −.01, −1.717582047, 0,
          .146914641, .465485688).

As before take e_i = e₀ max(1/n,(3/2)^(i−n)) and actual
step w_a(t_i)+e_i V_a. Denote its last two entries by r_i,d_i.
Use the **ideal** update (3) regardless of e_i. Indeed with
δr,δd the last two entries of V_a,

    4.8 δr − δd > .169,          d_i > 0,
    t_{i+1} r_i − (t_i+d_i) = e_i (t_{i+1} δr−δd) > .169 e_i.

Consequently B_{i+1} = B_i + λ_i d_i stays strictly below
t_{i+1} λ_{i+1} since λ_{i+1} = r_i λ_i. This works on
every switch and also on the very first late step.

## 4. Uniform geometric checks

Use λ_n = δ e₀ η and work backwards with the actual ratios.
As in omit334, Σ e_i ≤ 4e₀ and all ratios lie between 1.79
and 5. Thus the product on any interval changes from the
ideal by only a bounded factor. In particular

    λ₁/η ≍ 1/(n E(u)),       λ_{m+1}/η = O(δ e₀/n),     λ_i/η ≤ δ e_i.

Set q = Lη+λ₁. Keep the initialization, prescribed heights,
splits and all sphere solves of omit334 §6. Use the B drop
interpolated from Q₀(s*+2√5) on the current ideal to 46 on
L or 50 on T. The Y drops are 38 and 42 respectively.

Here are the checks specific to changing the late steps,
performed by [word334.py](word334.py).

* All ten strict rows at the upper bound t_i exceed .008,
  including ΔJ > 3 and ΔW > .09. At C,z,x,M,y,A both the
  ideal and strict products are inward, and the strict U
  product is inward while the ideal U product vanishes.
  All tests are affine in t_i, so testing 4.8 and 5.35
  suffices. The W and other ball estimates of omit334 §6
  use exactly these margins, the small entry size λ_{m+1}
  and the unchanged early PQ estimate. The internal signs
  use the same ΔJ and positive drops. All bars, including
  the unit distance at j, are enforced by the same solves.
* For pairs of disks take the summands of length334 §6.
  At a late step the left Z split in step units ranges
  from 0 to t_i when the left opening is included and is
  zero otherwise. The three endpoint choices per step are
  therefore (0,0), (1,0), (1,t_i) in opening and split.
  The step velocities and the two split contributions are
  affine in t_i at each endpoint, including the solve on
  C,Z,Y for W. Hence there are 24 cases, three each on
  E,S,P,Q and three on each of the four late endpoints.
  The same functional per pair works on all cases for the
  213 strict pairs. All 29 weak pairs use the axes and ties
  of omit334. In particular g·Δ_z−κ t_i vanishes on the
  ideal at maximal late split, and the CZW tie at C occurs
  only on L. The strict endpoints give positive products
  at every tie. For intermediate left splits use convexity.
* For the 47 tilted pairs the same 49 zeros occur on all
  eight cases before choosing left splits. They follow from
  the same row identities, including F = 0 on every ideal.
  At fixed perturbation and table parameters each reading
  is affine in t_i. The derivative check at the two table
  heights passes. In particular the B to B test combines
  any step contribution with any tilt contribution, checking
  all 64 combinations with lower bound 1.37. This works by
  separate affinity in the two bounds. The V to B tie is
  confined to the first summand as before. The weighted
  mean argument and leveling errors are unchanged.
* On L the crossing test of pierce334 §5 has D > 2 and
  E > 14 on the ideal. Both first coordinates entering
  its determinant are positive separately, so endpoint
  signs suffice on the whole interval. On T the marked
  fourth row is zero on the ideal and positive at the
  strict endpoint. Thus T misses the plane. In both cases
  the N and x plane readings exceed 8 and 14 respectively
  on the ideal, so the nonadjacent and reverse misses of
  omit334 §6 still hold with the original early bounds.

Choose e₀, then the V height coefficient, then δ sufficiently
small, all absolute. Finally take η small for the given word.
This proves the construction in (1), including the stronger
plane misses.

## 5. One bearing, one initial disk, choices as we go

Fix n in advance. A tree has one disk at the root and one
at each nonempty binary prefix of length at most N = n−1.
Require the indicated stack and all the strong signs along
each root-to-leaf path. Disks on different branches after
a fork are alternatives and need not be disjoint from one
another. The template, tolerance, bearing and disk at each
prefix are shared. Thus one can request either outcome at
the next step and keep all disks already placed.

The optimal common gain has order

    C^(−N) n^(−β_c),                   β_c = 1 − log C / log σ.           (4)

The all-skip branch gives the upper bound by omit334 (1).
For the construction use a fixed suffix length
l = floor(log n / log σ) on every path. During the first
N−l steps use only E and S according to the current bit.
There is no pairing and no need for the next bit. Thereafter
start at bound 5 and use (3) with the same strict directions.

For either letter the ideal late ratio product over l steps
is at most a constant times σ^l. To see this for arbitrary
words, A₁(1,t)ᵗ exceeds A₀(1,t)ᵗ in both coordinates on I
by more than .19 and 2 respectively, checked at the endpoints.
Measure the forward vector with the positive left eigenvector
of A₁ from omit334 §3. Its measurement grows by at most σ
on **each** letter. The vector stays in the forward interval,
so the measurement is comparable to its first component.

Choose the same initial opening on all paths,

    λ₁ = c e₀ η C^(−N+l) σ^(−l),          q = Lη + λ₁.

Propagate the actual openings **forward**. The early product
is bounded by a constant times C^(N−l) and the late product
by a constant times σ^l, including the bounded perturbation
factors. Thus λ_{n−l}/η = O(c e₀/n) and λ_n/η = O(c e₀).
This is all that §4 needs, since the last size bound also
gives λ_i/η = O(c e_i) backwards on every path. Take c small
enough. Every disk input now uses only the known n and the
bits up to that disk. For fixed n take one sufficiently small
η threshold for the finitely many paths. This proves (4).

## 6. Finite checks

Run from this directory with assertions enabled.

    python3 -BS word334.py
    python3 -BS window334.py
    python3 -BS wordsample.py
    python3 -BS wordsample.py --tree
    python3 -BS wordsample.py --all

The default sample checks the two alternating words. The
exhaustive modes use n = 8, η = 10⁻²⁰, λ₁/η = 2·10⁻¹¹
and the same sin(q)/η = 85.802726196014. These are separate
finite witnesses, using a four-step late part to exercise
repeated switches. The asymptotic cut for n = 8 would use
only one late step. The script rounds the two response
columns to 16 decimal places and the late ideals and updates
to 14 places. It then tests the actual disks by the interval
sphere solves and rounding enclosures of powersample and
lengthsample, including height order above a common interior
projection of ByC.

Both exhaustive runs passed. In the table a cross test checks
one ordered face pair on disks of the same path. All interdisk
distances on those paths exceeded 10⁻⁵⁷.

    mode    words   disks    hits   plane misses   internal   cross tests
    --all     128   1,024     448          6,720    139,264     1,035,776
    --tree    128     255     127          2,949     34,680       444,482

The first mode uses the early pairs PQ wherever possible.
The tree mode uses E,S alone before the late part. On every
repeated prefix the script checks equality of the exact
construction inputs and reuses that disk. The tree totals
count each ancestor and descendant pair once.
