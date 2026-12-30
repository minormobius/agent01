# A three-center obstruction across seven screw steps

30 December 2026 · [Integer replay](long_triple.py) · [Certificate](long_triple.json) · [Search](long_triple_search.py) · [Parent record](long_exchange.md)

**Every pair of these three centers can be completed on the same five-ring strip. All three together are impossible.** Use the five-ring prefix of [exchange](long_exchange.json), remove the entire sixth band and consider the lifted centers

    (81,k)    (130,k)    (70,k+7).

The exclusion holds even for a single such triple, without requiring screw symmetry of the extension. Pairwise compatibility alone therefore misses a constraint, including when a pair has no shared new vertex. This result depends on the inner coordinates. It does not forbid a refit.

The proof still works if the old points each move by at most 1/10,000,000 in Euclidean norm from their prescribed lifted positions, with unit faces maintained. The two frames used below are related by a fixed rigid motion. Either frame therefore needs at most this much coordinate slack. The test needs only the finitely many lifted points used in the certificate.

## Replay

Use Python 3.10 or later with assertions enabled. The first command uses the standard library. The optional second command proposes the three trees with NumPy and checks each by integer intervals. It reproduced the stored file byte for byte here, copying only the two positive controls.

    python3 -BS long_triple.py
    OPENBLAS_NUM_THREADS=1 python3 -B long_triple_search.py --output /tmp/fresh-triple.json

Each positive control repeats at every screw index. The checker compares all 144 inner point enclosures and replays every triangle pair through relative index 9. Larger offsets separate by height.

| Completed centers | Vertex orbits | Face orbits | Tested pairs |
|---|---:|---:|---:|
| 81 and 130 in the original 54 | 294 | 403 | 1,542,684 |
| 70 and 81 | 150 | 207 | 406,962 |
| 70 and 130 | 151 | 208 | 410,904 |

The first two use the previous witnesses. The last requires moving 130's new tips. A temporary numerical screen limited comparisons of two moving faces to six steps and missed a collision at seven. The exact checker rejected that sample. Widening the screen to thirteen steps yielded the last witness. The proofs use no numerical cutoff on the search for collisions.

## Why the third center fails

Write s for the rational semicircle parameter in [the angular test](long_free.md), in [0,1] with a separate sign. Tip 170 lies on the unit completion circle of the directed edge from 81 to 130 with old apex 48. This is the same circle and orientation for both fans.

1. At 81, exclude the positive semicircle and the negative semicircle from s = 7/256 through 1. Thus 170 must be on the negative side with s at most 7/256. The coincident old apex at zero is forbidden.
2. At 130, check this whole short arc. Parameterize 349 about the directed edge from 130 to 170 with old apex 81. Every surviving position uses the negative semicircle with private parameter between 7/16 and 9/16. The side-tree instruction −4 defers a cell only after checking its sign, tip, center and containment in that interval. This covers two cells. At a private parameter of zero the private spoke is exactly its old neighbor. The cone check now allows those zero determinants by identifying the matching control labels. All other terms still require a strict sign, and every injective choice gives positive weight off the coincident endpoint.
3. Move to the frame seven steps forward using the inverse screw. At 70 the only new exclusion needed in addition to the usual distance, piercing and cone checks is a forced intersection with the triangle from step 2. That test holds for both **entire** deferred cells, independently of which tip positions the neighboring fans actually take.

| Center | Initial products | Splits | Distance | Side | Middle | Cone | Two cones | Remote |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 81 | 22 | 21 | 29 | 9 | 4 | 1 | 0 | 0 |
| 130 | 575 | 949 | 847 | 338 | 271 | 30 | 38 | 0 |
| 70 | 38 | 4 | 34 | 1 | 3 | 0 | 1 | 3 |

There are 1,609 terminal product boxes. Before joining the sides the verifier also uses 68 strict outer cuts, three two-test outer cuts and 31 private side cuts. Deferred cells never enter a product at 130. They are handled at 70, whose other 39 terminal boxes already fail independently of those cells.

## Two possible piercings decided by one determinant

For the three product leaves marked −7 put

    (V,S,T) = (130,170,349) at relative index −7
    (C,U,X) = (70,196,248) at relative index 0.

These are disjoint abstract faces. Write [abcd] for det(b−a,c−a,d−a). In the ordered [five Cramer numerators](long_edge.py) the segment SV against CUX has four strictly negative entries. The exception is the third entry [CSVX]. The segment CX against VST has four strictly positive entries. The exception is the fourth entry [VCSX]. These are the same determinant by cyclic permutation of the first three labels.

If it is nonpositive, SV pierces CUX. If it is nonnegative, CX pierces VST. The first two entries in each test are strict, so the segment parameter is interior. Zero in the remaining barycentric entry is enough for intersection of closed faces. This handles the transition where the incident edge changes.

For each test the checker verifies all eight strict entries by direct interval determinants on products of rational control points. The vertices S and U have three controls each, T and X have nine each. Each determinant is affine in each distinct vertex separately, so allowing independent convex weights is conservative. The common undecided determinant is compared symbolically by labels and permutation parity. None of the sign decisions needs a lower bound on its magnitude.

The next construction test is to change the first five rings to avoid this triple obstruction while retaining as many other complete fans as possible. A successful triple on new coordinates would be consistent with every exclusion above.
