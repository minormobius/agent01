// Small text builders shared by tools/bake.mjs and js/page.js.
import { NOTE } from './notes.js';
import { asteroid } from '../engine/sky.js';
import { inWords } from './clock.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const READ = { full: 'Read in full.', part: 'Read in part.', abstract: 'Abstract or record only.', via: 'Not seen; known through later work.' };
export const TOPICS = { rex: 'Tyrannosaurus', nano: 'Nanotyrannus', tri: 'Triceratops', duck: 'Edmontosaurus', digger: 'small mammals', ankylo: 'armoured dinosaurs', pachy: 'dome-heads', ptero: 'pterosaurs', others: 'other animals', grow: 'growing up', move: 'walking and running', bite: 'the bite', fight: 'fights and injuries', sense: 'brains and senses', food: 'who ate what', family: 'eggs and young', herd: 'herds', count: 'how many there were', place: 'the place and its age', plants: 'plants', river: 'the river', sea: 'the sea', season: 'the time of year', tanis: 'Tanis', impact: 'the asteroid', sky: 'the sky on that day', dark: 'the dark', after: 'what came after' };
export const fossilText = (f, cite) => `<h3>${f.who}${f.no === f.who || /^(none|one |an |the |a |his )/i.test(f.no) ? '' : ` <small>${f.no}</small>`}</h3><p>${f.text} ${cite(f.src)}</p><p class="where">${[f.other && `Not your own kind: ${f.other}`, f.year ? `${f.where}, ${f.year}` : f.where, f.held && f.held !== 'nowhere' && f.held !== 'the rock itself' && (/^a private/.test(f.held) ? 'sold to ' + f.held : `kept at the ${f.held}`)].filter(Boolean).join('; ').replace(/^./, (c) => c.toUpperCase())}.</p>`;

/** The eleven you can call up, smallest first. Their words are the field notes'. */
export const CAST = ['digger', 'didelphodon', 'anzu', 'thescelosaurus', 'pachycephalosaurus', 'nanotyrannus', 'ankylosaurus', 'azhdarchid', 'triceratops', 'edmontosaurus', 'tyrannosaurus'];
export const NAME = { digger: 'Somebody small', azhdarchid: 'A giant pterosaur' }, name = (k) => NAME[k] || k[0].toUpperCase() + k.slice(1);
/** As drawn and as called up. */
export const SIZE = { digger: 'a kilo or two', didelphodon: 'about the size of a badger', anzu: 'about 3 m long', thescelosaurus: 'ours is 3.6 m long', pachycephalosaurus: 'ours is 4.2 m long', nanotyrannus: 'ours is 5.5 m long', ankylosaurus: 'ours is 7 m long', azhdarchid: 'ours is 4.4 m tall', triceratops: 'ours is 7 m long', edmontosaurus: 'ours is 10 m long', tyrannosaurus: 'ours is 12 m long' };
export const castText = (k, cite) => { const n = NOTE['see.' + k]; return `<h3>${name(k)} <small>${SIZE[k]}</small></h3><p>${k === 'anzu' ? n.b.replace('That is what the people who dug it up called it.', 'The people who dug it up called it the chicken from hell.') : n.b} ${cite(n.src)}</p>`; };

const round = (k) => (k < 10 ? k.toFixed(1) : k < 200 ? String(Math.round(k)) : (Math.round(k / 10) * 10).toLocaleString('en-GB'));
/** A Tyrannosaurus by age. Ours: one smooth curve from 1.7 kg at hatching (Longrich et al. 2026), never more than 361 kg gained in a year, and level at 35 to 40 (Woodward et al. 2026). */
export const FULL = 8200, rexKg = (y) => FULL * Math.exp(-Math.log(FULL / 1.7) * Math.exp(-.1197 * y)), REX = [[0, 'Hatching'], [10, 'Ten'], [20, 'The old answer'], [37, 'The new one']];
export function growWords(y) { const kg = rexKg(y), n = Math.round(kg / 75); return `<b>${y === 0 ? 'The first day' : `${y} ${y === 1 ? 'year' : 'years'} old`}, about ${round(kg)} kg.</b> ${y === 0 ? 'A chicken, with teeth.' : y >= 35 ? 'Full grown, going by the rings.' : y === 20 ? 'Everybody used to think that this was full grown.' : n >= 2 ? `The weight of ${n <= 12 ? inWords(n) : n} people.` : kg > 40 ? 'About the weight of a person.' : 'You could still pick it up.'}`; }

/** A Triceratops by the length of its skull, in cm: how long the brow horns are and which way they go (Horner & Goodwin 2006). */
export const SKULLS = [[38, 'The smallest'], [90, 'Young'], [150, 'Nearly grown'], [200, 'Grown']];
export function hornWords(cm) { return `<b>A skull ${cm >= 100 ? (cm / 100).toFixed(1) + ' metres' : cm + ' cm'} long.</b> ${cm < 55 ? 'The horns are stubs, and the edge of the frill is a row of little spikes.' : cm < 110 ? 'The horns have grown, and they curve back over the head.' : cm < 165 ? 'They are straightening, and starting to turn.' : 'Now they curve forward, and the edge of the frill is almost smooth.'}`; }

/** The asteroid from Hell Creek, s seconds before. */
export function skyWords(s) { const a = asteroid(-s), m = 2 * a.size * 180 / Math.PI * 60; return `<b>${s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${Math.round(s % 60)} s` : ''}` : Math.round(s) + ' s'} before.</b> ${Math.round(a.km / 100) * 100 > 999 ? (Math.round(a.km / 100) * 100).toLocaleString('en-GB') : Math.round(a.km)} km away, ${a.el < .6 ? 'and going behind the trees' : `${Math.round(a.el)}° above the horizon`}. ${m < 5 ? 'A tenth as wide as the Moon.' : m < 9 ? 'A fifth as wide as the Moon.' : m < 12.4 ? 'A third as wide as the Moon.' : 'Not quite half as wide as the Moon.'}`; }

/** What is going on at the river, m minutes after. */
export const AFTER = [[0, 'Nothing yet.', 'It has landed 2,800 km away. Nobody here knows.'], [6, 'The ground is trembling.', 'The first waves have come through the rock.'], [10, 'The ground is rolling.', 'The river slops about in its bed.'], [13.4, 'Glass is falling.', 'And the shaking is at its worst.'], [17.5, 'Water, from the sea.', 'Ten metres of it, going upriver.'], [24, 'The sky is hot.', 'What is falling back heats the air until it glows.'], [32, 'The water again.', 'The second wave, over what the first one laid down.'], [45, 'It is getting cooler, and darker.', 'The last glass comes down as dust.'], [70, 'Dark.', 'No stars come out.']];
export const arriveWords = (m) => { let q = AFTER[0]; for (const a of AFTER) if (m >= a[0]) q = a; return `<b>${m === 0 ? 'Contact' : `${m} ${m === 1 ? 'minute' : 'minutes'} after`}. ${q[1]}</b> ${q[2]}`; };
