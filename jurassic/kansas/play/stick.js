// The thumbstick. It rests at a home the stylesheet chooses; touch inside the ring
// and it answers at once, touch anywhere else on the left and it comes to your
// thumb; drag past the rim and it trails along, so turning back is a short move.
// Across is steering, up and down is up and down. The animal never stands still,
// so letting go only means straight on.
export const RADIUS = 60, DEAD = .10;

/** A push of (dx, dy) pixels → -1…1 each way, gentle near the middle. */
export function shape(dx, dy) {
  const d = Math.hypot(dx, dy) / RADIUS, m = Math.min(1, d); if (m < DEAD) return { x: 0, y: 0 };
  const s = Math.pow((m - DEAD) / (1 - DEAD), 1.35), k = s / (d * RADIUS); return { x: dx * k, y: dy * k };
}
export class Stick {
  constructor(el) { this.el = el; this.knob = el.querySelector('i'); this.word = el.querySelector('span'); this.id = null; this.x = this.y = 0; this.used = false; }
  wants(x, y) { if (this.id !== null) return false; const h = this.home(); return Math.hypot(x - h.x, y - h.y) < RADIUS * 1.35 || (x < innerWidth * .48 && y > innerHeight * .36); }
  home() { const e = this.el, r = e.offsetParent.getBoundingClientRect(); return { x: r.x + e.offsetLeft + e.offsetWidth / 2, y: r.y + e.offsetTop + e.offsetHeight / 2 }; }
  down(id, x, y) { const h = this.h = this.home(); this.id = id; this.used = true; this.el.classList.add('on'); this.el.classList.remove('new'); this.word.textContent = ''; this.o = Math.hypot(x - h.x, y - h.y) < RADIUS * 1.1 ? { ...h } : this.keep(x, y); this.move(id, x, y); }
  keep(x, y) { const m = RADIUS + 10; return { x: Math.min(Math.max(x, m), innerWidth - m), y: Math.min(Math.max(y, m), innerHeight - m) }; }
  move(id, x, y) {
    if (id !== this.id) return false; let dx = x - this.o.x, dy = y - this.o.y; const d = Math.hypot(dx, dy);
    if (d > RADIUS) { const q = (d - RADIUS) / d; this.o = this.keep(this.o.x + dx * q, this.o.y + dy * q); dx = x - this.o.x; dy = y - this.o.y; }
    Object.assign(this, shape(dx, dy)); const l = Math.hypot(dx, dy), k = l > RADIUS ? RADIUS / l : 1; this.el.style.transform = `translate(${this.o.x - this.h.x}px, ${this.o.y - this.h.y}px)`; this.knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`; return true;
  }
  up(id) { if (id !== this.id) return false; this.reset(); return true; }
  /** Let go, whoever was holding it: a lifted thumb, a pause, a turned phone. */
  reset() { this.id = null; this.x = this.y = 0; this.el.style.transform = ''; this.knob.style.transform = ''; this.el.classList.remove('on'); this.word.textContent = this.used ? '' : 'steer'; }
}
