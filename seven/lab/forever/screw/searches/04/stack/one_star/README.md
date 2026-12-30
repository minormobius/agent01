# One star and its copies: at most one reversed face in seven

30 December 2026 · card `c-ca0930d217f7f` · draft for audit; proofs by hand, counts by computer in floating point. Sharpens "The star law" in [../README.md](../README.md).

**Short answer.** In a tight enough screw strip, a closed star should have **at most one** face of the minority sign. The first draft said at most two and left out vertical faces.
Now 3 against 4 and 2 against 5 are both excluded by argument, for faces of any slope, except in two sign patterns, where the argument still needs faces that are
not vertical in the limit. Sampling those two patterns, vertical shapes included, found nothing.

The setting is one star of seven unit triangles and its copies lifted by T = 3h, 6h, ... This is necessary for a strip, not sufficient. Faces are 1..7, face i spans corners i and i+1.

## 1. A sign change is a fold, at any slope

Let two faces share an edge and have opposite signs. In plan they lie on the same side of that edge, so they overlap. Over the overlap their height difference is linear and is 0 on
the edge. If it passed T, one face would cross the lifted copy of the other. So it stays below T, and the two outer corners are within a few T of each other. A face that is nearly
vertical is no exception: its plan is thin, but the heights over it are still compared.

So if faces i-1 and i have opposite signs, then corners i-1 and i+1 nearly coincide.

## 2. What is left after sign changes

Up to turning, reflecting and swapping the signs:

| Pattern | Forced by 1 | Result |
| --- | --- | --- |
| `-+-+-++` | corners 1 = 3 = 5 = 7 = 2 | impossible, 1 and 2 are a unit apart |
| `--+-+++` | 2 = 4 = 6 = 7 | impossible |
| `--++-++` | 2 = 4 = 6, 5 = 7 = 2 | impossible |
| `---++++` | 3 = 5, 7 = 2 | three faces left, a tetrahedron corner |
| `++++-+-` | a zigzag of five faces on one triangle | tetrahedron corner |
| `+++-++-` | two zigzags of three on neighbouring triangles | tetrahedron corner |
| `--+++++` | 7 = 2 = 4, two flaps at one corner | tetrahedron corner |

## 3. No room for a tuck at a 70 degree corner

The faces of a tetrahedron corner meet at arccos(1/3), about 70.5 degrees. Take a face F ending at such a corner, where the next face G bends up. A layer lying just above F and
folding at that end moves, to first order, straight up from F's end. As the angle is less than 90 degrees, it pokes through G. So **no layer that folds there lies on the inner side of F**.

- `++++-+-`: the first and last layer of the zigzag each end at such a corner, and at that end the other layers fold. So the first is above the last and the last above the first.
- `+++-++-`: the zigzag of three has such a corner at both ends. Same contradiction.

This uses no copies and no slopes. It is about the star alone.

- `--+++++`, no vertical limit faces: each flap must lie on a face of the corner (two layers over one point keep their height difference to within T). If both lie on the
  same face, it is the zigzag of five. If on different faces, the two flaps themselves meet at 70 degrees, with folded layers inside. Contradiction.
- `---++++`, no vertical limit faces: the remaining signs are `-++`, so two neighbouring faces overlap in plan and move apart by far more than T. Contradiction.

**Gap:** the last two patterns when some limit face is vertical. By hand I could narrow this down but not close it.

## 4. Sampling

[sample.cpp](sample.cpp) starts from the folded limit shapes, moves every angle by between about T^0.5 and T^2, and tests for crossings. "Simple" means the star does not cross itself. "Clear" means it also misses all copies.

| Shape | Minority | Simple | Clear |
| --- | ---: | ---: | ---: |
| control: five-face star and one tuck, rise 0.1 to 0.003 | 1 | about 747,000 | about 285,000 |
| two flaps at one corner | 2 | 304,274 | **0** |
| flaps at two corners, axis inside | 2 | 983,517 | **0** |
| vertical edge, flap below | 3 | 2,202,912 | **0** |
| vertical edge, any flaps | 3 | 1,578,911 | **0** |
| any direction | 3 | 2,063,473 | **0** |
| two flaps at one corner | 3 | 822,128 | **0** |

The control's share of clear stars hardly changes with the rise, so the method does not go blind as the rise shrinks. For section 3 without copies, offsets set by rise 0.001: the
zigzag of five gave 0 simple stars in 9.8 million tries and the pair of zigzags 0 in 11 million, while the control gave 40,785 in 106,000. At larger offsets a few simple ones appear, as they should.

Two earlier searches were useless at small rises and are not evidence: descents that shrink the deepest crossing get stuck where faces just touch.

**Where it stops being true.** Random descents ([one_star.cpp](one_star.cpp)) found clear stars with three minority faces at rise 0.16 (1 of 2,434) but not at 0.15, and with two at 0.10 (1 of 3,327) but not at 0.07.
These are upper bounds on the thresholds, no more. The saved strips agree: no star with more than one clear minority face at rise 0.141 or below.

## 5. What follows

Reversal in a tight strip is by single tucks or by accordions, and at most one face in seven round any corner is reversed, except in a star turned over as a whole. That was an assumption in
[../accordion/README.md](../accordion/README.md). It now rests on the gap above and the audit.
