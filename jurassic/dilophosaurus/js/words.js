// Small text builders shared by tools/bake.mjs and js/page.js.
import { BONES_INFO } from './bones.js';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const READ = { full: 'Read in full.', part: 'Read in part.', abstract: 'Abstract or record only.', via: 'Not seen; known through later work.' };
export const TOPICS = { history: 'its discovery', animal: 'its skeleton', crest: 'the crests', injury: 'injuries', arms: 'the arms', bite: 'the bite', move: 'size and speed', tracks: 'footprints', tree: 'the family tree', world: 'its world', namesake: 'other “Dilophosaurus”', film: 'the film' };
export const specimenText = (s, cite) => `<h3>${s.no} <small>${s.role}</small></h3><p>${s.text} ${cite(s.src)}</p><dl><dt>Found</dt><dd>${s.where}, ${s.year}</dd><dt>Age</dt><dd>${s.age}</dd><dt>Held by</dt><dd>${s.held}, in trust for the Navajo Nation</dd></dl>`;
export const boneText = (id, cite) => { const b = BONES_INFO[id.replace(/[LR]$/, '')]; return `<h3>${b.n}</h3><p>${b.t} ${cite(b.src)}</p>`; };
/** How many of the skeletons keep some of each bone. */
export function coverage(list) { const n = {}; for (const s of list) for (const k in s.has) { const q = k.replace(/[LR]$/, ''); (n[q] = n[q] || new Set()).add(s.id); } return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v.size])); }
