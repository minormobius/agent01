// Small text builders shared by tools/bake.mjs and js/page.js.
import { NOTE } from './notes.js';
import { OUTLINES } from './outlines.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const READ = { full: 'Read in full.', part: 'Read in part.', abstract: 'Abstract or record only.', via: 'Not seen; known through later work.' };
export const TOPICS = { place: 'the rocks and their age', climate: 'rain, heat and seasons', plants: 'plants', fauna: 'who lived here', herr: 'Herrerasaurus and its kin', dino: 'other early dinosaurs', cyno: 'Chiniquodon and other cynodonts', sauro: 'Saurosuchus and its kin', hyp: 'Hyperodapedon', exa: 'Exaeretodon', isch: 'Ischigualastia', aeto: 'Aetosauroides', croc: 'early crocodile relatives', prot: 'Proterochampsa', amph: 'amphibians', history: 'the people who dug' };
export const fossilText = (f, cite) => `<h3>${f.who} <small>${f.no}</small></h3><p>${f.text} ${cite(f.src)}</p><p class="where">${[f.where && (f.year ? `${f.where}, ${f.year}` : f.where), f.held && (/^(still|collected)/.test(f.held) ? f.held : 'kept at the ' + f.held)].filter(Boolean).join('; ').replace('kept at the CRILAR', 'kept at CRILAR')}.</p>`;

/** The ten you can call up, smallest first. Their words are the field notes'. */
export const CAST10 = ['chiniquodon', 'eoraptor', 'trialestes', 'hyperodapedon', 'exaeretodon', 'aetosauroides', 'proterochampsa', 'ischigualastia', 'herrerasaurus', 'saurosuchus'];
export const long = (k) => OUTLINES[k].box[2], metres = (k) => (long(k) < 1 ? `${Math.round(long(k) * 100)} cm` : `${long(k).toFixed(1)} m`);
export const castText = (k, cite) => { const n = NOTE['see.' + k]; return `<h3>${n.t} <small>about ${metres(k)} long</small></h3><p>${n.b} ${cite(n.src)}</p>`; };

/** What a day of the year is like. y: 0 to 1 from the first rain. km: how much of the channels holds water. */
export function yearWords(y, wet, all) {
  const m = Math.min(12, Math.floor(y * 12) + 1), at = `Month ${m}.`, km = `Water lies in ${wet} of the ${all} km of river bed.`;
  const say = y < .05 ? 'The rains have just come, and the river is climbing out of its pools.' : y < .12 ? 'Rain most days. The river is filling every side channel.' : y < .30 ? 'Green months. There is water almost everywhere, so the herds spread out.' : y < .48 ? 'The rain has stopped. The river goes down a little every day.' : y < .70 ? 'The side channels are running dry, and the herds begin to close in.' : y < .88 ? 'The river has stopped running. What is left of it stands in pools.' : 'Only the deepest pools are left, and every animal in the valley knows where they are.';
  return `<b>${at}</b> ${say} <span>${km}</span>`;
}
/** A young Chiniquodon theotonicus, by weight (Gaetano et al. 2026). */
export const BORN = 1.68, GROWN = 11.99;
export const birthWords = (kg) => (kg <= BORN + .05 ? '<b>1.7 kg, the day it was born.</b> A seventh of the weight it died at, and half as long.' : kg >= GROWN - .1 ? '<b>12 kg, the day it died.</b>' : `<b>${kg.toFixed(1)} kg.</b> ${Math.round(kg / GROWN * 100)}% of its final weight.`);
