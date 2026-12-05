/* Re-queue a runner ladder's unfinished commands: each command of a full queue (an atom4.json as first pushed) is kept if its
   star's record in <dir> has no finished file, or a checkpoint further than it. Writes .github/compute/atom4.json under
   <run>, four commands a group.
     node four/atom/tools/ladder/requeue.mjs <full queue.json> <dir> <file suffix after -lp> <run> "<why>" [skip=<s>/<m>/<Z>,…] [lost=<group>,…]
   e.g. suffix "-g2band-Z{Z}-sk-eg-ld0.02-tg3" ({Z} from the command's Z2=). skip: stars whose checkpoint no longer re-solves
   (a resume fails at once), so they ended there; they count as stops (lower bounds), not as unfinished. lost: groups whose
   runner died before writing anything; their stars have no record and are queued as fresh starts (elsewhere a missing
   record is an error, since it usually means a wrong suffix). */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const [full, dir, suffix, run, why, ...rest] = process.argv.slice(2), F = JSON.parse(readFileSync(full, "utf8"));
const opt = (k) => (rest.find((a) => a.startsWith(k + "="))?.slice(k.length + 1) ?? "").split(",").filter(Boolean), SKIP = opt("skip"), LOST = opt("lost");
const rd = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null);
const keep = F.groups.flatMap((g) => g.cmds.map((c) => [g.name, c])).filter(([g, c]) => {
  const [, G, s, m] = c.match(/ four (\S+) (\S+) (\S+)/), Z = c.match(/Z2=(\S+)/)?.[1] ?? "";
  if (SKIP.some((k) => { const [a, b, z] = k.split("/"); return +a === +s && Math.abs(+b / +m - 1) < 1e-3 && (z ?? "") === Z; })) return false;
  const base = `${dir}/evolve-four-${G}-${s}-${(+m).toPrecision(4)}-lp${suffix.replace("{Z}", Z)}`, j = rd(base + ".json"), k = rd(base + ".ckpt.json");
  if (!j && !k) { if (LOST.includes(g)) return true; throw new Error(`requeue: no record for ${base}`); } if (!j) return true;
  return (k?.track?.at(-1)?.tGyr ?? -1) > (j.track?.at(-1)?.tGyr ?? -1) + 1e-9;
}).map(([, c]) => c);
const groups = [], tag = run.replace("evolve4-", "ev"); for (let i = 0; i < keep.length; i += 4) groups.push({ name: `${tag}-${String(groups.length).padStart(2, "0")}`, cmds: keep.slice(i, i + 4) });
console.log(`${keep.length} commands, ${groups.length} groups`); if (keep.length) writeFileSync(".github/compute/atom4.json", JSON.stringify({ run, why, minutes: 330, groups }, null, 1) + "\n");
