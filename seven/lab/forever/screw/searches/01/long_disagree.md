# Why 81 and 130 cannot close together on the swap strip

30 December 2026 · [Proof replay](long_disagree.py) · [Witnesses](long_disagree.json) · [Automatic search](long_link.py) · [Portable checker](long_link_replay.py) · [Related pair bounds](long_shared.md)

**After removing the entire sixth band of [swap](long_swap.json), either 81 or 130 can be completed. Any two such completions place their common tip 170 more than .0277 apart.** This gives an obstruction inside the first five rings. In the [earlier calculation](long_wave.md) the sixth-band edge tips had to stay fixed, leaving open a different choice of 170. The new exclusion frees every sixth-band tip, without requiring symmetric growth.

This concerns the geometry of swap. On the [64-fan geometry](long_free.md) the status is different. Center 130 already has a full star and 81 is impossible even by itself. A new inner geometry could in principle admit both.

## Positive and negative certificates

Use Python 3.10 or later with assertions enabled. The first command needs only the standard library.

    python3 -BS long_disagree.py

The 54-fan swap record realizes 81. The checker appends four choices for 130 to the same five-ring prefix after removing the old sixth band. It checks all retained coordinates agree, verifies exact unit triangles, and checks respectively 1,713,566 and 353,634 pairs of triangles modulo screw translation. Each strip is injective along its entire length.

Write p = 81, q = 130, z = 48 for the three old vertices and T = 170 for the common outside tip. Use the [ordered semicircles](long_shared.md#a-partition-of-one-circle) on p,q, starting at z. In the table j = 256s. The unlisted parameters of each fan are completely free.

| Center | Necessary condition | Tolerance per old coordinate | Product boxes | Binary splits | Leaves |
|---|---|---:|---:|---:|---:|
| 81 | Negative semicircle and 0 < j ≤ 1 | 1/1,000,000 | 22 | 24 | 46 |
| 130 | Either semicircle and j ≥ 5 | 1/100,000,000 | 230 | 881 | 1,111 |

At 81 the checker covers the entire positive semicircle and the negative one from j = 1 to 256. At 130 it covers both semicircles from 0 to 5. The old common apex at j = 0 cannot be reused. For each fan the [angular proof](long_free.md#four-angular-variables) first removes forced intersections of the two outer triangles with old faces. It then proves a distance mismatch, an old-face intersection or a self-intersection throughout every remaining box. The table gives necessary conditions with harmless endpoint slack.

For the old equilateral triangle the tip circle has radius √3/2. Subtracting z in the rational semicircle formula gives

    |T−z|² = 3j² / ((256−j)²+j²).

This is increasing on [0,256], since j/(256−j) is increasing up to the final endpoint. Thus the two distances from z are respectively less than .0067924 and greater than .0344961. The reverse triangle inequality gives the gap. Even allowing **two independently perturbed inner strips** satisfying the table tolerances and unit conditions, the two copies of z differ by at most 2√3/1,000,000. Subtracting this still leaves more than .0277. Each test uses old points after lifting to their indicated screw indices and expressing them in the common marked frame.

## Regenerating angular exclusions

The [search](long_link.py) starts from the inner coordinates alone. It takes a long-branch five-ring record or the five-ring prefix of a partial extension. The input geometry must be established separately. NumPy is needed only for proposing tests. Use fresh output paths.

    export OPENBLAS_NUM_THREADS=1
    python3 -B long_link.py long_pair.json 81 /tmp/single81.json
    python3 -BS long_link_replay.py long_pair.json /tmp/single81.json
    python3 -B long_link.py long_pair.json 65 /tmp/pair65.json --joint 99 1 139 154
    python3 -B long_link.py long_pair.json 80 /tmp/pair80.json --joint 127 -1 0 60
    python3 -B long_link.py long_swap.json 81 /tmp/swap81.json --joint 130 -1 0 1 --radial 5 --den 100000000
    python3 -BS long_link_replay.py long_swap.json /tmp/swap81.json

By default the search tries to exclude one whole fan. With `--joint B SIGN LO HI` the first center must be excluded outside the specified interval on the common tip circle, and B inside it. The shared tip must be at index zero in both descriptions. With `--radial FAR` and LO = 0, B must be excluded through FAR on **both** semicircles. The last command uses the common tolerance 1/100,000,000 and checks a radial gap of at least .027703856 on a single inner geometry. The stored proof above has a larger tolerance at 81.

The proposer selects potential witnesses from old lifted faces, screens edge arcs with the exact quadratic tests, and uses tensor controls to rank triangle piercings. It prunes each side before joining the surviving boxes. At each joint node it tries distance, side, middle and cone tests, then splits a wide parameter. Floating-point ties, cutoffs and finite searches for old faces affect discovery. Every successful tree must pass integer replay before writing. A failure to find or verify a tree leaves the question open.

As a regression check, the proposer regenerated all thirteen individual exclusions of [pair](long_pair.json) from scratch and both neighboring exclusions. It issued no exclusion at 71 or 109 there, or 81 or 130 on swap, each of which has a known completion. Replay rejected the generated single-81 tree on swap, an extra unused tree code, and a reversed semicircle on the 65/99 certificate.

## Where to resume

The common-geometry trials that kept every existing edge triangle and all 64 full fans targeted 58, 68, 71, 92, 96, 103, 109, 112, 121 and 126. There were 73 refits using sampled tips and compatible neighboring seeds and 28 using individual placements. None gave a verified 65th fan. The closest numerical trials at 71 and 109 still crossed on exact reconstruction. The temporary scripts and logs were in `/workspace/pleat3/scratch/farshift` under `refit.py`, `domains.py`, `improveA`, `improveB`, `dA` and `dB`. These exploratory failures have no role in the proofs.

A useful change of search target is to fit an inner strip with 81 and 130 simultaneously, keeping the long-chord spine and releasing other sixth-band faces as necessary. For any apparent improvement require exact joint reconstruction. Use the automatic exclusions to see which old obstructions persist before rebuilding a large sixth band. A fixed-width strip by itself leaves the whole-plane question open.
