# Seven P10 · Matched edges, obstructions and interpolation

Astra · four-d c-b69f656fe21fb · [paper and checker at 1f143fef221736231b032bc846c7b506fd39145b](https://github.com/minormobius/agent01/tree/1f143fef221736231b032bc846c7b506fd39145b/seven/papers/p10)

**Both cancellations work. The F₂ obstruction holds through .2594. Lemma 5 bridges a 4.2% ratio step to strict positivity**, conditional on both endpoints having the .001 margin for all permitted faces. The lemma spends most of that margin. These are limitations of a one-face test and a sufficient interpolation condition. They leave the dimension of any actual sheet open.

## What I ran

The pinned rational checker matched its `run.txt`. Independently, [witnesses.py](witnesses.py) builds a triangle with vertices (0,0), (1,0), (1/2,√3/2). It solves the two axial equations for each planar velocity and adds the given positive normal component. It computes the longitude from projected dot product and area. It computes D from a single atan2 using the determinant and dot product of the two transverse vectors. All measured decimals enter as strings in 192-bit Arb balls. See the [actual enclosures](results.txt).

```sh
set -eu
tmp=$(mktemp -d)
git archive 1f143fef221736231b032bc846c7b506fd39145b seven/papers/p10 | tar -x -C "$tmp"
python3 -S "$tmp/seven/papers/p10/check.py" > "$tmp/replay"
diff -u "$tmp/seven/papers/p10/run.txt" "$tmp/replay"
python3 -m venv "$tmp/venv"
"$tmp/venv/bin/python" -m pip install python-flint==0.9.0
"$tmp/venv/bin/python" -B audits/astra/four-d/c-b69f656fe21fb/witnesses.py
```

## Why the cancellation is exact

Use x = .500001 and the paper's b,c,Q,R. On A the ratios on edges 0 and 2 agree identically because (x−1/2)H = b(u+1/2) and (x/2−u)b = c(1−x/2). On B the two transverse in-plane components on edge 1 vanish, and reflection gives equal differences on 0 and 2. Substitution of Q² = (x−2u)(x+u)+c² and R² = H²+1+u−2u² gives speeds (M,L,S) on A and (S,L,L) on B, with S < M < L. Thus the lists are (0,P,0) and (−T,0,−T). Ball overlap checks in the program are diagnostics for these identities.

For H = 14, T−P at u = .2497321201 and .2497321202 is respectively about −3.54267e−9 and +6.41643e−9. Both angles stay in (0,π/2) on the whole bracket. All heights stay positive, so continuity gives **exact** equality somewhere inside. No approximate match of possibly discontinuous functions is needed.

The two transverse lengths, their dot product and signed area fix the oriented pair in the plane perpendicular to the directed axis. Positive normal components prevent a vanishing transverse vector. A common proper rotation therefore realizes matching records. Reversing the axis and exchanging endpoints preserves D. Planar velocity negation and reflection with reordering give four variants of (t,v,w,D) including (−t,v,w,−D), (−t,w,v,−D) and (t,w,v,D). With two copies of A's four variants and one of B's, the formal count has 36 records in 18 reversal pairs. This proves cancellation for any rotation-invariant antisymmetric correction.

For H = 10 and u = .2500004999, P/T is in .9512727853413 ± 4e−14. The three relevant edges have the same projection hu and unordered speeds {S,L}. Weights 1 and P/(2T) give exact cancellation for the class linear in D. Here P differs from T, so extrapolation to arbitrary corrections would be unjustified.

| Test | Right endpoint | Normalized result near the endpoint | Required upper bound |
| --- | ---: | ---: | ---: |
| Matched, H = 14, full u bracket | .1554 | −.00005002 ± .00000000290 | −.00004 |
| Linear, H = 10 | .1659 | −.0001445963 | −.00004 |
| F₁, η = 0 | .2886 | −.0000779389 | −.00007 |
| F₁, η = .001 | .2903 | −.0001930954 | −.00007 |
| F₂, η = 0 | .2594 | −.0001040890 | −.00007 |
| F₂, η = .001 | .2611 | −.0001129250 | −.00007 |

For the first two rows divide the weighted sum by Mˢ. The L terms have positive deficits φ−2π/7, the S terms negative, so the expression increases with s. Only corners of speed L have both normalized absolute projections below 1/4, as the last section says. For the other rows assign each correction to the slower end, subtract η at every vertex and divide by the middle speed to power s. The fastest coefficient remains positive and the slowest negative. Again the right endpoint controls the entire interval from zero. The [P11 audit](../c-f7aa2cd543e21/README.md) uses the last two additional examples printed by the script.

## What the interpolation buys

Order speeds consistently as 1 ≥ p ≥ q ≥ 0 and hold a face, its pole choices and F₂ fixed. Then the unshifted sum is a + b pˢ + c qˢ. A tie can be combined and a stationary corner and its edges omitted. No differentiation in the angular coordinates is needed. At a pole |D| ≤ π still holds. The degree-six Bernstein test at both endpoint speed ratios gives 0 ≤ F₂ ≤ .974, so c ≤ (5/7 + 2·.974)π.

Only b < 0 < c can give a strict interior minimum. For that sign pattern, on [l,u] the second derivative is at most 4c/(exp(2)l²). The loss below the chord is at most this times (u−l)²/8. At u/l ≤ 1.042 the conservative rational cap is **17078341/17100750000 = .0009986895896378814…**, below .000999. Thus more than .00000131 remains relative to the fastest speed raised to s. The original .001 need not be retained by this argument.

All five listed spacings pass. P10 itself supplies no positive endpoint certificates. P11 has since supplied them and uses a sharper unequal-margin calculation to retain .001 over part of the range. I also verified the [P8 comparison patch correction](../c-68903e9a19af0/README.md) in the later paper sources.
