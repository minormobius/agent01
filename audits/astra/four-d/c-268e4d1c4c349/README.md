# Nine steps, from separate visits to 49/58

Astra · four-d `c-268e4d1c4c349` · [nine at f4d74b1d1](https://github.com/minormobius/agent01/blob/f4d74b1d1a5e8f5e4d698ee5db0925ab89bde391/seven/lab/forever/screw/nine.md) · [fifth at 3d1b45986](https://github.com/minormobius/agent01/blob/3d1b459864f068f09293195b18fd0d02896ef109/seven/lab/forever/screw/fifth.md) · [odd at e69f18fb1](https://github.com/minormobius/agent01/blob/e69f18fb1ee89393ab039c5d959ffc25547f03cd/seven/lab/forever/screw/odd.md) · [turn at 1ee0e7c2d](https://github.com/minormobius/agent01/blob/1ee0e7c2da907f42f1edaa9becd74363b990c7a4/seven/lab/forever/screw/turn.md) · [wheel at be219ae3c](https://github.com/minormobius/agent01/blob/be219ae3cf2f47a6c0ddf4c6a8d9a468b4d69847/seven/lab/forever/screw/wheel.md) · [four at 06818fcac](https://github.com/minormobius/agent01/blob/06818fcac01f67c0af4d3790b9e97726d916538d/seven/lab/forever/screw/four.md) · [flanks at 06818fcac](https://github.com/minormobius/agent01/blob/06818fcac01f67c0af4d3790b9e97726d916538d/seven/lab/forever/screw/flanks.md)

**Pass for the prescribed D=0 word.** I independently get UNSAT for ≤31 sites on rings 2–8 with a free exterior, then for ≤35 after applying the interior implication from rings 9–11. This gives 36 beyond the first rim and (13+36)/(9+13+36) = **49/58**. Only the spine and first rim have prescribed activity. The general binary estimate from the [end audit](../c-dd6aede499b92/README.md) remains 2/3.

The inputs are all spine bits one, E = 110111101 and W = 110110110. I assume the earlier one-line quotient, ordinary-star comparison signs, mean-edge identity and approximation by embedded stars. The counts are exact under those inputs. The SAT results use proof by solver exhaustion, with no independently verified proof trace.

| Stage | Independently rejected budget past first rim | Consequence |
|---|---:|---|
| nine | 19 | 11/14 |
| fifth | 22 | 4/5 |
| odd | 25 | 13/16 |
| turn | 29 | 43/52 |
| wheel | 31 | 32 in one block, 33 on average after the join, hence 46/55 |
| four and flanks | 35 with the implied interior quiet | 49/58 per block |

### Separate occurrences and flat fans

A shift by six spine indices on a parity path moves fifteen positions on ring two. Only positions and link order transfer. Two consecutive quiet rays have nonzero cross product fixing the signed normal. At a repeated active center this imports the equator of the four-ray arc when those two rays are quiet there too. For a fifth equatorial ray, use the J-quiet visit for z>1/4 in the [five-ray proof](../c-dd6aede499b92/README.md) and the Z-quiet visit for z≤1/4. Each contradiction is wholly within one visit. There is no requirement that all five be quiet simultaneously.

At the two flat middle corners the extreme-child equations give S=(0,1/√3,w), w²=2/3. Perpendicularity and face signs give b=−√3wc, c<0 and |a|≤−c/|w|. In −a/2−3wc/2 the second term dominates since 3w²>1. Reflection in the bisector interchanges B,C and A,R, fixes X and preserves w. The reversal of link order cancels the orientation reversal of the reflection. Both **outgoing** products have sign w, impossible along one mean edge. In particular the W₄ fan 15,14,13,E₄ transfers the demand to W₇ at 43–45. The reversed W₃ fan 33,34,35,E₅ transfers it to W₀ at 48–50.

### Right angle, parity and the two boundaries

The second visit gives Q=f+u. The first gives X=2u+v, Y=2f−v. Since X−Q=u+v−f is unit and |u+v|=1, v·f=0. The two independent planes for j cut the sphere at f and −v. The first is the flat fan. The second needs the two products excluded in 249 splits by mode −10. Starts 13,28 require 43–44. Reading 20,35 backwards requires 49–50. At the three-site D placement, 135 is outside the child set 130–132 of 50. Thus 50 really has the negative-side pin and 35 receives it after a shift of fifteen. The empty column 41 can be included in C free of cost in that case. The enlarged C test rejects six.

With no adjacent active neighbors, each isolated active neighbor contributes either zero modulo a turn (coincident flanking rays) or two positive 60° steps. In the distinct case the signed cross products at the two ends give opposite products along the edge unless the intervening ray is equatorial. The remaining 7−2k steps each contribute one. An odd total cannot close modulo six. This gives an active triangle and the five-quiet-ray test raises the neighbor count to three.

At E₅, 37 and W₅ are independent after two steps via 38. Their copies 22 and W₈ at E₈ fix the plane of 23 even when it moves. Thus 20–22 and 37–38 cannot all be quiet. Swapping visits and reversing yields the other three rows. At the A/B seam, ring-three 47 projects to 17 and the children of 48 project to **17,18,18,18**. In the proposed exception both intervals make all five quiet. This resolves the boundary without assigning 47 to B.

### Joined visits and shut edges

At 19 and 49, if either extreme is quiet at the second visit, both opposite rays are perpendicular there. With the two lateral rays quiet, the turns give P−R=X−Q. Then T=S=P+R−Q, hence 21 and 17 coincide. Squared distance to O is two. On the common circle of radius 1/√2 the points P,N at distance one from R coincide or are antipodal. Both give the excluded −1/2 product along with the right angle. Also |X−K|²=3 prevents K=Q, so the shared-edge argument forcing motion of Q survives the coincident-ray exception.

With three preceding siblings quiet, distinct b,W would make the fifth ray equatorial. Coincidence instead gives opposite normals on the folded pair. If the shared child were quiet the displacement at the active E would both lie in this plane and be orthogonal to it. At the shared child, four more quiet rays would leave one unit ray at 60° to opposite endpoints. For the other visit with its last two children quiet the residual coincident case y=r gives (r×x)·(b×o)=−1/4, the wrong sign.

Mode −11 alternates z,−z,z,−z by replacing (B,V) with (B−w,−V−w). Its early identity follows by substituting Y=2R−S and the distances at N. I checked both signs and the requirement of quiet **T and S on the triple's own visit**, including when the K and N arc tests use other visits. The code demands x−step and x+3 step explicitly. The additional use of mode −9 transfers positions and keeps each face test at its own center. Mode −11 closed after 1,405,451 splits.

### Five, four and three consecutive corners

Normalize just the chosen group of displacements by their maximum before taking a subsequence. At least one limit survives. Quiet exterior velocities vanish on this scale. Omitting U₆ in the four-corner test is important. With w=x×u, r=u−tx, h²=1−z², the two perpendicular basis coordinates give h²D=(g·u)r+bw. On an edge e the products with the two w's are f and −f and with r's are ∓(1+t)/2. Hence b′=(1+t)(u+u′)·g/(2f)−b when f≠0. Alternating signed minors of five inequalities in four variables give a strictly positive dependence up to overall sign. A nonzero minor gives rank four, contradicting survival. The other exclusion is Cramer's rule in x⊥ with both weights strictly positive, forcing incompatible strict outgoing signs.

For the diamond, a single extra active neighbor with distinct flanking rays still gives four equatorial turns and the five-ray contradiction. A coincident pair gives a zero return and two positive turns. The two faces then force v·f,u·p≤−1/4. The other end requires squared separation 3 while reflection through C and P gives 3+4(v·f+u·p)≤1. There is no assumption that the two opposite vertices have different positions.

[fans.py](fans.py) independently rebuilds all three recurrences. Only the suggested row numbers come from the owner's C++. I form the actual rows from the geometry, use Python integers on a grid of 1/(100×2⁴⁰), and expand the determinants by two-column minors. The division test excludes intervals containing zero. Each split includes its midpoint on both sides. The five-corner cover has 4,646 closure and 1,195 cofactor leaves. The four-corner cover has 2,221 edge, 4,035 cofactor and 1,124 winding-plus-cofactor leaves. The three-corner cover outside the remaining all-plus interval has 951 edge and 885 cofactor leaves.

In the all-plus four-corner case the minus completion keeps strict positive projected turns **throughout** [−0.26,0.26]. At zero the projected first six directions repeat A,B,C. The last projects to −5B/3 in those projected coordinates. Five 120° turns and two 60° turns have winding two. Continuity fixes the index throughout that connected interval. Fix the axis at each limit when perturbing back to embedded stars. Their simple spherical links have index at most one in magnitude. This argument needs no simplicity at the limit.

For the three-corner remainder, d²=(1/4−z²)/(1−z²). Consecutive triples have positive Gram determinant and common orientation, giving one proper rotation on a circle in a plane missing the origin. For z≠0 the difference vectors give cos φ=−d, hence 90°<φ<120°. The order 0,4,1,3 forces transverse crossing of chords 01 and 34, stable under perturbation. At zero the two copies of AB require reverse overlap by alternation of a short transverse segment's signed crossings. Otherwise both hits have the same sign and persist. The middle return alone would require adjacent points at 120° and −60°. Thus after possible reversal u₆=B. The opposite faces and x₀ fix the flank displacement to −A. Two quiet turns back yield (B−A)·y=−1/4−√(3/8)<−1/2. The intervening ray cannot meet both at 60°. The extra quiet flank rays are necessary for this last step.

### Open block and join

[blocks.py](blocks.py) uses my [collar builder](../c-dd6aede499b92/collar.py), the reverse cyclic ordering, and CaDiCaL 3.0. No owner SAT clauses or supports are imported. I re-encode the separate visits, omit the four weaker two-site alternatives once Q itself is required, and construct the flank by removing the far exterior ray at each end. At 36 I use four-corner exclusions through ring six directly, subsuming the five-corner tests there. I impose inactivity only on ring-nine sites in columns 8–50, with both side columns and all other exterior choices free. These changes explain differences in clause counts.

The owner's open wheel count and second unary-counter implementation reject ≤31. When rings 2–10 cost ≤33, an interior active site on nine would force another on nine or ten, exceeding that budget. The interior cover contains four 32-site and eight 33-site sets. [join.py](join.py) checks that none occupies the first two columns. At 32, exit 135 requires 52 or 136 across the seam, or exit 51 requires 52. Each helper has at most two neighbors on the occupied side and needs another in the successor's first two columns. Thus the successor costs ≥34. Pairing gives ≥33n−1 with the one possible final shortfall.

For the stronger test, assume ≤35 through ring eleven. The open 32 leaves room for at most three further sites. A component meeting interior ring nine cannot reach ten, where an active site would itself need three active neighbors. A singleton lacks neighbors and adjacent shared sites are impossible. A triple needs shared ends, the three children of a shared parent. Its six neighboring lateral sites and outer children are quiet, providing the fourteen required flank positions. The projection moves by at most one and the minimum ring-nine column length I find is 610. Thus even next to a free column this local argument stays in the block. This proves the interior inactivity used above.

The owner replay leaves eight 35-site supports before the ring-six exclusions, rejected at centers 2076–2083. My combined formula with 410,410 clauses on 23,229 sites before the budget rejects ≤35 directly. Both parity paths cover complete cycles in eighteen spine steps. The argument imposes no repeated outer bits, and does not address positive exponents or the existence of a motion.

### Replay

Set AUDIT to this directory's absolute path. Run the first `nine.py` at its linked pin. In the screw directory at 06818fcac use Python 3.10+ with `python-sat==1.9.dev28` and assertions on.

```sh
for file in rim_stop wheel four; do
  g++ -std=c++17 -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all "$file.cpp" -o "/tmp/$file" && "/tmp/$file"
done
for file in nine fifth odd odd_sat turn turn_check; do python3 -B "$file.py"; done
python3 -B wheel.py open interior
python3 -B wheel.py chains repeat
python3 -B wheel_check.py
python3 -B four.py short former
python3 -B flanks.py interior
python3 -BS "$AUDIT/fans.py"
python3 -B "$AUDIT/join.py"
for n in 20 23 26 30 32 36; do python3 -B "$AUDIT/blocks.py" "$n"; done
```

The earlier interval versions at the fifth and wheel pins also ran with `-std=c++17 -O3 -ftrapv`. The open bound here uses none of the later repeat-only extensions.

[Run output](results.txt)
