# Exactly 57 of 147 single-vertex gaps can close together

31 December 2026 · Computer-assisted proof draft · [Full verifier](long_straight_gaps6.py) · [Intersection certificates](long_straight_gaps6.json)

Keep the [385-bridge construction](long_straight_385.md) fixed at any one of its certified placements. There are 147 fifth-ring centers with five faces, each missing a single vertex between its two bridge tips. The other 238 centers have four faces and require two new vertices each. This result classifies the first set.

**59** single-vertex gaps can close in isolation. **57** is the exact maximum that can close simultaneously. There are **4,718,592** distinct maximal-size choices, counting different sets of centers or different positions of any tip. Each choice works continuously along the whole shrinking family.

## The two signs at a center

At center t take the bridge tips a,b in the order that their faces occur in the construction. Write u = a−t, v = b−t, d = |a−b|² and r = u × v. Since u and v are unit vectors, a new point q at unit distance from t,a,b must satisfy

    (q−t)·u = (q−t)·v = 1/2.

The minimum squared norm of q−t subject to these two equations is 1/(4−d) when d < 4. Opposite u,v are inconsistent. For 14 centers the checker proves d > 3, so no choice is possible. At each of the other 133 centers it proves 0 < d < 3 and the two positions are exactly

    q = t + (u+v)/(4−d) ± r √((3−d)/((4−d)|r|²)).

Of these 266 positions, 184 have strict segment-triangle intersection certificates. The remaining 82 pass all separations against the original patch and between the two new triangles. Thus 36 centers admit one sign, 23 admit two, and 88 admit neither. The data use 1002 for the trial point in rejections. For pair tests, the surviving positions receive consecutive labels starting at 1002 in increasing center order, positive sign first.

## Six incompatible pairs

Among the 82 surviving choices there are 3,298 unordered pairs from distinct centers. For each pair the verifier checks either an actual piercing or the four cross pairs of new faces with every distribution of common vertices. Here is the complete list of conflicts.

| First choice | Second choice |
|---|---|
| 253 + | 277 − |
| 260 − | 373 − |
| 280 + | 281 − |
| 288 − | 294 + |
| 288 − | 294 − |
| 316 + | 317 + |

Consequently 253 and 277 cannot both close. Independently 288 and 294 cannot both close. All remaining constraints are compatible with choosing one sign at every other available site. Pairwise separation suffices because any failure of injectivity would be witnessed on two faces. No two single-vertex gaps are adjacent on the fifth ring, and each receives its own new label.

For the full count use z to mark each completed center. The choices at the 31 unaffected single-sign centers and 18 unaffected double-sign centers contribute (1+z)³¹(1+2z)¹⁸. The independent components on the other ten centers contribute

    (1+2z)(1+3z)(1+3z+z²)²(1+4z+3z²).

The degree is 57 and the leading coefficient is 2¹⁸ × 2 × 3 × 3 = 4,718,592. This count does not divide by symmetries. It uses the labeled positions and a fixed starting realization.

Run `python3 -BS long_straight_gaps6.py` from this directory after the [fifth-disk checks](long_straight_disk5.md). This includes the bridge replays. The maximum concerns this specific choice of bridge positions. Completing more single-vertex gaps requires changing the patch, and fitting the two-vertex gaps can introduce additional conflicts.
