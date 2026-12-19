// gaze.js — the arithmetic behind the gazing window. Pure functions, no DOM, no
// dependencies: the page imports it, and gaze.selftest.mjs checks it in node.
//
// Coordinates are 0-based offsets into the window string everywhere in this file.
// The page adds the window's start to show positions in the source record.

const CODE = { A: 0, C: 1, G: 2, T: 3 };
const COMP = { A: 'T', C: 'G', G: 'C', T: 'A', N: 'N' };

export const WINDOW_MAX = 64000; // the size Anthropic reports giving Claude

export function clean(text) {
  return text.toUpperCase().replace(/U/g, 'T').replace(/[^ACGTN]/g, m => (/[A-Z]/.test(m) ? 'N' : ''));
}

export function parseFasta(text) {
  const lines = text.split(/\r?\n/);
  if (!lines[0] || lines[0][0] !== '>') throw new Error('not FASTA');
  return { header: lines[0].slice(1).trim(), seq: clean(lines.slice(1).join('')) };
}

export function revcomp(s) {
  let out = '';
  for (let i = s.length - 1; i >= 0; i--) out += COMP[s[i]] || 'N';
  return out;
}

// Six reading frames. A frame's "open stretches" run stop to stop; the ones at least
// minLen long are kept as orfs. stops: e.g. ['TAA','TAG','TGA']. Reverse frames are
// scanned on the forward string by looking for the stops' reverse complements.
export function sixFrames(seq, stops = ['TAA', 'TAG', 'TGA'], minLen = 300) {
  const fwd = new Set(stops), rev = new Set(stops.map(revcomp));
  const frames = [];
  for (const strand of [1, -1]) {
    const set = strand === 1 ? fwd : rev;
    for (let phase = 0; phase < 3; phase++) {
      const stopAt = [];
      for (let i = phase; i + 3 <= seq.length; i += 3) if (set.has(seq.substr(i, 3))) stopAt.push(i);
      const orfs = [];
      let open = phase;
      for (const s of [...stopAt, seq.length]) {
        if (s - open >= minLen) orfs.push({ start: open, end: s });
        open = s + 3;
      }
      frames.push({ strand, phase, label: (strand === 1 ? '+' : '−') + (phase + 1), stops: stopAt, orfs });
    }
  }
  return frames;
}

// GC fraction and GC skew, (G−C)/(G+C), in sliding windows. Prefix sums, O(n).
export function gcTracks(seq, win = 500, step = 50) {
  const n = seq.length, g = new Int32Array(n + 1), c = new Int32Array(n + 1), a = new Int32Array(n + 1), t = new Int32Array(n + 1);
  for (let i = 0; i < n; i++) {
    const ch = seq[i];
    g[i + 1] = g[i] + (ch === 'G'); c[i + 1] = c[i] + (ch === 'C');
    a[i + 1] = a[i] + (ch === 'A'); t[i + 1] = t[i] + (ch === 'T');
  }
  const x = [], gc = [], skew = [];
  const w = Math.min(win, n);
  for (let i = 0; i + w <= n; i += step) {
    const G = g[i + w] - g[i], C = c[i + w] - c[i], A = a[i + w] - a[i], T = t[i + w] - t[i];
    const tot = G + C + A + T;
    x.push(i + w / 2);
    gc.push(tot ? (G + C) / tot : 0);
    skew.push(G + C ? (G - C) / (G + C) : 0);
  }
  return { x, gc, skew };
}

// Period-3 signal: protein-coding DNA repeats its base preferences every three letters.
// For each base, count how often it falls on each codon position in the window; the
// power of that imbalance, over what shuffled letters would give, is the track.
// 1 ≈ noise; coding regions sit well above it.
export function period3(seq, win = 351, step = 30) {
  const n = seq.length, pre = [];
  for (let b = 0; b < 4; b++) pre.push([new Int32Array(n + 1), new Int32Array(n + 1), new Int32Array(n + 1)]);
  for (let i = 0; i < n; i++) {
    const code = CODE[seq[i]];
    for (let b = 0; b < 4; b++) for (let r = 0; r < 3; r++) pre[b][r][i + 1] = pre[b][r][i] + (code === b && i % 3 === r ? 1 : 0);
  }
  const x = [], p = [];
  const w = Math.min(win, n), S3 = Math.sqrt(3) / 2;
  for (let i = 0; i + w <= n; i += step) {
    let power = 0, noise = 0;
    for (let b = 0; b < 4; b++) {
      const c0 = pre[b][0][i + w] - pre[b][0][i], c1 = pre[b][1][i + w] - pre[b][1][i], c2 = pre[b][2][i + w] - pre[b][2][i];
      const re = c0 - 0.5 * c1 - 0.5 * c2, im = S3 * (c1 - c2);
      const tot = c0 + c1 + c2, f = tot / w;
      power += re * re + im * im;
      noise += w * f * (1 - f);
    }
    x.push(i + w / 2);
    p.push(noise > 0 ? power / noise : 0);
  }
  return { x, p };
}

// How often does a letter equal the letter `lag` places on, beyond chance?
// Coding DNA shows excess at 3, 6, 9…; a tandem repeat shows it at its unit length.
export function lagIdentity(seq, maxLag = 120) {
  const n = seq.length, f = [0, 0, 0, 0];
  let valid = 0;
  for (let i = 0; i < n; i++) { const c = CODE[seq[i]]; if (c !== undefined) { f[c]++; valid++; } }
  const expected = valid ? f.reduce((s, v) => s + (v / valid) ** 2, 0) : 0;
  const lags = [], excess = [];
  for (let lag = 1; lag <= Math.min(maxLag, n - 1); lag++) {
    let same = 0, tot = 0;
    for (let i = 0; i + lag < n; i++) {
      const a = seq[i], b = seq[i + lag];
      if (a === 'N' || b === 'N') continue;
      tot++; if (a === b) same++;
    }
    lags.push(lag); excess.push(tot ? same / tot - expected : 0);
  }
  return { lags, excess, expected };
}

// Word length for the dot plot: long enough that about twenty chance matches are
// expected in the whole plot, so a visible line is a repeat and not noise.
export function chooseK(n) {
  return Math.max(6, Math.min(14, Math.ceil(Math.log(Math.max(n * n / 40, 4)) / Math.log(4))));
}

// Self dot plot. Every pair of positions (i < j) that share a k-letter word (fwd), or
// where the word at j is the reverse complement of the word at i (inv). Returned as
// flat [i, j, i, j, …] arrays. Words seen more than maxOcc times are skipped.
export function dotMatches(seq, k = chooseK(seq.length), maxOcc = 40, maxPairs = 300000) {
  const n = seq.length, mask = k < 16 ? (2 ** (2 * k)) - 1 : 0, index = new Map(), codes = new Float64Array(Math.max(n - k + 1, 0)).fill(-1);
  let code = 0, run = 0;
  for (let i = 0; i < n; i++) {
    const c = CODE[seq[i]];
    if (c === undefined) { run = 0; code = 0; continue; }
    code = (code * 4 + c) % (mask + 1); run++;
    if (run >= k) codes[i - k + 1] = code;
  }
  for (let i = 0; i < codes.length; i++) {
    if (codes[i] < 0) continue;
    let list = index.get(codes[i]);
    if (!list) index.set(codes[i], list = []);
    list.push(i);
  }
  const rc = c => { let out = 0; for (let j = 0; j < k; j++) { out = out * 4 + (3 - (c % 4)); c = Math.floor(c / 4); } return out; };
  const fwd = [], inv = [];
  for (const [c, list] of index) {
    if (list.length > maxOcc) continue;
    if (list.length > 1 && fwd.length < maxPairs * 2) for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) fwd.push(list[a], list[b]);
    const r = rc(c);
    if (r < c) continue; // each unordered pair of words once
    const other = index.get(r);
    if (!other || other.length > maxOcc || inv.length >= maxPairs * 2) continue;
    for (const i of list) for (const j of other) if (r !== c || i < j) inv.push(Math.min(i, j), Math.max(i, j));
  }
  return { k, fwd, inv };
}

const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'; // TCAG order, standard code
const TCAG = { T: 0, C: 1, A: 2, G: 3 };
export function translate(seq, offset = 0) {
  let out = '';
  for (let i = offset; i + 3 <= seq.length; i += 3) {
    const a = TCAG[seq[i]], b = TCAG[seq[i + 1]], c = TCAG[seq[i + 2]];
    out += a === undefined || b === undefined || c === undefined ? 'X' : AA[a * 16 + b * 4 + c];
  }
  return out;
}

// NCBI's 5-column feature table. Coordinates are 1-based, relative to the fetched slice;
// start > end means the minus strand; < and > mark features cut off by the slice.
// parseFeatureRows returns every feature as written: parts counts its intervals (a joined
// or frameshifted gene has more than one) and partial says whether an end was cut off.
export function parseFeatureRows(text) {
  const feats = [];
  let cur = null;
  for (const line of text.split(/\r?\n/)) {
    if (!line || line[0] === '>') continue;
    const cols = line.split('\t');
    if (cols[0] !== '') {
      const a = parseInt(cols[0].replace(/[<>]/g, ''), 10), b = parseInt(cols[1].replace(/[<>]/g, ''), 10);
      if (Number.isNaN(a) || Number.isNaN(b)) continue;
      const cut = /[<>]/.test(cols[0] + cols[1]);
      if (cols[2]) { cur = { type: cols[2], strand: a <= b ? 1 : -1, start: Math.min(a, b) - 1, end: Math.max(a, b), parts: 1, partial: cut, q: {} }; feats.push(cur); }
      else if (cur) { cur.start = Math.min(cur.start, Math.min(a, b) - 1); cur.end = Math.max(cur.end, Math.max(a, b)); cur.parts++; cur.partial = cur.partial || cut; }
    } else if (cur && cols[3]) {
      if (!(cols[3] in cur.q)) cur.q[cols[3]] = cols[4] || '';
    }
  }
  return feats;
}

const KEEP = new Set(['CDS', 'tRNA', 'rRNA', 'ncRNA', 'tmRNA', 'misc_RNA', 'repeat_region', 'mobile_element']);
export function parseFeatureTable(text) {
  const feats = parseFeatureRows(text);
  // one row per locus: keep CDS / RNA features (they carry the product), fall back to bare genes
  const named = feats.filter(f => KEEP.has(f.type));
  const covered = new Set(named.map(f => f.start + ':' + f.end));
  const genes = feats.filter(f => f.type === 'gene');
  const nameAt = new Map(genes.map(g => [g.start + ':' + g.end, g.q.gene || g.q.locus_tag || '']));
  const out = [...named, ...genes.filter(g => !covered.has(g.start + ':' + g.end))];
  for (const f of out) f.name = f.q.gene || nameAt.get(f.start + ':' + f.end) || f.q.locus_tag || f.q.product || f.type;
  return out.sort((x, y) => x.start - y.start);
}

// Which of sixFrames' rows a gene occupies in a snippet that starts at snippetStart
// (all three in the record's 0-based coordinates). A forward gene's codons start at
// gene.start, start+3, …; a reverse gene's codons end at gene.end, end-3, ….
export function frameIndex(gene, snippetStart) {
  const anchor = gene.strand === 1 ? gene.start : gene.end;
  return (gene.strand === 1 ? 0 : 3) + (((anchor - snippetStart) % 3) + 3) % 3;
}

// Open stretches that no annotated feature overlaps by more than `overlap` of their length.
export function unannotatedOrfs(frames, feats, overlap = 0.2) {
  const out = [];
  for (const fr of frames) for (const o of fr.orfs) {
    let cov = 0;
    for (const f of feats) cov = Math.max(cov, Math.min(o.end, f.end) - Math.max(o.start, f.start));
    if (cov < (o.end - o.start) * overlap) out.push({ ...o, label: fr.label });
  }
  return out.sort((a, b) => (b.end - b.start) - (a.end - a.start));
}
