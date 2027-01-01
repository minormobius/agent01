// The clock: period and stage names, ages and the colours geologists print them in
// (International Chronostratigraphic Chart, by way of Macrostrat, CC BY 4.0).
export const PERIODS = [['Triassic', 251.902, 201.4, '#812B92'], ['Jurassic', 201.4, 143.1, '#34B2C9'], ['Cretaceous', 143.1, 66, '#7FC64E'], ['Paleocene', 66, 56, '#FDA75F']];
export const STAGES = [
  ['Induan', 251.902, '#A4469F'], ['Olenekian', 249.9, '#B051A5'], ['Anisian', 246.7, '#BC75B7'], ['Ladinian', 241.464, '#C983BF'], ['Carnian', 237, '#C99BCB'], ['Norian', 227.3, '#D6AAD3'], ['Rhaetian', 205.7, '#E3B9DB'],
  ['Hettangian', 201.4, '#4EB3D3'], ['Sinemurian', 199.5, '#67BCD8'], ['Pliensbachian', 192.9, '#80C5DD'], ['Toarcian', 184.2, '#99CEE3'], ['Aalenian', 174.7, '#9AD9DD'], ['Bajocian', 170.9, '#A6DDE0'], ['Bathonian', 168.2, '#B3E2E3'], ['Callovian', 165.3, '#BFE7E5'], ['Oxfordian', 161.5, '#BFE7F1'], ['Kimmeridgian', 154.8, '#CCECF4'], ['Tithonian', 149.2, '#D9F1F7'],
  ['Berriasian', 143.1, '#8CCD60'], ['Valanginian', 137.05, '#99D36A'], ['Hauterivian', 132.6, '#A6D975'], ['Barremian', 125.77, '#B3DF7F'], ['Aptian', 121.4, '#BFE48A'], ['Albian', 113.2, '#CCEA97'], ['Cenomanian', 100.5, '#B3DE53'], ['Turonian', 93.9, '#BFE35D'], ['Coniacian', 89.8, '#CCE968'], ['Santonian', 85.7, '#D9EF74'], ['Campanian', 83.6, '#E6F47F'], ['Maastrichtian', 72.2, '#F2FA8C'],
  ['Danian', 66, '#FDB462'], ['Selandian', 61.66, '#FEBF65'], ['Thanetian', 59.24, '#FDBF6F'],
];
/** The clock runs from OLD to YOUNG. The finds stop at END, with the dinosaurs. */
export const OLD = 252, YOUNG = 56, END = 66, TODAY_SEA = '#c3d3da';
const PART = { Triassic: [[246.7, 'Early'], [237, 'Middle'], [0, 'Late']], Jurassic: [[174.7, 'Early'], [161.5, 'Middle'], [0, 'Late']], Cretaceous: [[100.5, 'Early'], [0, 'Late']] };
export const stage = (t) => { let s = STAGES[0]; for (const q of STAGES) if (t <= q[1]) s = q; return s; };
export const period = (t) => PERIODS.find((p) => t > p[2]) || PERIODS.at(-1);
export const when = (t) => { const p = period(t)[0]; return !PART[p] ? p : `${PART[p].find((q) => t > q[0])[1]} ${p}`; };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// the sea takes the colour of the age, a little calmer than print, easing across each boundary
export const sea = (t) => { const q = t < YOUNG ? Math.min(1, t / YOUNG) ** 2 : 1, k = 0.26 * q, g = rgb('#c9d3d2'); return tone(t).map((v, i) => v + (g[i] - v) * k); };
function tone(t) {
  if (t < YOUNG) { const k = Math.min(1, t / YOUNG) ** 2, a = rgb(TODAY_SEA), b = rgb(STAGES.at(-1)[2]); return a.map((v, i) => v + (b[i] - v) * k); }
  const i = STAGES.indexOf(stage(t)), s = STAGES[i], n = STAGES[i + 1], c = rgb(s[2]); if (!n) return c; const k = Math.max(0, 1 - (t - n[1]) / 1.2) / 2; return c.map((v, j) => v + (rgb(n[2])[j] - v) * k);
}
