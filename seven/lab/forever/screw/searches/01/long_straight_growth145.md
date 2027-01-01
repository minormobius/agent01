# Closing 303 sixth-ring stars on the shrinking family

1 January 2027 · Computer-assisted construction for independent audit

[Verifier](long_straight_growth145.py) · [Exact turns and signs](long_straight_growth145.json) · [Two 145 inputs](long_straight_return334.md) · [All-pairs check](long_straight_audit145.py)

**For every 0 < k ≤ 10⁻⁶ the first 145-single placement extends to 303 simultaneous sixth-ring stars.** The second reaches 296. Keep all 385 bridges and every previously complete star on each input. No label among the first 617 moves in this step. Thus the old-move minima for the [145-single constructions](long_straight_return334.md) still hold when also requiring the particular double openings completed here.

| Placement | Singles | Doubles | Sixth-ring stars | All full stars | Vertices | Unit edges | Triangles |
|---|---:|---:|---:|---:|---:|---:|---:|
| [Earlier 282 on a different fifth disk](long_straight_all147.md) | 109 | 173 | 282 | 514 | 1,457 | 3,425 | 1,969 |
| First | 145 | 158 | **303** | **535** | 1,463 | 3,458 | 1,996 |
| Second | 145 | 151 | **296** | **528** | 1,449 | 3,423 | 1,975 |
| Full sixth disk | 147 | 238 | 385 | 617 | 1,625 | 3,864 | 2,240 |

The first lacks **233, 234 and 80 doubles**. The second lacks **234, 240 and 87 doubles**. The first has 21 more complete stars than the earlier 282 but just six more vertices. The number of triangles still needed is 244 on the first or 265 on the second. Neither construction gives an infinite continuation.

## Search

Each double has two bridge tips. Across the rim, 91 pairs of doubles share a tip. The 56 remaining doubles have two single neighbors. At first, freeze every tip used by a completed single. For each double pair try turning the common tip and screening the three missing triangles on each side. Keep a lone successful side if the pair fails. This gave 126 and 124 doubles after exact checks.

Next change one tip of a neighboring single, rebuilding its final point on the same or the other sphere branch. This can keep the single complete while allowing a new double. A successful turn of a common tip can invalidate an earlier completion on the other side, so solve both sides together whenever the other double is already complete.

* On the first disk this coupled step recovered 447, 513, 529, 567, 573 and 604 alongside 446, 512, 528, 566, 572 and 603 respectively. That brought the total to 302.
* For 402 the second disk supplied a missing pose. Using it on the first interfered with 463. Refit 463 with its first tip across 984 from 361 on T−(0.21811758), then take the negative final root toward 859. This retained all 302 and added 402.
* The second disk gained 407 from the first.

The floating search is only a source of proposals. The data store each final tip once. Both sides of a shared tip are reconstructed from its final value. The verifier never needs to follow the search trajectory.

## Exact formulas and coverage

The two objects in the data follow the order of the table. All turn numerators have denominator 10⁸ under the [signed chart convention](long_straight_hinge386.md).

1. A turn row `[a,b,c,k,d,x]` puts bridge tip k on the circle about a–b from c, using chart d at x/10⁸. The old triangle a,b,c supplies the unit reference. Rebuild 62 tips on the first disk and 52 on the second.
2. A refit row `[t,u,v,k,s]` puts the single final point k at the signed sphere root about t,u,v in that order. Check that exactly the affected single centers are handled, 29 and 28 respectively.
3. A double row `[t,u,j,v,d,x,s]` takes the two bridge tips u,v at t. Turn about t–u from j using chart d and x/10⁸ to obtain m. The triangle t,u,j is already unit. Take the signed sphere root n about t,m,v. Add triangles (t,u,m), (t,m,n), (t,v,n). This enforces five exact unit edges per row.

The earlier [disk identification](long_straight_193.py) checks distinct labels and distinct faces in the rooted radius-six disk, the set of complete stars and the squared length enclosures. The algebraic formulas enforce the equalities. Each affected pair test uses coordinate boxes first, then strict separation for every partition of the common vertices.

| Placement | Pairs affected by growth | Affected boxes overlapping | All pairs | All overlapping | Partitions on overlaps |
|---|---:|---:|---:|---:|---:|
| First | 1,008,909 | 11,089 | 1,991,010 | 32,064 | 47,634 |
| Second | 950,334 | 10,011 | 1,949,325 | 31,386 | 46,786 |

Run `python3 -BSu long_straight_growth145.py --audit` with assertions enabled. The audit tests all pairs directly with the 58 positive rescalings and the one additional varying normal on the second disk as in the [input checks](long_straight_return334.md). Omitting the flag inherits separation of unchanged triangles.

The next question is which remaining stars force an earlier choice to change. Failure of the numerical search by itself cannot certify such a requirement.
