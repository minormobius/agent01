// story.js — the run that keeps coming. Chapters first, in the order a gene is used, then
// stretches from the drills with their names withheld until after, a little faster each
// level, until the player falls. Pure: the data and a random source are passed in.
import { riff } from './keys.js';
import { riffTrack, cardTrack, lambdaTrack, arrayTrack, recodeTrack, end16Track, itemTrack } from './tracks.js';

// Letters a minute at level n (0-based): 66 to begin, 4 more each level, never above 200.
export const paceAt = n => Math.min(200, 66 + 4 * n);

const one = (list, rnd) => list[Math.floor(rnd() * list.length)];
const short = (t, n) => { // the first n letters of a track, keeping the marks that fit
  if (t.text.length <= n) return t;
  const text = t.text.slice(0, n); return { ...t, text, marks: t.marks.filter(m => m.b <= n), ctx: t.ctx && { ...t.ctx, b: t.ctx.a + n } };
};

// Each chapter: a line said before it, and how to build its track from the baked data.
// data = { deck, tour, set, items }.
export const CHAPTERS = [
  { say: 'Every protein begins here.', make: () => riffTrack(riff('start'), 4) },
  { say: 'And ends on one of these three.', make: () => riffTrack(riff('stops'), 2) },
  { say: 'Before a start, somewhere for the ribosome to land.', make: () => riffTrack(riff('sd'), 3) },
  { say: 'Now a real one: the gene cro of phage lambda. Landing site, start, then threes.', make: d => short(lambdaTrack(d.tour, d.tour.frames.genes.findIndex(g => /^Cro\//.test(g.n))), 60) },
  { say: 'The start of a gene from somewhere else entirely.', make: (d, rnd) => short(cardTrack(one(d.deck.cards.filter(c => c.p === 'gene-start'), rnd), 'The start of a gene'), 78) },
  { say: 'Inside a gene: nothing but threes, and never a stop on the beat.', make: (d, rnd) => short(cardTrack(one(d.deck.cards.filter(c => c.p === 'gene-inside'), rnd), 'Inside a gene'), 60) },
  { say: 'The adaptor that reads those threes ends with a word of its own.', make: () => riffTrack(riff('tarm'), 3) },
  { say: 'A whole transfer RNA. Listen for the ringed arm near the end.', make: (d, rnd) => cardTrack(one(d.deck.cards.filter(c => c.p === 'trna'), rnd), 'A transfer RNA') },
  { say: 'The ribosome\'s own RNA ends with the partner of the landing site.', make: () => riffTrack(riff('anti'), 4) },
  { say: 'The last sixty letters of that RNA, as a real genome spells them.', make: (d, rnd) => ({ ...end16Track(one(d.set.s16.filter(g => g.seq.lastIndexOf('CCTCC') >= g.seq.length - 16), rnd), 62) }) },
  { say: 'A genome\'s memory of its infections: a repeat, with something new between each time.', make: d => short(arrayTrack(d.tour), 150) },
  { say: 'Last chapter. In this cell one of the three stops is not a stop.', make: (d, rnd) => recodeTrack(d.tour, Math.floor(rnd() * 27)) },
];

// The track for level n. Past the chapters: 72 letters of a drill stretch, its name withheld.
export function levelAt(n, data, rnd) {
  if (n < CHAPTERS.length) { const c = CHAPTERS[n], t = c.make(data, rnd); return { ...t, say: c.say, chapter: n + 1 }; }
  const t = itemTrack(one(data.items, rnd), 72, true);
  return { ...t, say: n === CHAPTERS.length ? 'From here on nothing is named until you have played it.' : 'What is this one?', chapter: null };
}
