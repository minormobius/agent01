// A transliterated word → the signs it was written with. The signs are typeset from the
// transliteration with one modern font; they are not a picture of this scribe's hand.
const FRAC = { '1/2': '𒈦', '1/3': '𒑚', '2/3': '𒑛', '5/6': '𒑜', '1/4': '𒑠', '1/6': '𒑡' };
export function pieces(w) { const out = []; let s = w.replace(/\{([^}]*)\}/g, '-$1-').replace(/[\[\]#?!<>*]/g, ''); for (const p of s.split(/[-:+]|(?<=\d|[a-z])\.(?=[a-z])/)) { if (!p) continue; if (/^[A-Z0-9]+(\.[A-Z0-9]+)+$/.test(p)) out.push(...p.split('.')); else out.push(p); } return out; }
export function numeral(b, map) { const m = /^(\d+(?:\/\d+)?)\(([a-z0-9']+)(?:@[a-z])?\)/.exec(b); if (!m) return ''; if (m[1].includes('/')) return FRAC[m[1]] || ''; return map[`${m[1]}(${m[2]})`] || ''; }
// returns the signs, with ▢ standing where the sign list has nothing for a reading
export function spell(w, map) { const n = numeral(w, map); if (n) return n + (w.includes(')-') ? spell(w.slice(w.indexOf(')-') + 2), map) : ''); return pieces(w).map((p) => map[p] || (/^[xX]$/.test(p) ? '' : '▢')).join(''); }
