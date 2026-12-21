// The steady test of a capacity search (tools/capacity.mjs, tools/retrofit.mjs). Run C (a net.js sim with land, its
// demand set) for MINS minutes, counting the cars on the road every 10 s. Steady if, over the last five minutes, that
// count's least-squares slope is under a tenth of the trips started a minute, and the trips started fall no more than three standard deviations short of the demand. Given up at minute 6 if since
// minute 2 it has completed under half the trips it started.
//
// The slope is a trend, not a count of deliveries: a city can pass while finishing fewer than 90% of the trips it starts
// in the window (astra's A11 audit: the 48 m grown plan, seed 2 at ×1.672, started 1,603, finished 1,390 and passed).
// Report deliveries beside the verdict when that matters.
//
// Why not the test of tools/patterns.mjs and microland.mjs (completions in the last four minutes against the nominal
// demand, and the change in the count between two minutes): near the bottom of a search those windows hold a few
// dozen trips and cars, and their noise fails cities that flow freely. A 16-block flat city at ×0.15 started 54 trips
// in ten minutes against 72 expected, its cars on the road steady at 6 to 9, and failed; at ×0.5 its count rose from 33
// to 47 over minutes 6 to 10 and fell back to 30 at minute 11, where it stayed for ten more minutes. Bisection takes
// such a failure as the city's limit. A locking city's count rises by nearly its whole demand a minute; a slope over
// thirty counts sees that and averages out the swings. (A term in the count itself, 2% of it as the other test allows,
// let a diamond city pass at ×1.67 with its count climbing from 315 to 1,272: it grows with the jam.) In a locked city trips still start, so it cannot pass by
// starting none; a city that cannot start them at all (no free space) fails the third condition.
import * as N from '../js/net.js';

export function steadyRun(C, MINS) {
  let started = 0; const start = C.trips.start; C.trips.start = (c) => { const r = start(c); if (r) started++; return r; };
  const act = [], win = []; let trips2 = 0, starts2 = 0, starts5 = 0, t5 = 0;
  for (let m = 1; m <= MINS; m++) {
    for (let i = 0; i < 300; i++) { N.step(C, 0.2); if (m > MINS - 5 && i % 50 === 49) win.push(C.active.size); }
    act.push(C.active.size);
    if (m === 2) { trips2 = C.stats.trips; starts2 = started; }
    if (m === 6 && C.stats.trips - trips2 < 0.5 * (started - starts2)) return { ok: false, early: true, act };
    if (m === MINS - 5) { starts5 = started; t5 = C.t; }
  }
  const n = win.length, xm = (n - 1) / 2, ym = win.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (i - xm) * (win[i] - ym); sxx += (i - xm) ** 2; }
  const slope = (sxy / sxx) * 6, begun = started - starts5, expected = C.demand * (C.t - t5) / 3600;   // cars a minute
  const ok = slope < 0.1 * begun / 5 && begun >= expected - 3 * Math.sqrt(expected);
  return { ok, slope, mean: ym, begun, expected, act };
}
