// Real fossils. They are the game's endings: whatever happens to you, you end as
// one of these. No localities closer than the park or the formation.
//   keep    what survives, for the drawing: stretches of the body from tail tip 0 to
//           snout 1, and 'arm', 'leg', 'thigh'
//   unsure  our source does not list every bone, and the drawing says so
//   other   it is not your own species; the text says what it is
export const FOSSILS = [
  // ---- Herrerasaurus
  { id: 'holotype', life: 'herr', no: 'PVL 2566', who: 'The first one', keep: [[.02, .66], 'leg'], held: 'Instituto Miguel Lillo, Tucumán', where: 'Ischigualasto Provincial Park, San Juan', year: 1961, src: ['martinez2012', 'reig1963'], text: 'The back half of a skeleton, still joined up: the spine from the middle of the back to the tail, the hips and a hind leg. The name Herrerasaurus rests on it. Victorino Herrera, a local goatherd, was the first to notice these bones.', how: 'The mud covered you before anything could pull you apart.' },
  { id: 'pits', life: 'herr', no: 'PVSJ 407', who: 'The bitten face', keep: [[.80, 1]], unsure: true, held: 'Museo de Ciencias Naturales, San Juan', where: 'Ischigualasto Provincial Park, San Juan', src: ['serenonovas1994', 'molnar2001', 'garcia2025'], text: 'The best skull of its kind, and it was hurt in life. There are three pits in it with swollen bone round them, most likely from the teeth of another Herrerasaurus. It lived long enough for the bone to answer.', how: 'Another of your own kind did this.' },
  { id: 'big', life: 'herr', no: 'PVSJ 053', who: 'The big one', keep: [[.83, 1], [.02, .28], 'arm'], held: 'Museo de Ciencias Naturales, San Juan', where: 'Ischigualasto Provincial Park, San Juan', src: ['martinez2012', 'novas1986', 'novas1994'], text: 'Most of a skull, the end of a tail, and parts of a shoulder and both arms, from a very large animal. It was given a name of its own, Frenguellisaurus. Most people now think it is simply a Herrerasaurus that lived long enough to get this big.', how: 'You lived long, and got large.' },
  { id: 'slice', life: 'herr', no: 'PVSJ 614', who: 'The sliced thigh', keep: ['thigh'], held: 'Museo de Ciencias Naturales, San Juan', where: 'Ischigualasto Provincial Park, San Juan', src: ['rogers2024'], text: 'One thigh bone, cut across to see how it grew. Fast, and with no yearly line to show that it ever stopped. Only at the very edge was it beginning to slow.', how: 'You were not finished growing.' },
  { id: 'cousin', life: 'herr', no: 'PVSJ 605', who: 'The other hunter', other: 'Sanjuansaurus gordilloi', keep: [[.95, .985], [.36, .84], 'leg'], held: 'Museo de Ciencias Naturales, San Juan', where: 'Ischigualasto Provincial Park, San Juan', year: 1994, src: ['alcobermartinez2010'], text: 'A Sanjuansaurus, a second large hunter from the same family, known from this one skeleton. Most of the spine and both legs are here. Of the head there is one piece of upper jaw.', how: 'Something bigger had the rest of you.' },
  { id: 'company', life: 'herr', no: 'CAPPA/UFSM 0009', who: 'The one in company', other: 'Gnathovorax cabreirai', keep: [[0, 1], 'arm', 'leg'], held: 'Universidade Federal de Santa Maria, Brazil', where: 'Rio Grande do Sul, Brazil', src: ['pacheco2019'], text: 'A Gnathovorax from Brazil, the most complete of the whole family. It was lying side by side with rhynchosaurs and cynodonts. What brought hunter and hunted together at the end is not known.', how: 'You died where everyone else did, near the last of the water.' },

  // ---- Chiniquodon
  { id: 'name', life: 'cyn', no: 'PVSJ 411', who: 'The one with the name', keep: [[.76, 1]], unsure: true, held: 'Museo de Ciencias Naturales, San Juan', where: 'Ischigualasto Provincial Park, San Juan', src: ['martinezforster1996', 'martinez2012'], text: 'A skull with its jaws, and part of the skeleton behind it. Chiniquodon sanjuanensis is named for this one. In 1996 it was called Probelesodon.', how: 'You lay still, and the river did the rest.' },
  { id: 'snout', life: 'cyn', no: 'PVL 2076', who: 'The end of a nose', keep: [[.90, 1]], held: 'Instituto Miguel Lillo, Tucumán', where: 'Ischigualasto Provincial Park, San Juan', src: ['martinez2012', 'abdala2002'], text: 'Three pieces from the front of a skull, one of them with its jaw. That is all. It may be your species or a close relative. There is not enough of it to be certain.', how: 'There was not much of you left.' },
  { id: 'dropping', life: 'cyn', no: 'coprolites', who: 'A dropping', keep: [], held: 'collected from the Ischigualasto Formation', where: 'San Juan', src: ['hollocher2005'], text: 'Fossil droppings from low in these rocks, with crumbs of bone in them and the chemistry of a great deal more. Whatever made them ate animals whole, and could digest the skeleton.', how: 'You were eaten, bones and all.' },
  { id: 'hole', life: 'cyn', no: 'burrow casts', who: 'An empty burrow', keep: [], held: 'still in the rock', where: 'Ischigualasto Provincial Park, San Juan', src: ['colombi2012burrow'], text: 'Tunnels and small rooms in an old flood plain, filled with mud and turned to stone. Small cynodonts are the best guess at who dug them. Nobody has been found at home.', how: 'The water came down the hole.' },
  { id: 'sleepers', life: 'cyn', no: 'BP/1/5558', who: 'Two sleepers', other: 'Thrinaxodon liorhinus', keep: [[0, 1], 'arm', 'leg'], held: 'Evolutionary Studies Institute, Johannesburg', where: 'Karoo, South Africa', src: ['fernandez2013'], text: 'A burrow that was scanned without being opened. Inside is a Thrinaxodon, an older cousin of yours, which seems to have been sleeping out a hard season. Beside it lies an amphibian with half-healed ribs. It had crept in, and was not thrown out.', how: 'You lay down to wait for the rain.' },
  { id: 'family', life: 'cyn', no: 'BP/1/1375 and 1376', who: 'The family', other: 'Thrinaxodon liorhinus', keep: [[.74, 1]], unsure: true, held: 'Evolutionary Studies Institute, Johannesburg', where: 'Karoo, South Africa', src: ['jasinoski2017', 'benoit2019'], text: 'A grown Thrinaxodon with two very small ones, all in the same lump of stone. It is some of the best evidence that animals like you looked after their young.', how: 'They were with you.' },
  { id: 'line', life: 'cyn', no: 'CRILAR-PV 109', who: 'The line in the bone', other: 'Chiniquodon theotonicus', keep: [[.76, 1], 'arm', 'leg'], unsure: true, held: 'CRILAR, Anillaco, La Rioja', where: 'La Rioja, Argentina', src: ['gaetano2026'], text: 'A large Chiniquodon theotonicus, a sister species a little older than yours. Cut across, its thigh bone shows one line from the day it was born, and then fast growth all the way out to twelve kilograms.', how: 'You lived about as long as your kind could hope to.' },
];
export const FOSSIL = Object.fromEntries(FOSSILS.map((f) => [f.id, f]));

/** Which fossil an ending becomes. s: the sim; e: its `death` event. */
export function fate(s, e) {
  const c = e.cause, herr = s.life === 'herrerasaurus';
  if (herr) {
    if (c === 'herrerasaurus') return FOSSIL.pits;
    if (!s.grown) return FOSSIL.slice;
    if (e.age > 2.2 || s.raised >= 6) return FOSSIL.big;
    if (c === 'saurosuchus' || c === 'ischigualastia') return FOSSIL.cousin;
    if (c === 'thirst' || c === 'starve' && e.dry > .5) return FOSSIL.company;
    return FOSSIL.holotype;
  }
  if (c === 'flood' || e.hole && e.flood) return FOSSIL.hole;
  if (c === 'herrerasaurus') return FOSSIL.dropping;
  if (e.heirs > 0 && c !== 'drown') return FOSSIL.family;
  if (e.hole || c === 'thirst' || c === 'starve' && e.dry > .5) return FOSSIL.sleepers;
  if (e.age > 1.8 || s.raised >= 4) return FOSSIL.line;
  if (c === 'drown' || c === 'starve') return FOSSIL.name;
  return FOSSIL.snout;
}
