// slides-text.mjs — a deck's slides as plain text, for its chatbot context (each deck's build-context.mjs).
// Reads the deck's index.html source: every slide object starts "ch: '…', t: '…',".
export const unq = (s) => s.replace(/\\'/g, "'");
export const htmlText = (html) => html
  .replace(/<sup>(.*?)<\/sup>/g, '^($1)').replace(/<sub>(.*?)<\/sub>/g, '_$1')
  .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/g, '\n## $1\n')
  .replace(/<(p|li|div|blockquote|pre)[^>]*>/g, '\n').replace(/<br\s*\/?>/g, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

/** Lines describing every slide: title, chapter, caption, prediction with its answer, task, notes. */
export function slidesText(deck) {
  const out = [];
  const starts = [...deck.matchAll(/\n\s*ch: '((?:[^'\\]|\\.)*)', t: '((?:[^'\\]|\\.)*)',/g)];
  starts.forEach((m, i) => {
    const block = deck.slice(m.index, starts[i + 1]?.index ?? deck.indexOf('\n];', m.index));
    const field = (name) => { const r = block.match(new RegExp(`\\n\\s*${name}: '((?:[^'\\\\]|\\\\.)*)'`)); return r ? unq(r[1]) : null; };
    out.push('');
    out.push(`### Slide ${i + 1}: ${unq(m[2])}  (chapter: ${unq(m[1])})`);
    const cap = field('cap'); if (cap) out.push(`Caption: ${cap}`);
    const pred = block.match(/pred: \{ q: '((?:[^'\\]|\\.)*)', opts: \[(.*?)\], a: (\d+), why: '((?:[^'\\]|\\.)*)' \}/);
    if (pred) {
      const opts = [...pred[2].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((o) => unq(o[1]));
      out.push(`Prediction asked: ${unq(pred[1])} Options: ${opts.join(' / ')}. Answer: ${opts[+pred[3]]}. ${unq(pred[4])}`);
    }
    const doo = field('do'); if (doo) out.push(`Task: ${doo}`);
    const notes = block.match(/notes: `([\s\S]*?)`,/);
    if (notes) out.push('Notes:\n' + htmlText(notes[1]));
  });
  return { lines: out, count: starts.length };
}
