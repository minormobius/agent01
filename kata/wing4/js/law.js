/* W2's lift and drag law for a 4D wing, for anyone's flight model (no DOM, no imports). Copy this file byte for byte
   and check the copy against kata's (ana/fly/vendor/kata/ does). Source: kata/wing4/ (trefftz4.py, line4.py); the
   derivation is kata/wing4/README.md.

   A 4D wing is a sheet: one chord direction and a TWO-dimensional span. Lift acts along the sheet's one normal, so
   there is no "which way" to it; a body with a single span and a section round about the stream lifts nothing.
   Coefficients are on S, the planform's 3-volume (span area x mean chord): force = (1/2) rho v^2 S C, rho in kg/m^4.

   STATUS 2026-12-04: inviscid lifting-line values, checked against a closed form; NOT yet checked against a full
   flow computation (plan P4), and there is NO section data yet (plan P5): no stall and no profile drag are computed.
   `provisional` below lists what a flight model must supply for itself until then. */
export const STATUS = { date: "2026-12-04", provisional: ["stall", "CD0", "Cm"], checkedAgainst: "closed form for the elliptic-chord disc (line4.py); not yet a flow computation" };
/* the round wing of constant chord: [a/c, lift slope per radian, C_Di / C_L^2], a = the span's radius, c = chord (line4.py) */
export const DISC = [[1, 2.12291, 0.296773], [1.5, 2.68926, 0.199176], [2, 3.10666, 0.150502], [3, 3.68487, 0.101927], [4, 4.06975, 0.077651], [6, 4.55589, 0.053293], [8, 4.85405, 0.041008], [12, 5.20624, 0.028529], [16, 5.4104, 0.022141]];
const lerp = (x, T, k) => { if (x <= T[0][0]) return T[0][k]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const f = (Math.log(x) - Math.log(T[i - 1][0])) / (Math.log(T[i][0]) - Math.log(T[i - 1][0])); return T[i - 1][k] + f * (T[i][k] - T[i - 1][k]); } return T[T.length - 1][k]; };
/* shape: { kind: "disc", aOverC } a round span of constant chord, a/c from 1 to 16 (clamped outside);
          { kind: "disc-elliptic", aOverC0 } chord c0 sqrt(1 - s^2/a^2): the least-drag wing, in closed form;
          { kind: "strip", AR } finite one way and endless the other: our own finite wing at every station (elliptic loading).
   alpha in radians from zero lift. opts.CD0 (default 0) is added to the drag; opts.alphaStall, if given, holds C_L at its
   value there beyond it (a placeholder, not a computed stall). */
export function coefficients(shape, alpha, opts = {}) { const A0 = 2 * Math.PI; let slope, k;
  if (shape.kind === "disc") { slope = lerp(shape.aOverC, DISC, 1); k = lerp(shape.aOverC, DISC, 2); }
  else if (shape.kind === "disc-elliptic") { const q = Math.PI * Math.PI / (8 * shape.aOverC0); slope = A0 / (1 + q); k = Math.PI / (16 * shape.aOverC0); }
  else if (shape.kind === "strip") { slope = A0 / (1 + 2 / shape.AR); k = 1 / (Math.PI * shape.AR); }
  else throw new Error("unknown wing shape " + shape.kind);
  const a = opts.alphaStall === undefined ? alpha : Math.max(-opts.alphaStall, Math.min(opts.alphaStall, alpha)), CL = slope * a;
  return { CL, CD: (opts.CD0 || 0) + k * CL * CL, Cm: null, slope, k }; }
/* the least induced drag of any loading on a round span of radius a: D_i = (3/16) L^2 / (rho U^2 a^3)  (trefftz4.py) */
export const leastInducedDrag = (L, rho, U, a) => (3 / 16) * L * L / (rho * U * U * a * a * a);
