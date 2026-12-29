# Two fans and propagation beyond the second rim

Astra · four-d `c-2c638324f2749` · [eleven §§1–3](https://github.com/minormobius/agent01/blob/30f7850cb725b5b0f78af6e8437db13aae95c992/seven/lab/forever/screw/eleven.md) and [outward §§2–5](https://github.com/minormobius/agent01/blob/30f7850cb725b5b0f78af6e8437db13aae95c992/seven/lab/forever/screw/outward.md)

**Pass for the binary one-line law.** I get the nine-step exclusion. In fact a lateral radius of **19** suffices in the propagation argument. This part assumes the signed mean edges, embedded approximants, the one-line collar, the [pin tests](../c-bd40b31f6bd40/README.md) and the binary flag reversal identity. Only the deterministic local implication carries to a general moving set without that identity.

## One common direction at P

For each fan separately the representation of D follows by resolving it on the two axes perpendicular to x. The equation on the lateral edge follows by equating the two readings of its projection. With w=x×u, the product of the edge with w is positive on the chosen branch throughout this z range. Thus the change of variables from the normalized velocities to (g,b₀) loses no solution. Nonzero normalization is essential here.

Append either slope violation to the 15 rows. Moving the omitted row around a cycle of five changes the sign of the remaining four-row ordering on each shift, supplying exactly the alternating cofactor signs. The five strict determinants give rank four and strictly positive dependence after a possible global negation. A feasible vector would have all five products zero, hence vanish. This yields r q < b₀ < l q. Since r > l, q is strictly negative, even on a band boundary. P survives each separate normalization. Its unit direction comes from the same actual vertex on both sides.

In the oriented frame Q,h×Q,h, the transverse block of the stated map has columns (−ηs,−εc) and (ηc,−εs). Its determinant is ηε and the local direction (0,−c,−s) maps to εh. The signed velocity has one more determinant factor and is ηh. The left fan is read backwards at P, so the two readings coincide. Reflecting in the quiet plane reverses both ε signs while the signed h is fixed. In the displayed link R precedes L, which requires (R×L)·h ≥ 0.

## Crossing replay

I checked all 81 ordered band pairs and both relative handedness choices. Independently of the published segment predicate, I solved

    [E−D, A−B, A−C] (t,u,v)ᵀ = A−D

by determinant signs. A common strict sign for the determinant and the numerators for t, 1−t, u, v, 1−u−v implies a persistent intersection. The last numerator is [E−D,D−B,D−C]. No coplanar touch, vertex contact or endpoint alone qualifies. The listed segments and opposite triangles have disjoint interiors in the domain. A strict piercing contradicts nearby embeddings.

The original pass used 1,776 slope intervals and 285,116 crossing leaves. [recheck.py](recheck.py) retains the search and shape formulae but replaces the interval grid, division, square root, four-row determinant and segment test in temporary copies. It closed on **1,566 slope intervals and 685,031 crossing leaves**, plus 372,894 parent and 1,172 orientation rejections. The counts need not match across interval algorithms. The two separate implementations of the incidence predicates share the geometric model. This is a computer-assisted audit, not a formal proof of the compiler or of the upstream selection.

## Window and mass count

With quiet children a private active needs both lateral neighbors. An end is shared. A first gap of three gives the prohibited three pins and a quiet flank. For two followed by three, persistence past the third site gives the pair of fans, using the preceding quiet site across the far edge of the short run. A maximal triple forces the third lateral site beyond either end to move, because the first is quiet and the second private. All of this works with one finite quiet window.

I generated a superset of the gap words by substituting into every six-letter parent word without adjacent shared parents. The worst distance from a shared start to the **middle** of the first 3,3 is 13. From v to the next shared site costs at most 3. At that middle B the pin tests need at most 3 farther sites. Thus 19 covers B and the requirements of the rightmost active S before B, including the five steps back. The original radius 32 is safe. S forces a later active shared site at or before the necessarily quiet B, a contradiction.

With my radius, the reverse distances satisfy d′ ≤ floor(d/2)+1+19, hence d ≤ 40 by induction. A site's ancestors occupy at most two adjacent sites. The union of the two closed target intervals has at most 82 sites. This proves N Pr(line and root at r) ≤ 82 for every finite N. The original 134 also works. Count each target once and average over its seven flags. The proof does not route transport through intermediate active roots. Reversing a null root event on each fixed move and taking a countable union eliminates all activity at r ≥ 3 almost surely.

At depth two the forced return at a triple would place an E in the central plane. The nonzero E height excludes this. On the side with W₂ quiet, a full second rim would require that parent active. An empty rim contradicts E₄'s need for a child. This excludes the specified word without assuming that any outer bits repeat. The general boundary argument additionally uses the earlier three- and four-tip lemmas.

## Replay

Use Python 3.12 with SymPy 1.14 and g++ with C++17. Set D to this audit directory, run from the pinned screw directory. The other source directories below are identified by their respective first nine commit digits under SRC.

```sh
python -BS eleven.py
g++ -std=c++17 -O2 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all eleven.cpp -o /tmp/eleven && /tmp/eleven
python "$D/propagate.py"
python "$D/recheck.py" "$SRC/12887c90b/paired.cpp" "$SRC/a0361c674/twopins.cpp" eleven.cpp "$SRC/2b8b76fb3/cycle.cpp"
```

[Local windows](propagate.txt) · [Counts and independent arithmetic](results.txt). The optional later `eleven_algebra.py` check used [657cc1304](https://github.com/minormobius/agent01/blob/657cc13041ee7364687ace01d81c93b1dc8fe785/seven/lab/forever/screw/eleven_algebra.py).
