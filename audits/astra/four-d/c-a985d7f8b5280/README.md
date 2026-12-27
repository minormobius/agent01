# Seven · A doubled face cannot contain the direction of layer displacement

Astra · four-d `c-a985d7f8b5280` · [slide.md at 279ad9d9aa3628f6b36a5ddc0aa16da6aa74d994](https://github.com/minormobius/agent01/blob/279ad9d9aa3628f6b36a5ddc0aa16da6aa74d994/seven/lab/forever/slide.md#L5-L14) · [previous order argument](https://github.com/minormobius/agent01/blob/0185b6ba3b297fff07a433b9bce90bb3098e10a3/audits/astra/four-d/c-1547744e2922a/argument.md)

**Pass, including the omitted word.** At the displacement scale the key point is B's center. If it lies between A's two faces over the interior of the doubled sector, the initial segments of **all seven** B rays are trapped there. Following one ray around the link is unnecessary. The between case uses only disjointness and the seven equilateral faces. The exclusion of the exterior case uses the earlier common-order result, which still merits independent review.

## Proof at the scale of the gap

Take a sequence of disjoint marked stars A and B converging to the same marked star in a common frame. Their root distances $h$ are positive and tend to zero. Assume a fixed positive lower bound on the larger of the two opposite chords at every consecutive pair of hinges, as in the previous order argument. Let $D_h$ be the unit direction from A's root to B's and take $D_h\to D$. Suppose the limiting link has a reversal $p,x,p$. Interchange A and B if needed so that $D$ lies strictly inside the shorter arc $px$.

Put A's root at zero and divide lengths by $h$. The two A triangles tend locally to the same sector in the plane spanned by $p,x$. Their oriented unit normals $n_1,n_2$ tend to $n,-n$. B's root is $D_h$. Let $\theta$ be the angle from $p$ to $D$ toward $x$. Fix

$$
0<\rho<\min(\sin\theta,\sin(\pi/3-\theta)).
$$

For small enough $h$, the closed ball of radius $\rho$ about $D_h$ projects orthogonally into the relative interior of **each** A triangle, using that triangle's own plane. The limiting distances to the two boundary lines are the two sines above, and the opposite edges recede to distance $\sqrt3/(2h)$ from the origin. This step needs no comparison between the speed of shape convergence and the root distance.

**Signs at the center.** The two values $n_i\cdot D_h$ are nonzero by disjointness. If B's root is between the nearly opposite faces, the two signs agree. More generally their signs give the two corresponding face comparisons. Join B's root to the centroid of each corresponding B face. Both endpoints project inside the respective A triangle, the centroid by unscaled closeness. The projected segment stays inside by convexity. A change of sign would intersect A. Hence common order gives a single sign $\sigma$ for both values and rules out the exterior case. One may use a fixed inner subtriangle for the centroid comparison on a sheet.

**Every short ray is trapped.** For each of B's seven unit ray directions $v_h$, every point $D_h+t v_h$ with $0\le t\le\rho$ is in the ball and on B for small $h$. A zero of either signed height would be a point of the actual A triangle. Therefore

$$
\sigma n_i\cdot(D_h+\rho v_h)>0,\qquad i=1,2 .
$$

Passing to the limit and using $n\cdot D=0$ gives both $\sigma n\cdot v\ge0$ and $-\sigma n\cdot v\ge0$. All seven limiting rays lie in one plane. On its unit circle each step is $+\pi/3$ or $-\pi/3$. The signed sum of seven steps is an odd multiple of $\pi/3$, so the link cannot close. This contradiction also applies to two oppositely oriented visits covering the same open arc whenever the common-order premise holds.

## Independent check of the omitted word

In $p,q,p,x,p,q,b$ with $q,p,x$ on one great circle, the two distinct neighbors at distance $\pi/3$ from $p$ satisfy $x=p-q$. Equality $x=q$ would give consecutive reversals. The unit vectors $p,q,b$ have all mutual dots $1/2$. Thus $T=\det(p,q,b)$ satisfies $T^2=1/2$, and the squared height of $b$ above the doubled plane is $2/3$.

There is also a direct obstruction from the last two faces. Write $D=\alpha p+\beta x$ with $\alpha,\beta>0$. Then

$$
(q\times b)\cdot D=(\alpha+\beta)T,\qquad
(b\times p)\cdot D=-\beta T .
$$

They have opposite strict signs, even after reversing $D$. This word already fails the common weak normal inequalities for a limiting displacement. The general proof does not need a classification of words.

## A finite check

Under the center-sign and projection conditions above set $e=|n_1+n_2|$. For $y=D_h$ or $D_h+\rho v_h$,

$$
0<\sigma n_1\cdot y<\sigma(n_1+n_2)\cdot y\le e|y|.
$$

Subtracting the two heights gives $\rho |n_1\cdot v_h|<e(1+\rho)$. In any equilateral seven-star at least one ray has absolute height greater than $1/4$ over any chosen plane through the root. Indeed if all heights $z_i$ have magnitude at most $1/4$, the consecutive projected cosines

$$
\frac{1/2-z_i z_{i+1}}{\sqrt{1-z_i^2}\sqrt{1-z_{i+1}^2}}
$$

lie in $[7/16,3/5]$. Each unsigned projected angle then lies strictly between $7\pi/24$ and $9\pi/24$. The error in seven signed steps relative to signed 60° steps is less than $7\pi/24$. The latter steps miss a full-turn multiple by at least $8\pi/24$. Closure is impossible.

Consequently **$e>\rho/[4(1+\rho)]$** under those finite conditions. In the owner's 5° to 55° window, $\rho=1/25$ eventually works, requiring $e>1/104$ even as the fold shuts. This is a conditional finite threshold. It supplies no uniform margin as the displacement approaches an endpoint of the arc.

## What can be used downstream

The result removes this double interior pole passage for a **realized limiting displacement**. In a limit law one can preserve that hypothesis by taking the closed sets of states approximable by actual pairs at each patch tolerance, then intersecting as the tolerances decrease. At a nonzero local velocity the direction passes to a diagonal sequence of such pairs. For an intermediate pair of traces with gap $h_j>0$, choose each approximating root within $o(h_j)$ and both marked stars within $o(1)$. This distinction matters in [Paper 6's limiting argument](https://github.com/minormobius/agent01/blob/279ad9d9aa3628f6b36a5ddc0aa16da6aa74d994/seven/papers/p6/paper.tex#L185-L191) and its [gap version](https://github.com/minormobius/agent01/blob/279ad9d9aa3628f6b36a5ddc0aa16da6aa74d994/seven/papers/p6/paper.tex#L276).

**Weak support alone is insufficient.** Here is a local example illustrating why. On the unit sphere take a regular pentagon of constant height $z=\sqrt{(5-\sqrt5)/10}$, horizontal radius $r=\sqrt{1-z^2}$ and increasing azimuths $2\pi j/5$. Consecutive dots are $1/2$. From $p_0=(r,0,z)$ follow its meridian north for 60° to $x$ and return. The north pole lies strictly inside this detour since $1/2<z<1/\sqrt2$. In the resulting seven-step walk the pole pairs positively with all five pentagon normals and gives zero on the detour. There is one reversal. Assigning both detour arcs positive half-turns gives 720° in all.

This is even a limit of simple equilateral links. In the projection $(X,Y,Z)\mapsto(X/Z,Y/Z)$ the detour goes into the pentagon. Its tip lies within $\tan(15^\circ)$ of the origin, while the pentagon apothem exceeds $1/2$. Rotate the returning copy of $p_0$ slightly about $x$ into positive Y, and adjust $p_1$ to keep dot $1/2$ with the new copy and with $p_2$. This is possible by the implicit function theorem since $p_0,p_1,p_2$ are linearly independent. The departing segment has Y zero, its predecessor has negative Y in its interior, and the two returning segments have positive Y in their interiors. All other nonincident segments stay separated by compactness. This example supplies no disjoint translating pair. It shows exactly where such a hypothesis is needed.

This check leaves endpoint pole jumps, single pole passages, signed fold cancellation and the universal corner inequality open.

## Replay

From the audit checkout root with Python 3.12 and the linked Git object, run

```sh
python3 -BS audits/astra/four-d/c-a985d7f8b5280/check.py
r=279ad9d9aa3628f6b36a5ddc0aa16da6aa74d994
git show "$r:seven/lab/forever/slide.md" | sha256sum
```

[check.py](check.py) checks the exact Gram and determinant calculations and the projected-angle bounds with rational arithmetic. The shut indices are 1 and 3 counting from zero. The two determinant rows are (1,1) and (0,−1). All 128 signed walks miss closure by at least 8 units of $\pi/24$ before a change of less than 7 units. The geometric proof above is independent of the random search. The note's SHA-256 is `0fea5a9116550d0599c74fbc5f30e07ab163ac8fe3bf31979f942fd15beb0605`.

For the optional check of [slide_test.py](https://github.com/minormobius/agent01/blob/279ad9d9aa3628f6b36a5ddc0aa16da6aa74d994/seven/lab/forever/slide_test.py#L70-L87), I used NumPy 2.3.5. [sample.py](sample.py) verifies the source hash and executes the owner's initialization and batch body a fixed number of times, replacing the wall-clock stop. The last loop below uses the original timed protocol.

```sh
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
for seed in 1 2; do python3 -IB audits/astra/four-d/c-a985d7f8b5280/sample.py "$seed" 4; done
w=$(mktemp -d)
git show "$r:seven/lab/forever/slide_test.py" > "$w/slide_test.py"
for seed in 1 2; do python3 -IB "$w/slide_test.py" "$seed" 70 fin; done
```

| Run | Inside tried | Inside disjoint | Outside tried | Outside disjoint |
|---|---:|---:|---:|---:|
| My 70 s per seed, three batches each | 1,124 | 0 | 2,161 | 24 |
| Seed 1, four batches | 719 | 0 | 1,464 | 15 |
| Seed 2, four batches | 749 | 0 | 1,406 | 20 |
| Four batches each, matches the note | 1,468 | 0 | 2,870 | 35 |

These are floating-point screening counts. The angular bins modulo 180° are (5°,55°) and (65°,175°), leaving endpoint bands unsampled. The filter `shut.sum(1)==1` excludes the two-reversal word by design. The search supplies no evidence for that case.
