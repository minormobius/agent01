// All players in an edition see the same prints, branches and vantage point.
export function hash(str) {
  let n = 2166136261;
  for (const ch of str) n = Math.imul(n ^ ch.codePointAt(0), 16777619);
  return n >>> 0;
}

export function vantage(date) {
  // The opening plate is always the west oblique view of the press.
  const seed = hash(date);
  const x = date === '2026-12-16' ? -4.8 : (seed % 2 ? -1 : 1) * (3.6 + (seed % 29) / 10);
  const z = 1.6 + ((seed >>> 6) % 27) / 10;
  return { x, z, yaw: Math.atan2(-x, 12 + z), pitch: Math.atan2(3.2, Math.hypot(x, 12 + z)) };
}

export function bearings(p, t) {
  const x = t.x - p.x,
    z = t.z - p.z;
  const a = t.yaw - p.yaw;
  const yaw = Math.atan2(Math.sin(a), Math.cos(a)),
    pitch = t.pitch - p.pitch;
  const distance = Math.hypot(x, z);
  const forward = x * Math.sin(p.yaw) - z * Math.cos(p.yaw);
  const right = x * Math.cos(p.yaw) + z * Math.sin(p.yaw);
  const rotation = Math.hypot(yaw, pitch);
  const exact = distance < 0.62 && rotation < 0.086;
  return {
    distance,
    forward,
    right,
    yaw,
    pitch,
    exact,
    match: exact ? 1 : 0.99 / (1 + 0.16 * distance + 1.8 * rotation),
  };
}

export function headline(text) {
  if (typeof text !== 'string') return '';
  const clean = text.normalize('NFC').trim().replace(/\s+/gu, ' ');
  if (
    clean.length > 90 ||
    clean.split(' ').length !== 5 ||
    !clean.split(' ').every((word) => /^[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]{0,23}[!?,.]?$/u.test(word))
  )
    return '';
  return clean;
}
