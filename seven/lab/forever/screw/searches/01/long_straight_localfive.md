# At the minimum, 68 sets of five remain

1 January 2027 · Computer-assisted proof draft for independent audit

[Minimum and construction](long_straight_fiveattained.md) · [All bridges](long_straight_fivebridges.md) · [Enumeration](long_straight_localfive.py) · [Extra labels, certificates and surviving sets](long_straight_localfive.json)

Fix a member of the 144-single reference family and require the old fifth disk with 233, 235, 236, 378 and a bridge on 232–387 as in the [lower bound](long_straight_fivechanges.md). Mark the changed old positions in any alignment. Use the last [97-label mask](long_straight_localfour.json) together with the 33 additional labels in `extra`.

**If at most five positions in this 130-label set change, exactly five change there, and they form one of the 68 sets in `remaining`.** Other old positions are unrestricted. All 68 sets lie in a union of 36 boundary labels. With connectivity measured in the induced old edge graph, just four sets are connected.

* 232, 378, 387, 479, 552
* 233, 234, 386, 553, 590
* 235, 588, 589, 590, 591
* 376, 377, 427, 480, 481

The [attained set](long_straight_fivebridges.md) has two connected components, 427–375–579, and 592–593. No feasibility assertion is made for the other 67.

## Audit trail

1. The five-change theorem forces all five marks into the 97. Repeat the [local enumeration](long_straight_localfour.md) with budget five. For each formerly surviving four-set, require at least one more mark in the 97 outside that set. Stop the recursion only when every active condition is met or the budget is exhausted. All satisfying leaves have size five. The 8,848 visited states yield 800 sets.
2. Check 38 further noncoplanarity and forbidden reflection implications by `implies`. For each marked antecedent, the required set lies inside the 130. This leaves 192.
3. Eliminate 71 sets by old geometry alone. In the stored trees, a mirror uses three unchanged neighbors and the fact that the marked site must change. A sphere step uses three already specified positions and checks every real sign. An edge–face contact can involve only resolved labels. The checker includes the neighbors used by mirrors in the dependency test. There are 121 survivors.
4. An earlier exclusion with moved labels M and support S still applies to a larger set Q exactly when the hypothesis on the marks inside S is met, here Q ∩ S = M. Use conservative supersets including all contacts, circle anchors and reconstructed positions. Apply this test in the following order.

| Earlier exclusion | Support size | Sets left |
|---|---:|---:|
| [Reflection at 386](long_straight_wings.md) | 11 | 106 |
| Turn at 553 | 35 | 86 |
| Turn at 590 | 43 | 76 |
| Turn at 232 | 45 | 74 |
| [Chain through 232](long_straight_chain232.md) | 49 | 73 |
| [Chain through 235](long_straight_wings.md) | 53 | 72 |
| [Two pairs](long_straight_pairarms.py) | 54 | 71 |
| [Reflection at 479 with 233 or 234](long_straight_flip479.py) | 66 each | 69 then 68 |

Run with assertions. Add `--fine --chain` to include the earlier exclusions and the minimum witness.

```sh
python3 -BSu long_straight_localfive.py
```

For a construction, a useful discriminator among these sets is whether they leave 239 and 240 accessible after closing the four required stars.
