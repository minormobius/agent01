// srs.js — when a card comes back. Pure, no storage and no clock of its own: every function
// takes `now` in milliseconds. A card here is a pattern, not a picture: each review shows a
// different real example, so what is spaced is the recognising, not one image.
//
// The spacing is SM-2 in the form Anki made familiar. A card is "learning" while ivl is 0
// (it comes back within the session), then its interval in days grows by its ease.
export const MIN = 60000, DAY = 86400000;
export const GRADES = ['again', 'hard', 'good', 'easy'];
export const fresh = now => ({ reps: 0, lapses: 0, ivl: 0, ease: 2.5, due: now, seen: [] });

export function next(s, grade, now) {
  const n = { ...s, seen: [...(s.seen || [])], reps: s.reps + 1 };
  if (grade === 'again') {
    if (s.ivl > 0) n.lapses = s.lapses + 1;
    n.ease = Math.max(1.3, s.ease - 0.2); n.ivl = 0; n.due = now + MIN;
  } else if (grade === 'hard') {
    n.ease = Math.max(1.3, s.ease - 0.15);
    if (s.ivl === 0) n.due = now + 10 * MIN;
    else { n.ivl = Math.max(s.ivl + 1, s.ivl * 1.2); n.due = now + n.ivl * DAY; }
  } else if (grade === 'good') {
    n.ivl = s.ivl === 0 ? 1 : Math.max(s.ivl + 1, s.ivl * s.ease); n.due = now + n.ivl * DAY;
  } else if (grade === 'easy') {
    n.ease = s.ease + 0.15;
    n.ivl = s.ivl === 0 ? 4 : Math.max(s.ivl + 2, s.ivl * s.ease * 1.3); n.due = now + n.ivl * DAY;
  } else throw new Error(`unknown grade ${grade}`);
  return n;
}

// "1 min", "10 min", "3 d", "2 mo": how long until a card graded this way comes back.
export function span(ms) {
  if (ms < 60 * MIN) return `${Math.max(1, Math.round(ms / MIN))} min`;
  if (ms < DAY - 30 * MIN) return `${Math.round(ms / (60 * MIN))} h`;
  const d = ms / DAY;
  return d < 30 ? `${Math.round(d)} d` : d < 365 ? `${Math.round(d / 30)} mo` : `${(d / 365).toFixed(1)} y`;
}
export const preview = (s, now) => Object.fromEntries(GRADES.map(g => [g, span(next(s, g, now).due - now)]));

// What to show now. Cards that are due, in the order they fell due; if none, a learning card
// due within twenty minutes rather than making the reader wait for it. `last` is never
// repeated straight away while another card is waiting.
export function queue(states, now, last = null) {
  const all = Object.entries(states), by = (a, b) => a[1].due - b[1].due;
  let due = all.filter(([, s]) => s.due <= now).sort(by);
  if (!due.length) due = all.filter(([, s]) => s.ivl === 0 && s.due <= now + 20 * MIN).sort(by);
  const ids = due.map(([id]) => id);
  if (ids.length > 1 && ids[0] === last) ids.push(ids.shift());
  return ids;
}
export const nextDue = states => Math.min(Infinity, ...Object.values(states).map(s => s.due));

// Which example of a pattern to show: one not among the most recent, so the same picture
// does not come round until the others have. Returns [example, seen'].
export function pick(examples, seen = [], rnd = Math.random) {
  const n = Math.min(examples.length - 1, 6), recent = n ? seen.slice(-n) : [], pool = examples.filter(e => !recent.includes(e.id));
  const e = pool[Math.floor(rnd() * pool.length)];
  return [e, [...seen, e.id].slice(-8)];
}
