// The thumbstick. It rests at a home the stylesheet chooses, so turning the phone
// can never lose it. Touch inside the ring and it answers at once; touch anywhere
// else on the left and it comes to your thumb. Drag past the rim and it trails
// along behind, so turning back is always one short move.

export const RADIUS = 60, DEAD = 0.13, WALK = 0.62; // the dashed inner ring is WALK: inside it you walk, past it you run

/** A push of (dx, dy) pixels → a direction with length 0…1, and whether it is a run. */
export function shape(dx, dy, was = false) {
  const d = Math.hypot(dx, dy) / RADIUS, m = Math.min(1, d); if (m < DEAD) return { x: 0, y: 0, run: false };
  const run = m > (was ? WALK - 0.07 : WALK), s = run ? 0.45 + 0.55 * Math.min(1, Math.max(0, (m - WALK) / (0.94 - WALK))) : Math.min(1, 0.25 + 0.75 * (m - DEAD) / (WALK - 0.1 - DEAD)), k = s / (d * RADIUS);
  return { x: dx * k, y: dy * k, run };
}

export class Stick {
  /** `el` is the ring; `i` inside it is the knob, `span` the word above it. */
  constructor(el) { this.el = el; this.knob = el.querySelector('i'); this.word = el.querySelector('span'); this.id = null; this.x = this.y = 0; this.run = false; this.used = false; }
  /** True if this touch is one the stick wants. */
  wants(x, y) { if (this.id !== null) return false; const h = this.home(); return Math.hypot(x - h.x, y - h.y) < RADIUS * 1.35 || (x < innerWidth * 0.48 && y > innerHeight * 0.36); }
  /** Where the ring's centre is when nobody is touching it, in the page's own pixels. */
  home() { const e = this.el, r = e.offsetParent.getBoundingClientRect(); return { x: r.x + e.offsetLeft + e.offsetWidth / 2, y: r.y + e.offsetTop + e.offsetHeight / 2 }; } // offsets ignore the transform, even half way through easing back
  down(id, x, y) {
    const h = this.h = this.home(); this.id = id; this.used = true; this.el.classList.add('on'); this.el.classList.remove('new');
    const inside = Math.hypot(x - h.x, y - h.y) < RADIUS * 1.1; this.o = inside ? { ...h } : this.keep(x, y); this.move(id, x, y);
  }
  /** Keep the whole ring on the screen. */
  keep(x, y) { const m = RADIUS + 10; return { x: Math.min(Math.max(x, m), innerWidth - m), y: Math.min(Math.max(y, m), innerHeight - m) }; }
  move(id, x, y) {
    if (id !== this.id) return false; let dx = x - this.o.x, dy = y - this.o.y; const d = Math.hypot(dx, dy);
    if (d > RADIUS) { const q = (d - RADIUS) / d; this.o = this.keep(this.o.x + dx * q, this.o.y + dy * q); dx = x - this.o.x; dy = y - this.o.y; }
    const s = shape(dx, dy, this.run); if (s.run && !this.run) { try { navigator.vibrate?.(9); } catch { /* not allowed, not needed */ } } Object.assign(this, s);
    const l = Math.hypot(dx, dy), k = l > RADIUS ? RADIUS / l : 1; this.el.style.transform = `translate(${this.o.x - this.h.x}px, ${this.o.y - this.h.y}px)`; this.knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`; this.el.classList.toggle('run', this.run); this.say(this.run ? 'run' : this.x || this.y ? 'walk' : ''); return true;
  }
  say(t) { if (this.word.textContent !== t) this.word.textContent = t; }
  up(id) { if (id !== this.id) return false; this.reset(); return true; }
  /** Let go, whoever was holding it: a lifted thumb, a pause, a turned phone. */
  reset() { this.id = null; this.x = this.y = 0; this.run = false; this.el.style.transform = ''; this.knob.style.transform = ''; this.el.classList.remove('on', 'run'); this.say(this.used ? '' : 'move'); }
}
