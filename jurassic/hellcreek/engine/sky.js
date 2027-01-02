// What the sky is doing: an ordinary day at 47 degrees north with its seasons, and the
// last one.
//
// The asteroid's path, its size in the sky and the minute its glass begins to fall are
// not worked out here. They come from studio.js, which is a byte-for-byte copy of
// studio/chicxulub/model.js, the model under https://studio.mino.mobi/chicxulub/ : a
// 12 km body at 20 km/s, coming in from the northeast at 60 degrees, and droplets that
// fly ballistically from the Yucatán. We stand where that page's "Western Interior"
// viewpoint stands, so the two clocks agree. Shaking, surges, heat and dark follow the
// papers named beside them; where a paper gives a range we took a number inside it.
import { R, pos, up, north, east, add as plus, mul as times, unit, dot as dotn, cross as crossn, localClock } from './studio.js';
import { clamp, lerp, smooth, norm, mix3, mul } from './maths.js';

export const SUNSET = .60;
const RAD = Math.PI / 180, TAU = Math.PI * 2;
/** day: 0…1, sunrise at 0, sunset at SUNSET, the rest is night. year: 0…1 from the first day of spring. rain 0…1. dark 0…1: soot and dust where the sky was. Writes into o. */
export function light(day, year = .1, rain = 0, dark = 0, o = {}) {
  const sun = day < SUNSET, u = sun ? day / SUNSET : (day - SUNSET) / (1 - SUNSET), arc = Math.sin(u * Math.PI), high = Math.sin(year * TAU), top = (43 + 23 * high) * RAD, el = sun ? .045 + top * arc : .10 + .75 * arc, swing = (90 + 26 * high) * RAD, az = Math.PI / 2 + lerp(-swing, swing, u), low = smooth(.62, .0, el), dusk = sun ? low : 0, night = sun ? 0 : smooth(0, .09, u) * smooth(1, .91, u), twi = sun ? 0 : 1 - night;
  o.sun = norm([Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]); o.night = night; const grey = Math.max(rain * .92, dark);                 // it rises in the east and goes round by the south
  let sc = mix3([3.9, 3.5, 2.9], [3.7, 1.95, .92], Math.pow(dusk, 1.5)); sc = mix3(sc, [1.0, 1.04, 1.06], grey * .86); sc = mul(sc, (sun ? smooth(-.02, .12, arc) * .9 + .1 : 0) * (1 - .985 * dark)); const ms = mul(mix3([.34, .44, .62], [.10, .12, .16], grey * .8), sun ? 0 : smooth(.0, .18, arc) * (1 - dark)); o.sunC = sun ? sc : ms;
  let z = mix3([.115, .245, .50], [.20, .20, .36], dusk), h = mix3([.55, .64, .70], [.95, .52, .28], Math.pow(dusk, 1.3)); z = mix3(z, [.30, .33, .37], rain * .85); h = mix3(h, [.46, .50, .53], rain * .85); const nz = [.012, .020, .046], nh = [.040, .058, .088]; if (!sun) { const t = smooth(0, .12, u) * smooth(1, .88, u), g = u < .5 ? 0 : .25; z = mix3([.13, .14, .28], nz, t); h = mix3([.55, .34 + g * .3, .30], nh, t); }
  z = mix3(z, [.0085, .0072, .0066], dark); h = mix3(h, [.020, .0145, .0115], dark);
  o.skyZ = z; o.skyH = h; o.bounce = mul(mix3([.17, .155, .10], [.15, .17, .14], rain), (sun ? lerp(.62, .30, dusk) : .10 + .125 * twi) * (1 - .93 * dark)); if (!sun) o.bounce = mix3(o.bounce, [.026, .034, .044], night);
  o.fog = .0011 + .0055 * rain + .0016 * dusk + .0030 * smooth(.10, .0, day) * (1 + Math.max(0, -high)) + .006 * dark; o.exposure = lerp(.56, .84, dusk) * (1 + .12 * grey) * lerp(1, 2.5, night * (1 - dark)) * lerp(1, 4.2, dark * dark); o.cloud = clamp(.32 + .66 * rain + .6 * dark); o.rain = rain; o.season = seasons(year, o.season); return o;
}
/** [autumn colour, bare twigs, new leaf] for a day of the year. */
export function seasons(y, o = []) { y -= Math.floor(y); o[0] = smooth(.52, .66, y) * smooth(.86, .76, y); o[1] = y > .5 ? smooth(.70, .84, y) : smooth(.09, .0, y) * .8; o[2] = y < .5 ? smooth(.02, .09, y) * smooth(.26, .15, y) : 0; return o; }

// ------------------------------------------------------------- the last day
/** Hell Creek on their map of 65 million years ago, and its clock: { km, minimum, shower, flight }. */
export const HERE = [47, -89], CLOCK = localClock(HERE);
const U = pos(HERE), EYE = times(U, R + .002), E = unit(crossn([0, 1, 0], U)), N = crossn(U, E), PATH = unit(plus(times(up, Math.sqrt(3)), times(plus(north, east), Math.SQRT1_2)));
/** Where the asteroid hangs at t seconds before (−) contact: { dir: [east, up, south], size: radius as an angle, el, az, km }. */
export function asteroid(t) { const p = plus(plus(times(up, R + 6), times(PATH, -20 * Math.min(t, 0))), times(EYE, -1)), d = Math.hypot(...p), v = times(p, 1 / d), e = dotn(v, E), n = dotn(v, N), y = dotn(v, U); return { dir: [e, y, -n], size: Math.asin(6 / d), el: Math.asin(y) / RAD, az: (Math.atan2(e, n) / RAD + 360) % 360, km: d }; }
/** The second it goes under the horizon. */
export const SETS = (() => { let a = -120, b = 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; asteroid(m).el > 0 ? (a = m) : (b = m); } return a; })();

const MIN = 60;
/** The time of day it happened. Nobody knows: late in a spring afternoon is ours, so that the low sun lights it. */
export const HOUR = .566, DAYLONG = 86400;
/** What reaches the valley, t seconds after contact. Shaking: the first waves cross 2,800 km of rock in about six minutes, the strongest by about thirteen (DePalma et al. 2019). Glass: studio.js. Heat: several times sunlight for some minutes, more than sunlight for about half an hour (Goldin & Melosh 2009). */
export function quake(t) { return t < 0 ? 0 : .22 * smooth(6 * MIN, 6.3 * MIN, t) * smooth(10 * MIN, 8 * MIN, t) + .6 * smooth(9.6 * MIN, 10.2 * MIN, t) * smooth(13.5 * MIN, 12 * MIN, t) + smooth(12.6 * MIN, 13.4 * MIN, t) * smooth(23 * MIN, 16 * MIN, t); }
export const glass = (t) => smooth(CLOCK.shower, CLOCK.shower + 2 * MIN, t) * (1 - .85 * smooth(40 * MIN, 75 * MIN, t)) * (1 - smooth(100 * MIN, 130 * MIN, t));
export const heat = (t) => smooth(CLOCK.shower, CLOCK.shower + 9 * MIN, t) * lerp(1, .35, smooth(30 * MIN, 42 * MIN, t)) * (1 - smooth(45 * MIN, 62 * MIN, t));
/** Two surges came up the valley at Tanis, each about ten metres (DePalma et al. 2019; LeVeque et al. 2024 find how seiches and a wave could do it). [second it enters, metres]. */
export const SURGES = [[17.5 * MIN, 9.2], [32 * MIN, 8.0]], BORE = 13.5, MOUTH = 1560;
/** [front x, height behind it, width of the front, foam] of whichever surge is running. The water drains again behind it. */
export function bore(t, o = [1e4, 0, 30, 0]) { o[0] = 1e4; o[1] = 0; o[2] = 26; o[3] = 0; for (const [t0, H] of SURGES) { const s = t - t0; if (s < 0 || s > 13 * MIN) continue; o[0] = MOUTH - s * BORE; o[1] = H * smooth(0, 25, s) * (1 - smooth(6 * MIN, 12.5 * MIN, s)); o[3] = smooth(0, 15, s) * smooth(6 * MIN, 4.4 * MIN, s); o[2] = 22 + s * .03; } return o; }
/** How thick the dark is. It closes in over the first hours and lasts for months (Senel et al. 2023; Bardeen et al. 2017). */
export const pall = (t) => .25 * smooth(CLOCK.shower, 30 * MIN, t) + .75 * smooth(40 * MIN, 95 * MIN, t);
/** Everything at once, laid over what light() says. */
export function lastDay(t, o = {}) {
  const a = asteroid(t), g = o.glow = heat(t), q = 1 - .62 * g, D = (v) => (v ? mul(v, q) : v); o.ast = t < 0 && a.el > -.3 ? [...a.dir, a.size] : null; o.astB = [1, .25 + .75 * smooth(-60, -5, t)]; o.glass = glass(t); o.quake = quake(t); o.dark = pall(t); o.bore = bore(t, o.bore); o.ash = .8 * smooth(20 * MIN, 80 * MIN, t); o.char = smooth(24 * MIN, 44 * MIN, t);
  o.skyZ = D(o.skyZ); o.skyH = D(o.skyH); o.sunC = D(o.sunC); o.bounce = D(o.bounce); if (o.exposure) o.exposure *= 1 - .18 * g; return o;
}
