// A bank of independently moving typewriter keys projected onto the key bed.
const press = document.createElement('div');
press.id = 'press';
press.setAttribute('aria-label', 'Typewriter');
document.querySelector('#world').after(press);
let upper = false;
for (const chars of ['QWERTYUIOP', 'ASDFGHJKL', '⇧ZXCVBNM⌫', ', .↵']) {
  const row = document.createElement('div');
  row.className = 'bank';
  press.append(row);
  for (const char of chars) {
    const cap = document.createElement('button');
    cap.type = 'button';
    cap.tabIndex = -1;
    cap.dataset.key = char;
    cap.textContent = char;
    cap.ariaLabel = { ' ': 'Space', '⇧': 'Shift', '⌫': 'Backspace', '↵': 'Return' }[char] || char;
    row.append(cap);
    cap.onpointerdown = (e) => e.preventDefault();
    cap.onclick = () => {
      const input = document.querySelector('#draft');
      if (!input) return;
      strike(char);
      if (char === '⇧') {
        upper = !upper;
        cap.classList.toggle('lit', upper);
        return;
      }
      let a = input.selectionStart,
        b = input.selectionEnd;
      if (char === '⌫' && a === b)
        a = Math.max(0, a - ([...input.value.slice(0, a)].at(-1)?.length || 1));
      const inserted = { '⌫': '', '↵': '\n' }[char] ?? (upper ? char : char.toLowerCase());
      input.setRangeText(inserted, a, b, 'end');
      input.dispatchEvent(new Event('input'));
      if (matchMedia('(pointer:fine)').matches) input.focus();
    };
  }
}
export function strike(key) {
  const k = { Backspace: '⌫', Shift: '⇧', Enter: '↵' }[key] || key.toUpperCase();
  const cap = Array.from(press.querySelectorAll('button')).find((b) => b.dataset.key === k);
  if (!cap) return;
  cap.classList.add('hit');
  clearTimeout(cap.timer);
  cap.timer = setTimeout(() => cap.classList.remove('hit'), 135);
}
