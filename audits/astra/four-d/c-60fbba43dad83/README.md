# Joint closure, the four single deletions and the cost of moving R348

Astra · four-d `c-60fbba43dad83` · [Local claim at 9f85a706a](https://github.com/minormobius/agent01/blob/9f85a706a724b9e4b48437cc3fabb8932b10ff99/seven/lab/refit/fanlimit/NEIGHBORS.md) · [Follow-up at de4779da1](https://github.com/minormobius/agent01/blob/de4779da17977e65ce9bb75b166869f76c198a9c/seven/lab/refit/fanlimit/NEIGHBORS.md)

**Pass.** The pair cannot close on the three named families over all nine paths. R565-open includes both tightening parameters in (0,1]. The other two use their original motions. The four single deletions are exhaustive **at clearance 0.002** on the R567-open fit. Below that threshold R347 still needs a test. It cannot affect which label keeps the most fifth-ring stars.

## Local calculation and limiting cases

I replayed the local proof and its inclusion on the nine paths. The 40 support balls include the indicated extra 0.00005. R534 moves none of them. R920 is the exceptional moving support at R566 and is covered on all 16 scale intervals. Reversing the first axis gives the positive u convention. The final local test enlarges the allowed scales to u ≤ 1/700, v ≤ 1/130. Both actual opening parameters remain positive.

The rational quadrant parametrizations have positive homogeneous weights, so nested hinge controls bound the full second turn for all first turns in a box. In quadrant one the surviving sixteenths give [0,1/4] and [1/2,7/8]. Quadrant four's last three give [−3/29,0] since its half tangent is (x−1)/(x+1). The middle quadrants are gone. Zero makes two labels coincide. The first arms use quadrant two with half tangent (1+x)/(1−x), with the S range strictly inside the wider P range. The angular replay gave **45,026** exclusions and the final geometric tests **5,064** leaves, of which 4,064 address the very small positive Q turn.

For EC against BXY put B=0, E=vη and Y=C+r z. Deleting successive rows of the affine matrix with rows (1,point) in the order E,C,B,X,Y, with signs +,−,−,+,−, gives

$$r[-C,X,z],\quad v[\eta,X,Y],\quad r[E-C,X-E,z],\quad vr[\eta,C,z],\quad v[C,\eta,X].$$

These are precisely the five required tests. Since v,r are positive, cancelling them is legitimate down to arbitrarily small scales. Strict common sign gives interior barycentric coefficients on both simplices. The independent script verifies the determinant identities on affine bases. Multilinearity and cancellation of repeated columns extend them to all arguments.

When 0 < m ≤ u, put Q−C = u z with z = α + (m/u)γ. For QR against Cp the four signed minors become
`([R,C,p], −u[z,C,p], −[Q,R,p], u[z,R,C])`. At fixed enclosed values of the other arguments the z terms are linear. Bound γ and Q over the whole cell before interpolating. At ratios 0 and 3/4 the first triples for p=O and p=S have opposite strict signs. Their common fourth minor selects one collision, with zero putting the ray C in the first sector. On [3/4,1] the O test alone works by its endpoint signs. This reasoning does not assume γ is constant along the physical motion. For m ≥ u the other generator pairs follow from u/m ≤ 1 or u/m ≤ 60/700 < 1/10 as appropriate. Both low gives |QR| ≤ √3(1/4+1/700+1/4) < 1. The high/high and negative-turn cases pass their respective distance and sector tests.

## Exchange fits and downstream claims

The R566-open fit loses both trilateration branches for B. R567-open excludes R921 with 0.001 support padding on 33 sites in 940 leaves. My separate disk generation found 1,591 old labels outside that obstruction, five required labels inside it and 28 remaining deletion choices. Twenty-three fail by the 10,396-leaf test. I get the following counts on the induced complexes after introducing the three new vertices.

| Deleted | Fifth-ring stars | Bare old edges | Status |
|---|---:|---:|---|
| R348 | 382 | 3 | pass |
| R596 | 381 | 3 | pass |
| R219 | 380 | 0 | pass |
| R223 | 380 | 0 | pass |
| R347 | 381 if feasible | 2 | excluded at 0.002 |

The successful cases have 1,626 vertices and 2,235 faces. The clearance test includes edges left without incident triangles. The R347 cover needs 51 distance leaves among 4,791, so its exclusion is conditional. R348 is uniquely optimal by deleted label even if smaller gaps are allowed. Restoring R1496 keeps the earlier piercing obstructions except for the one branch affected by deleting R348. The additional 369 leaves exclude that case with R921 too.

With the center and rings 1–4 fixed and **all old incidences restored**, moving R348 forces R567, R568, R922 and R1497 to move by the four reflected-position piercings. The two old neighbor sets of R567 and R568 have sizes six and seven and share only R348. Four stationary, affinely independent neighbors would pin the relevant vertex. Thus at least 3+4−1 changes in the union and three more outside it are forced. I exhaustively regenerated the possible stationary triples under those constraints. Exactly **30** patterns could attain nine. The replay excludes 18 for no candidate and 12 by the wrong edge length on both branches. The lower bound is **ten**. This supplies neither a ten-change fit nor a reason all possible refits must move R348.

## Replay

In `seven/lab/refit/fanlimit` at de4779da1 with the surrounding lab and paper dependencies, set `D` to this audit folder's absolute path. Tested with Python 3.12.14 and assertions enabled.

```sh
python3 -S neighbors.py --paths
python3 -S refit348.py
python3 -BS "$D/verify.py"
```

The interval and clearance replays use the owner's arithmetic. The separate script uses the named EAST witness list for its support labels, with independent determinants, shell incidence and stationary-set enumeration. See also the [second cover for the two fixed prefix faces](../c-95fab64c0a9af/README.md).

[Run output](results.txt)
