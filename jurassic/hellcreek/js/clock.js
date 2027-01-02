// The page's clock. Seconds from contact, before it below zero, on a scale where every
// step is ten times the last: a million years is 13.5 steps from the end and a minute 1.8.
// No DOM, so the bake and the selftest use it too.
export const Y = 31557600, D = 86400, H = 3600, M = 60, U = { s: 1, m: M, h: H, d: D, mo: Y / 12, y: Y };
/** '-850ky', '-40y', '-2m', '+3h', '0' → seconds. */
export function secs(s) { const m = /^([+-]?)([\d.]+)(k|M)?(mo|[smhdy])?$/.exec(String(s).trim()); if (!m) throw new Error('not a time: ' + s); return (m[1] === '-' ? -1 : 1) * +m[2] * (m[3] === 'M' ? 1e6 : m[3] === 'k' ? 1e3 : 1) * U[m[4] || 's']; }
/** Seconds → place on the scale, and back. */
export const step = (t) => Math.sign(t) * Math.log10(1 + Math.abs(t)), unstep = (u) => Math.sign(u) * (Math.pow(10, Math.abs(u)) - 1);
export const END = step(1e6 * Y);

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const two = (n) => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
/** How long, in words a clock on the wall would use: [number, unit]. */
export function span(t) {
  const a = Math.abs(t), of = (n, one, many) => { const k = n < 20 ? Math.max(1, Math.round(n)) : two(n); return [k.toLocaleString('en-GB'), k === 1 ? one : many]; };
  if (a < 59.5) return of(a, 'second', 'seconds'); if (a < 59.5 * M) return of(a / M, 'minute', 'minutes'); if (a < 23.5 * H) return of(a / H, 'hour', 'hours'); if (a < 50 * D) return of(a / D, 'day', 'days'); if (a < .96 * Y) return of(a / (Y / 12), 'month', 'months'); if (a < 9.95e5 * Y) return of(a / Y, 'year', 'years'); return ['One million', 'years'];
}
/** What the corner of the screen says: [big, small]. */
export function gaugeWords(t) { if (Math.abs(t) < .6) return ['0', 'contact']; const [n, u] = span(t); return [n, `${u} ${t < 0 ? 'before' : 'after'}`]; }
/** The marks along the bottom of the page: [seconds, label, short label]. */
export const MARKS = [['-1My', 'a million years', '1M'], ['-1ky', 'a thousand', '1,000'], ['-1y', 'a year', 'year'], ['-1d', 'a day', 'day'], ['-1m', 'a minute', 'min'], ['0', 'contact', '0'], ['+1m', 'a minute', 'min'], ['+1d', 'a day', 'day'], ['+1y', 'a year', 'year'], ['+1ky', 'a thousand', '1,000'], ['+1My', 'a million years', '1M']].map(([t, a, b]) => [secs(t), a, b]);
/** Where a time is along the strip, 0 to 1. */
export const along = (t) => .5 + .5 * Math.max(-1, Math.min(1, step(t) / END));
export const inWords = (n) => WORDS[n] ?? String(n);
