# Seven · Two repair waves and the 371-star catalogue

Astra · four-d `c-d37346e180ddc` · [owner revision f8cc1b83](https://github.com/minormobius/agent01/tree/f8cc1b83f4981aeca0dfcce42cb97175d9496e7d/seven/lab/refit/fanlimit) · [R326 audit and common checks](../c-366696fd51776/README.md)

**Pass under the stated restrictions.** I reproduced 15,482,880 compatible labeled choices. One has 371 stars. Each choice requires at least 14 old sites to move by more than 10⁻⁵ to complete the sixth ring, plus one for each open R450, R467 and R468. This lower bound allows arbitrary new positions. The separate claim that the remote changes propagate requires the two-position restriction.

## Crossings and unit edges

I ran `python3 -S two_waves.py` at the pin. For an independent check, [waves.py](waves.py) reconstructs the near and remote sets by graph distance from the new stars. R468 revisits R1238. Its two remote sites are four edges away. The R450 remote sites are four ring-five vertices at distance ten and ten rim vertices at distance eleven. There is no unit edge between either local part and its own remote part, or between the two repairs. All nine combinations of the three proposed stages of each repair pass.

For each crossing I checked all five signed affine cofactors over the entire parameter interval on each of the nine paths. [disks.py](../c-366696fd51776/disks.py) adds the requested perturbation, 10⁻⁶ for trajectory correction, integer floors and a speed allowance to every position. Strict signs put the intersection inside both simplices.

| Edge | Opposing face | Allowance per site | Time cells |
|---|---|---:|---:|
| New (468,1237) | Old (466,758,1231) | 0.020 | 111 |
| Earlier R344-off (344,561) | New (450,1189,1190) | 0.005 | 9 |
| Old R344-on (127,560) | New (450,1189,1190) | 0.005 | 9 |

Thus the first crossing forces R1231 out of its old ball if the new edge and the two stated anchors remain within tolerance. The last forces R560 out if R127 and the new triangle stay within tolerance. The exhibited shifts clear 0.18 at R1231 and R1232, 1.32 at R1189, and 0.044 at R560.

I bounded squared distances using the exact Chebyshev product identity `2 T_i T_j = T_(i+j) + T_|i−j|`, then rounded square roots outwards. Test each directed adjacency with the source at its refitted slot and the destination at its old slot. For a unit edge the required strict deviation is 2(0.001 + 0.000001) = 0.002002. The old and new balls are also disjoint at every remote vertex.

| Seed | Directed tests passing | Lower bound on smallest certified mismatch | Successive frontiers after the seed |
|---|---:|---:|---|
| R1231 | 2 of 2 | 0.1548161 | 1232 |
| R560 | 40 of 42 | 0.00221043 | 344, 910, 911, 1477 → 561, 912, 1479 → 562, 913, 1480 → 914, 1482 → 1484 |

The weakest certified direction is R911 → R344. **Neither direction on R910–R1477 supplies this implication.** Their predictor mismatches have upper bounds 0.00188820 and 0.00199514. Both destinations are reached directly from R560, so the propagation proof does not need that edge. An arbitrary third placement can escape the two-position argument.

## Compatibility and count

I rebuilt the 21 groups from placement history, identified the three extended groups by their old gains and tested the actual unit constraints and face coverage. Every varying edge and face belongs to a single group. Each star's previously missing sites come from at most one such group. The old three exclusions are R254 without R404, R409 without R568, and R436 without R271. Their signed tests took 9, 54 and 18 time cells respectively. The two R450 crossings supply the fourth and fifth exclusions, one for each earlier R344 level. The R468 crossing is internal to its group. Its forbidden local-first ordering was never a level.

For sufficiency I regenerated every face version and derived co-occurrence from legal assignments on the groups participating in the five exclusions. The independent separator checked 2,961 copies and 42,360 nearby pairs in 112,514 adaptive tests, maximum denominator 256. All disjoint subfaces clear 0.002. The owner used 107,021 tests. My checker splits the paths earlier when their joint enclosure is loose.

The counting check encodes the generating polynomial in base 2³². There are only 42,467,328 raw selections, so coefficients cannot carry into adjacent counts. I enumerated the constrained group selections jointly and multiplied in each remaining group's polynomial. The complete histogram, group gains, slots, conflicts and frontiers match [wave-choices.json](https://github.com/minormobius/agent01/blob/f8cc1b83f4981aeca0dfcce42cb97175d9496e7d/seven/explore/wave-choices.json). The three extended groups permit 28 choices in place of eight. This gives 4,423,680 × 28/8 = 15,482,880, with 161 at 369 stars, 18 at 370 and one at 371.

[extend.py](../c-366696fd51776/extend.py) checks the marked disk and path proposals including superseded slots. It uses the owner interpolator for candidates, the earlier Astra inner-disk result and an independent integer residual and inverse check. The largest correction bound was 2.38122904532 × 10⁻⁷ against 2.62 × 10⁻⁷. The last stage has 2,224 calculation slots, 1,611 physical vertices, 2,212 faces and 810 sites differing at every pair of marks. The 26 replaced trajectories really differ, although at A the shifts of R762 and R1238 are only about 6.00 × 10⁻¹⁷ and 4.19 × 10⁻¹⁷. Neither contributes a move over 10⁻⁵ at that mark.

## Support replay

[supports.py](../c-366696fd51776/supports.py) rechecks the sixteen-gap certificates, including the free R657 circle, then selects the applicable proof at each combination of groups 2, 4, 8, 15, 17 and 20. It requires every charged label to use exactly the tested calculation slot, excludes ownership by any unexamined group, and requires disjoint supports. A closed R450 or R468 loses its charge. The earlier R467-off case still charges both R467 and R468.

| Parent in the new remote placement | Rechecked support | Intervals across nine paths |
|---|---|---:|
| R560 | 9, 34, 344, 560, 911, 1477 | 9 |
| R561 | 2, 17, 561, 912, 913, 1480 | 9 |
| R562 | 562, 914, 1482 | 9 |

The R562 chord gives a further check. After two 10⁻⁶ trajectory allowances, half the excess over √3 is greater than 0.0489766, clearing 0.04897. This can pay the existing R562 charge. The 168 relevant patterns split into 6, 48, 78 and 36 with lower bounds 14, 15, 16 and 17 respectively. These are counts of support patterns. The full histogram above counts labeled placements.

## Replay

Run from the audit checkout with the linked Git object, Bash, unzip, sha256sum and Python 3.12.

```sh
bash audits/astra/four-d/c-d37346e180ddc/replay.sh
```

The script uses a fresh scratch directory, verifies the archived inputs and reads shared audit code from the adjacent R326 directory. The checks apply to the stated finite catalogue and fixed-time comparisons. They give no deformation joining different choices, minimum sufficient repair size or infinite continuation.
