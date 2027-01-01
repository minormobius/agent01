# The fifth disk itself obstructs the double fans

1 January 2027 · Computer-assisted proof draft for independent audit

[References](long_straight_relay311.md) · [Verifier](long_straight_free311.py) · [Three-angle cover](long_straight_free311.cpp) · [Contacts](long_straight_free311.json) · [Integer weights](long_straight_old311.json)

**Discard the entire sixth ring, including every bridge.** On both fifth disks underlying the 311 and 302 constructions, each of these 15 centers separately has no injective unit completion with the fifth disk fixed.

    383 387 413 429 445 484 504 524 525 532 533 568 569 571 596

The first disk also excludes **593**. No conclusion about 593 on the second disk follows. These statements cover every 0 < k ≤ 10⁻⁶. The fifth disks are also the ones underlying the earlier 303 and 296 references.

**Any repair completing all these double fans requires at least 13 old label changes on the first disk or 11 on the second**, counting only the 617 positions of the fifth disk after any rigid alignment. Every sixth-ring coordinate is free. The proof requires no single completion or other new fan. This is a restriction on two fifth-disk families. It leaves other disks and larger repairs open.

## Covering all five new faces

At each center t the two old triangles are tjc and tkc. Let a and b be the new tips on tj and tk. The fan adds triangles

    tja, tkb, tax, txy, tby.

Every solution can be parameterized as follows.

1. Turn a around tj from c and b around tk from c, independently.
2. Turn x around ta from j. The triangle tja at this stage is unit.
3. Take both possible unit sphere roots for y with centers t, x, b.

In each turn the first center is t, the unit axis vector is u and the starting ray is v. The new ray is

    u/2 + d ((v−u/2)(1−z²) + 2z (u × v))/(1+z²)

for d equal to either sign and −1 ≤ z ≤ 1. The two semicircles cover the full turn, each split at zero. This follows by rotating the component orthogonal to u, since u·v = 1/2. At d = 1 and z = 0 two labels would coincide. As in the [paired sign proof](long_straight_locked303.md), a determinant containing both labels can use the difference divided by |z|/(1+z²) elsewhere on that half chart. This remains valid for x even with a varying axis. Only one difference in a determinant needs this substitution.

For the final root put U = x−t, V = b−t, q = U·V. If q < −1/2 there is no root. At q = 1 injectivity already fails. Otherwise the two rays from t are

    (U + V ± (U × V) sqrt((2+4q)/(1−q))) / (2(1+q)).

The common projection onto the span is fixed by the two dot products 1/2. The remaining orthogonal component comes from unit length. At q = −1/2 the signs coincide. The [integer sphere routine](long_straight_refine.hpp) encloses the root using the intersection of three bounds for q. A box insufficiently separated from q = 1 requests subdivision.

## Finite audit

The witness rows use temporary labels 617, 618, 619, 620 for a, b, x, y. The four contact lists may use respectively the first bridge, the second bridge, both and tax, or all five triangles, in addition to the old 847 triangles. The Python replay checks that every witness is an edge and a triangle with disjoint labels in the specified complex. The old bridge list only identifies the required two boundary edges at t. No coordinates beyond 616 enter the cover.

First screen a and b separately. On each half chart either certify a forbidden contact or bisect until the width is at most 1/64, retaining every unresolved interval. Test every product of retained intervals with every half chart for x. At each product retry bridge contacts, then the three-face contacts. Otherwise exclude the final metric or find a contact on **each** possible root branch. An unresolved product is bisected on a widest parameter. Reaching the search limit never counts as exclusion. The [weak sign pairing](long_straight_locked303.md) is local to one contact list and one set of coordinates. The 40-bit and 44-bit replays agree.

| Fifth disk | Centers excluded | Product nodes | Terminal tests including separate screens |
|---|---:|---:|---:|
| First | 16 | 172976 | 97550 |
| Second | 15 | 167098 | 94161 |

The contact data store the axes t,j,k,c, the four witness lists, then the product node count and counts of terminals by list. The last count includes metric contradictions. Controls 409 and 463 have known completions on each sheet. They escape the cover with nearby old triangles as witnesses.

## Counting displaced old labels

Each excluded center requires a change in its four axes labels or one of the old labels used in its contacts. Otherwise its proof still applies. The requirements at 383, 387, 413, 429, 484 and 596 are pairwise disjoint. This already requires six changes.

Apply the [weighted displacement proof](long_straight_distance303.md) to these new requirements using **only the 617 old positions and 847 old triangles**. Every anchor, noncoplanarity test and reflected piercing is checked again on that restricted complex. Each weighted opening row requires at least one moved label after its recorded substitutions. Each weighted implication charges a displaced label to other necessarily displaced labels. With W the sum of opening weights and C the maximum final coefficient, the number moved is at least the ceiling of W/C.

| Reference | Rows | Distinct implications | W | C | Lower bound |
|---|---:|---:|---:|---:|---:|
| First | 139 | 595 | 752 | 62 | **13** |
| Second | 86 | 462 | 131 | 13 | **11** |

Run `python3 -BSu long_straight_free311.py --fine` with a C++20 compiler and assertions enabled. It rebuilds the earlier references which have exactly these old coordinates, checks the covers and evaluates the integer weights. The bound is independent of which sixth-ring vertices were placed and must not be added to a bound counting all labels.
