// lecture.js — what autopilot's lecturer says on each slide of the exotic deck, and what it does
// to the widget while saying it. Same format as the Riemann deck (see proofs/deck/LAWS.md, law 16).
// EXTRA: pronunciations the CMU dictionary lacks, merged by proofs/deck/build-narration.mjs.

export const EXTRA = {
  khovanov: 'K AH0 V AA1 N AH0 F',
  kervaire: 'K ER0 V EH1 R',
  poincare: 'P W AA2 N K AA0 R EY1',
  homeomorphic: 'HH OW2 M IY0 OW0 M AO1 R F IH0 K',
  diffeomorphic: 'D IH2 F IY0 OW0 M AO1 R F IH0 K',
  diffeomorphism: 'D IH2 F IY0 OW0 M AO1 R F IH2 Z AH0 M',
  homeomorphism: 'HH OW2 M IY0 OW0 M AO1 R F IH2 Z AH0 M',
  stereographic: 'S T EH2 R IY0 OW0 G R AE1 F IH0 K',
  monopoles: 'M AA1 N AH0 P OW2 L Z',
  lasagna: 'L AH0 Z AA1 N Y AH0',
  milnor: 'M IH1 L N ER0',
  perelman: 'P EH1 R AH0 L M AH0 N',
  homology: 'HH AH0 M AA1 L AH0 JH IY0',
  trefoil: 'T R EH1 F OY2 L',
  smoothings: 'S M UW1 DH IH0 NG Z',
  unknot: 'AH1 N N AA2 T',
  invariants: 'IH2 N V EH1 R IY0 AH0 N T S',
  homotopy: 'HH AH0 M AA1 T AH0 P IY0',
  gluing: 'G L UW1 IH0 NG',
  tori: 'T AO1 R AY2',
};

export const LECTURE = [
  [ // 1 Balls and spheres in every dimension
    { say: 'A sphere is every point at distance one from a centre.', drive: ['kn', 1, 8] },
    { say: 'In any number of dimensions. The bars are the volume of the ball inside it.' },
    { say: 'Guess where the ball is biggest.', wait: 2000 },
    { say: 'Dimension five. After that, each new pair of dimensions shrinks it, and the ball fades toward nothing.', drive: ['kn', 8, 5] },
  ],
  [ // 2 Seeing S³ by slicing it
    { say: 'You cannot see four dimensions, but you can slice them.' },
    { say: 'Every slice of a sphere is a smaller sphere, one dimension down.', drive: ['kh', -1, 0] },
    { say: 'So if a four dimensional sphere drifted through our space, we would see a point grow into a ball shaped sphere, and shrink away again.', drive: ['kh', 0, 1] },
  ],
  [ // 3 Stereographic projection
    { say: 'Here is a second way in. Shine a light from the north pole.', drive: ['kp', 2.6, 1.6] },
    { say: 'Every other point casts a shadow on the flat space below.' },
    { say: 'As the point climbs toward the pole, its shadow runs off to infinity. A sphere is flat space with one point added at infinity.', drive: ['kp', 1.6, 0.08] },
  ],
  [ // 4 Same shape, different smooth thing
    { say: 'Now the key distinction. Two spaces are homeomorphic if one can be stretched onto the other.' },
    { say: 'They are diffeomorphic if the stretch and its inverse are both smooth.' },
    { say: 'The map x cubed is a homeomorphism of the line, but its inverse, the cube root, has infinite slope at zero.', drive: ['kx', 0.6, 0] },
    { say: 'An exotic sphere is homeomorphic to the sphere, but no diffeomorphism to it exists at all.' },
  ],
  [ // 5 The Poincaré conjecture
    { say: 'Now the question this whole deck circles. Suppose a closed space passes every test for being a sphere: every loop in it can shrink to a point, and so can every sphere inside it.' },
    { say: 'Is it a sphere? That is the Poincare conjecture.' },
    { say: 'Asked up to stretching, the answer is yes, in every dimension. Smale proved it above four, Freedman in four, and Perelman, last, in three.', drive: ['kpn', 3, 7] },
    { say: 'Asked up to smoothness, the answer changes with dimension. In seven it is false: there are smooth spheres that are not the standard one.' },
    { say: 'One dimension is still open.', wait: 2000 },
  ],
  [ // 6 Milnor's 28 seven-spheres
    { say: 'Exotic spheres are real. In nineteen fifty six, Milnor found smooth seven spheres that are not the standard one.', text: 'Exotic spheres are real. In 1956, Milnor found smooth 7-spheres that are not the standard one.', drive: ['kd', 3, 7] },
    { say: 'Kervaire and Milnor counted them. There are twenty eight.', text: 'Kervaire and Milnor counted them. There are 28.' },
    { say: 'Every dimension has its own count, and some are huge. Dimension four was the one case nobody could settle.', drive: ['kd', 7, 19] },
  ],
  [ // 7 Dimension four: surfaces meet in points
    { say: 'Why is four so hard? Count dimensions.' },
    { say: 'Two surfaces in five dimensional space slip past each other, and that room is what the higher dimensional proofs need.', drive: ['kdim', 3, 5] },
    { say: 'In four dimensions they meet in points that will not go away.', drive: ['kdim', 5, 4] },
    { say: 'Freedman got around this for shapes. For smoothness, Donaldson showed that four dimensions really is different.' },
  ],
  [ // 8 Khovanov homology, computed from the drawing you see
    { say: 'To tell smooth spheres apart, you need an invariant: something that does not change however you draw the object.' },
    { say: 'Here is a trefoil, as a tube in space. Khovanov homology turns its drawing into the table of numbers below.', click: '[data-k="3_1"]' },
    { say: 'Turn it. From some angles the drawing has more crossings. The table is computed again from each new drawing, and it does not change.', drive: ['kyaw', 0, 2.4] },
    { say: 'Add a twist, and the computation doubles, yet the table stays exactly the same.', click: '#kink' },
  ],
  [ // 9 The cube of resolutions
    { say: 'Where does the table come from? Every crossing can be smoothed away in two ways.' },
    { say: 'Switch one, and the strands rejoin into separate circles.', click: '[data-x="0"]' },
    { say: 'Switch another.', click: '[data-x="1"]' },
    { say: 'Three crossings give eight smoothings, the corners of a cube. The cube below shows each corner with its number of circles.', click: '[data-x="1"]' },
    { say: 'Each circle carries two states, and the maps along the edges merge or split circles. The homology of that whole system is the table on the last slide.', click: '[data-x="0"]' },
  ],
  [ // 10 A knotted string comes undone in four dimensions
    { say: 'Now the fourth dimension. Push the pale strand through the other one.', drive: ['kpush', 0, 0.7] },
    { say: 'It stops. The strands touch, just as they would for us.' },
    { say: 'Now lift the strand into the fourth direction. Its colour shows how far.', drive: ['klift', 0, 1] },
    { say: 'Push it through. Up there, the strands miss each other completely.', drive: ['kpush', 0, 1] },
    { say: 'Set it down. The crossing has changed, and the trefoil is a plain loop: its table is the table of an unknot.', drive: ['klift', 1, 0] },
    { say: 'So in four dimensions every knotted string comes undone. What can be knotted there is a surface, and that is where these invariants reach.' },
  ],
  [ // 11 The recipe in two and three dimensions
    { say: 'Before the real recipe, here is the same move where it can be drawn. A strange surface with three holes.', click: '[data-act="1"]' },
    { say: 'Three discs fly in and glue onto the holes. Then let the whole thing relax.', drive: ['ks', 0, 1] },
    { say: 'It is a sphere. Gluing caps onto a strange core can give a perfectly round sphere.' },
    { say: 'One dimension up: a solid doughnut, and a cap glued along a curve on its surface.', click: '[data-act="2"]' },
    { say: 'When the curve winds once, the result is the three sphere: nested tori filling all of space.', drive: ['ks', 0, 1] },
    { say: 'Wind it twice, and a loop survives. The space is not a sphere.', drive: ['kcd', 1, 2] },
  ],
  [ // 12 The recipe's core
    { say: 'So how do you build a candidate? The first paper builds its spheres from pieces, and the core is easier to see than it sounds.' },
    { say: 'Over every point of a pair of pants sits a disc with three holes. Walk round a loop of the pants, and the holes move.', click: '[data-loop="B"]' },
    { say: 'Time runs up the picture. Round loop B, holes p and q swap with a half twist.', drive: ['kt', 0, 1] },
    { say: 'Round loop C, two holes make a full twist and come home wound round each other.', click: '[data-loop="C"]' },
    { say: 'Every loop of the pants at once is a four dimensional space. Drag the picture to turn it.' },
  ],
  [ // 13 Closing the recipe
    { say: 'The core has eight boundary pieces. Four bars are glued onto pairs of them, and two of the bars are made from knots.' },
    { say: 'A knot bar is the inside of a knot tube with two strands removed, times a circle.', click: '[data-k0="3_1"]' },
    { say: 'Four caps close what is left. If a cap wraps its circle twice, a loop survives, and the space is not a sphere.', drive: ['kd0', 1, 2] },
    { say: 'With every cap wrapped once, the paper proves the result is a homotopy four sphere, for any knots at all.', drive: ['kd0', 2, 1] },
    { say: 'The claim is that for the right knots, its smooth structure is not the standard one.' },
  ],
  [ // 14 The December 2026 claim
    { say: 'On December fourth, the open A I math release added six papers claiming that the smooth Poincare conjecture fails in four dimensions.', text: 'On 4 December, the OpenAI math release added six papers claiming that the smooth Poincaré conjecture fails in four dimensions.' },
    { say: 'One route uses Khovanov homology, and the other uses monopoles. A Lean proof states the headline result.' },
    { say: 'The papers are model written and not yet reviewed, and this site has not run the proof. Until experts and a build agree, it is a claim.' },
  ],
  [ // 15 Recall quiz
    { say: "That's the lecture. Try the eight questions from memory, and tap ask if anything was unclear." },
  ],
];
