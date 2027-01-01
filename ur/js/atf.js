// ATF (the plain-text notation tablets are transcribed in) → lines and words. No DOM.
const FACE = { obverse: 'Front', reverse: 'Back', left: 'Left edge', right: 'Right edge', top: 'Top edge', bottom: 'Bottom edge', tablet: 'Tablet', envelope: 'Envelope', edge: 'Edge', bulla: 'Bulla', object: 'Object' };
const SUB = '₀₁₂₃₄₅₆₇₈₉';

export function parse(atf) {
  const out = []; let last = null, face = '';
  for (const raw of atf.split('\n')) {
    const l = raw.trim(); if (!l || l[0] === '&') continue;
    if (l[0] === '@') {
      const w = l.slice(1).trim(), h = w.split(/\s+/)[0];
      if (h === 'tablet' || h === 'object') continue;
      const t = h === 'column' ? 'Column ' + w.split(/\s+/)[1] : h === 'seal' ? 'Seal ' + (w.split(/\s+/)[1] || '') : h === 'surface' ? 'Side ' + (w.split(/\s+/)[1] || '') : FACE[h] || w;
      out.push({ k: h === 'column' ? 'col' : 'face', t: t.trim() }); face = h; continue;
    }
    if (l[0] === '$') { out.push({ k: 'state', t: l.slice(1).trim().replace(/^\((.*)\)$/, '$1') }); continue; }
    if (l.startsWith('#tr.en')) { if (last) last.tr = (last.tr ? last.tr + ' ' : '') + l.replace(/^#tr\.en[^:]*:\s*/, ''); continue; }
    if (l[0] === '#' || l[0] === '>' || l[0] === '|') continue;
    const m = /^(\d+(?:\.[a-z]\d*)?'*(?:\.[a-z]\d*)?)\.?\s+(.*)$/.exec(l); if (!m) continue;
    const body = m[2].replace(/\(\$.*?\$\)/g, ' ').trim(); last = { k: 'line', n: m[1], face, t: body, w: body.split(/\s+/).filter((x) => x && x !== ',') }; out.push(last);
  }
  return out;
}

// a word with the editor's marks taken off: what you would look up
export const bare = (w) => w.replace(/[#?!*\[\]<>_]/g, '').replace(/\(\s*\)/g, '').replace(/^\((.*)\)$/, '$1');
export const lost = (w) => /\.\.\.|…/.test(w) || /^[\[(<]*[xXn][\])>#?]*$/.test(w) || /^\[?n\(/.test(w);
export const harmed = (w) => /[#\[\]]/.test(w);

// sz → š, index numbers → ₂, {d} → a raised d
export const pretty = (w) => w.replace(/SZ/g, 'Š').replace(/sz/g, 'š').replace(/S,/g, 'Ṣ').replace(/s,/g, 'ṣ').replace(/T,/g, 'Ṭ').replace(/t,/g, 'ṭ').replace(/([a-zšṣṭʾA-ZŠ'])(\d+)(?![\d(/])/g, (_, a, d) => a + [...d].map((c) => SUB[c]).join('')).replace(/\.\.\./g, '…');
// what a person types → the corpus's spelling
export const plain = (w) => w.toLowerCase().replace(/š/g, 'sz').replace(/ṣ/g, 's,').replace(/ṭ/g, 't,').replace(/[ŋĝ]/g, 'g').replace(/ḫ/g, 'h').replace(/[₀-₉]/g, (c) => SUB.indexOf(c)).replace(/ₓ/g, 'x').replace(/[’ʾ]/g, "'");
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// for the page: determinatives raised, damaged words marked
export function markup(w) {
  let s = esc(pretty(w.replace(/#/g, '')));
  s = s.replace(/\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\?/g, '<i class="q">?</i>');
  return s;
}
