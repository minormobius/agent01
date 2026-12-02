/* One leg of a runner ladder, summed per star: finished or not, how far (central H, models, age), and the energy books (the
   worst |shells' burn / structure − 1| and the longest run of models over 3%). Of a star's finished file and its checkpoint,
   the longer track is read.
     node four/atom/tools/ladder/legsum.mjs <dir of evolve-*.json and *.ckpt.json> */
import { readFileSync, readdirSync, existsSync } from "node:fs";
const dir = process.argv[2], out = [], rd = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null);
const names = [...new Set(readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/(\.ckpt)?\.json$/, "")))];
for (const n of names) {
  const fin = rd(`${dir}/${n}.json`), ck = rd(`${dir}/${n}.ckpt.json`), j = [fin, ck].filter(Boolean).sort((a, b) => b.track.length - a.track.length)[0], T = j.track;
  const e = T.slice(1).map((r) => r.eBal).filter((x) => x != null).map((x) => Math.abs(x - 1));
  let run = 0, best = 0; for (const r of T) { run = r.eBal != null && Math.abs(r.eBal - 1) > 0.03 ? run + 1 : 0; best = Math.max(best, run); }
  out.push({ n: n.replace("evolve-", ""), finished: !!fin && fin.track.length >= T.length, stopped: fin?.stopped ?? "", models: T.length, Xc: T.at(-1).Xc, t: T.at(-1).tGyr, worst: e.length ? Math.max(...e) : 0, run: best });
}
out.sort((a, b) => a.n.localeCompare(b.n));
for (const r of out) console.log(`${r.finished ? "DONE" : "    "} ${r.n.padEnd(58)} ${String(r.models).padStart(5)} models, Xc ${r.Xc.toExponential(2)}, ${r.t.toFixed(3)} Gyr; books worst ${(100 * r.worst).toFixed(1)}%, >3% run ${r.run}${r.stopped ? "; " + r.stopped : ""}`);
console.log(`finished ${out.filter((r) => r.finished).length} of ${out.length}`);
