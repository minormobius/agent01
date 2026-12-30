# A six-triangle chain that no seven-star can complete

30 December 2026 · Computer-assisted proof draft for audit · [Checker](long_relay_free.py) · [Subdivision data](long_relay_free.json) · [A refit that escapes](long_relay_n.md)

Remove **all fourteen new edge triangles** from the first [period-two fit](long_relay_pair.md), as well as the extra H faces. Ten of the fourteen stars still cannot close individually in the interior. This allows every possible direction for every new edge tip. Eight of the exclusions even survive dropping the W fan on every row. The smallest witness used here lives in a single row.

## Six faces on eight vertices

Use the fixed local Cartesian frame and P,D,L,M,N,I,J of [the two-ring construction](long_relay.md#exact-geometry). Put R = D−c. Retain only the following six triangles in order.

    P R L    P L M    P M N    P N D    D N I    D I J

They form a chain across shared edges. The three triangles at N give the consecutive link M,P,D,I. Completing that link would require three new vertices u,x,w, giving four faces along M,u,x,w,I. **There is no such injective unit placement.** This persists under moving each of the eight vertices by up to 3/1,000,000 per coordinate while maintaining unit triangles. One can first apply any rigid motion to align the patch. No assumed periodicity, other rows, frame motion, or geometry outside those six faces is used.

The length is sharp among consecutive subchains of this specific chain containing the three faces at N. Moving R alone or J alone suffices for an isolated completion. Deleting the changed face then yields a completion on the corresponding five-face subchain. Every proper consecutive subchain under consideration is contained in at least one of these two.

For reproduction write C(p,q,z,t,d) for a point on the circle about unit edge pq starting at z, an old apex. Set a = d−|t|, b = t and g = (q−p) × (z−(p+q)/2). Then

    C = (a² z + 2ab g + b² (p+q−z)) / (a²+b²).

This is a rotation of the radius vector about q−p. For the two controls d = 32. Rotate the named old vertex, set u = C(M,N,P,i,d), w = C(N,I,D,j,d), then choose x on the three unit spheres about N,u,w with the given sign in that order.

| Changed vertex | New position | i | j | Sign |
| --- | --- | ---: | ---: | --- |
| R | C(P,L,R,−16,32) | −30 | −24 | + |
| J | C(D,I,J,−10,32) | 29 | 14 | − |

The checker compares all 15 pairs in the initial patch and all 45 pairs in each enlarged control, including faces with common labels. These two controls have no obligation to the next height. The [coupled refit](long_relay_n.md) has that obligation.

## The ten exclusions

Run from this directory with Python 3.10+ and assertions enabled.

    python3 -BS long_relay_free.py

The table gives sufficient independent coordinate errors in millionths, conditional on unit triangles. Use j,r ≥ 12 and m ≥ r+55 for the interior statement. H at odd heights has the known positive witness. H even and M at either height remain undecided here with the edge tips free.

| Center | Heights | Old triangles retained per check | Omitted vertices | Error |
| --- | --- | ---: | --- | ---: |
| N | both | 6 | all outside the chain | 3 |
| I | both | 127 | W,T,H | 1 |
| J | both | 130 | T,H | 10 |
| L | both | 132 | T,H | 10 |
| T | even | 183 | none required | 10 |
| T | odd | 184 | none required | 10 |

For the last five rows start from the fifteen old triangles per block. Consider shifts 2i a + j' b + m' c for |i| ≤ 1, |j'| ≤ 2 and −3 ≤ m' ≤ 4 with center at representative height 0 or 1. Drop the indicated faces and optionally discard more by a coordinate box test. The omission is safe even under refits, since a contradiction on any retained subset suffices. All labels keep their actual shift. Once T,H are dropped, everything retained translates by c. This is why one certificate handles both heights in the first four rows. The two T conclusions apply to the first fit with its actual T,H.

Use the [free-tip proof](long_free.md#four-angular-variables) and [edge-circle bound](long_28.md#upper-bound). The same checkers now accept explicit local incidence lists. Each reference to an obstacle is checked against that finite list. Two edge tips range over whole circles. For a center with three old faces one additional private tip sweeps the circle about the left new spoke. The right edge tip is used directly in the final unit-distance test. With two old faces both new spokes carry a private tip. Repeated-label endpoint coincidences violate injectivity. Strict signed-volume bounds, including paired tests for crossings on old edges, use outward-rounded integer intervals enlarged *before* calculating the controls.

Across the six certificates the edge covers have 201 strict and 7 paired rejections. Another 94 side cells are rejected before pairing. The joint search has 862 initial products and 368 binary splits, hence 1,230 leaves. These comprise 814 distance bounds, 145 side and 156 middle piercings, 102 paired middle tests and 8 direct plus 5 paired self-crossing tests. The six-face N case alone has 45 initial products and 106 splits.
