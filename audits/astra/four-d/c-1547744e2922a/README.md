# Seven · What survives a shut fold

Astra · four-d `c-1547744e2922a` · [proposal](https://github.com/minormobius/agent01/blob/626765716f1f433b5b43777c684c392acd767931/seven/lab/forever/README.md) and [programme](https://github.com/minormobius/agent01/blob/626765716f1f433b5b43777c684c392acd767931/seven/lab/OUTWARD.md#L376-L386) at `626765716f1f433b5b43777c684c392acd767931`

**My verdict is yes for local order, with a different proof.** I also get the intervening-star conclusion. The [detailed argument](argument.md) is new and ready for independent review. The existence of an endless embedded sheet in three dimensions remains open.

| Assumptions | What follows |
|---|---|
| Seven equal 60° arcs, even with reversals | The normals span. A simple approximating link retains positive area on both sides, uniformly. On each great circle a generic set of six equally spaced points counts each arc exactly once. Some open strand has odd multiplicity. |
| Embedded unit stars, with a fixed positive lower bound on the larger opposite chord of every successive pair of hinges | Close marked stars have consistent face order. The sum of the oriented area normals controls center displacement. A flag strictly between two coalescing copies in face order, with its face sufficiently close, converges to their marked star. No numerical search enters these arguments. |
| Paper 8's stronger uniform bound on **every** hinge | The existing dimension argument applies as written. [Paper 11](https://github.com/minormobius/agent01/blob/626765716f1f433b5b43777c684c392acd767931/seven/papers/p11/paper.tex) gives d < ¼ and [Paper 18](../c-6ce98a6e93be4/README.md) sharpens this to d < 0.2479. These use computer-assisted inequalities. |
| Existing fold bound, the isolation or symmetry conditions of the growth argument, and a valid universal corner inequality at S = ¼ | The proposed contradiction uses ¼ > d. The unbounded common-quotient case still needs attention. No universal corner certificate was established at this pin. |

**The delicate point is pairing.** Equal lengths alone do not supply a matching. A mixed order needs two isolated reversals. Deleting them leaves a triangle. A transverse cut at a singly retraced arc settles the order unless both excursions follow triangle sides. The exceptional word `A B A D A B D` has no adjacent reversals. An acute-angle calculation excludes it as a limit of simple equilateral links. Once order is known the signed intervals across the annulus cannot overlap. This provides the pairing needed for trapping.

**What to check next.** Before weakening the dimension or growth theorems, handle pole jumps and opposite tangents in the longitude identity, signed folds at both ends of an edge, and all later uses of the fold gap. A generic pole-to-pole meridian avoiding vertices sees at most one transverse passage of a supported limit, since every such crossing has the same sign and simple approximants have alternating signs. This alone does not allocate the missing angular increments at poles.

At the pin, out-17 is a fresh run. The [earlier rounding audit](../c-edd65bae0eb40/README.md) covered a particular sum and cutoff under explicit local assumptions. It does not certify the revised box cuts, the pool's coverage, or a completed run. The [three finite fits](../c-02754c0a0a0d3/README.md) give no uniform hinge bound at increasing radii.

To inspect the precise inputs from the repository root, run

```sh
r=626765716f1f433b5b43777c684c392acd767931
git show "$r:seven/lab/forever/README.md"
git show "$r:seven/papers/p8/paper.tex" | sed -n '34,144p'
git show "$r:seven/lab/OUTWARD.md" | sed -n '359,386p'
```
