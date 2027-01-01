// Real fossils from this sea. They are the game's endings, and the page's table of
// who ate whom. No localities closer than a county: the chalk is private land.
//   keep    what survives. Tylosaurus: stretches of the body from tail tip 0 to snout 1,
//           and 'f' for flippers. Pteranodon: bone names, R and L for its own right and left.
//   unsure  our source does not list the bones, so the drawing does not claim to know
export const FOSSILS = [
  { id: 'newborn', life: 'tylo', no: 'FHSM VP-14845', who: 'The newborn', keep: [[.86, 1]], held: 'Sternberg Museum, Hays, Kansas', where: 'Kansas', src: ['konishi2018'], text: 'Scraps of one small skull, about 30 centimetres long when whole. It is the youngest Tylosaurus anyone has found, and it has no ram on its snout yet.', how: 'You did not live long enough to be anything else. Most did not.' },
  { id: 'tail', life: 'tylo', no: 'KUVP 1094', who: 'The one with a tooth in its tail', keep: [[.055, .10], [.44, .49]], held: 'University of Kansas', where: 'Kansas', src: ['rothschild2005'], text: 'Seven tail bones grown into one lump, with the tip of a shark’s tooth shut inside. Samuel Williston collected it in the 1800s and took it for a Platecarpus. It may be a young Tylosaurus.', how: 'A shark finished you. This one was bitten as badly and got away.' },
  { id: 'bitten', life: 'tylo', no: 'FHSM VP-2295', who: 'The bitten skull', keep: [[.85, 1]], held: 'Sternberg Museum, Hays, Kansas', where: 'Kansas', src: ['everhart2008', 'zietlow2020'], text: 'The skull that Tylosaurus kansasensis is named for. Another, larger mosasaur punched holes through its forehead and jaws. None of them healed.', how: 'Another Tylosaurus killed you.' },
  { id: 'plesiosaur', life: 'tylo', no: 'USNM 8898', who: 'The one that ate a plesiosaur', keep: [[.30, 1], 'f'], held: 'Smithsonian, Washington', where: 'Logan County, Kansas', year: 1918, src: ['sternberg1919', 'everhart2004'], text: 'Charles H. Sternberg found it on his second day out. Twenty-one feet of it were left, from an animal he put at twenty-nine, with a large part of a plesiosaur and its stomach stones between the ribs. “How powerful the gastric juice that could dissolve these big bones!” he wrote.', how: 'You had eaten a plesiosaur, and it was still in you.' },
  { id: 'stomach', life: 'tylo', no: 'SDSM 10439', who: 'The full stomach', keep: [], unsure: true, held: 'South Dakota School of Mines', where: 'South Dakota', year: 1978, src: ['martinbjork1987'], text: 'One stomach holding a big fish, a diving bird and a smaller mosasaur, with shark’s teeth among them. Much of this sea’s food web in a single animal.', how: 'You ate a bird, a fish and one of your own relatives.' },
  { id: 'bunker', life: 'tylo', no: 'KUVP 5033', who: 'Bunker', keep: [[.86, 1]], unsure: true, held: 'University of Kansas', where: 'Kansas', src: ['zietlow2020'], text: 'The largest and oldest Tylosaurus known. Its skull was about 1.7 metres long, which makes the whole animal some twelve or thirteen.', how: 'You grew as big as they come.' },
  { id: 'tooth', life: 'ptera', no: 'LACM 50926', who: 'The one with a shark’s tooth in its neck', keep: ['neck2', 'neck3', 'jaw', 'hum', 'fore', 'meta'], held: 'Natural History Museum of Los Angeles County', where: 'Logan County, Kansas', year: 1965, src: ['hone2018'], text: 'A Pteranodon about five metres across. A tooth from a Cretoxyrhina is jammed under one of its neck bones, where it has been for 84 million years or so. Marion Bonner collected it.', how: 'The big shark caught you on the water.' },
  { id: 'chewed', life: 'ptera', no: 'A wing bone from Alabama', who: 'The chewed hand', keep: ['metaL'], held: '', where: 'Dallas County, Alabama', src: ['ehretharrell2018'], text: 'One long hand bone, scratched twice over: by the saw-edged teeth of a small Squalicorax, and by the smooth teeth of a fish that came after it.', how: 'The crow sharks had you.' },
  { id: 'juvenile', life: 'ptera', no: 'The smallest Pteranodon', who: 'The young one', keep: [], unsure: true, held: '', where: 'western Kansas', src: ['bennett2018'], text: 'A Pteranodon 1.76 metres across, some 45% smaller than the next smallest. It changed the story: the young were flying and feeding for themselves long before they were grown.', how: 'You died young.' },
  { id: 'throat', life: 'ptera', no: 'Barnum Brown’s Pteranodon', who: 'The one with its mouth full', keep: [], unsure: true, held: '', where: 'Kansas', src: ['brown1943', 'hone2018'], text: 'Fish bones lay where its throat had been, brought back up from the stomach. Brown published it in a magazine in 1943.', how: 'You died with a full belly.' },
  { id: 'ingens', life: 'ptera', no: 'YPM 1175', who: 'The big one', keep: ['body', 'neck1', 'neck2', 'neck3', 'humR', 'foreR', 'metaR', 'thighR', 'thighL', 'shinR'], held: 'Yale Peabody Museum', where: 'Wallace County, Kansas', year: 1876, src: ['eaton1910', 'bennett1992'], text: 'Othniel Marsh’s type of Pteranodon ingens: neck, hips, one arm and some leg, but no wing finger and hardly any skull. George Eaton worked out a span of 6.8 metres. Animals this size are now read as males.', how: 'You were a full-grown male, crest and all.' },
  { id: 'wing', life: 'ptera', no: 'YPM 1164', who: 'Marsh’s wing', keep: ['humR', 'foreR', 'metaR', 'p1R', 'p2R', 'p3R', 'p4R'], held: 'Yale Peabody Museum', where: 'Smoky Hill River, Kansas', year: 1871, src: ['eaton1910', 'marsh1872'], text: 'The bones of one right wing, most of them broken. Othniel Marsh collected them himself in July 1871 and built a species on them. Eaton made the animal 3.9 metres across, which is about the size of the smaller, commoner kind.', how: 'You were a full-grown female, like most of them.' },
  { id: 'none', life: '', no: 'Nobody finds you', who: 'Lost', keep: [], held: '', where: '', src: ['hattin1982'], text: 'The chalk built up about a thirtieth of a millimetre a year. A bone had to lie on the bottom for centuries before it was covered, with every shark in the sea going past.', how: 'Nothing about you made it. Or you are still in there, and the next rain will show you.' },
];
export const FOSSIL = Object.fromEntries(FOSSILS.map((f) => [f.id, f]));

/** Which real fossil a life becomes. s: a Sim; cause: how it ended. */
export function fate(s, cause) {
  const L = s.p.L, ate = s.ate || {};
  if (s.life === 'tylo') {
    if (L < 3.2) return 'newborn'; if (cause === 'tylosaurus') return 'bitten'; if (cause === 'cretoxyrhina' || cause === 'squalicorax') return 'tail';
    if (ate.styxosaurus || ate.dolichorhynchops) return 'plesiosaur'; if (ate.hesperornis && (ate.platecarpus || ate.tylosaurus)) return 'stomach'; if (L >= 11) return 'bunker'; return 'none';
  }
  if (cause === 'cretoxyrhina') return 'tooth'; if (cause === 'squalicorax') return 'chewed'; if (L < 2.5) return 'juvenile'; if (s.p.belly > .8 && L < (s.p.sex === 'm' ? 5.6 : 3.8)) return 'throat';
  if (s.p.sex === 'm' && L > 5.6) return 'ingens'; if (s.p.sex === 'f' && L > 3.8) return 'wing'; return 'none';
}

// ------------------------------------------------- who ate whom, each from a fossil
// how: 'in' found inside it; 'tooth' tooth left in the bone; 'bite' bite marks.
export const MEALS = [
  { eater: 'tylosaurus', eaten: 'plesiosaur', how: 'in', t: 'A plesiosaur, with its stomach stones, between the ribs of USNM 8898.', src: ['sternberg1919', 'everhart2004'] },
  { eater: 'tylosaurus', eaten: 'hesperornis', how: 'in', t: 'A diving bird in the stomach of SDSM 10439.', src: ['martinbjork1987'] },
  { eater: 'tylosaurus', eaten: 'platecarpus', how: 'in', t: 'A smaller mosasaur in the same stomach. Accounts differ on which kind.', src: ['martinbjork1987'] },
  { eater: 'tylosaurus', eaten: 'fish', how: 'in', t: 'A large bony fish, again in SDSM 10439.', src: ['martinbjork1987'] },
  { eater: 'tylosaurus', eaten: 'tylosaurus', how: 'bite', t: 'Unhealed bites from a bigger mosasaur on the skull FHSM VP-2295. A fight, not a meal.', src: ['everhart2008'] },
  { eater: 'platecarpus', eaten: 'fish', how: 'in', t: 'Fish remains in the gut of LACM 128319, the skeleton that showed what a mosasaur’s tail was for.', src: ['lindgren2010'] },
  { eater: 'cretoxyrhina', eaten: 'pteranodon', how: 'tooth', t: 'A tooth against the neck bones of LACM 50926.', src: ['hone2018'] },
  { eater: 'cretoxyrhina', eaten: 'platecarpus', how: 'in', t: 'Two half-digested mosasaur vertebrae inside a three-metre shark, KUVP 69102. Other mosasaurs carry its bites, some of them healed.', src: ['rothschild2005', 'shimada1997a'] },
  { eater: 'cretoxyrhina', eaten: 'fish', how: 'in', t: 'Bony fish with its skeletons.', src: ['shimada1997a'] },
  { eater: 'squalicorax', eaten: 'pteranodon', how: 'bite', t: 'Saw-edged grooves on a wing bone from Alabama, and on several from Kansas.', src: ['ehretharrell2018', 'hone2018'] },
  { eater: 'squalicorax', eaten: 'platecarpus', how: 'tooth', t: 'A tooth stuck in a mosasaur’s backbone after it was dead.', src: ['schwimmer1997'] },
  { eater: 'squalicorax', eaten: 'dinosaur', how: 'bite', t: 'A duck-billed dinosaur’s tail, FHSM VP-15824, bitten far out to sea.', src: ['everhartewell2006'] },
  { eater: 'squalicorax', eaten: 'hesperornis', how: 'bite', t: 'A diving bird’s leg bone from South Dakota.', src: ['shimadahanks2020'] },
  { eater: 'squalicorax', eaten: 'fish', how: 'bite', t: 'Teeth and bite marks with many kinds of fish.', src: ['schwimmer1997'] },
  { eater: 'cretoxyrhina', eaten: 'protostega', how: 'tooth', t: 'Two big turtles from Alabama with shark bites. One still has five Cretoxyrhina teeth stuck in it.', src: ['shimadahooks2004'] },
  { eater: 'xiphactinus', eaten: 'fish', how: 'in', t: 'A whole Gillicus, 1.8 metres long, inside FHSM VP-333.', src: ['fhsu'] },
  { eater: 'plesiosaur', eaten: 'fish', how: 'in', t: 'Enchodus and smaller fish in the belly of the elasmosaur NJSM 15435.', src: ['cicimurri2001'] },
  { eater: 'plesiosaur', eaten: 'hesperornis', how: 'bite', t: 'A Hesperornis leg bitten by what may have been a plesiosaur. It healed.', src: ['martin2016'] },
  { eater: 'fish', eaten: 'pteranodon', how: 'bite', t: 'A second set of marks on the Alabama wing bone, from a fish with smooth teeth.', src: ['ehretharrell2018'] },
  { eater: 'pteranodon', eaten: 'fish', how: 'in', t: 'Fish bones in the throat of the animal Barnum Brown described.', src: ['brown1943'] },
];
