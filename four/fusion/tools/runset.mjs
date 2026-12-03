/* The aged 4D runs in a directory, as the collectors (ages4.mjs, yields4.mjs) read them (audit 2026-12-03, F06: they
   took only files named -lp.json, so the runs evolve.mjs actually writes, -lp-eg-ld0.02….json, were silently left out
   unless renamed by hand first). Each run is known by what its own file says it is, not by its name:
     G (× ours), s, the mass (to 4 figures, as the file names it), and the stirred core's edge (j.ledoux: Ledoux's
     hydrogen-matching rule at that ΔX, else Schwarzschild's), with the charge law's plasma on, ff = 1 and no gen2.
   A run's finished file and its checkpoint pair up (the one that got further wins; a tie, the finished file). It stops
   rather than guess: on an empty set, on a directory mixing edge criteria without criterion=<ledoux|schwarzschild>,
   and on two different runs of the same star.
     import { runSet } from "./runset.mjs"; runSet(dir, { criterion })   → [{ f, j, end, G, s, m }] */
import { readdirSync, readFileSync } from "node:fs";

export function runSet(dir, { criterion = null } = {}) {
  const crit = (j) => (j.ledoux ? "ledoux" : "schwarzschild"), stems = new Map();
  for (const f of readdirSync(dir).filter((x) => /^evolve-four-.+\.json$/.test(x))) {
    const j = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
    if (!j.plasma || (j.ff ?? 1) !== 1 || j.gen2 || /-g2/.test(f)) continue;
    const stem = f.replace(".ckpt", ""), end = j.track?.at(-1)?.tGyr ?? -1, o = stems.get(stem);
    if (!o || end > o.end + 1e-9 || (Math.abs(end - o.end) <= 1e-9 && !f.includes("ckpt"))) stems.set(stem, { f, j, end });
  }
  let all = [...stems.values()].map((r) => ({ ...r, G: +r.j.Grel, s: +r.j.s, m: +(+r.j.m).toPrecision(4), crit: crit(r.j) }));
  const crits = [...new Set(all.map((r) => r.crit))];
  if (criterion) all = all.filter((r) => r.crit === criterion);
  else if (crits.length > 1) throw new Error(`runSet: ${dir} mixes ${crits.join(" and ")} runs; say which with criterion=<ledoux|schwarzschild>`);
  if (!all.length) throw new Error(`runSet: no aged 4D runs in ${dir}${criterion ? ` on ${criterion}` : ""}`);
  const seen = new Map();
  for (const r of all) { const k = `${r.G}|${r.s}|${r.m}|${r.crit}|${r.j.ledoux ?? ""}`, o = seen.get(k);
    if (o) throw new Error(`runSet: the same star twice (G ${r.G}, s ${r.s}, m ${r.m}, ${r.crit}): ${o.f} and ${r.f}`); seen.set(k, r); }
  return all;
}
