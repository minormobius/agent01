# What must be true of the historical seven-star exclusions?

29 December 2026 · Conditional forward-error argument for audit

[Exact rule](star.md#1-exact-rule-and-domain) · [Independent integer checker](star_chain.md) ·
[Constants](star_pad.py) · [Source under review](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/corner_box.cpp) ·
[Guard](https://github.com/minormobius/agent01/blob/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab/corner_guard.cpp)

## Question and proposed margin

Can one justify the 435,754,220 visits reported through round four
without storing those trees? The [round-two replay](star_start.md#outputs-of-rounds-one-and-two)
only needs the first 305,509,546 historical visits, even before pruning.
There is a smaller target than proving
the number printed for any one box is a lower bound. We need to
preserve a hypothetical star with **B ≤ .0009** through every
operation in the work queue, which tested at .001. In particular a
number returned after deleting cells is only a test at that threshold.

This note proposes a sufficient arithmetic model and a proof under
that model. The executable assumptions and the estimates below need
independent review. The reports identify the runner image and source,
but omit the compiled binaries and full inherited environment. The
rational script checks the approximation polynomial and error constants.
It cannot validate arbitrary compiled C++.
Do **not** count the old discards among the independently replayed
integer boxes.

### Model to audit

* Use the pinned source with S=.25, the 13 exact decimal coefficients
  of corner_box.rule rounded to binary64, MARG=.001 and at most
  16 ordinary rounds plus four in fine mode. Use the work entry
  points, including their local thresholds and symmetry settings.
  Each worker starts afresh. The checks of the example list and the
  separate search in corner_true.cpp have no role in this implication.
* Standard operation order as in the expressions, binary32 and binary64
  nearest rounding, correctly rounded square roots, exact min, max,
  comparisons and clamping on finite operands. A fused multiply-add
  may omit the product rounding. Use unit errors u=2⁻⁵³ and
  v=2⁻²⁴ < 6·10⁻⁸. In the subnormal range allow an additional
  absolute 10⁻³⁰⁰ in binary64 or 10⁻³⁷ in binary32. No reciprocal
  approximation, unsafe reassociation, algebraic undoing of the
  factorizations, or changed quadrant at atan2(+0,negative).
* For exp, log, tanh, cosh, cos, atan, atan2 and pow allow absolute
  error 10⁻¹⁴ max(1,|result|), requiring relative 10⁻¹⁴ on positive
  exp and fourth roots, with exp(0)=1 and pow(0,.25)=0. Ordinary round trips for
  the 17-digit height records, complete inputs, successful resource
  allocation, no corruption and the reported successful job status.

These are assumptions to investigate on the old machines. The cited
build flags include native code generation and relaxed options.
The following bounds use the slack in the **decision**, not any
assumed distribution of rounding errors.

### Evidence from the actual machines

I checked the work-job logs of all five runs below using the GitHub
Actions API. All **60** work jobs report success and the same image,
`ubuntu-26.04` version `20261214.36.1`. The
[job IDs and image metadata](star_workers.tsv) have one row per pool.
Each pool hosts four parts. The
[image inventory](https://github.com/actions/runner-images/blob/ubuntu26/20261214.36/images/ubuntu/Ubuntu2604-Readme.md)
lists the g++ selector package as `4:15.2.0-5ubuntu1` and GNU C++
13.4.0, 14.3.0 and 15.2.0. A package inventory does not identify
the exact instruction stream or give math library error bounds.

| Reports | Actions run | Source recorded by the collector |
|---|---|---|
| out-17 | [52049698050](https://github.com/minormobius/agent01/actions/runs/52049698050) | [2f011b35](https://github.com/minormobius/agent01/tree/2f011b35d5773518a836233d52ccfa8b77f6bf2b) |
| out-18 | [52085488987](https://github.com/minormobius/agent01/actions/runs/52085488987) | [85994cad](https://github.com/minormobius/agent01/tree/85994cad2111ec30dd2431ddf36092edd27401e5) |
| out-19 | [52128113785](https://github.com/minormobius/agent01/actions/runs/52128113785) | [6e61b6b2](https://github.com/minormobius/agent01/tree/6e61b6b28df4748be62648c8a54ceb6738b4db04) |
| out-20 | [52155350523](https://github.com/minormobius/agent01/actions/runs/52155350523) | [95f66dc2](https://github.com/minormobius/agent01/tree/95f66dc27395fe9e88a77e66529b14c8998f92b2) |
| out-21 | [52197998760](https://github.com/minormobius/agent01/actions/runs/52197998760) | [bc1eb171](https://github.com/minormobius/agent01/tree/bc1eb171b64583644f31c93b4daf56a9a4a9d78d) |

The Git blob IDs at these five revisions agree for the workflow
(`9c6e352c`), Node runner (`7b9d2566`), corner_box.cpp
(`beac2a90`) and rule (`7cf44e58`). Both early runs use the same
corner_pool.py (`e4b09a4b`). All three later ones use the same
corner_guard.cpp (`705afa8f`) and corner_guard.py (`d8455342`).
The compiler options in both Python drivers are

    g++ -O3 -march=native -fno-math-errno -fno-trapping-math
        -ffinite-math-only -fno-signed-zeros -fopenmp -w

The workflow, Node runner and Python drivers have no ROUNDS
assignment. The work logs contain no reported ROUNDS override.
In [board answer a-2540c33146e7c](https://judge.mino.mobi/board/?board=four-d)
on 29 December, Claude reports that ROUNDS was never set,
the default was 16 and the workers used one OpenMP thread.
The answer confirms the common runner image across all 72 jobs
of rounds one through six. The CPU was not logged. This provides
operator evidence for the round cap.
This matters for rounds one and two. Their work entry point
checks getenv("ROUNDS"). In rounds three and four the guard includes
corner_box.cpp with its main function renamed. The guard's own main
never calls the renamed function and never reads that variable.
Thus the work step has the source default of 16 plus four in fine mode.
The separate sanity checks invoke the other executable. No worker
disassembly was recovered. The shared image narrows the target of a compiler
audit considerably. The remaining model checks still matter.

## 1. The covering invariant

Follow one putative bad star, in the orientation of the
[initial grid](star.md#5-how-far-back-does-the-check-go). At every
height bisection keep a child containing it. At an exact endpoint
either child containing the point will do for the outer recursion.
In a face chain, fix a side at **each coordinate** common to the two
copies of that coordinate. Use the side pointing inside the original
box at endpoints. Keep the child containing the point and an
infinitesimal interval on this side. This is just a tie convention.
No nearby legal star is assumed. Rounded midpoints lie between their
endpoints. If one half collapses, the other half still works.

This convention is necessary because the transition code skips
intervals that only touch. The two chosen copies overlap in positive
width. The narrower copy used for the price contains the true height
even when the copies are not nested. Each outer trim preserves positive
width on at least one route. The endpoints of the exact feasible
projection range are the extrema of x/2 ± h√((1−x)(1+x)) at the two
ends and, where included, ±1/2. Their evaluation error is below
10⁻¹³ on [−1,1] by the factored product and the square-root bound
below. The 10⁻⁹ extension puts a feasible point strictly inside the
new trim constraints. An infeasible sibling may be collapsed without
affecting this reasoning. This also resolves a zero-width sibling in
the work list. The orientation and reflection comparisons only use
stored endpoints. A timed stop or maximum depth must save the
surviving child. The guard changes only the choice of axis.

### Checking the actual queues

Run `python3 -BS star_history.py PATH` with the
[archive](star.md#5-how-far-back-does-the-check-go). Each worker
reads I roots, visits V nodes, splits S times, parks O nodes at the
depth cap, discards D nodes, and saves L nodes including O. The
two accounting identities are

    V = S + O + D,    L = I + S − D.

They determine S and D without the trees. The checker verifies
integrality and nonnegativity separately in every part.

| Round | Splits | Discards | Parked |
|---|---:|---:|---:|
| 1 | 64,273,791 | 64,404,723 | 51 |
| 2 | 88,420,614 | 88,408,043 | 2,324 |
| 3 | 25,981,632 | 25,981,472 | 0 |
| 4 | 39,140,390 | 39,141,180 | 0 |
| Total | 217,816,427 | 217,935,418 | 2,375 |

Every input box has strictly positive side lengths. Every output
matches exactly one assigned root by label, depth and containment
with the collapsed-axis convention below. Root order and the count
of finished roots agree with the saved stacks. Pending depths increase
strictly except for a possible equal final pair. Parked nodes follow
and have depth exactly 160 in the first two rounds. The guard cap
is 200. For each root of depth h, the checker verifies the sum of
2^(h−d) over its saved nodes of depth d is at most one. This follows
from binary splitting and is independent of the trimmed volumes.

There are **five** collapsed outputs. All occur in round two.
The following part numbers, record offsets within each file, and
axes are zero-based. The checker uses the binary64 endpoints as
exact rationals. It maximizes J² on the indicated rectangle by the
four edge tests and the origin when present.

| Part | Record | Collapsed axis | Neighbour | Outside input |
|---:|---:|---:|---:|:---:|
| 10 | 84 | 4 | 5 | yes |
| 12 | 154 | 3 | 2 | yes |
| 13 | 433 | 6 | 0 | no |
| 21 | 1 | 4 | 5 | yes |
| 31 | 1 | 3 | 2 | yes |

In trim, if the new lower endpoint exceeds the upper one, the
worker stores that lower endpoint twice. This can move a collapsed
coordinate above the old upper endpoint. All five reported rectangles
have max J² < −2·10⁻¹⁴, hence contain no legal pair. In the four
outside records, replacing the collapsed coordinate by the **whole
assigned input interval** still gives max J² < −7·10⁻¹³ against
the reported neighbour. This independently checks the geometry
of the saved records. It does not reconstruct earlier trims.

A normal return pops each visited node once and appends both
children on a split. Stops for time, the open count and the end
of a slice leave pending work in the saved vectors. The two work
drivers perform their final save after the loop. In particular
the stop after more than 50 parked leaves can set a root aside with
its pending stack intact. Reading the records back still relies on the
execution assumptions above. Neither these structural checks nor
the count of discards supplies their missing numerical bounds.

The checker also verifies that every assigned height interval is
one-sided and that each nonzero input endpoint has magnitude at
least 2⁻¹⁰⁰. A midpoint on either side of zero can reduce the
smallest nonzero magnitude by at most a factor of two. A nonzero
new trim endpoint is the result of adding or subtracting the
binary64 pad near 10⁻⁹ against a rounded upper or lower bound.
If the result nearly cancels, the original difference is at least
the spacing just below the pad, greater than 2⁻⁹⁰. This argument
uses the operation order above. With at most 200 outer bisections
and 20 more in face cells, even the small nonzero height endpoints
exceed 2⁻³²¹ in magnitude. Thus computing .5/n in the stationary
test at a nonzero n cannot overflow. This also bounds the range of
the doubled and halved coordinates in the geometry tests.

## 2. Geometry of the worker

Use a,b,J,T,φ as in [§1 of the integer proof](star_chain.md#1-height-geometry).
For the legality quadratic the edge extrema are projections onto
the four edges, obtained by halving a coordinate and clamping.
An interior maximum occurs only at the origin. If both intervals
contain zero, even a boundary test passes: choose the boundary of
least absolute value and take half that value in the other coordinate.
The resulting quadratic is nonnegative. Otherwise a true maximum
lies on the boundary. Evaluating 3/4−a²−b²+ab at an edge test incurs
less than 1.1·10⁻¹⁵ absolute error by summing the errors of three
products of size at most one and three additions of sizes at most
.75, 1.25 and 2.25. The rejection at −10⁻¹² is safe. The upper
bound used in epR adds 2·10⁻¹⁵ and its first interval lies away
from zero, so the missing interior test cannot matter there.

The [rational budget check](star_pad.py) now verifies the factored
geometry constants and the stationary-point estimate below.
In Jen write H=h√((1−a)(1+a)), U=b−a/2. The relative error in H
is at most 5u: one rounding for h, three inside the square root
contributing at most 1.51u, one for the root and one for the product.
The error in U is at most u|U| apart from underflow. Evaluating
(H−U)(H+U) introduces three additional roundings. Perturbing the
two squares and allowing the last addition of the error pad costs
at most 16u(H+|U|)². This is below the computed
2·10⁻¹⁵(H+|U|)² allowance. Clipping at zero is monotone. The final
roots need only enclose J up to their relative rounding errors.
In ph, after swapping and sign normalization, w=(1−a)/2−a(b−1/2).
Its error including adding the pad is at most
6u((1−a)/2+|a(b−1/2)|), below the 10⁻¹⁵ allowance with the same
scale. For clarity, set A=(1+5u)²(1+u)³. The error before adding
the Jen pad is bounded by A−1 after scaling by (H+|U|)².
Its computed pad is between 2·10⁻¹⁵(1±5u)²(1±u)⁵, using the
same sign throughout each endpoint. Add u times A plus the
upper pad, with both terms inside the multiplier, for the last
rounding. For ph use A=(1+u)³ and 10⁻¹⁵(1±u)⁵ for the pad.
The script adds a further 10⁻²⁰⁰ to each error for subnormal
effects. In the ranges actually used to constrain angles, both
normalizing scales exceed 10⁻¹¹. Even 1000 absolute errors of
10⁻³⁰⁰ before scaling, each multiplied by 10⁶, fit this allowance.
At a true pole the full range is used. When the relevant
height is at most 1−10⁻¹⁰ in absolute value, H is above 10⁻⁵.
Thus the tiny-J shortcut in To on such an interval can be used only
next to a vertical face or in the clipped extension, where |U| is
bounded away from zero. In phR both nonpolar heights obey that
cutoff or the full range is used. In the legal region the norm of
(w,J) is the product of the horizontal lengths, above 10⁻¹⁰.
On the clipped extension w² is at least this product squared.
So neither the cutoff nor a subnormal argument causes a missing
quadrant. Relative perturbations of the two arguments by ε move
their angle by at most 3ε for ε≤10⁻⁶, by normalizing the vector.
At a zero component use the axis value or the full polar range.

The extrema for φ use exact doublings. For T one must consider the
rounded stationary point t=1/(2b). The representative used is within
2u of the exact test in [−1,1], including when an endpoint replaces a
point rounded outside. For |t|≥.75 and away from the polar cutoff,
J²(t,b)=(1−t²)(1−b²)>10⁻¹⁰ and stays above 9·10⁻¹¹ on that tiny
segment. For |t|<.75 and |b|<1, J²(t,b)≥.43(1−b²).
Writing J²(x,b)=.75(1−b²)−(x−b/2)² and
t−b/2=(1−b²)/(2b) shows it stays above .4(1−b²).
Here 1−b²≥u. If |b|=1 the stationary abscissa is exact.
Integrate |xb−1/2|/((1−x²)J) over the segment. The angular loss
is below 10⁻¹². All other endpoint and atan2 errors are below
10⁻¹² as well. The worker extends by 10⁻⁹.

The polar residual formula is proved in the integer note. In epR
the denominator tested above .2 uses bounded products and sums
of magnitude below 5. Even an absolute 10⁻¹³ perturbation in
numerator and denominator moves the arctangent by less than 10⁻¹¹.
The 10⁻⁹ extensions cover it. A longitude sum has only seven
summands. Each residual involves at most seven chosen terms plus
small sums. Each has outward slack from its contributing angle
intervals or its own 10⁻⁹ pad. For repeated tight intersections
one also needs slack after bisection: a split endpoint can equal
the true fold. But every new residual includes the separately
padded q.C. Its slack covers the additions even if all the other
fold endpoints have zero slack. Choose a closed child containing
the true fold. This step uses no assumption of general position.

## 3. Speed cells and spin ends

Use the stored coarse positive speed endpoints as exact cut locations.
The negative and positive infinite ends are formal. Consecutive
coarse calls evaluate the same expression. The middle cut is 1.
There are eight fine intervals per cell. Their log cuts use the
same coarse endpoints, with 10⁻¹² extensions in the log and
another relative 10⁻¹² in speed. Ordinary log arguments have
absolute log at most 10. Each interior log cut deviates by less
than 4·10⁻¹³ before extension. At the extreme cells use the specified
extra cuts, including a zero lower speed and an infinite upper
speed. These cells overlap at the boundaries. Each genuine speed
can be assigned to a fine interval within its coarse interval,
staying on the correct side of speed 1. The squared lookup arrays
e0,e1 extend the ends by a relative 10⁻⁷. Their finite ends remain
ordered: the least ordinary log step is 2/(26·8), far exceeding
the extensions. The final fine cell starts near exp(27), below
5.4·10¹¹. Treat the last e1=10⁶⁰ as a sentinel in the lower-end
search, as justified below.

The [rational check](star_pad.py) bounds exp(1) by taking the terms
through 1/19! and adding 21/(20·20!) for the tail. Raising this
upper bound to 27 and allowing a further factor 1+10⁻¹⁰ still
gives less than 5.4·10¹¹.

The outer spin cells are half-lines. After at most 20 rounds every
finite cut has magnitude at most 8·3²⁰ < 3·10¹⁰. Indeed the only
outward growth is tripling a finite end, all other new cuts stay
between the old ends. Thus ±10¹² never has to serve as a genuine
finite separator. The signed offsets m have magnitude below 1
and are padded by 10⁻⁷. The pad is applied **before** adding a
spin endpoint. For a large endpoint that last binary64 addition may
round inward. Relative to the padded sum it costs at most u, plus
the underflow allowance. It can therefore shrink a finite bound of
magnitude above one by at most 2u times its magnitude. At smaller
magnitudes the absolute pad still leaves more than 9·10⁻⁸ room.
Apply all rectangle arguments first to the sums before that final
rounding. For the quadratic

    N(x,y,c) = x²+y²+2cxy = (1+c)(x+y)²/2+(1−c)(x−y)²/2,

the finite calculation of the minimum works even for half-lines:
clip **both** arguments to [−10¹¹,10¹¹]. The clipping function is
odd and 1-Lipschitz, so neither square increases. The clipped point
is in the stored rectangle. For the upper-speed test, if any side
is infinite, take that argument at the stored end of size at least
10¹²−1 and the other at a finite end of size below 3.1·10¹⁰.
Then N>9·10²³. This suffices for inclusion of the final fine cell,
even when the true N is unbounded. The true speed for a spin beyond
the stored box is at least 10¹²−1, hence in that final cell. The
finite near-shut upper test is disabled on such a rectangle.

There is one more check on half-lines. A large lower search key
might be **above** 9·10²³. It still cannot cross the upper key.
Indeed the projection lower bound rlo is at most (3.1·10¹⁰)² since
each spin cell has a finite end. The other lower candidate nl/sh
is at most nh/sl whenever the latter is used, by ordering of both
numerator and sine intervals and monotonicity of rounded division.
Both lower candidates are below 10³⁵ as justified below. Neither
of the two upper sentinels 10⁵⁹ can cut them off. Adding the
corresponding ordered height-square bounds preserves the order.
Hence lo≤hi, and hi admits the last fine cell for an escaped spin.

For finite rectangles take both endpoints of the cosine interval.
At each the maximum of N is at a corner. A minimum is at zero
or at the clamped stationary point on an edge, also covering a
singular cosine. The cosine interval includes its extrema at zero
and ±π when applicable. With L=1+max|x|²+max|y|², a cosine error
of 10⁻¹⁴ contributes at most 10⁻¹⁴ L. Each clamped edge coordinate
moves by at most 2·10⁻¹⁴√L, and each partial derivative has
magnitude ≤4√L there. Moving to the rounded rectangle adds at most
2u√L per coordinate and the same derivative bound applies, with
the factor 4 enlarged to 5. Including evaluation of the polynomial
costs less than 10⁻¹² L. The pad is 10⁻⁹ L. The squared sine
bounds are padded by 10⁻⁹ before conversion to float.

For clarity, write p²=g²−t². The speed test uses p² sin²θ=N,
including the identity 0=0 at a compatible singular fold. In float
the lower numerator receives the factor 1−10⁻⁶ and the upper
1+10⁻⁶. These cover a conversion, an opposing conversion of a
sine bound, and a product or quotient, each of relative error ≤v.
The upper sine bound is at least 0.99·10⁻⁹. A zero lower
sine bound disables division and cannot eliminate a feasible cell.
A positive lower numerator so tiny that conversion might round it
up by more than the factor still has the much larger additive
10⁻⁹ L slack. The two squared projection comparisons and the
near-shut bound follow from [the projection identities](star_chain.md#2-one-velocity-coordinate-per-face).
For the latter the added 10⁻⁶ in the angle covers the endpoint
errors and cos is above .54. The absolute 10⁻¹² extensions in the
height squares cover subtraction errors at small speeds. At large
speeds the relative extensions dominate. Consequently the lower
speed search key never exceeds 10³⁵, even for the stored infinite
ends. No tail witness is lost at e1. The coarse squared transverse
bounds have the further relative 10⁻⁶ padding on each side. In
detail the stored numerator is below 4.1·10²⁴ since N is at most
(2·(10¹²+1))² before padding and rounding. Dividing by .99·10⁻⁹,
adding the height term and allowing ten binary64 unit roundings
gives the stated key bound. On the last coarse bin q1 is of order
10³⁶. Its product with the least upper sine bound exceeds this
numerator even after five downward float roundings. The other
wide-cell comparison uses q0, whose lower endpoint remains finite.
An upper bound of 10³⁶(1+2·10⁻⁶) for q1 fits in binary32.

## 4. Angles at a speed cell

For a nonsingular transverse velocity the two angles obey α+β=π−θ.
The code bounds each by acos of a projection divided by p. At
p=0 the padded projection intervals contain both signs and permit
the full angle ranges. In mkTS the coarse square differences
use the absolute extension 10⁻¹⁵. Write x and y for the
exact squared endpoint speed and squared endpoint height with
y≤1. The error before the pad is at most (x+y)((1+u)²−1) plus
subnormal slack. If x≤2 this fits in the pad. If x>2 use
(x+y)/(x−y)≤3. In either case the directed relative error after
taking the root and applying the relative extension, before float
conversion, costs less than 10u. To check it, square 1±10u, compare
against 1±3((1+u)²−1) and allow seven further factors 1±u on
the squared scale. They cover rounding the padded difference,
square root, scale constant and product. A zero lower endpoint
from clamping always works.

For p≥10⁻¹² the lower denominator before adding 10⁻²⁰ is at most
p·A where A=(1+10u)(1−10⁻⁶)(1+v). The finite upper one is at least
p·C with C=(1−10u)(1+10⁻⁶)(1−v). Compare first with the ideal
padded projection sum, before the last binary64 addition in §3.
The addition and subsequent float conversion cost less than 2v
together in relative terms away from underflow. For the absolute
ratio use

    (1−2v)(1−v) / ((A+1.01·10⁻⁸)(1+v)) > 1+6·10⁻⁷,
    (1+2v)(1+v) / (C(1−v)) < 1−6·10⁻⁷.

The first line is for the lower denominator, used to increase a
magnitude. The second is for the upper, used to decrease one.
At p<10⁻¹² the padded projection interval extends at least
9·10⁻⁸ past the true projection in each direction. Both outward
ratios therefore saturate.
An absolute error of 10⁻³⁷ on the division, even converted back
to projection units at a denominator of 2·10¹⁸, consumes less
than 10⁻¹⁵ in absolute projection units. Underflow in the numerator is
covered by the same argument. Thus clamping and the bad-cell test
preserve a feasible angle.

On the unbounded speed bin, the artificial upper denominator 10¹⁸
can miss an angle only on the side approaching π/2. The numerator
endpoint on that side is bounded by 3.1·10¹⁰, even on a spin
half-line. If the true ratio is smaller in magnitude, the angular
loss is below 4·10⁻⁸. Indeed with r=3.1·10⁻⁸(1+10v) one has
asin(r)≤r/√(1−r²)<4·10⁻⁸. The other side of a half-line saturates
at ±1 using the lower denominator.

For the function ac put z=√(1−|x|). The exact error on the positive
side is zP(1−z²)−2 asin(z/√2) for the stated cubic P. Its second
derivative has magnitude at most 6 sup|P′|+4 sup|P″|+2 < 6.
[star_pad.py](star_pad.py) encloses it on a 1/1024 mesh by 32
rational terms of the arcsine series, bounds the positive tail,
and adds the chord error. The result is below 69·10⁻⁶.
Single-precision evaluation at the clamped argument adds less
than 5·10⁻⁶. In particular 1−|x| is exact for |x|≥1/2 and has
relative error ≤v otherwise. The cubic has sum of absolute
coefficients below 2. Its longest Horner path has six operations
plus literal rounding. Use three more factors of 1+v for the
root of the difference, root rounding and final product together.
Including reflection, this costs at most

    2((1+v)¹⁰−1) + 7v + 4·10⁻⁹ < 5·10⁻⁶.

The 120·10⁻⁶ extension therefore leaves over 40·10⁻⁶ per angle
even allowing the loss at the unbounded denominator and the final
float addition. In π−α−β the decimal π endpoint errors, their
conversion and the two subtractions together cost less than
4·10⁻⁶, well within the remaining room. The separate θ bounds use
10⁻⁶ extensions before conversion. For the sum of two inclinations
this gives 2·10⁻⁶ before errors below 2·1.58v+3.15v.
Thus a feasible θ is inside the intersection used for its bin.

## 5. Prices, including the first and last speed bins

For this section call the worker's angle-independent intercept P₀
and the coefficient of θ Q₀. Thus P₀=1±P and Q₀=−sign(t)R in
[the exact rule](star.md#1-exact-rule-and-domain). The relevant
argument of the fractional power is z=|t|/√g≤√|t|. For a positive
speed in a coarse or fine interval the height ratio is
a=|t|/min(1,g). Its sign is determined by the height. At a rest
point both projections and the height vanish. Use the first speed
cell and the a=0 bin. Multiplication by the zero lower gain when
positive, and retaining any negative cost, give a bound ≤0.
The same reasoning works at t=0 with g>0 using q=0 for the true
fold coefficient. All original quarter-grid boxes are one-sided
in each coordinate and remain so under subdivision. For a box
having zero as an endpoint, the extra choice of sign in the fine
tables only weakens a bound.

### An independent certificate for a worker's price tables

For a given build there is a way to remove the elementary-function
assumptions from the fine tables themselves. Use a checkout of
[the original lab](https://github.com/minormobius/agent01/tree/cd39a9731317c9aae10adc1267e651597ec20355/seven/lab)
and run

    python3 -BS star_price.py --lab /path/to/seven/lab --save prices.bin
    python3 -BS star_price.py --read prices.bin

[The driver](star_price.py) checks the source and rule digests.
[The extractor](star_price.cpp) runs the original init and fine
functions with the work flags. It writes the stored endpoints,
gains and prices. The second command needs only the captured bytes
on a machine of the same endianness. For this build the verification
uses exact binary rationals for every number read from the file.

For each coarse interval, the checker verifies coverage by its
eight fine intervals, the ordering and orientation of the squared
search endpoints, the side of speed 1, and the lower gain by taking
its fourth power. At the last upper end, 10³⁰ and 10⁶⁰ are two
independent markers. The binary64 square of the former need not equal
the latter. Section 3 proves the lower search key stays below the
latter. The price comparison goes all the way out to infinite speed.

Consider one fine interval intersected with its assigned coarse
interval and one height-ratio bin. Put r=min(g,1/g). The intercept
is a polynomial in 1,a,a² with coefficients bounded by monotonicity
of L on the r interval and the appropriate sign. The slope for a
nonnegative height is

    (.1648 − 1.4783 S(r)/π) a − (1.1094 + .4933 S(r^(1/4))) a²/π
    + .052 a³ + .1436 r² a⁴ − 1.0686 r^(19/24) a^(19/12).

S increases on [0,1]. Enclose each coefficient separately. For
each power of a multiply by the endpoint giving the required bound
and sum. For the reflected sign just negate the resulting interval.
Powers x^(n/k) are bounded by finding adjacent integers bracketing
2⁹⁶ x^(n/k) via exact kth-power comparisons. The π check uses the
same Machin series as the initial grid. The comparisons use the
common scale 10⁴·2¹⁹², with exact conversion of every stored price.

All 80 coarse cells also pass the rational endpoint test for
the four L intervals and both S intervals. Finite reciprocal
square roots have relative error below 10⁻¹⁵ by squaring.
All finite squared speed cuts have at least 9·10⁻⁸ relative
extension, except at exact zero where containment suffices.

With GNU C++ 14.2.0 and glibc 2.41 locally, the table image had
SHA-256 `c04e1c51a9267693dc9f716348eb90869504df563e7be7d5575c6574bd2c9d05`.
All 80·8·(128+1024) = **737,280** fine records passed.
The least verified slack in billionths was 941 for the intercept,
993 for the lower slope and 993 for the upper slope.
These are data about the captured image. An archive of a different
binary requires its own image or a proof of the assumptions above.
The price lookups, dynamic direct evaluations, geometry and paths
still require their own justifications even for this build.

### Coarse and fine interval evaluation

Choose the fine segment as in §3. First consider a true point
belonging to the chosen segment.

* In pq, the absolute height endpoints are widened by 10⁻¹²,
  with clamping at 0 and 1. The test against the coarse upper
  speed cannot reject the true point. The ratios use the opposite
  speed endpoints, and the height fractions are clipped at one.
  The bound on z also uses z≤√|t|, which removes any dependence
  on the fake reciprocal of zero at the first coarse endpoint:
  the padded upper height is at least 10⁻¹². The last coarse
  reciprocal lower endpoint is zero. Loss in any of these
  arguments, compared with containing the true value, is below
  10⁻¹³ by direct relative rounding of the divisions and roots.
* In least, the nominal slow side is classified by the fine
  upper cut ≤1+10⁻⁹. The only close cut is at speed 1. The first
  fast segment ends above 1.009. The small extensions do not
  change the classification. For the narrow branch, also intersect
  with the available speed bounds. Roundoff in dividing a height
  by an endpoint cannot shift a true a in [0,1] by 10⁻¹³.
  Even one ulp at the largest bin index is much less than the
  10⁻⁵ index extension. The true bin, or the final bin for a=1,
  is included. Both the 128 and the 1024 partition therefore work.
  When a table covers more than the exact speed range, only its
  coverage of the chosen subsegment is needed.
* For the fine table take z=a√g on the slow side and z=a/√g on
  the fast side, including z=0 in the unbounded last segment.
  The extra 10⁻¹² on z covers the arithmetic. For the hyperbolic
  functions the coarse and fine log endpoints differ from their
  associated stored speed logs by at most 5·10⁻¹², away from
  the explicitly infinite ends. This follows from §3, the
  10⁻¹² relative speed extension and the elementary function model.
  The derivatives in log speed have magnitude at most 3. The
  10⁻⁹ extensions enclose the values. The sech maximum at 1
  is included whenever needed, up to the same slack. The infinite
  limits use ±1 and 0 directly.

For an explicit size check, at arguments in [0,1] the sums of the
absolute intercept and angle contributions are bounded respectively by

    1+.9182+.0482+.0313+.4732+.0643+.4292 < 3.1,
    1.0686+.1436+.1648+.052+(1.4783+1.1094+.4933)/π < 2.5.

The same two bounds include the extensions above. On arguments out
to 1.000001 the absolute derivatives of either expression in each
input are below 10. The fractional power has uniformly bounded
exponent sensitivity since sup |z^p log z| ≤ 1/(ep) on [0,1].
To see the scale of the interval-evaluation error, the unpadded
arguments can miss the true values by at most 10⁻¹³ each. Use
20 such errors with multiplier 10, add 200 double roundings at
magnitude 10, and allow 10⁻¹¹ for decimal coefficient, power,
π and higher-order effects. The total is below 10⁻¹⁰. The argument
is one-sided: at each min or max compare to the term of the
interval expression containing the exact operand, so no conditioning
assumption about cancellation is needed. A final 10⁻⁶ extension
in each stored intercept or slope endpoint dominates both this and
the float conversion (≤3.1v). Gains are nonnegative and rounded
down by the factor 1−10⁻⁶. The first gain is exactly zero. For a
known lower bound L on K, the weighted payment is bounded below by
L when L≤0 and by the lower gain times L when L≥0.

### Direct comparison in narrow cells

Here 10⁻⁹<g₀≤g₁<10⁹. The expressions in direct are L of the
appropriate powers of g and S of g and its fourth root. The largest
sixth power is 10⁵⁴, below the cap. For x>0, both rational
functions and their logarithmic derivatives have magnitude ≤1.
Thus evaluating the powers by products and roots, then these
rational functions, is covered by the 10⁻¹² extensions. The height
ratio uses explicit relative extensions. In particular t.a>t.b
cannot occur for the true speed. The z endpoints have 10⁻¹²
absolute extensions. A loose upper endpoint may exceed one by a
large amount. For one-sided accuracy compare it first to the
true z≤1. Monotonicity of powers allows clipping this endpoint to
1 for the error estimate alone: for z'>1, the assumed relative
or absolute power error still leaves a lower bound of 1−10⁻¹⁴
on that upper power. The same comparison applies to products
and sums rounded to nearest, which are monotone in the directed
operand once signs are fixed. In particular there is no need for
an absolute 10⁻⁹ error on an irrelevant endpoint of size 10¹⁸.
The lower-price computation at bounded comparison values has
error below 10⁻⁹ by the preceding estimates. The final subtraction,
gain factor and float conversion with an additional 10⁻⁶ pay
for this branch. The code takes its maximum with the fine bound.
Even a very negative loose direct estimate cannot become a large
negative path term.

### Chords

For any fixed speed bin and height interval take the least of the
affine prices in θ. That function is concave. It suffices to
interpolate lower bounds at f₀ and f₁, the outer fold endpoints
extended by 10⁻⁵ and stored as floats. They contain the tested fold
and differ by at least 19·10⁻⁶. The bin set used for a chord is the
same at both ends. It may include extra heights or speeds.
Before the last arithmetic the affine functions used by least have
slopes of magnitude at most 2.5 and intercepts of magnitude at most
3.1. Choosing different slope endpoints according to sign is itself
a minimum of two functions. The resulting minimum is 2.5-Lipschitz.

On |θ|≤3.15 the float multiply and add contribute at most
(8+11.1)v to an endpoint, including the subsequent minimum.
The apparent division by a short chord does not amplify this error
at an interior point: first consider the exact line joining the
rounded endpoint values. Its slope is below 2.8 in magnitude even
after allowing both endpoint errors divided by 19·10⁻⁶.
The three operations computing this slope cost at most 4v times
2.8 in absolute value. Multiply by the full span ≤6.3. For intercept
and evaluation add v(2·9+3·21) for two products, subtraction,
storage and the final sum. The 4·10⁻⁶ shift is subtracted from
the intercept. Drop it for a one-sided upper estimate of the
computed lower bound, by monotonicity of rounding. Keep the
storage rounding in the count. The total is less than

    (8+11.1)v + 4v·2.8·6.3 + v(2·9+3·21) < 11·10⁻⁶.

The same argument covers C0,C1 and F0,F1. The sign in the
negative-height branch simply reverses which slope endpoint is
used. For every feasible arc the selected θ lies between the two
chord abscissas. Its lower bound over the interval is no higher than
evaluating the line at this θ. The independent test uses double
endpoints and fits the same allowance. The alternative unchorded
interval evaluation and the direct bound use less of this allowance.
The positive gain is rounded down. Multiplying once at scale 12
adds at most 12v, leaving the total possible overstatement below
**12 millionths** before the longitude term.

For a uniform magnitude bound, the interval used to evaluate a chord
is inside the chord span even on a spurious retained arc. The
outer fold pad on that span is 10⁻⁵, against 10⁻⁶ on the evaluation
endpoints. The stored chord lies within 11.1 in absolute value
before gain, allowing for all rounding and the shift. The value
before gain also has this bound for the unchorded table evaluation.
A direct estimate only enters a maximum with a finite fine bound.
If it returns the large invalid sentinel, the arc is dropped.
Otherwise its lower height ratio is at most one, up to the tiny
extensions, so the lower z endpoint is at most 1+10⁻⁹. Evaluate
the price at these lower arguments to bound the lower interval
endpoint from above. The same bounded comparison as in §5 gives
an upper estimate below 11.1. Thus an excessively loose direct
endpoint cannot enlarge the magnitude of a retained arc.

## 6. Closing the cycle with a one-sided error budget

Fix the witness and one round. Only its seven particular transitions
have to pass the eligibility tests. The multiplier μ is arbitrary for
validity because Σφ=2π. A separate bound on its magnitude controls
the cost of rounding.

In 20 passes indexed 0 through 19 the first update able to influence
a later pass is after pass 2, and the last is after pass 18. There
are at most 17 such updates. After k of them |μ|≤.26k. The lower
bracket is either ≤−3 or has magnitude at most .26k. The upper
bracket is either ≥3 or has the same bound. For the induction, an
inward update takes an old value of μ or keeps the existing endpoint.
A midpoint is used only when both brackets have moved inside their
respective cutoffs. Otherwise the step is .25. Resetting to zero
only reduces magnitude. A subsequent outward bracket expansion
is .15 and applies to bracket values from before this step.
The .01 slack covers all double roundings. Hence |μ|<4.5.

The stored longitude interval, padded by 10⁻⁶ before conversion,
encloses the true value. Use its lower endpoint for nonnegative μ,
the upper for negative μ. Allow two float roundings at magnitude
15 and one at 26 for conversion, product and addition. This gives
**17 millionths per transition** including §5. Every retained
finite arc costs less than 26 in absolute value. Sums of up to
seven terms including roundings are bounded by 185. The sentinel
for impossible arcs is well outside every finite path sum.

At a fixed cell the sum of the best three-step incoming and four-step
outgoing open walks is at most the sum along the witness, with six
rounded additions. An induction only needs monotonicity of finite
addition: the computed minimum is no larger than following the
witness extension of a cheaper computed prefix. Use this argument
again through the chosen start layer on the closed pass. For the
backward test, use the same start and the witness suffix. Hence
taking the maximum of the open and closed tests still preserves the
witness. There is no compounding of open-pass error onto closed-pass
error. The open numbers are used for selection, never as input arc
weights to the closed recurrence.

Separate the independent test and the two path tests. The former
has no multiplier or float path accumulation. It sums the seven
single-precision minima into a double. Its total overstatement is

    7·12·10⁻⁶ + 5·10⁻⁶ < .000090.

In either path pass the allowance is

    7·17·10⁻⁶ + 6·185v + 5·10⁻⁶ < .000191.

In both cases 5 millionths cover threshold conversion, the double
base and any multiplier correction. The float limit has magnitude
below 34. Crucially, the chain compares with an extra .0001 in lim
and subtracts that same amount in the returned score. The independent
test receives no such credit. For B≤.0009 the independent upper
estimate is below .000990, and the path estimate before that credit
is below .001091. These give strict slack at both cutoffs, .001 and
.0011 respectively, including the rounding budget.

A surviving witness contributes one start, one finite closed walk
and a retained cell at **every** layer, so no empty-list or sentinel
return can eliminate it. The maximum of successive round bounds
cannot pass the test either. On a fold split at least one child
still contains it. If one side is abandoned the function returns
the old bound. This completes the conditional induction without
any bound on the number of visited height boxes.

## 7. What this would buy

The [new integer replay](star_sprint.md) allows stopping after
round two. The queue identities give 152,694,405 splits,
152,812,766 discards and 2,375 parked nodes in these rounds.
The [combined route](star_start.md#how-much-of-the-numerical-search-remains-necessary)
deducts work already covered by independent integer checks.

Under the model and the work-queue hypothesis, the matching
[grid and handoffs](star.md#5-how-far-back-does-the-check-go)
carry every B≤.0009 witness to round two's reported remainder.
The [integer replay there](star_sprint.md) rules the witness out.
The resulting conditional lower bound B>.0009 is already enough
for the ordinary-star requirement of [the tail argument](tail.md).
It is weaker than the .0010079 proved on individual replayed regions.
It does not settle the other branches of the seven-triangle problem.

Two ways to remove reliance on the old arithmetic are to verify
the worker assumptions and the bounds here independently, or to
finish an exact covering tree starting at the initial grid. The
second route is implemented on general boxes in [star_chain](star_chain.md).
Only the expressly listed inputs have been replayed there.
