// The real fossils. `has` lists what each skeleton preserves, bone by bone,
// after the inventories in Marsh & Rowe (2020): 1 complete or nearly, 0.5 partial.
// The ids are the ones js/skeleton.js draws. The game's endings are these
// specimens, so a life in the game finishes as something you can go and look up.
//
// Localities are given by general area only. The bones belong to the Navajo
// Nation and are held in trust; exact quarry positions are not ours to publish.

export const SPECIMENS = [
  {
    id: 'UCMP37302', no: 'UCMP 37302', role: 'Holotype', short: 'The one with the ruined arms',
    where: 'Moenave, west of Tuba City', year: '1940, dug 1942', held: 'University of California Museum of Paleontology',
    age: 'Adult or nearly, about 372 kg in life', src: ['marshrowe2020', 'welles1954', 'senterjuengst2016', 'snively2019'],
    text: 'The skeleton that carries the name. It lay articulated, its neck thrown back, with the front of its face missing. Eight bones in its shoulders and arms were broken, infected, twisted or malformed, and it outlived every one of them.',
    has: { crest: .5, nasal: .5, lacrimal: 1, maxilla: .5, jugal: 1, temporal: 1, quadrate: 1, braincase: .5, postdentary: .5, neck: .5, trunk: 1, sacrum: 1, tail: 1, ribs: .5, gastralia: .5, chevrons: .5, scapulaR: .5, scapulaL: .5, humerusR: 1, humerusL: 1, radiusR: 1, radiusL: 1, ulnaR: 1, ulnaL: 1, handR: .5, handL: 1, ilium: .5, pubis: .5, ischium: .5, femurL: 1, femurR: .5, tibiaR: 1, tibiaL: 1, fibulaR: 1, fibulaL: 1, metaR: 1, metaL: 1, footR: 1, footL: 1 },
    how: 'You reached the river with at least six bad bones in your arms.',
  },
  {
    id: 'UCMP37303', no: 'UCMP 37303', role: 'Paratype', short: 'The one beside another',
    where: 'The same quarry as the holotype', year: '1940, dug 1942', held: 'University of California Museum of Paleontology',
    age: 'Close to the holotype in size', src: ['marshrowe2020', 'tkach1996'],
    text: 'Found a few metres from the holotype and much more weathered, but it kept what the holotype lost: the front of the snout, with its hooked tip and long teeth. Its bones were sliced for growth studies in 1996.',
    has: { premaxilla: 1, maxilla: .5, crest: .5, lacrimal: 1, dentary: 1, braincase: .5, neck: .5, trunk: .5, scapulaR: .5, humerusL: .5, ulnaR: .5, ulnaL: .5, handL: 1, handR: .5, ischium: .5, tibiaL: .5, fibulaL: .5, metaL: .5, metaR: .5 },
    how: 'You lay down by the river, within reach of another Dilophosaurus.',
  },
  {
    id: 'UCMP77270', no: 'UCMP 77270', role: 'Referred, the largest', short: 'The big one with the crest',
    where: 'Moenave, about 400 m south of the first quarry', year: '1964', held: 'University of California Museum of Paleontology',
    age: 'The largest and most mature known', src: ['marshrowe2020', 'brown2021', 'welles1970'],
    text: 'Welles came back to settle an argument about the age of the rock and found this one instead. It has the best crest of any, and it is why the animal stopped being a Megalosaurus and got its own name.',
    has: { premaxilla: 1, maxilla: 1, crest: 1, nasal: 1, lacrimal: 1, jugal: .5, braincase: 1, quadrate: 1, dentary: 1, postdentary: 1, neck: 1, trunk: .5, sacrum: .5, tail: .5, ribs: .5, scapulaL: 1, radiusR: 1, ulnaR: 1, humerusL: .5, humerusR: .5, ilium: .5, pubis: .5, ischium: .5, femurR: .5, femurL: .5, tibiaR: 1, fibulaR: 1, metaR: .5 },
    how: 'You reached the river full-grown, at 330 kg or more.',
  },
  {
    id: 'TMM43646', no: 'TMM 43646-1', role: 'Referred, immature', short: 'The one with the Sarahsaurus',
    where: 'Gold Spring', year: '1997–2000', held: 'The University of Texas at Austin',
    age: 'Not fully grown', src: ['marshrowe2020', 'marshrowe2018'],
    text: 'It turned up lying on top of the skeletons that became Sarahsaurus. There were shed Dilophosaurus teeth in the quarry, and Sarahsaurus bones there carry large bite marks. Its right leg is complete, down to what may be the oldest kneecap known on the way to birds.',
    has: { premaxilla: .5, maxilla: .5, nasal: .5, crest: .5, lacrimal: .5, jugal: .5, temporal: .5, quadrate: .5, braincase: .5, dentary: .5, postdentary: .5, neck: .5, trunk: .5, tail: 1, scapulaL: 1, scapulaR: .5, humerusR: .5, humerusL: .5, handR: .5, handL: .5, ilium: 1, pubis: 1, ischium: .5, femurR: 1, tibiaR: 1, fibulaR: 1, metaR: 1, footR: 1, femurL: .5, tibiaL: .5 },
    how: 'You died beside a Sarahsaurus carcass.',
  },
  {
    id: 'TMM47006', no: 'TMM 47006-1', role: 'Referred, small and immature', short: 'The young one',
    where: 'Gold Spring', year: '1997–2000', held: 'The University of Texas at Austin',
    age: 'The smallest and least mature of the main skeletons', src: ['marshrowe2020'],
    text: 'Its braincase was not yet fused. CT scans show both inner ears, perfectly preserved, and the whole backbone in front of the hips survives except the first vertebra.',
    has: { braincase: 1, neck: 1, trunk: 1 },
    how: 'You died young, before your fifth year in the game, close to the river.',
  },
  {
    id: 'MNA', no: 'MNA specimens', role: 'Fragments, “cf.”', short: 'The bits',
    where: 'Rock Head and Gold Spring', year: '1970s onward', held: 'Museum of Northern Arizona',
    age: 'Unknown', src: ['gay2001', 'marshrowe2020'],
    text: 'Away from the channels a body lies in the open for years. What reaches a museum is a drawer of weathered pieces, labelled “cf. Dilophosaurus” because nobody can be sure.',
    has: { ilium: .5, tail: .5, femurR: .5, tibiaL: .5, footL: .5, handR: .5 },
    how: 'You died out on the floodplain, too far from the river to be buried.',
  },
  {
    id: 'none', no: 'No specimen', role: 'Not preserved', short: 'The one nobody will find',
    where: 'The dunes', year: '—', held: 'Nowhere',
    age: '—', src: ['parrish2024', 'marshrowe2020'],
    text: 'Dry sand and moving dunes rarely keep a skeleton. Nearly every Dilophosaurus that ever lived ended like this. Five good skeletons are what is left of a species that may have lasted for millions of years.',
    has: {},
    how: 'You lay down on the sand.',
  },
];
export const SPEC = Object.fromEntries(SPECIMENS.map((s) => [s.id, s]));
