// Field notes. Each is unlocked by something that happens in the game, and each
// is a published finding with its source, not flavour text. `tag`:
//   found     observed in bone, tooth or rock
//   inferred  a published interpretation or model result
//   ours      a choice made for this game, and why
// `life` is who can find it: herr, cyn or both. The selftest checks every source
// key and that the game can unlock every note.

export const NOTES = [
  // ---- the valley
  { id: 'rains', life: 'both', t: 'The rains', tag: 'inferred', src: ['mancuso2022', 'tabor2004'], b: 'Old soils here record 720 to 1,340 mm of rain a year, and it came in seasons. Cracks opened in the dry months and closed in the wet ones, and the mud kept the marks.' },
  { id: 'dry', life: 'both', t: 'The dry half of the year', tag: 'inferred', src: ['rogers2024', 'tabor2006'], b: 'Most of these fossils come from a dry stretch of the valley’s history. Droughts would have crowded the animals round what water was left, and killed the ones still growing first.' },
  { id: 'flood', life: 'both', t: 'Under the flood', tag: 'found', src: ['colombi2012taph'], b: 'Of every hundred fossils found here, 88 were lying in flood plain mud. The river coming over its banks is why we know any of these animals.' },
  { id: 'ash', life: 'both', t: 'Ash', tag: 'found', src: ['martinez2011', 'colombi2017'], b: 'Volcanoes dropped ash on the valley again and again. Crystals in it are natural clocks, and they say this was about 231 to 226 million years ago.' },
  { id: 'pool', life: 'both', t: 'The last pools', tag: 'ours', src: ['shipman2004'], b: 'Some of the river beds here held water for only part of the year. The pools that outlast the river in this game are our reading of that.' },
  { id: 'oxbow', life: 'both', t: 'A river that moved', tag: 'found', src: ['colombi2017', 'shipman2004'], b: 'When a river cut a new bed, the old one stood as a pond. Tree trunks still stand in some of them, turned to stone, among leaves that kept their skins.' },
  { id: 'fan', life: 'both', t: 'Gravel from the hills', tag: 'found', src: ['shipman2004'], b: 'Streams coming off the high ground spread their gravel out in fans at the valley’s edge.' },
  { id: 'wall', life: 'both', t: 'The edge of the world', tag: 'ours', src: ['shipman2004'], b: 'The real valley was about 120 km long and 50 wide, sinking between faults as the continent stretched. Ours is a tenth of that each way. The animals, trees and rivers are full size.' },
  { id: 'lake', life: 'both', t: 'What is left of the lake', tag: 'inferred', src: ['mancuso2012', 'melchor2007', 'colombi2017'], b: 'Before the rivers, this valley held a lake. Its rise and fall still set how the rivers ran long after the water drew back.' },
  { id: 'plants', life: 'both', t: 'No grass', tag: 'found', src: ['colombi2008', 'shipman2004'], b: 'Grass was more than a hundred million years away. Low plants covered the river banks, and their roots are still there as pale halos in the mud.' },
  { id: 'tree', life: 'both', t: 'Rhexoxylon', tag: 'found', src: ['archangelsky1961', 'sagasti2024'], b: 'A tree with its trunk in separate strands, like a rope, and probably leaves like a forked fern, though it was no fern. Beetles bored into it and fungus rotted it, and the tunnels are still there.' },
  { id: 'night', life: 'both', t: 'After dark', tag: 'inferred', src: ['bolton2025'], b: 'Small cynodonts are thought to have taken to the night. Living by smell, hearing and touch is one explanation for the large brain that mammals ended up with.' },
  { id: 'water', life: 'both', t: 'Everyone drinks', tag: 'ours', src: ['rogers2024'], b: 'How often any of them drank is not known. In this game it is often, because thirst is what brings a whole valley to one place.' },

  // ---- who lives here
  { id: 'see.hyperodapedon', life: 'both', t: 'Hyperodapedon', tag: 'found', src: ['martinez2012', 'gentil2017'], b: 'Six of every ten animals dug up here are this one. It is a rhynchosaur, a beaked reptile with no living relatives. Its lower jaw closes like a knife into a groove between fields of teeth.' },
  { id: 'see.exaeretodon', life: 'both', t: 'Exaeretodon', tag: 'found', src: ['martinez2012', 'wynd2022'], b: 'A plant-eater on the mammal side of the family, with a skull up to half a metre long. Seventeen in a hundred of the fossils, and far more in the younger rocks.' },
  { id: 'see.ischigualastia', life: 'both', t: 'Ischigualastia', tag: 'found', src: ['cox1962', 'martinez2012'], b: 'The heaviest plant-eater here: a dicynodont, with a beak and no tusks. It is named for the place. Only about three fossils in a hundred are of this one.' },
  { id: 'see.aetosauroides', life: 'both', t: 'Aetosauroides', tag: 'found', src: ['paesneto2021skull', 'ponce2022'], b: 'A cousin of crocodiles in plate armour, with a snout like a scoop. Its hooked teeth look like a meat-eater’s and its toothless jaw tip like a plant-eater’s, so it probably ate both.' },
  { id: 'see.eoraptor', life: 'both', t: 'Eoraptor', tag: 'found', src: ['sereno1993', 'sereno2013'], b: 'A metre of very early dinosaur. It was named as a small hunter, “dawn plunderer”. Twenty years later the same people moved it to the root of the long-necked giants.' },
  { id: 'see.trialestes', life: 'both', t: 'Trialestes', tag: 'found', src: ['lecuona2016', 'ponce2025'], b: 'One of the oldest crocodile relatives known. Its bones show that it grew fast. Only two have been found, and neither was grown up.' },
  { id: 'see.proterochampsa', life: 'both', t: 'Proterochampsa', tag: 'inferred', src: ['dilkes2012', 'ponce2026prot'], b: 'It looks like a crocodile and is not one. Its bones are built like a water animal’s, so here it stays in the river.' },
  { id: 'see.herrerasaurus', life: 'both', t: 'Herrerasaurus', tag: 'found', src: ['serenonovas1992', 'martinez2012'], b: 'The commonest hunter in the valley: eight of every hundred fossils. Most dinosaurs here were small. This one was not.' },
  { id: 'see.saurosuchus', life: 'both', t: 'Saurosuchus', tag: 'found', src: ['fawcett2023', 'vonbaczko2023'], b: 'The top of the food chain, and not a dinosaur. It is from the crocodile side, and far heavier than Herrerasaurus. Poor eyes, poor balance, and a very good nose.' },
  { id: 'see.chiniquodon', life: 'both', t: 'Chiniquodon', tag: 'found', src: ['martinezforster1996', 'abdala2002'], b: 'A meat-eater about the size of a small dog, and closer to us than to any dinosaur. Fewer than one fossil in a hundred. Small bones are easily lost, so there were surely more.' },

  // ---- hunting and eating
  { id: 'kill.hyperodapedon', life: 'herr', t: 'The usual meal', tag: 'inferred', src: ['martinez2012', 'hollocher2005'], b: 'Nobody has found a Herrerasaurus with its dinner inside. But this was the commonest food in the valley by far, and the droppings here are from something that could digest bone.' },
  { id: 'kill.exaeretodon', life: 'herr', t: 'It chewed backwards', tag: 'found', src: ['kubo2017'], b: 'Scratches on its teeth all run front to back. Exaeretodon pulled its jaw backwards with every bite, and ground its food as it went.' },
  { id: 'kill.eoraptor', life: 'herr', t: 'A small cousin', tag: 'found', src: ['serenonovas1994', 'ballell2022'], b: 'Your lower jaw has a sliding joint halfway along, which let it give a little round something struggling. Tests of the teeth of early dinosaurs put yours with the meat-eaters every time.' },
  { id: 'kill.chiniquodon', life: 'herr', t: 'A cousin of yours', tag: 'inferred', src: ['abdala2002', 'gaetano2026'], b: 'This animal stands near the line that led to mammals. In this valley you are a dinosaur. Anywhere else, you are on its side.' },
  { id: 'kill.aetosauroides', life: 'herr', t: 'Through the armour', tag: 'found', src: ['taborda2015'], b: 'Rows of bony plates covered its back and belly. They grew a line each year: one animal had five, and another of nearly the same size had ten.' },
  { id: 'kill.trialestes', life: 'herr', t: 'Quick, but not enough', tag: 'found', src: ['lecuona2016', 'ponce2026'], b: 'The crocodile side had most of the big animals in this world, and lost nearly all of them when the Triassic ended. This thin one’s branch is the one that got through.' },
  { id: 'kill.proterochampsa', life: 'herr', t: 'Out of its depth', tag: 'found', src: ['trotteyn2013prot'], b: 'Proterochampsa’s whole branch of the family is known only from South America, and only from the Triassic.' },
  { id: 'kill.ischigualastia', life: 'herr', t: 'A very large meal', tag: 'ours', src: ['hollocher2005'], b: 'Whether a Herrerasaurus ever brought one down, nobody knows. In this game it takes patience, or luck.' },
  { id: 'kill.saurosuchus', life: 'herr', t: 'That was not supposed to happen', tag: 'ours', src: ['fawcett2023'], b: 'Its bite was weak for its size, about as strong as a gharial’s. It was still several times your weight.' },
  { id: 'kill.herrerasaurus', life: 'herr', t: 'One of your own', tag: 'found', src: ['garcia2025'], b: 'Nearly half of the herrerasaur skulls that have been checked carry wounds to the face. Most likely they gave them to each other.' },
  { id: 'scavenge', life: 'both', t: 'Already dead', tag: 'ours', src: ['hollocher2005'], b: 'Few hunters walk past free meat. There is no fossil of any of them doing this here, only droppings with bone in them.' },
  { id: 'smell', life: 'both', t: 'A nose for it', tag: 'inferred', src: ['vonbaczko2023', 'trotteyn2016'], b: 'Casts of the inside of the skull show a keen nose in Saurosuchus, and in a small cousin of Proterochampsa. Assume that everything here can smell you.' },
  { id: 'herd', life: 'both', t: 'Together', tag: 'found', src: ['colombi2025'], b: 'In 2025 came the first evidence that Hyperodapedon gathered in groups. Until then, herds of them were a guess.' },
  { id: 'eat.beetle', life: 'cyn', t: 'Beetles', tag: 'found', src: ['martinez2012', 'sagasti2024', 'qvarnstrom2019'], b: 'These rocks have insects in them, and tunnels that beetles chewed in Rhexoxylon. In Poland, droppings of about this age are packed with beetle parts.' },
  { id: 'eat.grub', life: 'cyn', t: 'Something under the soil', tag: 'ours', src: ['sagasti2024'], b: 'The tunnels in the wood were made by something like a longhorn beetle’s grub. Grubs in the ground are our addition.' },
  { id: 'eat.amphibian', life: 'cyn', t: 'Stranded', tag: 'found', src: ['marsicano1999', 'martinez2012'], b: 'Flat-headed amphibians lived in these rivers, and they are rare as fossils: Pelorocephalus is known from a handful of bones. Finding young ones in drying mud is our idea.' },

  // ---- being hunted
  { id: 'hunt.herrerasaurus', life: 'both', t: 'It has seen you', tag: 'found', src: ['sereno1994', 'serenonovas1992'], b: 'Long legs, and three clawed fingers that close on one another. The people who described it called it an agile predator, with hands for grasping and raking.' },
  { id: 'hunt.saurosuchus', life: 'both', t: 'Saurosuchus is coming', tag: 'inferred', src: ['vonbaczko2023'], b: 'It follows its nose, and its balance was poor for a hunter. In this game you can out-turn it, and water or a steep bank will slow it down.' },
  { id: 'hunt.trialestes', life: 'cyn', t: 'The thin one', tag: 'ours', src: ['ponce2025'], b: 'What Trialestes hunted is not known. It was lightly built and grew quickly, and here it hunts small things, which means you.' },
  { id: 'hunt.proterochampsa', life: 'both', t: 'In the water', tag: 'ours', src: ['ponce2026prot'], b: 'A wide flat head lying still in the shallows. Nobody has evidence of it catching a drinker. We would still look first.' },

  // ---- families
  { id: 'burrow', life: 'cyn', t: 'Somebody’s burrow', tag: 'found', src: ['colombi2012burrow'], b: 'There are burrows in this valley’s old soils: tunnels about 10 cm across, with wider rooms. Small cynodonts are the best suspects. No bones have been found in one, and ours is roomier.' },
  { id: 'home', life: 'cyn', t: 'Below the heat', tag: 'inferred', src: ['krapovickas2012', 'fernandez2013'], b: 'Cynodonts had been digging for twenty million years by now. In South Africa one was found asleep in its hole, next to an amphibian with broken ribs that had crept in.' },
  { id: 'pair.c', life: 'cyn', t: 'Two of you', tag: 'ours', src: ['jasinoski2017'], b: 'How cynodonts paired is unknown. Older ones in South Africa are found lying together, young and grown, so they did not always live alone.' },
  { id: 'pair.h', life: 'herr', t: 'Two of you', tag: 'ours', src: ['garcia2025'], b: 'Whether they paired at all is unknown. They did fight: the healed wounds on their faces could be from quarrels over mates, food or ground.' },
  { id: 'nest', life: 'herr', t: 'A nest, by guesswork', tag: 'ours', src: ['rogers2024'], b: 'No dinosaur egg or nest has ever been found in these rocks. That they laid eggs is safe to say. The mound, the number and the waiting are ours.' },
  { id: 'hatch', life: 'herr', t: 'Hatched', tag: 'inferred', src: ['rogers2024'], b: 'Slices through the thigh bones show that Herrerasaurus grew fast and did not stop for the winter. Yours will be as big as you within the year, which is faster still.' },
  { id: 'birth', life: 'cyn', t: 'Born, perhaps', tag: 'inferred', src: ['gaetano2026'], b: 'In 2026 a line was found in the bones of a close relative that marks the day it was born. It weighed 1.7 kg, a seventh of its adult weight. That is so big for a newborn that the authors think it was born alive, not hatched.' },
  { id: 'milk', life: 'cyn', t: 'Milk and fur', tag: 'inferred', src: ['benoit2016'], b: 'Neither one fossilises. But in your group a small hole in the roof of the skull closes up, and in mice the gene that does that also builds fur and milk glands.' },
  { id: 'raised', life: 'both', t: 'Grown and gone', tag: 'ours', src: ['rogers2024', 'jasinoski2017'], b: 'One of yours has left to find its own ground. It is out there now, in the same valley, and the valley will remember where you dug and where you nested.' },
];
export const NOTE = Object.fromEntries(NOTES.map((n) => [n.id, n]));
