// card.js — the club's link card, as an SVG string. Pure: the worker turns it
// into a PNG (resvg), the selftest checks it, and nothing here touches the network.
//
// It draws only what is public: the club's name and how many are on its list,
// and, if the host has chosen to publish it (the `listing` record), the book and
// its schedule. A note link adds the one chapter its sharer put in the URL. No
// note's words, nobody's progress.
import { chapterName, rangeName, milestones, expectedChapter, schedulePoint, sectionEnd } from './club.js';

export const W = 1200, H = 630;
const X0 = 80, X1 = 1120, ROAD = 392;
const C = { bg: '#faf8f3', paper: '#ffffff', text: '#1d1b18', muted: '#77716a', rule: '#dcd6cc', ink: '#7a3e1d', inkSoft: '#e8d6c8', today: '#2b6cb0' };
export const SERIF = 'Crimson Text', MONO = 'JetBrains Mono';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** "Dec 11" from YYYY-MM-DD, read as a calendar date (no time zone can move it). */
export const shortDate = (d) => { const [, m, day] = d.split('-').map(Number); return `${MON[m - 1]} ${day}`; };
const longDate = (d) => `${DOW[new Date(d + 'T12:00:00Z').getUTCDay()]}, ${shortDate(d)}`;

/** "N3" for Nightside 3, "ch 3" in a plain book: a station's label has little room. */
export function stationName(book, n) {
  const l = book?.chapterLabels?.[n - 1];
  const m = l && /^(\S)\S*.*?\s(\d+)$/.exec(l);
  return m ? `${m[1].toUpperCase()}${m[2]}` : `ch ${n}`;
}

/** The book's parts as [{ name, start, end }], from chapterLabels ("Nightside 1" …). */
export function parts(book) {
  const out = [];
  (book?.chapterLabels || []).forEach((l, i) => {
    const name = String(l).replace(/\s*\d+$/, '');
    if (out.at(-1)?.name === name) out.at(-1).end = i + 1; else out.push({ name, start: i + 1, end: i + 1 });
  });
  return out.length > 1 || (out[0] && out[0].name && out[0].name !== 'chapter') ? out : [];
}

// No text measurement without a font engine, so widths are estimated: generous
// for the serif, exact for the monospace (0.6 em a glyph).
const serifWidth = (s, size) => [...s].reduce((w, ch) => w + (/[A-Z]/.test(ch) ? 0.64 : /[ilj.,'’ ]/.test(ch) ? 0.28 : 0.47), 0) * size;
/** Up to `lines` lines that fit `width`, shrinking the type first. */
export function fitTitle(text, width, { size = 68, min = 44, lines = 2 } = {}) {
  for (let s = size; ; s -= 4) {
    const words = String(text).split(/\s+/).filter(Boolean), out = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (line && serifWidth(t, s) > width) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    if (out.length <= lines && out.every((l) => serifWidth(l, s) <= width)) return { size: s, lines: out };
    if (s <= min) {
      const cut = out.slice(0, lines);
      if (out.length > lines) cut[lines - 1] = cut[lines - 1].replace(/\s*\S*$/, '') + '…';
      return { size: s, lines: cut };
    }
  }
}

/**
 * Everything the card says, decided before anything is drawn.
 * { name, readers, book|null, today: YYYY-MM-DD, c: chapter from a note link|null }
 */
export function cardModel({ name, readers = 0, book = null, today, c = null }) {
  const m = { name, readers, today, book: null, c: null };
  if (!book) { if (Number.isInteger(c) && c > 0) m.c = { label: `chapter ${c}` }; return m; }
  const stretches = milestones(book);
  const { next } = schedulePoint(book.schedule, today);
  const nextStretch = next && stretches.find((s) => s.end === next.chapter);
  const last = stretches.filter((s) => s.by).at(-1);
  m.book = {
    title: book.title, author: book.author || '', chapters: book.chapters,
    parts: parts(book),
    stations: stretches.filter((s) => s.by).map((s) => ({ chapter: s.end, by: s.by, date: shortDate(s.by), name: stationName(book, s.end), due: s.by < today })),
    todayAt: expectedChapter(book, today),
    next: nextStretch ? `Next: ${rangeName(book, nextStretch.start, nextStretch.end)}, by ${longDate(nextStretch.by)}`
      : last && last.by < today ? `Finished ${longDate(last.by)}` : '',
  };
  if (Number.isInteger(c) && c > 0) {
    const end = Math.min(book.chapters, sectionEnd(book, Math.min(c, book.chapters)));
    m.c = { chapter: end, label: chapterName(book, end) };
  }
  return m;
}

const lock = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M3 7V5a5 5 0 0 1 10 0v2" fill="none" stroke="${fill}" stroke-width="2"/><rect x="1" y="7" width="14" height="10" rx="2" fill="${fill}"/></g>`;

/** The card, as SVG. Fonts are named, never embedded: the renderer supplies them. */
export function cardSvg(m) {
  const at = (ch) => X0 + (X1 - X0) * Math.max(0, Math.min(1, ch / (m.book?.chapters || 1)));
  const out = [];
  out.push(`<rect width="${W}" height="${H}" fill="${C.bg}"/>`, `<rect x="0" y="0" width="${W}" height="10" fill="${C.ink}"/>`);
  const kicker = `${m.name} · a book club on Bluesky`.toUpperCase();
  out.push(`<text x="${X0}" y="74" font-family="${MONO}" font-size="19" letter-spacing="2" fill="${C.ink}">${esc(kicker)}</text>`);
  const foot = `${m.readers ? `${m.readers} reader${m.readers === 1 ? '' : 's'} · ` : ''}club.mino.mobi`;
  out.push(`<text x="${X1}" y="${H - 44}" text-anchor="end" font-family="${MONO}" font-size="19" fill="${C.muted}">${esc(foot)}</text>`);

  if (!m.book) {
    const t = fitTitle(m.name, X1 - X0, { size: 84 });
    t.lines.forEach((l, i) => out.push(`<text x="${X0}" y="${190 + i * t.size * 1.05}" font-family="${SERIF}" font-weight="bold" font-size="${t.size}" fill="${C.text}">${esc(l)}</text>`));
    const y = 190 + t.lines.length * t.size * 1.05;
    out.push(`<text x="${X0}" y="${y + 10}" font-family="${SERIF}" font-style="italic" font-size="36" fill="${C.muted}">Read to a shared schedule. Each stretch’s discussion</text>`);
    out.push(`<text x="${X0}" y="${y + 56}" font-family="${SERIF}" font-style="italic" font-size="36" fill="${C.muted}">opens once you’ve read it.</text>`);
    if (m.c) {
      out.push(lock(X0, H - 74, 1.5, C.ink));
      out.push(`<text x="${X0 + 36}" y="${H - 50}" font-family="${SERIF}" font-weight="bold" font-size="32" fill="${C.ink}">A note with spoilers through ${esc(m.c.label)}</text>`);
    }
    return wrap(out);
  }

  const b = m.book;
  const t = fitTitle(b.title, X1 - X0);
  let y = 150;
  t.lines.forEach((l, i) => out.push(`<text x="${X0}" y="${y + i * t.size * 1.02}" font-family="${SERIF}" font-weight="bold" font-size="${t.size}" fill="${C.text}">${esc(l)}</text>`));
  y += (t.lines.length - 1) * t.size * 1.02;
  if (b.author) out.push(`<text x="${X0}" y="${y + 46}" font-family="${SERIF}" font-style="italic" font-size="36" fill="${C.muted}">${esc(b.author)}</text>`);

  // parts over their stretch of the road
  for (const p of b.parts) {
    const x = at(p.start - 1);
    out.push(`<line x1="${x}" y1="${ROAD - 82}" x2="${x}" y2="${ROAD - 14}" stroke="${C.rule}" stroke-width="2"/>`);
    out.push(`<text x="${x + 8}" y="${ROAD - 66}" font-family="${MONO}" font-size="16" letter-spacing="1.5" fill="${C.muted}">${esc(p.name.toUpperCase())}</text>`);
  }
  // the road: what was due is inked, what is ahead is a rule
  out.push(`<line x1="${X0}" y1="${ROAD}" x2="${X1}" y2="${ROAD}" stroke="${C.rule}" stroke-width="12" stroke-linecap="round"/>`);
  const doneTo = Math.max(0, ...b.stations.filter((s) => s.due).map((s) => s.chapter));
  if (doneTo) out.push(`<line x1="${X0}" y1="${ROAD}" x2="${at(doneTo)}" y2="${ROAD}" stroke="${C.inkSoft}" stroke-width="12" stroke-linecap="round"/>`);
  // a note link: the stretch its spoilers reach, hatched, with a lock
  if (m.c) {
    const x2 = at(m.c.chapter);
    out.push(`<defs><pattern id="h" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="${C.ink}"/></pattern></defs>`);
    out.push(`<rect x="${X0}" y="${ROAD - 6}" width="${x2 - X0}" height="12" rx="6" fill="url(#h)" opacity=".85"/>`);
  }
  // stations, labels alternating rows so close deadlines never collide
  b.stations.forEach((s, i) => {
    const x = at(s.chapter), row = i % 2 ? 66 : 40;
    out.push(`<circle cx="${x}" cy="${ROAD}" r="9" fill="${s.due ? C.ink : C.paper}" stroke="${C.ink}" stroke-width="3"/>`);
    if (row > 40) out.push(`<line x1="${x}" y1="${ROAD + 12}" x2="${x}" y2="${ROAD + row - 20}" stroke="${C.rule}" stroke-width="2"/>`);
    out.push(`<text x="${x}" y="${ROAD + row}" text-anchor="middle" font-family="${MONO}" font-size="17" fill="${s.due ? C.muted : C.text}">${esc(s.date)}</text>`);
  });
  // today, where the schedule says the club should be
  if (b.todayAt !== null && b.todayAt > 0 && b.todayAt < b.chapters) {
    const x = at(b.todayAt);
    out.push(`<path d="M${x - 9} ${ROAD - 30} L${x + 9} ${ROAD - 30} L${x} ${ROAD - 15} Z" fill="${C.today}"/>`);
    out.push(`<text x="${x}" y="${ROAD - 38}" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${C.today}">today</text>`);
  }
  // the sentence that matters most at the bottom
  if (m.c) {
    out.push(lock(X0, H - 74, 1.5, C.ink));
    out.push(`<text x="${X0 + 36}" y="${H - 50}" font-family="${SERIF}" font-weight="bold" font-size="32" fill="${C.ink}">A note with spoilers through ${esc(m.c.label)}</text>`);
  } else if (b.next) {
    out.push(`<text x="${X0}" y="${H - 48}" font-family="${SERIF}" font-weight="bold" font-size="34" fill="${C.ink}">${esc(b.next)}</text>`);
  }
  return wrap(out);
}
const wrap = (parts) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`;
