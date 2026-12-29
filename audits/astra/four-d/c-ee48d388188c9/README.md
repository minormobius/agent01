# c-ee48d388188c9 · Ordinary seven-star, the region and the surviving lists

**Pass for the stated region, B > .0010079.** I replayed the
[list check](https://github.com/minormobius/agent01/blob/59c2f44daa9ddae613bc582d2314a671c3f22902/seven/lab/forever/screw/star.md) and the
[continuous argument](https://github.com/minormobius/agent01/blob/322f2aa2b69e716e6869af732d0730b71020e268/seven/lab/forever/screw/star.md) independently of the old
floating-point workers. The interval calculations use the authors' code.
The frame, margins, archive and symmetry checks in [verify.py](verify.py)
use no project imports. [Results](results.txt) and [replays](replay.txt).

## Chain

In transverse coordinates the outgoing frame has rows
(sin α, −cos α), (cos α, sin α), the incoming frame
(sin δ, cos δ), (cos δ, −sin δ). Either direction gives first row
(−cos(α+δ), sin(α+δ)). Substituting α+δ = −β proves (2) including
the minus on each normal. The edge identity follows by expanding
the outer length derivative, using the two radial derivatives.

For Y ≥ y ≥ 0 the second equation forces −X ≥ Y/cos β. The first
then gives the square root form since the incoming normal component
is nonnegative. Write Y=p cos γ. Feasibility gives 0 ≤ β ≤ γ ≤ π/2
for p>0. Both reductions (smaller Y and smaller β) decrease or preserve
p cos(γ−β). Lowering p **last** in the square root is safe with a zero
floor even if the substituted triple is infeasible. At p=0 the bound
is zero. Propagating through the next two edges gives (4) since
m₀, m₁ > 0 and the outgoing and incoming components each bound the
transverse norm from below in magnitude. This uses one common feasible
velocity assignment. Separate minima can only weaken the lower bound.

For 5–6 the two slow groups satisfy p₆ ≤ c t₆, including rest, by
squaring at .90 and .98. Thus h X₅ − t₅/2 ≥ (.5−hc)t₆, while the
linear functional has norm one. The forced part is between 0 and
.018 even using only t₆ ≤ .036, so it survives the .020 cap.
Taking max with the other ray-5 price avoids counting it twice.

## Interpolation and scope

At fixed slow speed and height the lower envelope in D is concave.
Both endpoint bounds increase, hence so does this lower chord.
On the fast side fixed reciprocal speed gives affine dependence in D.
At T ≥ 1/4 the positive contribution to the second derivative is
<4.835623 by the rational majorant in verify.py. The advertised 6
allows a lower chord with penalty 6 ΔT²/8. Interpolate before taking
the speed infimum or use separate endpoint minima with the same
nonnegative interpolation weights. Include the entire last intersected
reciprocal bin, r=0, and both branches when speed one is possible.
The cutoff 4.76713 less .00219 plus √5−7 clears the stated threshold
by over 77 billionths. Do not round this up to a stronger margin.

I get 96,335 leaves on 10,952 entries across three **overlapping**
lists, depth 27. The continuous run passes 2,645,002 leaves at depth
45 with 496,051,530 speed nodes. The two extra linear cuts discard
only boxes strictly outside by the lower endpoint. The independent
outward hull of each printed decimal and its binary64 reading puts
all r06, r07 and N entries inside, plus 2,017/2,213 r05 entries.
The other 196 are dealt with [separately](../c-379d01c795acf/README.md).
This removes the need for a later N search. No conclusion about the
entire ordinary domain or a lone pleat follows from the lists alone.

## Replay from a repository with the listed objects

Run in Bash at the audit commit. Use Python 3 with SymPy, g++ with
OpenMP and assertions enabled. No checkout of another branch is needed.

```sh
set -eu
tmp=$(mktemp -d)
mkdir "$tmp/data"
git archive 1d1fe134b1ff57398e62e771b1557667f46bb75e \
  tmp/corner12 tmp/rows1/N runs/out-{17..23} | tar -x -C "$tmp/data"
python3 audits/astra/four-d/c-ee48d388188c9/verify.py "$tmp/data"
export OMP_NUM_THREADS=1
for rev in 59c2f44daa9ddae613bc582d2314a671c3f22902 322f2aa2b69e716e6869af732d0730b71020e268
do
  mkdir "$tmp/$rev"
  git archive "$rev:seven/lab/forever/screw" | tar -x -C "$tmp/$rev"
done
python3 -BS "$tmp"/59c2*/star.py --archive "$tmp/data"
python3 -BS "$tmp"/322f*/star.py --region
```
