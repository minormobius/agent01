/* The aged 4D runs in a directory, as the collectors (ages4.mjs, yields4.mjs) read them (audit 2026-12-03, F06: they
   took only files named -lp.json, so the runs evolve.mjs actually writes, -lp-eg-ld0.02….json, were silently left out
   unless renamed by hand first). Each run is known by what its own file says it is, not by its name:
     G (× ours), s, the mass (to 4 figures, as the file names it), and the stirred core's edge (j.ledoux: Ledoux's
     hydrogen-matching rule at that ΔX, else Schwarzschild's), with the charge law's plasma on, ff = 1 and no gen2.
   A run's finished file and its checkpoint pair up (the one that got further wins; a tie, the finished file). A checkpoint
   holds the solver's state and the track but none of the run's metadata, so it takes its finished twin's (bar `stopped`),
   or, alone (a run cut before it ever stopped), what its file name says: G, s, mass, -lp (the plasma), -ld<ΔX> (Ledoux),
   -ff<f>, -g2 (second generation). It stops
   rather than guess: on an empty set, on a directory mixing edge criteria without criterion=<ledoux|schwarzschild>,
   and on two different runs of the same star.
     import { runSet } from "./runset.mjs"; runSet(dir, { criterion, stuck: ["G/s/m", …] })   → [{ f, j, end, G, s, m, cut }] */
import { readdirSync, readFileSync } from "node:fs";

export function runSet(dir, { criterion = null, stuck = [] } = {}) {
  const crit = (j) => (j.ledoux ? "ledoux" : "schwarzschild"), stems = new Map();
  const files = readdirSync(dir).filter((x) => /^evolve-four-.+\.json$/.test(x)), have = new Set(files);
  const fromName = (f) => { const n = f.match(/^evolve-four-([^-]+e-\d+)-([\d.]+)-([\d.]+)-(.*?)(\.ckpt)?\.json$/); if (!n) return {}; const rest = "-" + n[4];
    return { Grel: +n[1], s: +n[2], m: +n[3], plasma: /-lp(-|$)/.test(rest) || undefined, ledoux: +(rest.match(/-ld([\d.]+)/)?.[1] ?? 0) || undefined,
      ff: +(rest.match(/-ff([\d.]+)/)?.[1] ?? 1), gen2: /-g2/.test(rest) || undefined }; };
  const meta = (f) => { const twin = f.replace(".ckpt", ""); if (twin !== f && have.has(twin)) { const { track, profiles, stopped, ...m } = JSON.parse(readFileSync(`${dir}/${twin}`, "utf8")); return m; } return fromName(f); };
  for (const f of files) {
    let j = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
    if (f.includes(".ckpt") && j.Grel == null) j = { ...meta(f), ...j };
    if (!j.plasma || (j.ff ?? 1) !== 1 || j.gen2 || /-g2/.test(f)) continue;
    const stem = f.replace(".ckpt", ""), end = j.track?.at(-1)?.tGyr ?? -1, o = stems.get(stem);
    if (!o || end > o.end + 1e-9 || (Math.abs(end - o.end) <= 1e-9 && !f.includes("ckpt"))) stems.set(stem, { f, j, end });
  }
  let all = [...stems.values()].map((r) => ({ ...r, G: +r.j.Grel, s: +r.j.s, m: +(+r.j.m).toPrecision(4), crit: crit(r.j) }));
  // stuck: "G/s/m" of runs cut by the clock whose checkpoint no longer re-solves (a resume stalls at once), so they ended
  // there: a stop, not a cut. `cut` is a checkpoint still burning.
  const isStuck = (r) => stuck.some((k) => { const [g, s, m] = k.split("/").map(Number); return g === r.G && s === r.s && Math.abs(m / r.m - 1) < 1e-3; });
  for (const r of all) { r.cut = r.f.includes("ckpt") && !isStuck(r); if (r.f.includes("ckpt") && !r.cut) r.j = { ...r.j, stopped: `no solution past Xc ${r.j.track.at(-1).Xc.toFixed(4)} (its checkpoint no longer re-solves)` }; }
  const crits = [...new Set(all.map((r) => r.crit))];
  if (criterion) all = all.filter((r) => r.crit === criterion);
  else if (crits.length > 1) throw new Error(`runSet: ${dir} mixes ${crits.join(" and ")} runs; say which with criterion=<ledoux|schwarzschild>`);
  if (!all.length) throw new Error(`runSet: no aged 4D runs in ${dir}${criterion ? ` on ${criterion}` : ""}`);
  const seen = new Map();
  for (const r of all) { const k = `${r.G}|${r.s}|${r.m}|${r.crit}|${r.j.ledoux ?? ""}`, o = seen.get(k);
    if (o) throw new Error(`runSet: the same star twice (G ${r.G}, s ${r.s}, m ${r.m}, ${r.crit}): ${o.f} and ${r.f}`); seen.set(k, r); }
  return all;
}
