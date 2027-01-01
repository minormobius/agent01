// Real fossils. They are the game's endings: whatever happens to you, you end as
// one of these. No locality closer than the mine.
//   keep    what survives, for the drawing: stretches of the body from tail tip 0 to
//           snout 1, and 'skull', 'snout', 'jaw', 'arm', 'leg'
//   unsure  our source does not list every bone, and the drawing says so
//   as      what to call you, when it has no number of its own
//   other   it is not your own species; the text says what it is
const BOTH = 'Florida Museum and the Museo Geológico, Bogotá', MINE = 'Cerrejón, La Guajira, Colombia';
export const FOSSILS = [
  // ---- Titanoboa
  { id: 'type', life: 'boa', no: 'UF/IGM 1', who: 'The one with the name', keep: [[.50, .508]], held: BOTH, where: MINE, year: 2009, src: ['head2009'], text: 'One backbone, from the thick part of the body. The name Titanoboa cerrejonensis rests on it. A snake has more than two hundred and fifty of these, and one was enough to say how long it had been.', how: 'The mud closed over you, and there was no air in it.' },
  { id: 'crate', as: 'a bone in the wrong box', life: 'boa', no: '“crocodile”', who: 'The wrong box', keep: [[.42, .428]], held: 'University of Florida', where: MINE, year: 2007, src: ['gugliotta2012', 'keen2009'], text: 'In 2007 a student was going through a box of bones from the mine marked “crocodile”. One backbone was not. He showed it to another student, who said it was a snake, and went to find an anaconda’s to compare. That is how anyone came to know about you.', how: 'You ended among crocodiles, and were mistaken for one.' },
  { id: 'many', as: 'one of twenty-eight', life: 'boa', no: 'one of 28', who: 'One of twenty-eight', keep: [[.30, .315], [.47, .485], [.60, .608], [.71, .726]], unsure: true, held: BOTH, where: MINE, src: ['gugliotta2012'], text: 'The team went back and looked for more. They came home with a hundred backbones from 28 different snakes. So it was not one freak. This is how big they got.', how: 'There were others. Some of them were yours.' },
  { id: 'skull', as: 'the face of Titanoboa', life: 'boa', no: '“skull”', who: 'The face', keep: ['skull'], unsure: true, held: '', where: MINE, year: 2011, src: ['gugliotta2012', 'head2013'], text: 'The bones of a snake’s skull are barely joined, and they drift apart when it dies. In 2011 one was lying in the shale a metre and a half from a skeleton that an intern, Jorge Moreno-Bernal, had found a few weeks before. With parts of two more it makes a head 40 cm long, full of small close teeth.', how: 'You grew very old and very long, and sank somewhere quiet.' },
  { id: 'rained', as: 'a bone the rain found', life: 'boa', no: 'none', who: 'Found by the rain', keep: [], held: 'nowhere', where: MINE, src: ['gugliotta2012'], text: 'On the bare slopes of the mine, rain decides. It washes bones down the hill, “never to be seen again”, and when it stops there is a whole new field of them. Most fossils are only there to be found for a season or two.', how: 'The water had you first, and the rain had you last.' },
  { id: 'acid', as: 'nothing at all', life: 'boa', no: 'none', who: 'The one nobody found', keep: [], held: 'nowhere', where: MINE, src: ['rivas2023'], text: 'Nobody has described a young Titanoboa. Water stained black by leaves is acid, and acid eats small bones. Everything said about the young ones, here and elsewhere, is scaled from anacondas.', how: 'You were small, and your bones were smaller.' },
  { id: 'six', as: 'six backbones', life: 'boa', no: 'six backbones', who: 'The other snake', other: 'a palaeophiid', keep: [[.52, .56]], held: BOTH, where: MINE, year: 2023, src: ['garberoglio2023'], text: 'Six backbones that had been filed with Titanoboa for years. In 2023 they turned out to be a different snake altogether, about eight metres long, from a family that later took to the sea.', how: 'Two big snakes met. People had trouble telling them apart too.' },

  // ---- Cerrejonisuchus
  { id: 'skull29', life: 'croc', no: 'UF/IGM 29', who: 'The one with the name', keep: ['skull'], held: BOTH, where: MINE, year: 2010, src: ['hastings2010', 'scavezzoni2021'], text: 'A nearly complete skull, from a grown animal. A little over half of it is snout, which is less than in any other dyrosaur, so they called it Cerrejonisuchus improcerus: the small crocodile from Cerrejón.', how: 'The mud took you whole. The skull was the strongest part.' },
  { id: 'jaw', life: 'croc', no: 'UF/IGM 30', who: 'A lower jaw', keep: ['jaw'], held: BOTH, where: MINE, year: 2010, src: ['hastings2010', 'scavezzoni2021'], text: 'The lower jaw of one animal, with eleven teeth. Nobody knows where the rest went. It was not found with the skull, though at first glance they look like a pair.', how: 'Something pulled you apart.' },
  { id: 'body', life: 'croc', no: 'UF/IGM 31', who: 'The one with legs', keep: ['skull', 'arm', 'leg', [.36, .44], [.56, .80]], unsure: true, held: BOTH, where: MINE, year: 2010, src: ['scavezzoni2021', 'hastings2010'], text: 'A skull, an upper arm, a thigh and shin, both halves of the front of the hip, 17 backbones, a rib and eight plates of armour. All that is known about how this animal stood and walked comes from here.', how: 'You had a good long life on those legs.' },
  { id: 'snout', life: 'croc', no: 'UF/IGM 32', who: 'The young one', keep: ['snout'], held: BOTH, where: MINE, year: 2010, src: ['hastings2010', 'scavezzoni2021'], text: 'A snout, broken off where the eyes begin. It comes from an animal that had not finished growing, the only one of the four.', how: 'You had not finished growing.' },
  { id: 'inside', life: 'croc', no: 'SMF ME 11332', who: 'The one inside', other: 'a lizard, in a snake, in Germany', keep: [], held: 'Senckenberg Museum, Frankfurt', where: 'Messel, Germany', year: 2016, src: ['smith2016', 'kanapaux2010'], text: 'Nobody has found a Cerrejonisuchus inside a Titanoboa, though the two are often found side by side. This is a young snake from Germany, 48 million years old. There is a lizard in its stomach, and an insect in the stomach of the lizard.', how: 'You were a meal, and that was the end of the bones.' },
  { id: 'marks', life: 'croc', no: 'UF/IGM 71', who: 'The bitten shell', other: 'a turtle', keep: [], held: BOTH, where: MINE, year: 2014, src: ['hastings2014'], text: 'The shell of a river turtle with dents, scratches and holes in it. The teeth of Anthracosuchus match them well. It is the nearest thing we have to a picture of somebody being bitten here.', how: 'Whatever bit you had bitten others.' },
  { id: 'washed', as: 'a bone the rain found', life: 'croc', no: 'none', who: 'Found by the rain', keep: [], held: 'nowhere', where: MINE, src: ['gugliotta2012'], text: 'On the bare slopes of the mine, rain decides. It washes bones down the hill, “never to be seen again”, and when it stops there is a whole new field of them. Most fossils are only there to be found for a season or two.', how: 'The water had you first, and the rain had you last.' },
];
export const FOSSIL = Object.fromEntries(FOSSILS.map((f) => [f.id, f]));

/** Which fossil an ending becomes. s: the sim; e: its `death` event. */
export function fate(s, e) {
  const c = e.cause;
  if (s.life === 'titanoboa') {
    if (c === 'palaeophiid') return FOSSIL.six;
    if (/suchus$/.test(c)) return e.s < 4 ? FOSSIL.acid : FOSSIL.crate;
    if (c === 'drown') return FOSSIL.rained;
    if (e.s >= 9.5) return FOSSIL.skull;
    if (e.s < 4) return FOSSIL.acid;
    return e.heirs > 0 ? FOSSIL.many : FOSSIL.type;
  }
  if (c === 'titanoboa') return FOSSIL.inside;
  if (c === 'anthracosuchus') return FOSSIL.marks;
  if (c === 'drown') return FOSSIL.washed;
  if (!s.grown) return FOSSIL.snout;
  if (e.heirs > 0 || e.age > 1.6) return FOSSIL.body;
  return c === 'starve' ? FOSSIL.skull29 : FOSSIL.jaw;
}
