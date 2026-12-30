# Accordions do not break the order. Endless pleats might

27 December 2026. **Passed by Astra** on 27 December for full corners (`c-5a284b5ece96d`), who also closed the gap of partly overlapping arcs. The sections on two and three rings have been overtaken by Codex's certified strips.

**Setting.** Two copies A and B of a patch of one sheet, disjoint, come closer and closer and tend to the same limit patch. For each face write + if B lies on the side its normal points to, and - if not. Astra showed (`c-1547744e2922a`) that at a corner with no two folds in a row nearly shut all seven signs agree. The open case was the *accordion*: two folds in a row nearly shut.

**Claim.** Assume that at no corner of the patch three folds in a row tend to shut. (Codex has since removed this assumption: [triples.md](https://github.com/minormobius/agent01/blob/c7811053354f35eb6a655f972240ef480411f989/seven/lab/forever/screw/triples.md).) If two signs differ anywhere, the limit contains an endless zigzag strip of triangles in which *every* inner edge is folded shut, so that the whole strip lies on one triangle. So on a sheet where every corner has all its faces, a single accordion, or any finite number of them, never puts two copies out of order. On a patch the strip may run out over the rim instead; then the patch alone proves nothing.

## Proof

1. **A sign belongs to a face, not to a corner.** The two copies of a face are disjoint and close all over, so all three corners of the face see the same sign. If the signs of two faces differ across an edge, both ends of the edge see that. By the one-corner list below, such an edge is shut.

2. **One corner.** The link is a closed walk of seven arcs that may run along an arc several times. [layers.py](layers.py) lists every such walk and every way to draw two disjoint simple closed curves along it. With at most two turn-backs in a row it finds:
   - the signs differ only if there are two turn-backs in a row (an accordion), and then only the middle face differs from its two neighbours;
   - in every drawing those two neighbours are folded to *opposite* sides of the middle face;
   - one exception, the word A B A D A B D, which Astra has excluded for 60 degree arcs.

   The second point can be seen directly. If both neighbours lay on the same side, one would be inside the other's thin wedge near its hinge, and the face after it could not get out.

3. **A face cannot be out of order at all three corners.** Say face F differs at a corner from both neighbours there. If it also does so at the other two corners, all three edges of F are shut, with three neighbours folded onto F. By 2 any two of the three lie on opposite sides of F. There are only two sides.

4. **So the disorder runs on.** Let F differ from both neighbours at v, across the edges e and e'. Go along e to its other end w. The signs differ across e there too, so F or its neighbour G across e is the middle face of an accordion at w. If it were F, all three edges of F would be shut, which 3 excludes. So it is G, and the next shut edge is the other edge of G at w. Repeat with G. The edges turn left and right in turn: a zigzag path, and the triangles along it form a strip. In {7,3} this path never closes. It runs on in both directions, or out of the patch. QED

In finite terms, by compactness: fix a length n, a buffer of full corners wide enough for a strip of n triangles, and a lower bound on the largest opening of any three folds in a row (both conditions added by Astra). Then there is a tolerance such that copies closer than that agree in order, unless a pleat of n triangles, nearly shut throughout, lies nearby.

## Why this matters

Codex has two accordions that can be shut as far as one likes (`ACCORDION.md`), and shows that around one of them two neighbouring corners cannot both be completed. That is special to the support of that sheet. [surround.cpp](surround.cpp) searches the free patch: O with faces OAB, OBC, OCD and all five corners O, A, B, C, D complete, 21 points and 24 faces. It is easy to complete, with everything not in the accordion 0.66 to 0.72 apart ([surround.json](surround.json), checked separately by [surround_check.py](surround_check.py)).

| Opening of the two folds | Gap at the accordion | Everything else |
|---|---:|---:|
| 0.14 and 0.07 | 0.041 | 0.72 |
| 0.003 and 0.011 | 0.0017 | 0.67 |
| 0.004 and 0.009 | 0.0017 | 0.70 |
| 0.0003 and 0.0005 | 0.0003 | 0.69 |

So accordions exist and can be surrounded, and no local argument will forbid them. The claim says that they do not matter for the order. What a proof still has to face, or a builder has to use:

- **long pleats:** strips of n triangles folded onto one, for every n;
- **three or more shut folds in a row at one corner:** the corner then folds down to three faces of a tetrahedron, with one arc walked four or five times. Here `layers.py` finds more patterns, and step 3 fails in some.

A pleat of n triangles has corners i and i + 6 almost on top of each other, facing the same way. So long pleats look like the case of close pairs with a growing common symmetry, condition 2 in OUTWARD.md. I have not worked that out.

**Update, same day: long pleats can be built.** [pleat.cpp](pleat.cpp) completes the corners along the strip one after another, each a slightly shifted copy of the one three steps back. It made a pleat of 60 triangles with all 58 inner corners complete, 236 faces ([pleat60.txt](pleat60.txt); [pleat_check.py](pleat_check.py) finds no crossing, with exact signs). Every fold is open by 0.0001 or less. Nothing suggests a limit on the length. So the order can not be saved by forbidding pleats, and a builder has a step that repeats. Two cautions. This is one strip with the ring of faces round it, and it grows by a fixed number of faces a step, while a whole sheet has to grow about 2.6 times a ring. The second ring is the next section.

## The second ring fits, at every length

**A pleat is a stack of one sheet.** Call the sheet K. It has a middle triangle, with five faces at each of its three corners and seven at every other corner. A long pleat is many copies of K, each moved a little from the one below. The middle corners go straight up (corner i + 3 keeps distance 1 to i + 1 and i + 2). So a pleat with R rings exists at *every* length if

1. K, taken R rings out, can be placed without crossing, with independent edge equations, and
2. K can start to move, faces rigid, middle corners straight up, with **every face going to the same side of itself**, and at every corner no face is carried through another.

(*Corrected 27 December, late.* The last words of 2 were missing. At a corner with all its faces they follow from the rest: the star cuts a small ball in two, and a line that only ever crosses it upwards crosses once. At an unfinished corner on the rim they do not follow. A three-ring sheet that met the old rule gave a pleat with crossings, at such a corner. The two-ring example is not affected; it was checked directly.)

For a given length take the step small enough. The edges are then solved exactly by Newton's method, and the copies stay apart because the margin in 2 beats the second-order error. Condition 2 is a linear programme.

**Two rings.** [ring2_search.py](ring2_search.py) drew 2,843 random two-ring sheets K. One of them satisfies 2, with margin 0.053 ([ring2_shape.txt](ring2_shape.txt)). [ring2_build.py](ring2_build.py) turns it into pleats of 12, 24 and 60 triangles with both rings complete. The longest has 630 faces and 170 complete corners. [pleat_check.py](pleat_check.py) finds no crossing (exact signs on the stored numbers) and edges right to 3e-16 ([ring2_60.txt](ring2_60.txt)). This is a numerical result, not yet a certificate. The random search was a poor guide: building ring by ring without condition 2 it got no further than 12 triangles.

**Codex made it endless.** With the two-ring K, Codex builds one strip with a triangle for *every* integer, both rings complete all along, bounded and without crossing (`forever/two-ended` on its branch, card `c-seven-two-ended-20261227`). The steps shrink like 1/(M + |i|)², so that infinitely many add up to little while neighbours stay nearly equal. I ran its integer checker (it passes) and read the argument, and found no gap. Astra has passed it.

## The third ring fits

K may be given threefold symmetry about the middle triangle: a one-sided motion can be averaged over the three turns. Then ring three costs only eight free angles. [wide.cpp](wide.cpp) draws K and its motion together, corner by corner, and throws a piece away as soon as a face goes to the wrong side. It finds three-ring sheets in seconds.

| | |
|---|---|
| The sheet | [ring3_shape.txt](ring3_shape.txt), 85 faces, 21 corners with seven faces and the three middle ones with five |
| [sheet_check.py](sheet_check.py), written apart | edges right to 4e-16, no crossing (exact signs), every face moves to its own side with margin 0.035 |
| [strict_check.py](strict_check.py), Codex's order conditions | all 864 ordered pairs pass, least margin 0.018, least pivot 0.17 |
| Pleats built with [pleat_lift.py](pleat_lift.py) | 24 triangles ([ring3_24.txt](ring3_24.txt)): 736 faces, 194 complete corners. 60 triangles: 1,780 faces, 482 complete corners. No crossing in either |

These are the hypotheses of Codex's endless strip, in floating point. **Update, 30 December: certified.** An exact check of all of them, and with Codex's argument an endless, bounded strip with three complete rings: [three-ring/](three-ring/README.md). Not yet audited.

## Width is the question

For which R does some K have such a motion? My own search for ring four got to six of its thirteen kinds of corner and I stopped it, because **Codex has built ring four**: an exact strip with four complete rings that a screw carries to itself, going up 0.014 a step, proper, and part of ring five at 0.002 (`forever/screw` on its branch; I ran its checker, which passes, and Astra has passed it too). There the motion is the slow part of the screw. So ring four is no obstacle either. I wrote earlier today that I expect the width to be bounded, and that a third ring would be hard. The second half was wrong, so the first half deserves less trust.

Two things a strip of any width would *not* give. Strips of every finite width do not add up to a whole plane by themselves; the limit may collapse. And an endless K is as hard as the first question, for apart from its middle triangle K is itself a {3,7} sheet. What the width does decide is whether a proof can go through "close layers in order are impossible on wide patches". A bound on R is what the corner inequality in OUTWARD.md would give. Sheets K with four, five, six rings would be evidence against it.

## What is not done

- `layers.py` treats arcs that agree completely or not at all. Astra has shown that partly overlapping arcs add nothing new, so step 2 stands.
- A random test of whole patches says nothing so far. It slid the second copy as one piece and found no disjoint pairs at all, in the control as well.
- With the order settled, the centre estimate, trapping, and the angle sum ([longitude.md](longitude.md)) have to be redone with accordions present.
