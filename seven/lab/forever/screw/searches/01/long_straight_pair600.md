# Freeing both pairs on the two sides of 240

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay](long_straight_pair600.py) · [Interval cover](long_straight_pair600.cpp) · [Contacts](long_straight_pair600.json) · [Joint refit theorem](long_straight_joint240.md)

The five stars **233, 235, 236, 378, 240** and the bridge over **232–387** still cannot coexist when only **72** old labels are fixed to the 144-single reference. Take the 74 labels of the joint theorem and delete 600 and 601. The hypotheses on the fifth disk, alignment and 0 < k ≤ 10⁻⁶ are unchanged.

In particular all four old sites **592, 593, 600, 601** can be chosen anew. These are two consecutive pairs on either side of 240. The three sites **375, 427, 579** can also move freely. The two-change lower bound in the previous note allows the possibility of choosing 600 and 601 as the next two changes after the first five. This result eliminates precisely that proposed repair, even when all new positions are refitted.

## Proof

Neither the old projection for 593 nor the negative-chart exclusion in the [joint test](long_straight_joint240.py) uses 600 or 601. Only the positive chart for 593 needs a new argument. Here just 34 fixed old positions are needed, printed by the driver. The proof of this part does not use 592 or any other sixth-ring fan.

Allow 593 to turn on the entire positive interval [0.070,0.175] about 125–240 from 126. Independently turn 600 about 126–240 from 125 on both full charts. Use the three old faces (126,240,600), (126,600,601), (126,241,601). The first permits contact tests without 601. For 601 use both sphere signs about 126,600,241. The remaining old tests use the other two faces. Neither a proposed 600 coincident with 125 nor a proposed 593 coincident with 126 is injective.

For each surviving old box sweep both full circles across 240–593 and 240–600, measured from 125 and 126 respectively. Check both signs of the last vertex, with the double root included. Use the [same signed determinant tests](long_straight_angles.hpp) throughout. An unresolved inner cover requires further subdivision of the old box. On both grids the four starting rectangles give **185 terminal old rectangles** and **296,503 fan visits**. All close.

Run with assertions and a C++20 compiler. Add `--chain` to include the previous joint test.

```sh
python3 -BSu long_straight_pair600.py --fine
```

The center 240 is still held fixed. Moving it as well would change both axes of the old turns and the positive interval used here would need a new proof.
