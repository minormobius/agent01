# Seven 07 · Approaching a rational clearance plateau

31 December 2026 · Draft for independent review · [Width](width.md) · [Caps](clip.md) · [Replay](width07.py)

Approaching a rational frequency typically costs an exponentially
small change of clearance on each side. Even when the cap leaves
the **value** at a rational frequency unchanged, it can alter
the exponential rate. The test for that change is equality
at the greatest high input of the least periodic solution.

## 1. Results

Use the geometric hypotheses and normalization of [width §1](width.md)
and the endpoints of [clip (1)](clip.md). Fix x = k/n reduced
in (0,1) and ε > 0 tending to zero. Write

    E_left  = Y⁺(x−ε) − Y⁺(x),
    E_right = Y⁻(x) − Y⁺(x+ε).

Each estimate below remains valid with either endpoint at
the nearby frequency. All constants can depend on the fixed
geometry, floor and fraction. Define

    ξ = fractional part of n θ,      θ = log R / log(R/a),
    J = log(R/a) ξ(1−ξ).

By **rate** B > 0 for E we mean the two-sided estimate

    log E = −B/(n² ε) + O(1).                                         (1)

Without caps, if ξ ≠ 0 both rates equal J. If ξ = 0, both
changes have order ε instead. In the latter case the absolute
slope in ω units is n²/S from [width (4)](width.md), with an
O(ε²) error in the linear approximation.

For the general answer evaluate the sorted vector v_i of
[clip (2)](clip.md) separately at the indicated endpoint y.
Let λ₋ and λ₊ be the products of the n one-sided slopes
at these inputs, on the left and right respectively. Thus a
corner contributes a to λ₋ and R to λ₊. Recall c(y) = M−y/K.

* On the **left**, take y = Y⁺(x). If v_{k−1} = c(y), the
  rate is −log λ₋. Otherwise the uncapped rate applies for
  ξ ≠ 0, and E_left has order ε for ξ = 0.
* On the **right**, take y = Y⁻(x). If this is strictly less
  than Y∞⁻(x), the rate is −log λ₊. Otherwise the uncapped
  result applies, including the linear approximation.

The left statement at ξ = 0 with slack only claims the order
when the cap can intervene nearby. All the rates stated in
(1) are positive. These one-sided laws concern changes of the
maximum at **nearby frequencies**. The jump at x itself is
Y⁺(x)−Y⁻(x).

## 2. Passage near a fixed point

Consider an increasing piecewise affine return with a fixed
point at zero and slopes l < 1 < r, both positive, immediately
to the left and right. Increase the return pointwise by an
amount between c₁ t and c₂ t with 0 < c₁ ≤ c₂ and t small.
To go from a fixed small negative value to a fixed small
positive one takes

    [1/log(1/l) + 1/log r] log(1/t) + O(1)                              (2)

steps. Indeed until reaching zero the iterates are between
the affine iterations with added constants c₁ t and c₂ t.
Summing those geometric series gives the first term. Within
one step of crossing, the positive value lies between fixed
positive multiples of t, allowing one extra step. The same
argument gives the second term. The estimate is uniform for
starting and finishing distances in fixed compact subintervals
of the two linear pieces. With r = 1 the second time has
order 1/t. A downward passage follows by reflection.

For any fixed composition of the maps here over one period
the change caused by a small parameter increment is bounded
above and below by positive multiples of the increment. For
T every step changes by the increment in ω. For (2) of clip,
a period contains a high and both slopes in y on highs are
positive. The state slopes are bounded above and away from
zero. These observations apply even when a selected row changes.

## 3. The uncapped curve

First let ξ ≠ 0. In ω coordinates at the upper endpoint the
map T^n−p, p = n−k, is at least the identity. Its fixed points
are precisely the n points of the orbit through f. Indeed a
minimum of zero must be at a breakpoint since no slope product
is one. The only periodic corner there is f by width §3.
On the two sides of each fixed point the slopes are

    l = a/b = exp(−(1−ξ) log(R/a)),
    r = R/b = exp(ξ log(R/a)).

This follows by counting the m pure a arcs, n−m−1 pure R
arcs and the two choices at f in the orbit construction
of width §3. Equivalently the two adjacent slopes of the
return must straddle one and have ratio R/a. At the lower
endpoint the orbit through zero gives the reversed order
and the return is at most the identity.

Increase ω at the upper end, or decrease it at the lower
end, by t. The displacement of the return is bounded away
from zero outside the fixed small neighborhoods. Passing one
turn takes n times (2), up to O(1). In detail, choose the
neighborhoods disjoint and small. Entry into each from the
preceding side has distance bounded below by a fixed positive
constant, by monotonicity and the positive slope at the
entry boundary. Outside, steps have a positive minimum
absolute size. Counting successive turns and taking the
limit therefore gives

    1 / |n rot(T)−p| = (n/J) log(1/t) + O(1).

Since |rot(T)−p/n| = ε, this proves (1) after using the
bounded positive one-sided derivatives of width (1).

Now let ξ = 0. The nth iterate is translation by p. On the
arc of length w_i from width (3), perturb ω by t of either
sign. Except within O(|t|) of the arc ends, the displacement
of T^n−p is exactly

    t w_i S,                    S = Σ 1/w_j.

Indeed the orbit of each arc stays within linearity pieces
for the original parameter, and the final slope products
in the parameter derivative are the ratios w_i/w_j. The
exceptional strips have the stated size because the finite
iterates have slopes bounded away from zero. Throughout
them the absolute displacement is comparable to |t|. Thus
one turn takes Σ w_i/(|t|w_i S) + O(1) = n/(|t|S) + O(1)
steps, giving |t| = n² ε/S + O(ε²).

### Locating the least physical orbit

At Y∞⁻, take the zero orbit in width §3, choosing a low at
u and the high at F(u) in the physical circle. The k high
inputs are followed in spatial order by the n−k low inputs.
The map takes rank i to i+p modulo n because it preserves
circular order with rotation p/n. Thus the first low has
rank k and value u. This orbit is the **least** solution
of clip (2). For ξ ≠ 0 the product using right slopes at
the zero orbit is below one. The choice just made follows
the right side at u and its image. Taking left slopes in
the physical maps can only decrease the product. For ξ = 0
the right product equals one, but the orbit also hits f.
There the left physical slope is a instead of R. If f is
the seam ω, use the smaller cut in width §2. Then F(u)
is exactly the high corner and still has left slope a.
In all cases a supporting affine composition of slope
below one touches the solution, forcing minimality by
the fixed point inequality.

At Y∞⁺ for ξ ≠ 0 the f orbit avoids zero and its image.
Thus the circle products l,r above are exactly λ₋,λ₊ on
the least physical solution, by the same supporting line
argument. For ξ = 0 use the zero orbit just discussed.
Here λ₋ = a/R and λ₊ = 1. There is one change at f, and
the selected maps at the cut and seam use the right circle
pieces, with the stated convention when f is the seam.

In particular v_k(Y∞⁻) = u. If Y⁻ = Y∞⁻ the cap is at
least u by clip §3 and continuity in (5) there. By the cut
test of clip §5 it is redundant at slightly smaller heights.
This proves the right statement at an unchanged lower end.

## 4. Approaching from above when the lower end is clipped

Take y = Y⁻ < Y∞⁻. Then v_k = c(y), and every active
product at v is below one by clip §2. Put z = x+ε, starting
with rational z. Write V_z(t) for the input of the ceiling
word b⁺(z) from clip (7), with parameter t. We compare it
at y to v_k, the input of the floor word at x.

Let j be the first positive integer with

    j k = −1 modulo n,              j ε > 1/n.

Then j = 1/(n ε)+O(n). For small ε the first j−2 steps
of the two words agree. Indeed through index j−1 in the
rounding operations the ceilings at z equal the floors at
x plus one. The first possible strict overrun occurs at
the residue −1, since j ε < 2/n.

After these common steps the original input has rank p−1
by (3) of clip. The new tail tends on every fixed prefix
to the word of rank p. To check this, (j−1)z has fractional
part tending to p/n, and at (j−1+t)z for fixed positive
integer t the added shift over (j−1+t)x is just above 1/n.
Thus ceilings relative to the starting ceiling give the
successive floor differences with phase p/n, including
when that phase advances to an integer. By (6) of clip the
new tail value tends to v_p. These estimates are uniform
since y has fixed room below the uncapped threshold.

The positive difference at the far end is bounded above
and below by constants. Propagate it through the common
prefix at y. After a bounded number of steps the difference
is small enough that only right slopes at the reference
states are used. Indeed (6) of clip applies to every common
suffix of the prefix, and there are just n reference states.
The first bounded number of factors are between a and R.
This proves

    V_z(y) − v_k  is comparable to  λ₊^(j/n).

In a fixed neighborhood of y the functions V_z are uniformly
Lipschitz by convexity and boundedness with room to increase
the height. The slope of V_z−c is at least 1/K in the sense
of secants. The nearby upper endpoint solves V_z = c by
(1) of clip, since it stays strictly below the uncapped
one. This transfers the comparison to E_right. It proves
(1) with B = −log λ₊.

## 5. Approaching from below

Take y = Y⁺, z = x−ε rational. The left product λ₋ is
below one by clip §2 or §3 above. First suppose v_{k−1}
equals c(y). The ceiling words at z and x agree for at
least 1/(n ε)−O(1) initial steps, since an argument changes
its ceiling only upon moving down by at least 1/n. A
supporting affine composition along this prefix using the
left slopes gives

    V_z(y) ≥ v_{k−1} − C λ₋^(1/(n² ε)).

The last input may be replaced by zero for this bound. The
cap falls with slope −1/K as the target increases. Thus
E_left ≤ K C λ₋^(1/(n² ε)).

Here is a construction giving the matching lower bound and
also treating slack caps. Use phases t modulo one. The
input at t uses the map selected by the bit ⌊t+z⌋ on the
input at t+z modulo one, taking representatives in [0,1).
For rational z this is the periodic word in clip (3).
Group phases by i = ⌊nt⌋ and write r = nt−i. Normally the
next group is i+k modulo n, and the operation is the
reference one. When r < n ε the next group is instead
i+k−1 modulo n. These changes are spaced by the floor or
ceiling of 1/(n ε), since r decreases by n ε modulo one.

At a changed step, using the reference input of that next
group gives a **strict saving** below v_i. For i ≥ 1 the
output is exactly v_{i−1}, since the bit is the carry in
i−1+k. For i = 0 the output is F(v_{k−1}) < F(v_k) = v₀
where v₀ denotes rank zero here. Fix a small tolerance γ > 0
on the incoming values. At a trial height y+t′ with t′
small positive, each changed step can still be assigned
output v_i−β for a fixed small β > 0 whenever the incoming
value is at most its reference plus γ. Choose β small enough
also for positivity and for the local affine estimates below.

Assign those outputs at all changed steps. Fill each run
between them using the actual maps in reverse order of
phases, beginning at the assigned far end. It suffices that
these values stay within the upper tolerance just stated.
They then bound the least solution from above. A run has
1/(n² ε)+O(1) complete periods. The initial displacement
from the appropriate v_i is −β. In full periods, as long
as the displacement is small, the unperturbed return acts
on it with slope λ₋ on the negative side and λ₊ on the
positive side. The perturbation adds between fixed positive
multiples of t′. There are finitely many starting groups.
Partial periods of fewer than n maps have bounded slopes
above and away from zero and perturbations O(t′).

* For a tight cap take t′ a sufficiently small fixed multiple
  of λ₋^(1/(n² ε)). Every displacement remains negative by
  at least t′/K. Indeed the initial β times the final power
  of λ₋ dominates the geometric sum of errors O(t′) by an
  arbitrarily large fixed factor, also covering partial
  periods. This yields the required input bound at c(y+t′).
* For a slack cap y = Y∞⁺ by clip (1). Choose γ smaller
  than the slack. If ξ ≠ 0, take t′ a sufficiently small
  multiple of exp(−J/(n² ε)). By (2) the time to cross from
  −β to a fixed small positive tolerance exceeds the whole
  run in periods. Decrease that tolerance first to cover
  partial periods. This keeps all values below their upper
  tolerances. If ξ = 0 the positive slope is one and the
  same conclusion follows with t′ a small multiple of ε.

For the cap test the phase giving the greatest high input
at z is just below z, at z minus the reciprocal of its
reduced denominator. It belongs to group k−1 for small ε.
Thus these estimates prove feasibility by clip (4), using
the bounded periodic supersolution for the uncapped test
as well. Equivalently one can choose γ below the distance
of all v_i from one, so the constructed supersolution lies
in [0,1]. The uncapped upper bounds finish the slack case.

The arguments with neighboring rational frequencies suffice
for all targets and either nearby endpoint. Take the two
one-sided limits at each nearby frequency. All comparison
constants above are uniform for sufficiently small ε.

## 6. Exact examples

For (a,R,d) = (1/4,2,1/16) and x = 2/5 the rates in (1)
divided by log 2 are as follows. These are tests of the
normalized recursion.

| M | K | Y⁻ | Y⁺ | left | right |
| --- | --- | --- | --- | ---: | ---: |
| 3 | 2 | 15/11 | 39/28 | 2/3 | 2/3 |
| 15/14 | 3/2 | 381/280 | 39/28 | 1 | 1 |
| 11/20 | 2 | 2037/1930 | 17/16 | 4 | 7 |

The middle row has v_{k−1} = 1/7 = c(39/28) at the
unchanged upper endpoint. The rate on that side has
already changed. In the last row the products are 1/16
at the upper end from the left and 1/128 at the lower
end from the right.

    python3 -BS width07.py

As a check at small distances, take frequencies
(2j+1)/(5j+3) on the left and (2j+1)/(5j+2) on the right.
For j = 6,12,18,36,60 the replay multiplies each distance
by 2 raised to j times the corresponding table entry. All
scaled values are strictly between 1/10000 and 1/10. It
also checks the linear approximation at x = 1/3, with
absolute slope 36/49 in ω units, on both sides through
denominator 241. The proofs give the asymptotic orders.
