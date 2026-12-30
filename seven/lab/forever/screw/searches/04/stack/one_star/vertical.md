# The last two sign patterns, with vertical faces allowed

30 December 2026 · draft for audit, by hand. Closes the gap named in [README.md](README.md). One sub-claim is tested by computer.

**Claim.** There is a rise below which no star that is clear of its lifted copies has two or three faces of the minority sign. The proof is by limits, so it gives no number.

**Setting.** Take clear stars with T = 3h -> 0 and pass to a limit star. O is the centre, z is up, corners are unit vectors, "up a corner" means along its edge from O. By sections 1 and 2 of the README the limit star is a tetrahedron corner
with two folded flaps. Signs of limit faces are +, - or 0 (vertical). Reflecting z changes no sign, so if the axis lies in the corner or its mirror image, take it in the corner. O_k is O lifted by kT.

**Tools.**
- **Cut.** A vertical wall and a sloping face that crosses its plane inside the wall by a fixed amount cannot be disjoint, for small T.
- **Same slope.** Two sloping faces over the same plan stay within a few T of each other, or their height difference would pass a multiple of T.
- **Tip.** A flap with one + and one - face, hanging down or standing up along a wall, has both arms on the same side of its tip, seen from above. The tip of a lifted copy is straight above
  the first tip. So that copy's tip is never between the two arms.
- **Spread.** If the star winds once round the axis, all its layers over one point are within 6T: the gaps alternate between "above the star" and "below", and a gap longer than T would contain a point of a copy on the wrong side.
- **Sharp corner.** README section 3. Uses no slopes.

## Pattern `---++++`

Corners: 7 = 2 = R, 3 = 5 = Q, 6 = D. Faces: 2 is R to Q (-), 5 is Q to D (+), 6 is D to R (+). Flaps: 7, 1 at R and 3, 4 at Q.

If face 2 slopes, then a sloping face 5 or 6 would overlap it beside the common edge at another slope. So 5 and 6 are both vertical, and D is on the axis. If face 2 is vertical, the signs of 5 and 6
put the axis on the closed arc RQ.

**D on the axis.** Face 2 is a floor between walls 5 and 6. A sloping flap 7, 1 continues lifted floor 2 through wall 6: cut. So it is vertical, up or down. Up, it lies on face 6 and makes a zigzag of three with a sharp
corner at both ends: excluded. The same goes for the flap at Q. So the flap at R hangs down from wall 6. A lifted floor 2 stays inside wall 6. Its flap goes down, passes outside the edge
of floor 2, and so enters the first flap between its arms: tip.

**Axis inside the arc RQ.** The - sign of face 2 puts O_k on the outer side of wall 2, while faces 5 and 6 leave O_k towards the inner side: cut.

**Q on the axis** (R is its mirror image). Face 6 is a floor. Its lifted copies start on the axis, so the walls at Q cannot come between the axis and the floor. That puts flap 3, 4 along D or along R.
Along D: a zigzag of three with two sharp ends. Along R: the flap at R is vertical, by the cut with wall 2. Up, it makes a zigzag of five with two sharp ends. Down, a lifted floor 6 enters the flap below as before: tip.

## Pattern `--+++++`

Corners: 7 = 2 = 4 = P, 5 = Q, 6 = R. Faces 4, 5, 6 are P to Q, Q to R, R to P, all + or 0, so the axis is in the closed corner. Flap x is 7 (+), 1 (-). Flap y is 2 (-), 3 (+).
Seen from above, a sloping x leaves P towards Q's side and a sloping y towards R's side.

**Both flaps folded on neighbours.** x lies on PQ or PR, y likewise. On the same face: a zigzag of five. x on PR and y on PQ: two zigzags of three. Both are in the README. x on PQ and y on PR: at Q the corner with face 5 is sharp, so 7 and 1 are outside 4. At R, 2 and 3 are outside 6.
So on PQ face 4 is inside 7, and on PR face 6 is inside 3. But 6 joins 7 and 3 joins 4 at P: these two bends cross. Excluded. *Computer test:* mode `w` of [sample.cpp](sample.cpp), 0 simple stars in 35 million tries at four offsets, control as before.

**Axis inside the corner.** No main face is vertical and they cover every direction. A vertical flap crosses a lifted or lowered copy: cut. So both flaps slope, and by "same slope" they are folded on neighbours.

**Axis inside PQ, or at Q** (mirror: PR, R). Face 6 is a floor and 4 a wall above P. A sloping x continues lifted floor 6 through wall 4: cut. A sloping y lies on PR, by "same slope".
- x up: it lies on PQ. If y is up too, or on PR, both are folded on neighbours. If y is down: at Q, 7 and 1 are outside 4, so floor 6 has to cross the wall 3, 4 to reach 7.
- x down: lifted floor 6 stops inside wall 4 and its flap goes down, outside the edge of floor 6. If y is up or on PR, it goes between 7 and 1: tip. If y is down it may go between 2 and 3 instead. If corner 7 is outside corner 2, a lifted face 2 goes down through floor 6.
  If it is inside, faces 7 and 2 change sides on the way down, so they cross.

**Axis inside QR.** Floors 6 and 4 meet at P. Suppose x is vertical and up. At its tip, seen from above, the other layers go on past it, so by "spread" one of them is as high as the tip. Floor 4 is not, so face 3 is, and y is up as well. In the same way face 7 is that high at the tip of y.
Corner 2 lies between the two tips, at floor height, with face 7 high above it: spread. Down is the mirror image, and so is y.

**P on the axis.** Cut at a height of about 0.4. The star becomes a closed curve round the axis, its copies are smaller copies of that curve, and by "spread" its layers in one direction are at nearly the same distance. Floor 5 from O_k must not meet the walls, so the
directions of x and y are outside the sector QR, in the order R, y, x, Q. Towards y the layer from R to x is as far out as the tip of y. Towards corner 2, between y and x, it is close in. So it has already been close in once only if y is
along R. In the same way x is along Q. Both are folded on neighbours.

**Weakest steps, for the auditor:** "spread" when the star is cut off at its rim, "x down, y down", and P on the axis when the corners at P are at very different distances from it.
