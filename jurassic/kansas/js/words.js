// Small text builders shared by tools/bake.mjs and js/page.js.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const READ = { full: 'Read in full.', part: 'Read in part.', abstract: 'Abstract or record only.', via: 'Not seen; known through later work.' };
export const TOPICS = { ptera: 'Pteranodon and its kin', mosa: 'mosasaurs', shark: 'sharks', fish: 'bony fish', bird: 'toothed birds', plesio: 'plesiosaurs', turtle: 'turtles', shell: 'shells, squid and sea lilies', sea: 'the sea and the chalk', food: 'who ate whom', history: 'the people who dug' };
export const fossilText = (f, cite) => `<h3>${f.who} <small>${f.no}</small></h3><p>${f.text} ${cite(f.src)}</p>${f.held || f.where ? `<p class="where">${[f.where && (f.year ? `${f.where}, ${f.year}` : f.where), f.held && 'kept at the ' + f.held].filter(Boolean).join('; ').replace('the University', 'the University').replace(/^kept/, 'Kept')}.</p>` : ''}`;
const s = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/** What a Tylosaurus of this length is, in words. */
export function sizeWords(L) {
  const skull = L / 7.1, kg = 6200 * (L / 12) ** 3, near = [[2.1, 'The size of the youngest one known, FHSM VP-14845. It has no ram on its snout yet.'], [8.0, 'About the size of FHSM VP-3, the one on most museum postcards, with a skull of 1.13 m.'], [12.1, 'The size of Bunker, KUVP 5033, the biggest one known.']].find(([l]) => Math.abs(l - L) < .35);
  const rank = [[2.6, 'a Squalicorax'], [5, 'a Xiphactinus'], [6, 'the biggest sharks here'], [11, 'a Styxosaurus']].filter(([l]) => L > l).pop();
  return { top: `${L.toFixed(1)} m long, with a skull of about ${skull < 1 ? Math.round(skull * 100) + ' cm' : skull.toFixed(1) + ' m'}`, kg, say: near ? near[1] : rank ? `It is now longer than ${rank[1]}.` : 'Nearly everything here with teeth is longer.' };
}
/** How long this much chalk took to settle. mm of rock; 0.036 mm a year (Hattin 1982). */
export function buryWords(mm) { const y = mm / .036, n = y < 1000 ? Math.round(y / 10) * 10 : Math.round(y / 100) * 100; return { years: n, text: n.toLocaleString('en-US') + ' years' }; }
void s;
