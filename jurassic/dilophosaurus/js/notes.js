// Field notes. Each is unlocked by something that happens in the game, and each
// is a published finding with its source, not flavour text. `tag`:
//   found     observed in bone or rock
//   inferred  a published interpretation or model result
//   ours      a choice made for this game, and why
// The selftest checks every source key and that the game can unlock every note.

export const NOTES = [
  { id: 'mouthfirst', t: 'Mouth first', tag: 'inferred', src: ['sentersullivan2019'], b: 'The arms could not reach ahead of the chest, so first contact with prey was made with the jaws. That is why the bite is your main button.' },
  { id: 'scutello', t: 'The commonest dinosaur here', tag: 'found', src: ['breeden2020', 'breeden2021'], b: 'Scutellosaurus: an armoured plant-eater about as long as a big dog, tail included. About 80 specimens have been found, more than of any other land animal here.' },
  { id: 'fish', t: 'The fishing argument', tag: 'inferred', src: ['marshrowe2020', 'milnerkirkland2007'], b: 'Theropods of this grade had long front teeth and a notched snout, and some left tracks around fish-rich lakes. It could have plucked fish. It was not limited to them.' },
  { id: 'kayentatherium', t: 'Thirty-eight babies', tag: 'found', src: ['hoffman2018', 'kermack1982'], b: 'Kayentatherium was a furry near-mammal about the size of a beagle. One was found with at least 38 tiny young, far more than any living mammal has in a litter.' },
  { id: 'sarah', t: 'Sarahsaurus fights back', tag: 'inferred', src: ['rowe2011', 'marshrowe2018'], b: 'A long-necked plant-eater with powerful, big-clawed hands. How it used them on an attacker is our guess. That it had them is not.' },
  { id: 'bitemark', t: 'The toothmark on the shoulder blade', tag: 'found', src: ['marshrowe2018', 'marshrowe2020'], b: 'Sarahsaurus bones carry marks too large for the small theropod “Syntarsus”, and shed Dilophosaurus teeth lay in the same quarry. Somebody ate one.' },
  { id: 'syntarsus', t: 'The small neighbour', tag: 'found', src: ['rowe1989'], b: '“Syntarsus” kayentakatae was a slim theropod with low crests of its own. The quotation marks are there because the name Syntarsus already belonged to a beetle.' },
  { id: 'clutch', t: 'Two hands, held close', tag: 'inferred', src: ['sentersullivan2019'], b: 'Both hands could meet beneath the chest and hold something against it. Pinning prey this way is one likely route to the damage found in UCMP 37302’s arms.' },
  { id: 'palms', t: 'Palms in, always', tag: 'found', src: ['sentersullivan2019', 'milner2009'], b: 'The forearm could not roll the palm downward. The hands faced each other, like someone about to clap. A trace in Utah shows a theropod’s hands resting exactly so.' },
  { id: 'crest', t: 'What the crest was for', tag: 'inferred', src: ['honenaish2013', 'padianhorner2014', 'marshrowe2020'], b: 'Too thin to fight with. Display to rivals and mates is the favoured answer; telling species apart is the older one. In life it was probably taller, built up with keratin.' },
  { id: 'voice', t: 'Boom, not roar', tag: 'inferred', src: ['riede2016'], b: 'No voice box is preserved. Large birds and crocodilians boom with their mouths shut, so this one does too. It is a hypothesis you can hear.' },
  { id: 'rival', t: 'Kicked by its own kind', tag: 'inferred', src: ['senterjuengst2016'], b: 'A puncture in the left forearm bone and another in the thumb of UCMP 37302 may be the work of a rival’s foot claws. Struggling prey is the other suspect.' },
  { id: 'pair', t: 'Two in one quarry', tag: 'found', src: ['marshrowe2020', 'ucmp1994'], b: 'The first dig turned up three animals within a few metres. Whether they knew each other in life is something the rock does not say.' },
  { id: 'tree', t: 'A break in two places', tag: 'inferred', src: ['senterjuengst2016'], b: 'UCMP 37302’s left shoulder blade and left radius were both fractured, and both healed. One collision, with a tree or the ground, would explain the pair.' },
  { id: 'puncture', t: 'Sixteen by thirty-five millimetres', tag: 'found', src: ['senterjuengst2016'], b: 'That is the size of the infected hollow in the left ulna. The puncture in the thumb healed around a strange knot of bone. The animal lived for months, perhaps years, afterwards.' },
  { id: 'favour', t: 'The twisted arm', tag: 'inferred', src: ['senterjuengst2016'], b: 'The right humerus is twisted about 35° more than it should be. Either the bone grew badly, or it was doing the work of two arms. Nobody can tell which.' },
  { id: 'finger', t: 'The finger that would not bend', tag: 'found', src: ['senterjuengst2016'], b: 'The third finger of the right hand was deformed and fixed straight. It pointed outward for the rest of the animal’s life.' },
  { id: 'tumour', t: 'Cause unknown', tag: 'found', src: ['senterjuengst2016'], b: 'Three bony growths on the right radius. In the game they come with age. In the fossil nobody knows where they came from.' },
  { id: 'rest', t: 'Where one sat down', tag: 'found', src: ['milner2009'], b: 'About 198 million years ago in Utah a theropod sat on a mudflat, shuffled forward about 25 cm and sat again. Hands, seat, feet and tail are all there. The maker was Dilophosaurus-like, and older than any known Dilophosaurus.' },
  { id: 'tracks', t: 'Whose feet?', tag: 'inferred', src: ['lockley2026', 'weems2019'], b: 'Eubrontes tracks are the right size and shape. A 2026 census of 168 sites calls Dilophosaurus a plausible maker, not a proven one.' },
  { id: 'speed', t: 'How fast, really?', tag: 'inferred', src: ['dececchi2020', 'alexander1976', 'prescott2025'], b: 'Nobody has clocked one. Our top speed, 9.4 m/s for an adult, comes from leg length and a running gait. Speeds read from footprints can come out much too high, as living guineafowl on mud have shown.' },
  { id: 'dunes', t: 'The sea of sand', tag: 'found', src: ['parrish2024'], b: 'These are the first dunes of the Navajo Sandstone. Within a few million years they will bury this river and everything beside it.' },
  { id: 'ash', t: 'Ash from the west', tag: 'found', src: ['marshrowe2020', 'marsh2014'], b: 'A chain of volcanoes stood to the west, and its ash fell here. Zircon crystals from that ash are how we know the date: about 184 million years.' },
  { id: 'drought', t: 'Rivers that came and went', tag: 'inferred', src: ['marshrowe2020', 'abdala2026'], b: 'The Kayenta rivers were seasonal. When they shrank, animals and hunters crowded the same pools, which is a good way to end up in the same quarry.' },
  { id: 'turtle', t: 'Clack', tag: 'found', src: ['gaffney1987'], b: 'Kayentachelys, one of the earliest turtles with a modern design. The shell already worked.' },
  { id: 'croc', t: 'The long snout in the water', tag: 'found', src: ['tykoski2002'], b: 'Calsoyasuchus, a crocodile relative known from a single narrow skull. The rest of the body in this game is borrowed from its cousins.' },
];
export const NOTE = Object.fromEntries(NOTES.map((n) => [n.id, n]));
export const TAGS = { found: 'Found in bone or rock', inferred: 'Inferred', ours: 'Our choice' };

/** The eight injuries, for the arm chart in the game and on the page. */
export const INJURY = {
  Lscap: { side: 'L', bone: 'Left shoulder blade', what: 'Fracture, healed', why: 'A hard fall or a collision. Possibly the same moment as the radius.' },
  Lrad: { side: 'L', bone: 'Left radius', what: 'Fracture, healed at a bend of about 20°', why: 'Possibly the same moment as the shoulder blade.' },
  Lulna: { side: 'L', bone: 'Left ulna', what: 'Puncture and bone infection, 16 × 35 mm', why: 'A rival’s claws, or prey held too close.' },
  Lthumb: { side: 'L', bone: 'Left thumb', what: 'Puncture, healed around a fibrous abscess', why: 'The same suspects as the ulna.' },
  Rhum: { side: 'R', bone: 'Right humerus', what: 'Twisted about 35° too far', why: 'A growth disorder, or years of doing both arms’ work.' },
  Rrad: { side: 'R', bone: 'Right radius', what: 'Three bony tumours', why: 'Unknown.' },
  Rmc3: { side: 'R', bone: 'Right third metacarpal', what: 'Joint surface cut short', why: 'Goes with the finger beyond it.' },
  Rdig3: { side: 'R', bone: 'Right third finger', what: 'Deformed, fixed straight', why: 'It could never be bent.' },
};
