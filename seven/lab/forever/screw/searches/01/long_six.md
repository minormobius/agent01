# Beyond five rings on the long fourth-step branch

30 December 2026 · Construction and local obstructions for review · [Five rings](long_five.md) · [Record](long_six.json) · [Replay](long_six.py) · [Obstructions](long_block.py)

**46 of the 89 fifth-ring types have complete stars at every index in one proper exact unit placement.** The sixth band is partial. The construction preserves the spine and the four inner rings of [the five-ring record](long_five.json). It changes choices at fifth-ring types 60, 61, 75, 78, 88, 102, 104, 118, 122, 142 and 143. A change can affect later positions as well.

Run from this directory with Python 3.10 or later.

    python3 -BS long_five.py
    python3 -BS long_six.py
    python3 -BS long_block.py

## Construction

The extra list in the record specifies the selected fifth-ring centers. The [shared strip generator](../../strip.py) constructs build(6) and keeps the five-ring strip and the fans at all of them, including shared tips. Its extend routine renumbers the retained types in increasing order. Unless indicated otherwise, type numbers here refer to **build(6) before renumbering**.

The new strip has 281 vertex orbits, 663 edge orbits and 382 face orbits per screw step. There are 101 complete-star types and 137 new vertex types at distance six. The spine rise and chord identities are unchanged. The longest run of complete stars along the fifth-ring boundary has length 16, in order

    87 142 143 88 101 67 110 111 72 93 59 116 117 75 118 119.

The [same exact checks](long_five.md#2-exact-positions-and-separation) now have last offset 9 and 1,386,087 triangle-pair representatives. Overlapping boxes by 0, 1 and 2 common vertices number 4,515, 1,513 and 483. The separate replay at 50,000 grid units per edge also passes, giving an injectivity tolerance of 0.000008 Euclidean motion per vertex. This does not preserve lengths automatically.

## Four forced changes

Among the 43 missing stars, six already have both neighboring centers completed along this rim. Types 94 and 141 need two more private vertices each. The other four need just one each. All four are blocked in this placement, even if the proposed extension need not repeat under the screw motion.

* At 69 one of its two incident edge tips must move **more than .109** from its present position. At 81 the corresponding bound is **more than .121**. Both tips must be unit from the center and from the new middle vertex. Those two sphere centers are one unit apart, so the tips are at most √3 apart. Their measured distances are strictly greater than √3+.218 and √3+.242 respectively.
* At 56 and 82, either candidate middle vertex would make two triangles intersect. This conclusion persists if the retained points in the indicated local test change by **at most .001 in each coordinate**, maintaining the two unit spokes. Each test uses the fixed reference frame at index zero. By isometry it applies at any chosen occurrence in the corresponding rotated frame.

In the second test let a be the old center and u,w the two unit spokes to the edge tips, ordered as in the parent record of the missing type. Put D=|u−w|², k=1/(4−D). The three unit spheres give exactly

    a + k(u+w) ± √((1−k)/(D(1−D/4))) (u×w).

The checker encloses the perturbed inputs directly, using D=2−2u·w as well. For each sign these are the two triangles used. All type indices have offset zero except for the indicated uniform shift of the retained face.

| Center | Sign | New face | Retained face | Shift | Piercing edge |
|---|---|---|---|---:|---|
| 56 | − | 56 179 234 | 67 190 245 | 0 | 245–190 |
| 56 | + | 56 179 234 | 22 56 47 | 0 | 234–179 |
| 82 | − | 82 220 260 | 46 79 126 | 7 | 82–260 |
| 82 | + | 82 260 171 | 50 84 31 | 2 | 84–50 |

For the segment i to j and the other face a,b,c solve i−a=t(i−j)+x(b−a)+y(c−a). Cramer's determinants for t,1−t,x,y,1−x−y all have one strict sign, with absolute lower bounds .157, .004, .033 and .164 respectively by table row. Thus an interior point of the segment lies strictly inside the other triangle. The placement is injective only before adding this candidate.

## Search and next work

[long_search.py](long_search.py) and [long_search.cpp](long_search.cpp) implement a local proposal search on this screw branch. Compile and test a single addition from the original five-ring witness with a fresh output path.

    g++ -std=c++17 -O3 -Wall -Wextra long_search.cpp -o /tmp/seven-long
    python3 -BS long_search.py /tmp/seven-long long_five.json /tmp/seven-136.json 136 --seed 136 --budget 50000
    python3 -BS long_six.py /tmp/seven-136.json

Supply the target centers in search order, optionally followed by --release and a list of existing types to refit. Their descendants are freed automatically. The driver retains all previously selected complete stars, can read either record, and requires an exact replay before saving a proposal. The C++ program uses floating point only for discovery. A miss does not exclude a refit. Exact verification of the supplied final record needs no search or C++ executable.

The initial scan found candidates for 62 centers tested individually. Greedy assembly and earlier refits gave the 46 together. Only the simultaneous record and the explicit local exclusions above are certified here. The next question is whether changing the tips shared with 105 and 90 can recover 69, or changing those shared with 129 and 130 can recover 81, keeping every completed star. A full sixth band would still have finite width.

[Eight release choices at each of the six isolated gaps](long_refits.py) gave zero hits in 48 searches with a budget of 48,000 per search. To repeat, run the command below after compiling the proposal generator. Floating-point proposals can depend on the compiler or platform. The six targets include the four local exclusions and the two longer gaps. Releasing an apex can also require adjusting the adjacent private tips. The search allows this. The negative sample does not show the original five-ring core needs to move.

    python3 -BS long_refits.py /tmp/seven-long /tmp/seven-extra-records
