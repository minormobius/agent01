/* The second generation against the first, per mass: the age at which each star has burnt a quarter, half and all
   (to 10⁻³) of its central hydrogen, gen 2 over gen 1 at the same G, s and mass, and the zero-age light ratio. g1 / g2:
   each life, or a lower bound ("limit": outlived 200 Gyr; "stop": the run ended first); ratioKind "=" both lives, "≥"
   gen 2 a lower bound, "≤" gen 1 a lower bound, "?" both.
     node four/atom/tools/ladder/gen2cmp.mjs <gen-1 dir (-lp-eg-ld0.02-tv3)> <gen-2 dir (-lp-g2band-Z<Z>-…-tg3)> */
import { readFileSync, readdirSync } from "node:fs";
const [g1, g2] = process.argv.slice(2), rd = (d, f) => JSON.parse(readFileSync(`${d}/${f}`, "utf8"));
const best = (d, base) => readdirSync(d).filter((f) => f === `${base}.json` || f === `${base}.ckpt.json`).map((f) => rd(d, f)).sort((a, b) => b.track.length - a.track.length)[0];
const tAt = (T, x) => { for (let i = 1; i < T.length; i++) if (T[i].Xc <= x && T[i - 1].Xc > x) { const a = T[i - 1], b = T[i]; return a.tGyr + ((b.tGyr - a.tGyr) * (a.Xc - x)) / (a.Xc - b.Xc); } return null; };
const rows = [], bases = [...new Set(readdirSync(g2).filter((f) => f.endsWith(".json")).map((f) => f.replace(/(\.ckpt)?\.json$/, "")))];
for (const b of bases) {
  const [, G, s, m, Z] = b.match(/four-([^-]+e-\d+)-([\d.]+)-([\d.]+)-lp-g2band-Z([\d.]+)/), j2 = best(g2, b), j1 = best(g1, `evolve-four-${G}-${s}-${m}-lp-eg-ld0.02-tv3`);
  if (!j1) { rows.push({ s, m, Z, note: "no gen-1 track" }); continue; }
  const T1 = j1.track, T2 = j2.track, out = { s: +s, m: +m, Z: +Z, L0: +(T2[0].L / T1[0].L).toFixed(3) };
  for (const [k, f] of [["q", (T) => tAt(T, 0.75 * T[0].Xc)], ["h", (T) => tAt(T, 0.5 * T[0].Xc)], ["life", (T) => tAt(T, 1e-3)]]) {
    const a = f(T1), c = f(T2); out[k] = a && c ? +(c / a).toFixed(2) : null; out[k + "1"] = a && +a.toPrecision(3); out[k + "2"] = c && +c.toPrecision(3); }
  // each generation's life, or a lower bound where the run ended first: "≥" the age it reached (the 200 Gyr limit, or a stop)
  const lifeOf = (T) => { const x = tAt(T, 1e-3); return x ? { t: +x.toPrecision(3) } : { t: +T.at(-1).tGyr.toPrecision(3), bound: T.at(-1).tGyr >= 199.99 ? "limit" : "stop", Xc: +T.at(-1).Xc.toFixed(3) }; };
  out.g1 = lifeOf(T1); out.g2 = lifeOf(T2); out.ratio = out.g1.bound && out.g2.bound ? null : +(out.g2.t / out.g1.t).toFixed(2);
  out.ratioKind = !out.g1.bound && !out.g2.bound ? "=" : !out.g1.bound ? "≥" : !out.g2.bound ? "≤" : "?";
  out.end2 = `${T2.at(-1).tGyr.toPrecision(4)} Gyr at Xc ${T2.at(-1).Xc.toExponential(1)}`; rows.push(out);
}
rows.sort((a, b) => a.s - b.s || a.Z - b.Z || a.m - b.m); for (const r of rows) console.log(JSON.stringify(r));
