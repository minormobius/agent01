# Only 535 and 572 can supplement the four-move fit at cost six

2 January 2027 · Computer-assisted reduction for independent audit

[Local bound](long_straight_local426.md) · [Verifier](long_straight_supplement426.py) · [Four-move fit](long_straight_gate426.md) · [Single extra move](long_straight_next426.md)

Use the same 165 labels, either [reference disk](long_straight_gain322.md),
any rigid alignment and 0 < k ≤ 10⁻⁶. Require an injective unit placement
of the fifth disk with complete 426,568,569. Suppose exactly six of the
165 positions change, including all four labels of the earlier fit

    M = {309,426,534,573}.

Then **the other two must be 535 and 572**. The values assigned to M
can be chosen again. The other 452 old labels and every other sixth-ring
position are free. This leaves one candidate for a six-position repair
retaining M. It neither constructs it nor restricts six-sets omitting
part of M.

## Screen

Since 534 changes, the [single-release implication](long_straight_next426.md)
puts both extras in G minus M. The [original gate](long_straight_gate426.md)
requires one of the 25 anchors to move. This leaves 3125 unordered
pairs. Apply the [localized old-disk filter](long_straight_local426.md)
to each six-set. Four-neighbor pins leave 398 pairs and strict mirror
piercings leave 31 on each disk. The lists agree.

* The pin at 313 excludes the six pairs containing 313 and one of
  405,414,537,544,572,603. Reflection across 206,207,415 would then
  leave no position for 534 with 207 and 535 fixed.
* Omit both 306 and 542 from the original gate. The five old angle cells
  remain, and the shortened 426 fan closes in 516 visits. This eliminates
  (306,543), (306,544) and (542,543).
* With (307,414) reflect 307 across 200,201,545. Both roots of 414
  from 201,307,308 give the original five cells. With (308,414)
  reflect 308 across 201,202,572. Both roots of 414 lead to strict
  piercings in the old disk.
* With (313,535) reflect 313 across 206,207,415. The turn of 534
  from 206 about 207–313 leaves no old placement in 19 leaves.

## The pairs involving 414,535 or 572

Write X = {405,537,544,603}. The reflected 414 projection and the
reverse 572 test from the single-release proof use no member of X.
This excludes eight pairs. For (414,572) use the reflection of 414
in the free-572 projection. The retained 1221 cells are contained in
the original two ranges. The same reverse turn from 203 for 573,
now using the new 414, closes the remote chart in 1366 nodes.

Six pairs have 535 together with a member of X, 414 or 314. Use the
old pair 534,535 after omitting X or making the indicated reflection
at 414 or 314. On T+ the parameter of 534 lies in [−77,170]/2048.
The 569 fan needs only this site among the movers and closes in 7746
visits. On T− the 535 sign is negative. The range for 534 is
[−469,−229]/2048, ending at −397/2048 if 314 moved. Reinsert both
sites in bands of width 12/2048. All gate projections give the five
cells at 426. Its fan uses none of 314,414,534,535 or X.

## Three coupled projections

The 426 turn is about 203–310 from 204. All the 426 ranges below
are on T+ in units of 1/4096 with the positive 309 root. The displacement
formula and scaled determinant at zero apply exactly as in the original
gate. The other turns use units of 1/2048.

* **530,531.** Turn 531 about 204–311 with 530 solved from 204,531,310.
  Only T+ [−13,27] and the positive sign survive. Split at zero and
  reinsert each box. The 426 range is contained in [−12,0]. Cover
  this whole range with seven bands for 531, giving 232136 fan visits.
* **313,415.** Turn 313 about 206–207 with both wings, ignoring
  309,426,573. In [−76,131] both signs of 534 must be considered.
  The negative sign fails at 569 in 42442 visits. For the positive
  sign reverse the angle, forget 415 and enclose 313,534 in bands of
  width at most twelve. Either no gate cells remain or they lie in
  [−5,0]. The 426 fan closes in 6592 visits.
* **310,530.** Turn 310 around 204–203, solving 530 from 204,310,531.
  Only T+ [−20,32] and the negative sign survive. The new 310 still
  makes a unit triangle with 203 and 204. For each of the 52 single
  cells compute the required 426 interval independently. Each is
  contained in [−15,0]. Use its own left endpoint in the fan test.
  The 52 covers close in 83746 visits.

    python3 -BSu long_straight_supplement426.py --fine

The two precision grids give identical counts. The earlier local
bound and single-release implication are inputs. The remaining pair
frees both 535 and 572. This removes the third anchor for the reflection
of 534 and the fixed end of the old turn at 573 at the same time.
The next test must couple the two motions or find a compatible placement.
