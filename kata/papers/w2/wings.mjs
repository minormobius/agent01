/* W2's drawn geometry: which CAD⁴ parts the paper shows, in which slice, and how a drawn panel becomes a live window
   (R1's device, papers/r1/ropes.mjs). Data only: figures.mjs draws from it, build.mjs lays the figure out. */
const X = [1, 0, 0, 0], Y = [0, 1, 0, 0], Z = [0, 0, 1, 0], W = [0, 0, 0, 1];
const SECTION = { E: [X, Y, Z, W], yaw: -0.75, pitch: 0.42, zoom: 1.7, tint: 0 }, PLAN = { E: [X, W, Z, Y], yaw: -0.75, pitch: 0.5, zoom: 1.0, tint: 0 };
/* tag, CAD⁴ part, pose, label under the panel */
export const PANELS = [
  ["a", "wing", { ...SECTION, off: 0 }, "(a) round wing, a/c = 4: the slice x, y, z at w = 0"],
  ["b", "wing", { ...SECTION, off: 3 }, "(b) the same slice at w = 3 chords"],
  ["c", "wingspan", { ...PLAN, off: 0 }, "(c) the same wing: the slice x, z, w at y = 0"],
  ["d", "wingring", { ...SECTION, zoom: 1.5, off: 0 }, "(d) ring wing: the slice x, y, z at w = 0"],
  ["e", "wingring", { ...SECTION, zoom: 1.5, off: 3 }, "(e) the same slice at w = 3 chords"],
  ["f", "wingring", { ...PLAN, off: 0, zoom: 0.9 }, "(f) the ring wing: the slice x, z, w at y = 0"],
];
export const live = (part, pose, cad = "../../cad4/") => `${cad}?embed&pose=${encodeURIComponent(JSON.stringify(pose))}#${part}`;
export const panel = ([tag, part, pose, label]) => `<div class="pan"><img src="fig/geo-${tag}.webp" alt="${label}" loading="lazy" width="930" height="930" data-live="${live(part, pose).replace(/&/g, "&amp;")}"><span>${label}</span></div>`;
export { LIVE_CSS, LIVE_JS } from "../r1/ropes.mjs";
