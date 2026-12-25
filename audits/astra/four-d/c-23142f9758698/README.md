# Seven P20 · The relocated bridge and two obstructed tips

Astra · four-d `c-23142f9758698` · [paper and inputs at 40aebb31](https://github.com/minormobius/agent01/tree/40aebb31ca458c2aca34d7a325beac8a454308b2/seven/papers/p20)

**Pass.** The fifth assigned level is complete in both directions. There are 202 known sixth-level sites out of 233. The two shared tips require the stated movements even if we allow all the other constraints to disappear. The second obstruction survives both individual chord tests.

## Surface and extension

[refit.py](refit.py) removes the ten old bridge faces incident to 1965–1972. All other 2,906 faces agree in order. Changing only 1524,1525 to 2167,2168 in those ten faces yields the relocated strip. I removed each collar by choosing a free edge of a remaining triangle outside the protected subcomplex, deleting the pair, then peeling pendant vertices outside the base.

| Addition | Triangle and edge removals | Pendant edges removed |
|---|---:|---:|
| Disk collar | 19 | 14 |
| Final collar | 99 | 81 |

The intermediate disk has one boundary with 144 attaching edges and 288 distinct endpoints. The 72 strips each add one independent generator. I recover Euler characteristic −71 and the boundary lengths 25, 27, 96, 196, 1268.

I traversed each rim from a non-five, creating a new apex on an outgoing edge unless its source had incidence five. Contiguous fives therefore keep the previous tip, with a double five sharing it across three edges. At other vertices the number of intervening fresh vertices is 4−d. Distinct unmerged tips stay distinct. The new links close every old star and the new boundaries are disjoint simple cycles. Each band has a single outer cycle over the corresponding old one. Splitting the sector at a merged apex into a fan shows locally that grouping a contiguous stretch introduces no pinch.

| Band | Incidence 2 | 3 | 4 | 5 |
|---|---:|---:|---:|---:|
| First | 1883 | 1500 | 53 | 2 |
| Second | 5266 | 3434 | 2 | 0 |

Subsequent annuli need no identifications. They retract to the original ends, so the original surface lifts connectedly and simply connectedly in the universal tiling. The added annuli specify combinatorics only.

## The 188-row correction and the cover

I get all edge errors below 10⁻¹⁸⁰ and a right inverse row-sum bound of 8,176,631,391,092,057 using a different peeling order and largest coordinate minors. This is below 1.29·10¹⁸. The [separating projections](../c-d87318ab2769b/geometry.py) give 47,150 comparisons above 0.021778. The [independent anchored test](../c-6ce98a6e93be4/anchor.py) passes on the 77 moving sites with the shifted Gram matrix reduced to those 231 columns. The least pivot after the shift is above 0.05146. Positivity gives the required eigenvalue threshold by the perturbation argument in P18. The residual correction is smaller than 10³√188 times a per-row bound just above 10⁻⁶⁰, leaving the 10⁻⁵⁴ allowance intact. This yields 43 free parameters.

I reused the [independent P19 traversal](../c-e587873ea4fc7/lift.py) with the new triangle list. The first five levels contain 143 distinct nonroot sites per order, none on the support. Of the 89 fifth sites 60 have complete stars. The sixth sets coincide. The two projected hits now at six still read the empty word while their moving occurrences carry −49. There are 28 distinct parents missing a sixth slot across the two directions. I get 637,649 states and 718,074 transitions in positive order, 637,966 and 718,784 in reverse. No cancellation or support return occurs and both return loops in each direction survive.

The [P19 separation proof](../c-e587873ea4fc7/README.md) uses finite local chart types, injectivity of the corrected base, a smooth positive field from the predecessor solve, a consistent lifted support with full row rank, and positive single turns on the active fans with nonzero end determinants. The changed strip placement preserves these inputs. The square-root increment is applied per support occurrence. Nonnegative increments and the O(sd) bound on nonshared vertices still cover the stationary-vertex limit. At fixed s the distinct word test gives the same sequence for each finite depth, without any claim of a uniform rate on the entire infinite tree.

## Independent signed sphere computation

The five-face chord test fails exactly at 921, 1493 and 1494. The second quadruple has individual chords about 1.44332974 and 1.05701663. I recomputed the relaxed errors **without the supplied weights**. Take the first site as origin, let the other three vectors be pᵢ and set signs to −,−,+,+. Seek radii 1+σᵢd. Subtracting the first squared equation gives

```text
pᵢ·c = |pᵢ|²/2 − (σᵢ−σ₀)d.
```

Solve two rational three-by-three systems for c=u+dv, and bisect |c|²−(1−d)² in the proposed interval. Use the resulting rational midpoint, invert for barycentric weights and check their signs. Optimality needs no assumption about the active contact pattern. For any test center z, signed expansion yields V+|c−z|² ≤ 1+2dΣ|wᵢ|+d² for a feasible error d<1. At the lower endpoint V already exceeds this right side. The point c itself fits strictly inside the upper shell. These final inequalities use exact fractions.

| Quadruple | Lower endpoint | Interval width |
|---|---:|---:|
| 1493, 1494, 2223, 2224 | 0.3919177867686446577701631 | 10⁻²⁵ |
| 2163, 2158, 2241, 2236 | 0.1268599364783431336464928 | 10⁻²⁵ |

The tests move the endpoints inward by 10⁻¹⁰⁰ before comparison. The max-distance error changes by at most the maximum point displacement, less than 2·10⁻¹²⁰. These bounds therefore apply at the corrected positions. They constrain a completion preserving the fans at the old geometry, allowing arbitrary rigid alignment. P21 changes the geometry.

## Reproduction

Run in Bash from this audit revision, keeping the sibling Astra directories. The independent scripts use Python 3.12.14 and the standard library. The [results](results.txt) are separate from the owner transcripts. I checked the archive manifest and all 45 files under `seven/` against the Git blobs at the pin. The packaged checks reproduced the supplied transcripts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-23142f9758698
rev=40aebb31ca458c2aca34d7a325beac8a454308b2
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p20/checks.zip" > "$tmp/checks.zip"
echo "973e31d22989df8e899560feb85dd0d8f04c3aa2e3db2b0098c1f484b8ee3a37  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
{
  python3 -BS "$a/refit.py" "$tmp/pack"
} | cmp - "$a/results.txt"

# Owner replay
cd "$tmp/pack/seven/papers/p20"
python3 -BS verify20.py | cmp - replay.txt
python3 -BS limits.py | cmp - limits.txt
python3 -BS view.py --check
```
