// Small text builders shared by tools/bake.mjs and js/page.js.
import { NOTE } from './notes.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const READ = { full: 'Read in full.', part: 'Read in part.', abstract: 'Abstract or record only.', via: 'Not seen; known through later work.' };
export const TOPICS = { titan: 'Titanoboa', living: 'living snakes', squeeze: 'how a snake squeezes', move: 'how a snake moves', sense: 'how a snake senses', giants: 'other fossil snakes', dyro: 'Cerrejonisuchus and its kin', turtle: 'turtles', fish: 'fish', other: 'mammals', before: 'the forest before', impact: 'the asteroid', after: 'what came after', forest: 'the rainforest', bugs: 'insects', climate: 'heat and rain' };
export const fossilText = (f, cite) => `<h3>${f.who} <small>${f.no === 'none' ? 'no number' : f.no}</small></h3><p>${f.text} ${cite(f.src)}</p><p class="where">${[f.other && `Not your own kind: ${f.other}`, f.year ? `${f.where}, ${f.year}` : f.where, f.held && f.held !== 'nowhere' && `kept at the ${f.held}`].filter(Boolean).join('; ').replace('kept at the University', 'kept at the University')}.</p>`;

/** The nine you can call up, smallest first. Their words are the field notes'. */
export const CAST9 = ['bonytongue', 'cerrejonisuchus', 'lungfish', 'puentemys', 'carbonemys', 'anthracosuchus', 'acherontisuchus', 'palaeophiid', 'titanoboa'];
export const NAME = { palaeophiid: 'The other snake' }, name = (k) => NAME[k] || k[0].toUpperCase() + k.slice(1);
const SAYS = { bonytongue: 'bonytongue', cerrejonisuchus: 'short', lungfish: 'lungfish', puentemys: 'round', carbonemys: 'bigshell', anthracosuchus: 'balrog', acherontisuchus: 'acheron', palaeophiid: 'palaeophiid', titanoboa: 'full' };
/** As drawn and as called up. */
export const SIZE = { bonytongue: 'ours is 1.5 m long', cerrejonisuchus: 'about 2 m long', lungfish: 'about 2.1 m long', puentemys: 'shell 1.5 m', carbonemys: 'shell 1.7 m', anthracosuchus: 'ours is 4.6 m long', acherontisuchus: 'about 5.5 m long', palaeophiid: 'about 8 m long', titanoboa: 'about 12.8 m long' };
export const castText = (k, cite) => { const n = NOTE[SAYS[k]]; return `<h3>${name(k)} <small>${SIZE[k]}</small></h3><p>${n.b} ${cite(n.src)}</p>`; };

/** What the corner of the screen says. a: age of the forest, 0 dinosaurs, 1 the asteroid, 6 Cerrejón. */
export function gaugeWords(a, day) {
  if (a > .985 && a < 1.10) return 'That day'; if (a >= 1.10 && a < 1.40) return 'That winter'; if (a >= 1.40 && a < 1.80) return 'Some years later';
  const when = `${Math.round(66 - 8 * Math.max(0, Math.min(1, (a - 1.75) / 4.2)))} million years ago`; if (a < 5.9) return when; return `${when}, ${day > .60 && day < .97 ? 'night' : day < .10 || day >= .97 ? 'dawn' : day < .22 ? 'morning' : day < .38 ? 'midday' : day < .50 ? 'afternoon' : 'evening'}`;
}

/** A hundred kinds of plant, `my` million years after the asteroid (before it, below zero). */
export const LOST = 45, BACK = 6;
export const fresh = (my) => (my < 0 ? 0 : Math.round(LOST * Math.min(1, my / BACK)));
export const kindsWords = (my) => (my < 0 ? '<b>The day before.</b> A hundred kinds of plant, let us say. Conifers stand among them, and there are as many ferns as flowers.' : my < .05 ? `<b>Just after.</b> ${LOST} of the hundred are gone.` : `<b>${my.toFixed(1)} million years after.</b> ${my >= BACK ? 'As many kinds as before, and a different forest.' : `${100 - LOST} that got through, and ${fresh(my)} new to the place.`}`);

/** A snake’s weight by length: the published points, and a straight run between them on a log scale. */
export const MARKS = [[2, 5.4, 'The day it is born'], [4.8, 95, 'Old enough to have young'], [12.8, 1135, 'The first estimate'], [14.3, 1560, 'The estimate from the skull']];
export function snakeKg(L) { let i = 0; while (i < MARKS.length - 2 && L > MARKS[i + 1][0]) i++; const [a, p] = MARKS[i], [b, q] = MARKS[i + 1], u = Math.log(L / a) / Math.log(b / a); return p * Math.pow(q / p, u); }
const round = (k) => (k < 10 ? k.toFixed(1) : k < 200 ? String(Math.round(k)) : (Math.round(k / 10) * 10).toLocaleString('en-GB'));
export function sizeWords(L) { const m = MARKS.find((q) => Math.abs(q[0] - L) < .06), people = Math.round(snakeKg(L) / 75); return `<b>${L.toFixed(1)} metres, about ${round(snakeKg(L))} kg${m ? '' : ''}.</b> ${m ? m[2] + '.' : people >= 2 ? `The weight of ${people} people.` : L < 3.4 ? 'Lighter than a dog, and longer than a bed.' : 'About the weight of a person.'}`; }

/** The squeeze: seconds held. */
export const HALF = 6, pressure = (t) => 1 - .5 * Math.min(1, t / HALF);
export const squeezeWords = (t) => (t <= 0 ? '<b>Before.</b> The pressure in the arteries of a rat, as it is when nobody is squeezing it.' : t < HALF ? `<b>${t.toFixed(1)} seconds.</b> Keep holding.` : '<b>Six seconds.</b> Half. The heart still beats, but less and less of it goes round.');
