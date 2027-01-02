// Real fossils. They are the game's endings: whatever happens to you, you end as
// one of these. No locality closer than a state or a formation.
//   keep    what survives, for the drawing: stretches of the body from tail tip 0 to
//           snout 1, and 'skull', 'horns', 'snout' (the teeth), 'jaw', 'arm', 'leg', 'toe'
//   unsure  our source does not list every bone, and the drawing says so
//   as      what to call you, when it has no number of its own; head, the whole headline
//   on      whose skeleton to draw it on, if not your own
//   other   it is not your own species; the text says what it is
const MOR = 'Museum of the Rockies, Bozeman', MT = 'Hell Creek Formation, Montana', HC = 'Hell Creek Formation';
export const FOSSILS = [
  // ---- Tyrannosaurus
  { id: 'sue', life: 'tyr', no: 'FMNH PR 2081', who: 'Sue', keep: [[0, 1], 'arm', 'leg', 'skull'], unsure: true, held: 'Field Museum, Chicago', where: HC + ', South Dakota', year: 1990, src: ['wolff2009', 'woodward2026'], text: 'The most famous one of all, and one of the biggest. There are smooth round holes in the back of its jaw. Nine others have them too, and so do pigeons and hawks with a parasite in the throat. It may have been too sore to swallow.', how: 'You got as big as anybody does, and then you could not eat.' },
  { id: 'trix', life: 'tyr', no: 'RGM.792000', who: 'Trix', keep: ['skull', [.16, 1], 'leg'], unsure: true, held: 'Naturalis, Leiden', where: HC + ', Montana', year: 2013, src: ['kaskes2016', 'bijlert2021'], text: 'A grown one, found in the sand of an old river bend. It still has its skull in one piece, its wishbone, most of its back and ribs, its hips, one leg and a good part of its tail. Somebody went back a year later and read the sand round it, to see how the river had buried it.', how: 'The river had you, and it was quick about covering you.' },
  { id: 'brex', life: 'tyr', no: 'MOR 1125', who: 'B-rex', keep: ['leg'], unsure: true, held: MOR, where: MT, src: ['schweitzer2005', 'horner2011'], text: 'Inside her thigh there was a layer of soft bone that birds grow just before they lay and use up just after. So we know two things that we know about almost no other dinosaur: that she was female, and that she was about to have young.', how: 'You had a family, or were about to.' },
  { id: 'toe', as: 'a chewed toe', life: 'tyr', no: 'UCMP 137538', who: 'The chewed toe', keep: ['toe'], held: 'University of California Museum of Paleontology, Berkeley', where: 'the last years of the Cretaceous, western North America', src: ['longrich2010'], text: 'One bone from the foot of a large Tyrannosaurus, scored and punctured by the teeth of another large Tyrannosaurus. There is meat on a foot, but not much. By the time somebody got to this, the rest had gone.', how: 'Your own kind finished you, and left very little.' },
  { id: 'young', life: 'tyr', no: 'MOR 1189', who: 'The young one', keep: ['leg'], unsure: true, held: MOR, where: MT, src: ['woodward2026'], text: 'A shin bone, sawn across and counted. The first ring that is still there was laid down when its owner weighed 27 kilos. It was at least ten years old when it died, and would have needed twenty-five more to be full grown.', how: 'You were only part of the way there.' },
  { id: 'loser', as: 'the one that lost', life: 'tyr', no: 'the one that lost', who: 'The one that lost', other: 'a Triceratops, the one that won', on: 'tri', keep: ['skull', 'horns'], unsure: true, held: '', where: HC, src: ['happ2008', 'blanco2026'], text: 'Nobody has found a Tyrannosaurus that was killed by horns. What we have is the other side of it: a Triceratops with a brow horn bitten off and tooth marks in its frill, all of it healed. It won. Nobody knows what became of the one that lost.', how: 'You went at the wrong end of it.' },
  { id: 'nobody', as: 'missing', head: 'Nobody has found you', life: 'tyr', no: 'none', who: 'The last one', keep: [], held: 'nowhere', where: 'Somewhere under the line', src: ['lyson2011', 'renne2013'], text: 'There was a last Tyrannosaurus, and nobody has found it. Nobody has found one that can be shown to come from that day, or that year. Each one only falls somewhere in the last two million. The nearest dinosaur of any kind to the line is a horn, 13 cm under it.', how: 'You were there, and it is not written down anywhere.' },

  // ---- Triceratops
  { id: 'bonebed', as: 'one of the three', life: 'tri', no: 'the young ones', who: 'One of the three', keep: ['skull', 'leg', [.38, .62]], unsure: true, held: 'Burpee Museum, Rockford', where: HC + ', Montana', src: ['mathews2009'], text: 'At least three young ones, much the same age, dead in one place. It was the first time more than one Triceratops had been found together. Full-grown ones have almost always been alone.', how: 'You were young, and you had company.' },
  { id: 'hip', life: 'tri', no: 'MOR 799', who: 'The chewed hip', keep: [[.335, .43]], held: MOR, where: MT, src: ['gignac2017', 'erickson1996'], text: 'One side of a hip with about eighty tooth marks of Tyrannosaurus in it. A sixth of the edge has been bitten away, a piece at a time. Somebody put clay into the holes, made casts of the teeth, and built a machine to see how hard it must have bitten.', how: 'It took its time over you.' },
  { id: 'dropping', as: 'a dropping', life: 'tri', no: 'SMNH P2609.1', who: 'The dropping', keep: [], held: 'Royal Saskatchewan Museum', where: 'Saskatchewan', year: 1998, src: ['chin1998', 'gignac2017'], text: 'Forty-four centimetres long and full of crushed bone. Only one animal there was big enough to have left it. The bits are rounded by acid, so it got something out of them on the way.', how: 'You were small enough to eat, bones and all.' },
  { id: 'john', as: 'Big John', life: 'tri', no: 'Big John', who: 'Big John', keep: [[0, 1], 'skull', 'horns', 'leg', 'arm'], unsure: true, held: 'a private owner', where: HC + ', South Dakota', year: 2014, src: ['danastasio2022'], text: 'One of the largest there is, with a hole right through the right side of its frill. Under the microscope the edge of the hole is new bone, still busy when it died. Something had gone in there, perhaps another one’s horn, and it had lived for months.', how: 'You fought your own kind, and it was not only for show.' },
  { id: 'duel', life: 'tri', no: 'NCSM 40001', who: 'The Duelling Dinosaurs', keep: [[0, 1], 'skull', 'horns', 'leg', 'arm'], unsure: true, held: 'North Carolina Museum of Natural Sciences, Raleigh', where: HC + ', Montana', src: ['roberts2026', 'zanno2025'], text: 'A Triceratops and a Nanotyrannus, both nearly whole, buried one against the other 850,000 years before the end. They may have killed each other, or only been washed into the same hole. They are being cleaned behind a window, and you can go and watch.', how: 'It was lighter than you and there was no shaking it off.' },
  { id: 'five', as: 'one of five', life: 'tri', no: 'one of five', who: 'One of five', keep: [[.1, .9], 'leg', 'arm', 'skull'], unsure: true, held: 'Naturalis, Leiden', where: 'Lance Formation, Wyoming', src: ['rooij2022'], text: 'Five of them in one layer, and hardly anything else with them. They may have got stuck in the mud together. What their teeth are made of says that they had lived between the forests inland and the plains along the coast.', how: 'It was the water, or the lack of it.' },
  { id: 'giant', life: 'tri', no: 'SMA 0401', who: 'A very big one', keep: [[0, 1], 'skull', 'horns', 'leg', 'arm'], unsure: true, held: 'Sauriermuseum Aathal, Switzerland', where: HC + ', North Dakota', src: ['maganuco2026'], text: 'Grown up to the last ring, and somewhere between 10.6 and 13.3 tonnes. It comes from close to the very top of the formation, so it was one of the later ones. Its elbows stuck out a little to the side, which settles an old argument.', how: 'You got old. Hardly anybody does.' },
  { id: 'horn', as: 'the last horn', life: 'tri', no: 'one brow horn', who: 'The last horn', keep: ['horns'], unsure: true, held: 'Yale Peabody Museum', where: HC + ', Montana', year: 2011, src: ['lyson2011'], text: 'A brow horn 45 cm long, lying in the mud of a flood plain no more than 13 cm below the line. Of all the dinosaurs ever found, it is the one that was nearest to the end. Above it there are ferns.', how: 'You saw it coming, for about four minutes.' },

  // ---- the digger
  { id: 'tooth', as: 'one tooth in 4,769', life: 'dig', no: 'one of 4,769', who: 'One tooth', keep: ['snout'], held: 'University of California Museum of Paleontology, Berkeley', where: 'Garfield County, Montana', src: ['wilson2014', 'wilson2013'], text: 'People have sieved tonnes of Montana through fine mesh for the sake of the mammals in it. Here are 4,769 of them, nearly all as single teeth. It is enough to tell who ate what, and who was missing afterwards: three kinds in every four.', how: 'You were very small, and teeth are the hardest thing there is.' },
  { id: 'elbow', as: 'an elbow', life: 'dig', no: 'an elbow', who: 'The elbow', keep: ['arm'], held: '', where: 'Eastern Montana', year: 2017, src: ['debey2017'], text: 'The lower end of an upper arm, which is a hard little knob and often the only thing that gets through somebody’s gut. From the shape of the joint you can tell whether its owner climbed, walked or dug.', how: 'You were eaten, all but this.' },
  { id: 'both', as: 'Procerberus', life: 'dig', no: 'Procerberus', who: 'On both sides', keep: ['snout', 'jaw'], held: 'University of California Museum of Paleontology, Berkeley', where: 'Northeastern Montana', year: 2017, src: ['clemens2017'], text: 'Procerberus is found in the last of the Cretaceous and again in the first of what came after. Same teeth, same place, and the biggest disaster in sixty-six million years in between. It belongs to the cimolestids, as you may.', how: 'You left young behind you, and that is all it takes.' },
  { id: 'den', as: 'the bones in the burrow', life: 'dig', no: 'the Tanis mammal', who: 'The one in the burrow', keep: ['jaw', 'arm', [.3, .34], [.52, .56], [.70, .73]], unsure: true, held: '', where: 'Tanis, North Dakota', year: 2017, src: ['depalma2017'], text: 'Somebody dug a hole at Tanis after the glass had fallen. It goes straight down through it: one long tunnel and several round rooms. In the rooms there were scattered bones of an animal of one or two kilos. It has been described once, in a page for a conference, and everybody is waiting for the rest.', how: 'You got through the day, and not through what came after it.' },
  { id: 'clay', as: 'a finger’s breadth of clay', life: 'dig', no: 'the line', who: 'The line', keep: [], held: 'the rock itself', where: 'All round the world', year: 1980, src: ['alvarez1980', 'schulte2010'], text: 'Nobody has found anyone like you from the open ground on that day. What there is instead is a thin layer of clay with the metal of an asteroid in it, in Italy, Denmark, New Zealand, and here. Dinosaurs below, none above.', how: 'You were above ground.' },
  { id: 'stone', as: 'a skull in a stone', life: 'dig', no: 'a round stone', who: 'The skull in a stone', other: 'mammals from after the line', keep: ['skull'], unsure: true, held: 'Denver Museum of Nature & Science', where: 'Corral Bluffs, Colorado', year: 2019, src: ['lyson2019'], text: 'In the hills near Colorado Springs there are egg-shaped stones, and when you crack them some have skulls inside, whole. Row upon row, they show mammals getting bigger: back to the old size in a hundred thousand years, three times that in three hundred thousand.', how: 'You lived in the world that came after, and it was yours.' },
];
export const FOSSIL = Object.fromEntries(FOSSILS.map((f) => [f.id, f]));

/** Which fossil an ending becomes. s: the sim; e: its `death` event. */
export function fate(s, e) {
  const c = e.cause, last = e.last != null, late = (e.since || 0) >= 3;
  if (s.life === 'tyrannosaurus') {
    if (last) return FOSSIL.nobody;
    if (c === 'triceratops' || c === 'ankylosaurus') return FOSSIL.loser;
    if (e.s < .62) return FOSSIL.young;
    if (c === 'rival' || c === 'tyrannosaurus') return FOSSIL.toe;
    if (c === 'drown' || e.wet) return FOSSIL.trix;
    if (e.heirs > 0 || s.raised > 0) return FOSSIL.brex;
    return FOSSIL.sue;
  }
  if (s.life === 'triceratops') {
    if (last) return FOSSIL.horn;
    if (c === 'rival' || c === 'triceratops') return FOSSIL.john;
    if (c === 'nanotyrannus') return FOSSIL.duel;
    if (c === 'tyrannosaurus') return e.s < .5 ? FOSSIL.dropping : FOSSIL.hip;
    if (e.s < .7) return FOSSIL.bonebed;
    if (s.raised > 0 && c !== 'drown') return FOSSIL.giant;
    return FOSSIL.five;
  }
  if (late) return e.since > 300 ? FOSSIL.stone : FOSSIL.both;
  if (last) return e.hole || e.since ? FOSSIL.den : FOSSIL.clay;
  if (/^(anzu|azhdarchid|didelphodon|nanotyrannus|croc|tyrannosaurus)$/.test(c)) return FOSSIL.elbow;
  return e.heirs > 0 || s.raised > 0 ? FOSSIL.both : FOSSIL.tooth;
}
