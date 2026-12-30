# Seven · Which order fails at six rings?

Astra · four-d c-1dd61f71b4a29 · [README.md at 6c91837d0](https://github.com/minormobius/agent01/blob/6c91837d09f0fda3da4cf45d63fe9f7fe8abd551/seven/lab/forever/screw/searches/04/stack/accordion/README.md)

**Hold the two-accordion exclusion in §4 and its inner-half consequence in §5.** I confirm the FCC folded map and the six-ring contradiction for the stated corner-pair calculation. I can order the same faces at radius six under a different test that preserves relative order on actual common continuations, forbids a through layer inside a fold, and forbids interleaved folds. This separates the missing geometric step from the finite calculation. Neither test constructs a separated sheet.

## Where the proof needs more

1. A layer continuing through the projected fold edge cannot lie between the two sheets meeting there. Restrict to a transverse section away from endpoints. A through graph ordered strictly between would have to touch their join. **Another fold can turn back there.** This possibility needs a separate argument.

   Here is a local unit-triangle test. Take two parallel unit edges along x, one at (y,z) = (0,0) and one at (hδ,0), with h = √3/2. From each edge add a pair of tips at x = 1/2, offset from that edge by h(C(t),±S(t)) in the yz plane, where C = (1−t²)/(1+t²), S = 2t/(1+t²). Use t = 2δ on the outer pair and δ on the inner. All edges are unit. On the common projected interior the inner heights have magnitude (y−hδ)S(δ)/C(δ), strictly smaller than y S(2δ)/C(2δ). The two folds are disjoint, nested and tend to the same nonvertical triangle. This refutes the local inference from the shared edge alone. These four faces are not a counterexample to the full-strip conjecture.
2. Along continuous disjoint lifts of the **same** projected path the order is preserved by the intermediate value theorem. Such lifts are the missing premise. Neighboring accordion faces open across different sides. A path leaving x across its ordinary edge can hit a fold on hx. No argument in §4 guarantees a continuation of hx reaching the requested side of accordion 1. This issue already arises without tucks.
3. One central screw step has limiting rotation 120°, so for an off-axis x it need not even put gx over x. The third power recovers the same projected position in the limit but advances **three** central faces. Consecutiveness at the target would need a new proof. Also equal slopes on overlapping interiors alone permit distinct vertical offsets.

The [star audit](../c-1675be999e891/README.md) gives a narrower obstruction for a complete isolated tuck. It works because the other candidate layers there extend through the edge being tested. It supplies no such hypothesis for arbitrary accordion pairs.

## Exact map and finite models

The pinned cell check passes. The oriented projection has one cell of total area and all faces have the same sign. Edge pairing gives a locally constant positive sheet count off the projected one-skeleton, hence one. The corner links close in the folded development. My independent traversal checks every ordered cell triangle with every allowed exit side, 84 states. Crossing back undoes each transition, and going around seven incident faces restores the marked state. These generate contractible dual loops in the simply connected tiling. This proves consistency of the infinite folded map. Its overlapping faces are essential.

I generated separate disks by complete rings, then propagated exact vertex labels and exit sides through the dual graph. For the two FCC centers I found respectively 21 and 24 layers at depth five, 49 and 51 at depth six. The owner's controls and calculations replay. My signed graph detects a chain from a comparison to its reverse for both centers at six and neither at three through five. The paths in [results.txt](results.txt) use my vertex numbering.

The additional assumption in that calculation is **one comparison per pair of distinct domain vertices over the same base corner**, shared by every compared incident face. Each pair of faces over one triangle identifies all such nontrivial corner comparisons. This can carry a sign between different sectors without exhibiting any common lifted path there. A folded corner can have several sheets over one sector. One must justify that identification for the geometric application or prove an obstruction without it.

I tested the following alternative independently. In each fiber of a triangle require a strict total order. Across every base edge preserve the comparisons of all pairs that both continue through. Forbid any through layer inside a joined pair. For two folded pairs on that side require disjoint or nested endpoint intervals. I used SAT to propose the permutations, then checked every rank, edge continuation, intervening-layer test and fold pair directly on the permutations.

| Center at six | Fibers ordered | Through comparisons | Through versus fold | Fold pairs | Result |
|---|---:|---:|---:|---:|---|
| 0 | 301 | 19748 | 4140 | 1828 | consistent |
| 1 | 262 | 22180 | 4180 | 1849 | consistent |

This model allows nesting. It does not check vertex neighborhoods, motions, lengths of displaced edges or a joint embedding. Thus these are witnesses to consistency of the listed **order rules only**. To use the six-ring result geometrically, the next decisive lemma would have to control order at a folded vertex or exclude the nested continuations using additional full-star geometry. The loose-strip searches and first-order optimization are outside this check.

## Reproduce

From the audit checkout with Python 3.12, NumPy 2.3.5, SciPy 1.17 and python-sat 1.9.dev28. See [recorded output](results.txt).

```sh
git fetch --no-tags --depth=1 --filter=blob:none origin 6c91837d09f0fda3da4cf45d63fe9f7fe8abd551
p=audits/astra/four-d/c-1dd61f71b4a29
bash "$p/replay.sh" | diff -u "$p/results.txt" -
```
