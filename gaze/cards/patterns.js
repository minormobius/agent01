// patterns.js — the patterns worth knowing by sight, and what to say about each.
//
// A FAMILY is one way of drawing a stretch (rows of letters, six reading frames, …); its
// patterns are the things that picture can show, and a review asks which one this is. Every
// example in deck.json was kept only because its pattern's arithmetic check in criteria.js
// passed on its letters, and the page runs the same check again to state the numbers on the
// back of the card. Text here is what the page says; keep it to what those checks establish.
const pct = x => Math.round(x * 100);
const num = n => Math.round(n).toLocaleString('en-US');
const strand = d => (d > 0 ? 'forward' : 'reverse');
const ORD = ['first', 'second', 'third'];

export const FAMILIES = [
  {
    id: 'rows', name: 'Rows of letters', ask: 'What do the rows show?',
    how: 'The stretch is written left to right in rows, one square a letter. Anything that comes back every <i>n</i> letters stands in a column when a row is <i>n</i> letters wide.',
    key: 'letters',
  },
  {
    id: 'cuts', name: 'One stretch, cut three ways', ask: 'Which cut is a gene being read?',
    how: 'The same 600 letters cut into triplets, starting on the first, second or third letter. Each square is a triplet, coloured by the amino acid it would stand for. <b>Cream squares are stops</b> (TAA, TAG, TGA).',
    key: 'codons',
  },
  {
    id: 'frames', name: 'Six reading frames', ask: 'What does the map show?',
    how: '4,500 letters. Three rows cut the strand as written into triplets (blue), three cut the opposite strand (orange). <b>A tick is a stop; a bar is 300 letters or more without one.</b>',
    key: 'strands',
  },
  {
    id: 'gc60', name: 'Rows of sixty, G and C lit', ask: 'What do the columns show?',
    how: 'One square a letter, pale for G or C and dark for A or T, sixty to a row. Sixty is a multiple of three, so the first, second and third letter of every triplet each keep to their own columns. All of these come from genomes that are more than 60% G and C.',
    key: 'gc',
  },
  {
    id: 'chaos', name: 'The chaos game', ask: 'What is this genome made of?',
    how: '20,000 letters cut into five-letter words. Each of the 1,024 possible words owns one cell of the square, and a cell is brighter the more often its word occurs. The first letter picks a quarter (A bottom left, C top left, G top right, T bottom right), the next letter a quarter of that quarter, and so on.',
    key: 'count',
  },
  {
    id: 'letters', name: 'Ninety letters', ask: 'What are these letters?',
    how: 'No picture. About ninety letters, as the model in the paper saw them. Three things a practised eye can pick out.',
    key: null,
  },
];

export const PATTERNS = {
  // ------------------------------------------------------------------ rows of letters
  stripes: {
    family: 'rows', name: 'Stripes', pick: 'Stripes',
    what: 'Vertical bands running the full height. Inside a band every row carries the same letters; between bands the rows differ.',
    why: 'A short sequence is repeated at a fixed spacing, and the rows are exactly one spacing wide, so each copy lands under the one before. In bacteria and archaea the usual cause is a <b>CRISPR array</b>: identical repeats separated by spacers of equal length, each spacer a piece of a virus or plasmid the cell\'s ancestors survived.',
    matters: 'An array is a cell\'s record of past infections, and the genes of its defence system usually sit beside it. Regular stripes where nothing is annotated are worth a mark.',
    fact: (c, f) => `Drawn ${c.view.w} letters a row. <b>${pct(f.match)}%</b> of letters match the letter above; unrelated letters with this make-up would match ${pct(f.chance)}%. The repeat comes back ${f.copies} times.`,
  },
  slant: {
    family: 'rows', name: 'Slanted stripes', pick: 'Slanted stripes',
    what: 'Bands that lean, sliding one square sideways with every row.',
    why: 'The repeat is there, but the rows are one letter too wide or too narrow, so each copy lands beside the one above instead of under it. Rows too narrow lean the bands to the right going down; too wide, to the left.',
    matters: 'A slant is a repeat seen at the wrong width, and the lean tells you the correction: one square a row means one letter out. Two letters out, the lean is much harder to see, which is why the width is worth sweeping. The loom\'s <i>Fit rows to the strongest repeat</i> does it for you.',
    fact: (c, f) => `Drawn ${c.view.w} letters a row, where ${pct(f.match)}% of letters match the letter above. The repeat is every <b>${c.ans.unit}</b>: at that width ${pct(f.right)}% match.`,
  },
  staggered: {
    family: 'rows', name: 'Wandering stripes', pick: 'Stripes that wander',
    what: 'Bands that weave: a few squares left on one row, a few right on the next. Never straight, and never leaning one way for long.',
    why: 'The repeat is copied exactly, but the spacers between copies differ in length by a few letters, so no single row width lines every copy up. Each row lands the repeat a little to one side of the row above. Many CRISPR arrays are like this.',
    matters: 'Counting letters that match the letter above barely notices these, so a search that only tries row widths passes over them. Your eye does not.',
    fact: (c, f) => `A repeat of at least ${f.word} letters comes back <b>${f.copies} times</b>, between ${f.lo} and ${f.hi} letters apart. Drawn ${c.view.w} a row, only ${pct(f.match)}% of letters match the letter above (unrelated letters: ${pct(f.chance)}%). Let each row slide up to six squares and ${pct(f.slid)}% match.`,
  },
  static: {
    family: 'rows', name: 'Static', pick: 'Static: nothing lines up',
    what: 'No columns, no lean and no weave. The squares look shuffled.',
    why: 'Most DNA has no short repeat at a fixed spacing. Genes, RNA genes and the gaps between them all look like this as rows of letters, at this width and at every other.',
    matters: 'This is what nothing looks like, and a pattern only means something against it. It also says only that <i>this picture</i> is empty: cut the same letters into triplets and a gene may appear.',
    fact: (c, f) => `Drawn ${c.view.w} letters a row, ${pct(f.here)}% of letters match the letter above. The best of every width from 20 to 90 is ${f.best}, and even there only <b>${pct(f.match)}%</b> match. Unrelated letters with this make-up would match ${pct(f.chance)}%.`,
  },
  // ------------------------------------------------------------------ three cuts
  'clean-cut': {
    family: 'cuts', name: 'One clean cut', pick: null,
    what: 'One strip has no cream square. The other two are dotted with them.',
    why: 'Three of the 64 triplets are stops, so in letters nobody is reading a stop turns up about every 21 triplets. Two hundred in a row without one would happen by luck about once in 15,000 tries. The clean strip is how the cell reads this stretch: a gene\'s reading frame.',
    matters: 'This is the oldest way to find a gene and the first thing to check in any window. A long open cut where no gene is annotated is a lead.',
    fact: (c, f) => `Cut ${c.ans.cut + 1} runs ${Math.floor((c.seq.length - c.ans.cut) / 3)} triplets without a stop; the other two cuts hit ${f.stops.filter((_, i) => i !== c.ans.cut).join(' and ')}. NCBI annotates this as part of <b>${c.ans.gene}</b>.`,
  },
  'no-clean-cut': {
    family: 'cuts', name: 'No clean cut', pick: null,
    what: 'Cream squares in all three strips.',
    why: 'Nothing on this strand is being read in threes here. Either the stretch does its work as RNA or as a repeat, or the gene runs on the opposite strand, which is why the six-frame map draws both.',
    matters: 'It rules protein out on one strand, no more. Check the other strand, then ask what else the stretch could be.',
    fact: (c, f) => `The three cuts hit ${f.stops.join(', ')} stops in 600 letters. NCBI annotates this as <b>${c.ans.what}</b>.`,
  },
  // ------------------------------------------------------------------ six reading frames
  'one-strand': {
    family: 'frames', name: 'One strand', pick: 'Every bar on one strand',
    what: 'Long bars end to end in one colour only, hopping between that strand\'s three rows. The other strand has ticks and no bars.',
    why: 'Neighbouring genes in bacteria often point the same way and are copied into one message, an operon. Each gene keeps its own reading frame, so the bar changes row where one gene hands over to the next.',
    matters: 'Genes that travel together usually work together. For a gene nobody can name, its neighbours on the same strand are the best clue there is.',
    fact: (c, f) => `Bars cover <b>${pct(f.cover[c.ans.strand])}%</b> of the ${strand(c.ans.strand)} strand and ${pct(f.cover[-c.ans.strand])}% of the other. NCBI annotates ${c.ans.genes.length} genes here, all on the ${strand(c.ans.strand)} strand.`,
  },
  'strand-switch': {
    family: 'frames', name: 'Strand switch', pick: 'Bars change strand part way',
    what: 'Bars in one colour on the left and the other colour on the right, with a clear point between.',
    why: 'Two groups of genes meet, reading in opposite directions. Either they set off back to back from a shared stretch of controls, or they run toward each other and end tail to tail.',
    matters: 'The meeting point is where to look for what is not a gene: switches and start signals if the groups diverge, stop signals if they converge.',
    fact: (c, f) => { const [a, b] = c.ans.strands; return `Left of letter ${num(c.ans.at)} the bars are on the ${strand(a)} strand, right of it on the ${strand(b)}. The two groups <b>${a < 0 ? 'set off back to back' : 'run toward each other'}</b>.`; },
  },
  'no-long-bars': {
    family: 'frames', name: 'No long bars', pick: 'No long bars anywhere',
    what: 'Ticks in all six rows and no bar, or only a short one.',
    why: 'Nothing in these 4,500 letters is read as protein. Here it is ribosomal RNA: copied into RNA that works as RNA, so stops fall wherever chance puts them.',
    matters: 'Most of a bacterial genome is genes, so a gap this long is unusual. It is RNA, a dead region or something stranger: either way a place to look.',
    fact: (c, f) => `The longest stretch without a stop is ${num(f.longest)} letters, in any of the six readings. NCBI annotates <b>${c.ans.what}</b> here${c.ans.rna?.length ? ` (${c.ans.rna.map(r => r.n).join(', ')})` : ''}.`,
  },
  'broken-row': {
    family: 'frames', name: 'A row broken by one word', pick: 'One row nearly open, cut by a few ticks',
    what: 'One row has far fewer ticks than the other five, and its bars are cut short by a handful of them.',
    why: 'This organism reads one of the three stop triplets as an amino acid. It is the minimal cell JCVI-syn3A, built from a mycoplasma, where <b>TGA means tryptophan</b>. Every tick inside the gene\'s row is a TGA; take TGA off the list of stops and the row is one bar.',
    matters: 'When every gene in a window seems broken by the same word, doubt the rules before the genes. Of the 270 Claude Conjectures, 44 are filed under genetic codes.',
    fact: (c, f) => `Inside the annotated gene its row has <b>${f.stops} stops, every one TGA</b>. The second map is the same stretch with TGA no longer counted as a stop.`,
  },
  'bars-everywhere': {
    family: 'frames', name: 'Bars everywhere', pick: 'Long bars in nearly every row',
    what: 'Long bars in five or six rows at once, lying over one another.',
    why: 'The three stop triplets are made mostly of A and T. In a genome rich in G and C they are rare by chance alone, so readings nobody uses stay open for hundreds of letters. At any one place, at most one of the bars is the gene.',
    matters: 'Open does not mean read. In a genome like this the open-stretch test finds too much, and you need a second sign, such as the lit third column, to pick the real reading.',
    fact: (c, f) => `<b>${f.rows} of the 6 rows</b> hold a bar of 600 letters or more. NCBI annotates ${c.ans.genes.length} gene${c.ans.genes.length === 1 ? '' : 's'} here: the strips above the map show which bars they are.`,
  },
  // ------------------------------------------------------------------ rows of sixty, G+C
  'codon-stripes': {
    family: 'gc60', name: 'Every third column lit', pick: 'Every third column lit, top to bottom',
    what: 'Thin pale stripes on every third column, unbroken from top to bottom.',
    why: 'This is a gene, and the pale columns are the third letter of each triplet. The first two letters decide the amino acid, so the protein holds them still. The third is nearly free, and in a genome drifting toward G and C that is where the G and C pile up.',
    matters: 'It is a gene seen without hunting for a start or a stop, and the lit column tells you the reading frame. It is also the second sign you need when bars are everywhere.',
    fact: (c, f) => `Taking every third column together, G and C make up ${f.gc.map(pct).join('%, ')}% of the three sets. The lit set is <b>${pct(f.gc[f.col])}%</b>: the third letter of each triplet of <b>${c.ans.gene}</b>, on the ${strand(c.ans.strand)} strand.`,
  },
  'stripe-jump': {
    family: 'gc60', name: 'The stripes jump', pick: 'Stripes that shift over part way down',
    what: 'Pale stripes on every third column that step sideways by one column part way down.',
    why: 'One gene ends and the next begins in a different reading frame, or on the other strand. The free third letter now falls one column over.',
    matters: 'The step is a gene boundary, placed to within a row or two with no annotation at all. A step in the middle of what is annotated as a single gene is worth a mark.',
    fact: (c, f) => `Up to letter ${num(c.ans.at)} the lit column is the ${ORD[f.cols[0]]} of every three (${pct(f.left[f.cols[0]])}% G and C); after it, the ${ORD[f.cols[1]]} (${pct(f.right[f.cols[1]])}%). That is where NCBI puts the boundary between <b>${c.ans.genes[0]}</b> and <b>${c.ans.genes[1]}</b>. The line marks the row.`,
  },
  'no-stripes': {
    family: 'gc60', name: 'No stripes', pick: 'No stripes: an even speckle',
    what: 'Pale and dark squares mixed evenly. No column is brighter than its neighbours.',
    why: 'Nothing here is read in threes, so no position is freer than another. This is a ribosomal RNA gene.',
    matters: 'In a genome where every gene is striped, a patch without stripes is not a protein-coding gene, whatever its open stretches say.',
    fact: (c, f) => `Taking every third column together, G and C make up ${f.gc.map(pct).join('%, ')}% of the three sets: level. NCBI annotates this as <b>${c.ans.what}</b>.`,
  },
  // ------------------------------------------------------------------ chaos game
  'at-rich': {
    family: 'chaos', name: 'Bright along the bottom', pick: 'Rich in A and T',
    what: 'The bottom edge is bright and the square fades toward the top.',
    why: 'Words made of A and T sit along the bottom edge, words made of C and G along the top. This genome uses A and T much more than C and G, so its common words crowd the bottom.',
    matters: 'Make-up is a genome\'s accent, and the first thing to judge in a window when nobody tells you the organism. A patch whose accent differs from its surroundings may have arrived from somewhere else.',
    fact: (c, f) => `These 20,000 letters are <b>${pct(f.gc)}% G and C</b>.`,
  },
  'gc-rich': {
    family: 'chaos', name: 'Bright along the top', pick: 'Rich in G and C',
    what: 'The top edge is bright and the square fades toward the bottom.',
    why: 'Words made of C and G sit along the top edge. This genome uses them much more than A and T.',
    matters: 'In a genome like this, stops are rare by chance, open stretches are everywhere, and genes show as a lit third column. Knowing the accent tells you which other pictures to trust.',
    fact: (c, f) => `These 20,000 letters are <b>${pct(f.gc)}% G and C</b>.`,
  },
  balanced: {
    family: 'chaos', name: 'No edge favoured', pick: 'Balanced',
    what: 'Neither the top nor the bottom is brighter. What is left is texture: some words common, some rare.',
    why: 'The four letters are used about equally, so no edge wins. The texture is the genome\'s own preference among words of the same make-up.',
    matters: 'That texture differs from one genome to the next even when the make-up is the same. It is how fragments of mixed DNA from soil or sea water are sorted back into the genomes they came from.',
    fact: (c, f) => `These 20,000 letters are <b>${pct(f.gc)}% G and C</b>.`,
  },
  // ------------------------------------------------------------------ letters
  trna: {
    family: 'letters', name: 'A transfer RNA', pick: 'A transfer RNA',
    what: 'Look for <b>GTTCGA</b> or <b>GTTCAA</b>. Fifteen to eighteen letters after it the gene ends, and the gene\'s first seven letters pair with seven at that end read backwards (A with T, G with C, and G with T is allowed).',
    why: 'A transfer RNA folds into a cloverleaf. Its two ends pair to make the stem that carries the amino acid, and GTTCRA is the start of the last loop, nearly the same in every transfer RNA.',
    matters: 'Transfer RNA genes are landmarks. Foreign DNA often inserts beside one, and an organism that reads a triplet differently has to carry a transfer RNA that does it.',
    fact: (c, f) => `<b>${c.ans.what}</b>, ${c.ans.f[1] - c.ans.f[0]} letters (underlined). ${c.seq.substr(f.arm, 6)} is marked, and ${f.stem.length} of its first 7 letters pair with the end.`,
  },
  'gene-start': {
    family: 'letters', name: 'A gene\'s start', pick: 'The start of a gene',
    what: 'Look for <b>AGGAG</b> or <b>GGAGG</b>, then four to ten letters, then <b>ATG</b> (sometimes GTG or TTG), and no stop in the triplets that follow.',
    why: 'The ribosome carries an RNA whose tail pairs with AGGAGG. That pairing seats it on the message with the start triplet a few letters downstream.',
    matters: 'Choosing the wrong start among several candidates is one of the commonest annotation mistakes. A ribosome site at the right distance is evidence. Not every gene has one, and some groups of bacteria rarely use it.',
    fact: (c, f) => `Ribosome site ${c.seq.slice(c.ans.sd[0], c.ans.sd[1])}, then ${f.gap} letters, then the start ${c.seq.substr(c.ans.start, 3)}. This is the start of <b>${c.ans.gene}</b>; the triplets after it are spaced out.`,
  },
  'gene-inside': {
    family: 'letters', name: 'Inside a gene', pick: 'The inside of a gene',
    what: 'Neither tell is here. One of the three cuts has no stop, and that is all.',
    why: 'This is the middle of a gene: triplet after triplet with no punctuation. Ninety letters are too few to be sure, since a cut nobody reads gets through thirty triplets without a stop about one time in four.',
    matters: 'Most letters look like this. Knowing it is knowing when letters alone are not enough and you need the wider window.',
    fact: (c, f) => `Cut ${c.ans.cut + 1} has no stop; the others have ${f.stops.filter((_, i) => i !== c.ans.cut).join(' and ')}. NCBI annotates this as part of <b>${c.ans.gene}</b>. The gene's triplets are spaced out.`,
  },
};

// The choices a review offers: one per pattern in the family, except the three cuts, where
// the answer is which cut.
export function choices(family) {
  if (family === 'cuts') return [...[0, 1, 2].map(k => ({ label: `Cut ${k + 1}`, p: 'clean-cut', cut: k })), { label: 'None of them', p: 'no-clean-cut' }];
  return Object.entries(PATTERNS).filter(([, p]) => p.family === family).map(([id, p]) => ({ label: p.pick, p: id }));
}
export const isRight = (choice, card) => choice.p === card.p && (choice.cut === undefined || choice.cut === card.ans.cut);

// How the loom should be set to show a card as the card shows it (null: the loom has no such
// picture), and the same stretch in the window, widened to at least 2,000 letters.
export function loomView(card) {
  const fam = PATTERNS[card.p].family;
  if (fam === 'rows') return { k: 1, lay: 'rows', w: card.p === 'slant' ? card.ans.unit : card.view.w, as: 'identity' };
  if (fam === 'gc60') return { k: 1, lay: 'rows', w: 60, as: 'gc' };
  if (fam === 'cuts') return { k: 3, ph: card.ans.cut || 0, lay: 'rows', w: 50, as: 'codon' };
  if (fam === 'chaos') return { k: 5, lay: 'cgr' };
  return null;
}
export function loomHref(card, base = '../loom/') {
  const v = loomView(card);
  return v ? `${base}#acc=${card.acc}&start=${card.start}&len=${card.len}${Object.entries(v).map(([k, x]) => `&${k}=${x}`).join('')}${card.rc ? '&rc=1' : ''}` : null;
}
export function windowHref(card, base = '../window/') {
  const len = Math.max(2000, card.len), start = Math.max(1, card.start - Math.floor((len - card.len) / 2));
  return `${base}#acc=${card.acc}&start=${start}&len=${len}`;
}
