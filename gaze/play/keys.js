// keys.js — four keys, one strand. The arithmetic of the playing game and the short words
// worth knowing by letter. Pure: no DOM, no audio, no clock of its own.
//
// Sound. A, C and G are played as the notes A, C and G. T is no note, so it takes the A an
// octave up. That makes partners in the double helix consonant: A with T is an octave,
// C with G a fifth. A mnemonic, not biology.
export const LETTERS = 'ACGT';
export const FREQ = { A: 220, C: 261.63, G: 392, T: 440 };
export const MIDI = { A: 57, C: 60, G: 67, T: 69 }; // the same four pitches, for the baked piano and guitar
export const NOTE_SECONDS = 1.6, NOTE_RATE = 22050; // how piano.wav and guitar.wav are cut (build-notes.mjs)
// Q W O P in lane order: two fingers of each hand, far apart, so the hands cannot help each
// other. D F J K and the letters themselves work too.
export const KEYS = { q: 'A', w: 'C', o: 'G', p: 'T', d: 'A', f: 'C', j: 'G', k: 'T', a: 'A', c: 'C', g: 'G', t: 'T' };
export const HOME = { A: 'Q', C: 'W', G: 'O', T: 'P' };

// A word may leave a letter open: R is A or G.
const OPEN = { A: 'A', C: 'C', G: 'G', T: 'T', R: 'AG', Y: 'CT', N: 'ACGT' };
export const fits = (want, got) => !!OPEN[want] && got.length === 1 && OPEN[want].includes(got);

// The words. `seq` is how it is spelled (spaces are rests, R is A or G), `play` how the game
// plays it. What each says about real sequence is held to the baked data by play.selftest.mjs
// where the data can show it; the two promoter boxes are the textbook spelling and say so.
export const RIFFS = [
  { id: 'start', name: 'Start', seq: 'ATG', cue: 'Three letters. Where a protein begins.',
    what: 'ATG. Almost every gene opens with it.',
    why: 'It is the triplet for methionine, and the ribosome begins every protein there. Bacteria sometimes open with GTG or TTG instead.',
    matters: 'Most ATGs are not starts. The same triplet stands for every methionine inside a protein and turns up by chance in the other readings. A start is an ATG with a landing site just before it and an open stretch after.' },
  { id: 'stops', name: 'The three stops', seq: 'TAA TAG TGA', cue: 'Nine letters, three words. Where a protein ends.',
    what: 'TAA, TAG, TGA. Three of the 64 triplets.',
    why: 'No transfer RNA reads them. A release factor does, and the finished protein is let go.',
    matters: 'Every reading-frame picture here is drawn from these three. In some organisms one of them means an amino acid instead: in mycoplasmas TGA is tryptophan, and a gene read with the wrong list looks broken.' },
  { id: 'sd', name: 'The ribosome\'s landing site', seq: 'AGGAGG', cue: 'Six letters. It sits just before a gene\'s start.',
    what: 'AGGAGG, or five letters of it, four to ten letters before the start.',
    why: 'The tail of the ribosome\'s own RNA pairs with it. That seats the ribosome on the message with the start a few letters downstream.',
    matters: 'It is how to choose between several possible starts, which annotation often gets wrong. Not every gene has one, and some groups of bacteria rarely use it.' },
  { id: 'tarm', name: 'The T arm', seq: 'GTTCRA', play: 'GTTCGA', cue: 'Six letters. Near the end of every transfer RNA. The fifth can be either of two.',
    what: 'GTTCGA or GTTCAA, fifteen to eighteen letters before a transfer RNA\'s end.',
    why: 'It is the start of the last loop of the cloverleaf, nearly the same in every transfer RNA.',
    matters: 'It is the quickest way to spot a transfer RNA in bare letters, and transfer RNA genes are landmarks: foreign DNA often inserts beside one.' },
  { id: 'cca', name: 'The transfer RNA\'s tail', seq: 'CCA', cue: 'Three letters. The last three of a working transfer RNA.',
    what: 'CCA, the end of every working transfer RNA.',
    why: 'The amino acid is hung on the final A. Some genes spell the CCA out; in others an enzyme adds it afterwards.',
    matters: 'When a transfer RNA gene seems to stop three letters short, this is usually why.' },
  { id: 'm35', name: 'Promoter, first box', seq: 'TTGACA', cue: 'Six letters. About 35 before a message begins.',
    what: 'TTGACA, about 35 letters before the point where copying into RNA begins.',
    why: 'The enzyme that copies DNA into RNA is steered by a helper protein that grips two short boxes. This is the first.',
    matters: 'This is the textbook spelling, from <i>E. coli</i>. Real promoters match most of it and rarely all, and other organisms spell theirs differently. A match is a hint and no more.' },
  { id: 'm10', name: 'Promoter, second box', seq: 'TATAAT', cue: 'Six letters, all A and T. About ten before a message begins.',
    what: 'TATAAT, about ten letters before copying begins and 16 to 18 after the first box.',
    why: 'A and T hold each other more weakly than G and C, and this box is where the two strands are pulled apart.',
    matters: 'Also the textbook spelling from <i>E. coli</i>. The distance between the two boxes matters as much as their letters.' },
  { id: 'anti', name: 'The ribosome\'s tail', seq: 'CCTCC', cue: 'Five letters. Near the very end of the ribosome\'s small RNA. It pairs with the landing site.',
    what: 'CCTCC, within the last sixteen letters of the ribosome\'s small RNA.',
    why: 'Read it backwards with the partners swapped and it says GGAGG. This is the strand the landing site pairs with: the other half of that handshake.',
    matters: 'It is why AGGAGG means "begin here" at all, and it has stayed put in bacteria and archaea alike. Of the eleven such genes stored with this page, ten end this way; the eleventh is annotated as ending CACCTCAT.' },
  { id: 'mark16', name: 'A ribosomal landmark', seq: 'AAGTCGTAACAAGG', cue: 'Fourteen letters. About fifty before the end of the ribosome\'s small RNA.',
    what: 'AAGTCGTAACAAGG, 48 to 59 letters before the end of the ribosome\'s small RNA.',
    why: 'The ribosome\'s RNA does the ribosome\'s work, so its letters are among the slowest to change anywhere. This run is letter for letter the same in all eleven genes stored with this page, from ten genomes, three of them archaea.',
    matters: 'Meet it in bare sequence and you are in a ribosomal RNA gene, near its end, reading the strand the RNA is made from. Runs like this are what a census of microbes hooks onto.' },
];
export const riff = id => RIFFS.find(r => r.id === id);
export const played = r => r.play || r.seq;

// From memory: was each letter right? Rests are skipped. One letter too few or too many fails.
export function grade(r, typed) {
  const want = r.seq.replace(/ /g, ''), marks = [...want].map((w, i) => fits(w, typed[i] || ''));
  const right = marks.filter(Boolean).length;
  return { want, marks, right, total: want.length, pass: right === want.length && typed.length === want.length };
}

// A chart: one note a beat, spaces are rests. Times in seconds from the start.
export function chart(text, perMinute, lead = 2) {
  const beat = 60 / perMinute, notes = [];
  for (let at = 0; at < text.length; at++) if (text[at] !== ' ') notes.push({ i: notes.length, at, l: text[at], t: lead + at * beat, hit: null }); // at: its place in the text, rests counted
  return { notes, beat, end: lead + text.length * beat, window: Math.min(0.16, beat * 0.45) };
}
// How good a press was: within 70 ms is exact, within the window counts, outside it does not.
export const judge = (dt, window = 0.16) => (Math.abs(dt) <= Math.min(0.07, window) ? 'exact' : Math.abs(dt) <= window ? 'near' : null);
// Which note a press of `letter` at time t plays: the earliest one still waiting in reach.
export function pick(c, letter, t) {
  for (const n of c.notes) { if (n.hit !== null || n.l !== letter) continue; if (n.t - t > c.window) break; if (t - n.t <= c.window) return n.i; }
  return -1;
}
// Notes whose moment has passed unplayed.
export function lapse(c, t) { let n = 0; for (const x of c.notes) { if (x.t - t > 0) break; if (x.hit === null && t - x.t > c.window) { x.hit = 'missed'; n++; } } return n; }
export function tally(c) {
  let played = 0, exact = 0, run = 0, best = 0;
  for (const n of c.notes) { if (n.hit === 'exact' || n.hit === 'near') { played++; if (n.hit === 'exact') exact++; run++; if (run > best) best = run; } else run = 0; }
  return { total: c.notes.length, played, exact, best, share: c.notes.length ? played / c.notes.length : 0 };
}

// Footing, for a run that ends when you fall. It starts at 1, a clean letter restores a
// little, a letter let go by or a stray press costs a lot, and at 0 you are down. Five
// letters missed in a row fells anyone; one miss in five can be carried indefinitely.
export const FOOT = { exact: 0.06, near: 0.03, missed: -0.2, stray: -0.1, rest: 0.3 };
export const footing = (foot, what) => Math.max(0, Math.min(1, Math.round((foot + (FOOT[what] ?? 0)) * 1e6) / 1e6));
