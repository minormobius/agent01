// recall.js — play a word from memory: empty slots, four keys, no falling letters. Each
// press sounds its note and fills the next slot; a wrong letter knocks and shows the right
// one. Used by the playing page and by the pattern cards' reviews. Browser only.
import { LETTERS, KEYS, HOME, fits, grade } from './keys.js';

// host: an element to fill. Returns { destroy }. onDone({ pass, right, total, typed }) fires
// after the last slot.
export function recall(host, r, synth, onDone, tint = null) {
  const want = r.seq.replace(/ /g, ''), typed = [];
  const slots = document.createElement('div'); slots.className = 'slots'; slots.setAttribute('aria-label', `${want.length} letters to play`);
  let i = 0;
  for (const ch of r.seq) { if (ch === ' ') { const gap = document.createElement('span'); gap.className = 'gap'; slots.append(gap); } else { const s = document.createElement('span'); s.className = 'slot'; s.dataset.i = i++; slots.append(s); } }
  const pad = padOf(press, tint);
  host.replaceChildren(slots, pad);
  let done = false;
  function press(letter) {
    if (done) return;
    const at = typed.length, ok = fits(want[at], letter), s = slots.querySelector(`[data-i="${at}"]`);
    typed.push(letter);
    if (ok) { synth.tone(letter); s.textContent = letter; s.classList.add('ok'); }
    else { synth.thud(); s.innerHTML = `${want[at] === 'R' ? 'G/A' : want[at]}<small>${letter}</small>`; s.classList.add('no'); }
    if (typed.length === want.length) { done = true; pad.classList.add('off'); removeEventListener('keydown', onKey, true); onDone?.({ ...grade(r, typed), typed }); }
  }
  const onKey = e => { if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const l = KEYS[e.key.toLowerCase()]; if (l) { e.preventDefault(); e.stopImmediatePropagation(); press(l); } };
  addEventListener('keydown', onKey, true);
  return { destroy() { done = true; removeEventListener('keydown', onKey, true); } };
}

// The four buttons. onPress(letter) on pointer down, so a tap sounds at once. tint(letter)
// gives each key its letter's colour, if the page has one.
export function padOf(onPress, tint = null) {
  const pad = document.createElement('div'); pad.className = 'pad';
  for (const l of LETTERS) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.l = l; b.innerHTML = `<b>${l}</b><kbd>${HOME[l]}</kbd>`; b.setAttribute('aria-label', `${l} (key ${HOME[l]})`); if (tint) b.style.setProperty('--l', tint(l));
    b.addEventListener('pointerdown', e => { e.preventDefault(); onPress(l); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 110); });
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPress(l); } });
    pad.append(b);
  }
  return pad;
}
