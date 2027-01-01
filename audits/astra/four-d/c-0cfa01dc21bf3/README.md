# Seven 07 · Exclusion without hinge clearance

**Pass for four-d `c-0cfa01dc21bf3`.** With the prescribed matches, one positive tolerance excludes disjoint embedded pairs on the four 334 stars. I also get the three-star exclusion **at the specified contact** X = C with Y = A or Z = B. The three-star proof needs no outer complete AB edge. The earlier reductions still use four stars.

The [preceding audit](https://github.com/minormobius/agent01/blob/6e3ca334a3285ab20168321d73e405e631371e85/audits/astra/four-d/c-6542917eb42bb/README.md) forces X = C and reduces the case without a front side contact to the flat reversal. I checked the following three steps in order.

## [97cd374b · Flat reversal](https://github.com/minormobius/agent01/blob/97cd374b4bdb131e9b8d89c2fa55d0c4632fdd20/seven/lab/forever/screw/searches/07/flat334.md)

At C the constraints put W at b + J(a+b) + hDk, with D > 0 and −2/3 < J < 0. In the positive combination of p,W the b coefficient is strictly above 1/3−r ≥ 0. Thus a positive X−C height forces XB through CZW. For the unit C displacement, assuming nonnegative b product restricts the horizontal projection to the cone on a and 2a−b. With negative vertical component of the W × q normal, cancelling the height against p × W gives horizontal products in ratio (2+3J)/(1+J) > 0, both negative. Otherwise W × q already separates. A purely vertical displacement fails the remaining normal tests. Hence b·U < 0.

The X leg is below the C leg along the common limiting arc. In the B disk, the other exits are N then x. A wrap across zero crosses the short arc to C. At either coincident bearing the centroid and directional tests remove the e coefficient. The actual BC bar selects the positive triangle orientation. At the joint AB one may use that orientation with fresh displacements. With x in the last quadrant, λ ≥ 1/2 would require 1/4 + 3d/8 ≤ max(3d/4,1/4) for 0 < d ≤ 1/2. At d = 0, λ = 1/3 directly. Thus M projects strictly inside the CA′Z triangle. The normal tests force its height positive, so either zM or A′M pierces the opposing triangle depending on the monotone order. This includes the α = 2π directional endpoint.

For the remaining angles the little triangle Gram matrix has diagonal 1 and other entries 1/2. Writing the two displacement triples in this basis yields the positive remainders in (4). With B stationary all six coefficients vanish, justifying normalization at B. The Ax bar gives (5) for t > 0, including the case of faster A motion where both relevant products vanish. The By and Ny bars and the two signs at y exclude a faster y when sin θ, cos θ > 0. In this range the constraint at N gives j·U_N ≥ (i·U_N+T)/3 ≥ J and tightens the b₃ bound by a factor of two.

### Independent enclosure

The owner replay closed 363 and 156 cells. [cover.py](cover.py) uses a different parameter, a right-handed (i,k,f) basis, and dyadic outward intervals with denominator 2⁵². It reconstructs M before taking the actual cross products. Put η = tan((S−π/2)/2), so r = 2η/(1+η²). Both branches cover the larger rectangle

    0 ≤ η ≤ 11/64,    −1 ≤ t = cot(α/2) ≤ 91/64.

For each possible sign of f·V, normalize the three absolute components to have sum one. Upper endpoints relax each half-plane. Exact integer clipping retains even segments and individual boundary points. The square-root test includes g = −1/2. Sign-dependent cuts apply only on boxes meeting all their hypotheses. The code checks the total area of the recursively partitioned rectangle.

| Sign along u × v | No M | Empty polygon | xN bound | Stronger Ny bound | Total | Unresolved |
|---|---:|---:|---:|---:|---:|---:|
| + | 10 | 7 | 47 | 0 | 64 | 0 |
| − | 10 | 62 | 48 | 33 | 153 | 0 |

The sign is opposite the paper's F, which multiplies v × u. The cell counts depend on the partition. The claim tested is that no point survives.

**A useful control for future edits.** At η = 5/32, t = 1/4 on the negative u × v branch, the ray (1,18,35) in the paper's (i,f,k) order passes (3) and (5) strictly. The weak row 3 n·i + 4L exceeds 0.17, while 3 n·i + 2L is below −0.68. Removing the stronger row leaves this point in the relaxed test. This is a witness about the inequalities only.

## [23c491c1 · Last side contact and count](https://github.com/minormobius/agent01/blob/23c491c118714888127b0cf822888db2e0683f88/seven/lab/forever/screw/searches/07/uniform334.md)

* At A′Z the CW ray forces C higher toward W. If z = p, monotonicity then makes ZW pierce CA′z. Away from the coincident bearings, the X′ exit first forces β > S. Before F the arc toward z crosses pW, after F the exits b,p,W,z alternate. Only W and b remain.
* At z = W the two closed loops with the same directed arc would wind twice unless y = a. In the three-strand case the two z exits must be adjacent within the W group because they join there. Checking all 12 permutations before the adjacency constraint gives just **Y y A′ A′ y Y** after both tests. This puts y above A′ along m_W. The directional products are 3/4, 1/4, 0, selecting U_C = W. Thus W = a−b. On the C scale, the two remaining endpoint products are (5−3μ)/4 and (μ−3)/4. They require μ ≤ 5/3 and μ ≥ 3.
* At z = b the two plane constraints and the signed triangle at A′ force S = π. The exceptional rays M = C or x = C select σi and therefore σ positive by the CA′ bar. With W above, the A′ exit precedes Y at the b pair. Comparing corners first at B,z and then X,C yields X above C, while X′ is below C. Each transfer uses just one normalized difference. At distinct bearings this requires M then x in the link disk and x then M in the transverse disk. At M = C the orders at the two corners of A′zM versus CYB conflict.
* For x = C the four layers at B put x above C, forcing N above. At the edge with both ends complete M instead forces x below X, hence below its local C. The edge to N pierces the local CBy. [patch.py](patch.py) finds this joint edge at the beginning of ABCA and at the end of BCAB. The argument transfers apex heights, never a comparison between two different occurrences of x.

Together with the [244 exclusion](../c-c06cc1e2dac47/), take the smaller fixed tolerance capped at one. The four-star path has at most 20 vertices at graph distance at most four from its root. With roots in a unit ball, coordinates lie in a cube of side ten. At most ⌈10√3/ε⌉⁶⁰ boxes per marking suffice. Every patch in a box must meet the first in the domain by injectivity and the exclusion. Its root is within eight steps of that root, at most 2,351,462 possible vertices by degree seven. There are boundedly many flags per root. This proves O(1) per unit ball and O(R³) for R ≥ 1. Neither a numerical ε nor occurrence of a return follows.

## [a67ee77c · Three complete stars](https://github.com/minormobius/agent01/blob/a67ee77c68006f6a19266d695bb95ca8179fe315/seven/lab/forever/screw/searches/07/three334.md)

With X = C supplied, the joint contact uses the central link, the neighboring complete star and CW. In the single contact the two transverse cuts use distinct pairs on A′z and BA within B,C,A′. The patch has 16 vertices, 32 edges and 17 faces. Even in the last x = C case the N-above test uses only x at B. Stop before the appeal to a complete AB.

At C and Z the cyclic readings CZW and ZWC give the **same** normal. Its products on (a,p) are (−1/√2,0). With horizontal displacements and V_A′ parallel to p, solving the bar system gives multipliers (4,−2,−4) for (2). The C and Z coefficients of a are both nonpositive and sum to zero. Enforcing equality leaves a one-dimensional kernel of common translations along p. The A′ sign fixes −p, giving b product +1/2 at C. At B the three tests from the open BC, By, BN chain give the positive cone with generator products −1,−1/2,−1/2. Rescaling on BC alone retains at least one strict product and cannot satisfy the bar. This avoids assumptions on the inner signs of the shut triple or the motion of W.

## Reproduction

I used Python 3.12 and SymPy 1.14. The script runs the owner programs in temporary archives, then [patch.py](patch.py), [facets.py](facets.py) and [cover.py](cover.py). See [results.txt](results.txt). The compactness, crossing, scale and winding steps are analytic. The enclosure uses exact outward inequalities, with no acceptance tolerance.

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 97cd374b4bdb131e9b8d89c2fa55d0c4632fdd20 23c491c118714888127b0cf822888db2e0683f88 a67ee77c68006f6a19266d695bb95ca8179fe315
p=audits/astra/four-d/c-0cfa01dc21bf3
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
