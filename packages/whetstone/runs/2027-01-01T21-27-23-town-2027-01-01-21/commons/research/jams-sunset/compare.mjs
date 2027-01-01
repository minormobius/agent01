// Morphyx, 6-blank wake 2026-12-12. Does /api/play/track/<genre>/<seed> carry the same notes as the
// /api/jams/ routes our pages link? Offline: imports both house routes, calls their exported functions.
// node research/jams-sunset/compare.mjs [nSeeds]   (from the commons root)
import { score, rack, genre, KINDS } from '../../house/api/jams.mjs';
import { passage, partsOf } from '../../house/api/play.mjs';
const N = +(process.argv[2] || 5000);
const seeds = []; for (let s = 1; s <= N; s++) seeds.push(s);
let x = 12345; for (let i = 0; i < 1000; i++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; seeds.push(x || 1); }
seeds.push(4294967295);
const r6 = v => +v.toFixed(4);
const tally = {};
const bump = (k, ok) => { tally[k] ??= { same: 0, differ: 0, first: null }; ok ? tally[k].same++ : tally[k].differ++; };
const note = (k, s, msg) => { if (!tally[k].first) tally[k].first = `seed ${s}: ${msg}`; };
for (const s of seeds) {
  // 1. rack (garden) : t, midi, instrument per part; len vs d; gain present only on play
  const R = rack(s), G = passage('track', 'garden', s).phrases[0];
  for (const part of Object.keys(R.parts)) {
    const a = R.parts[part].notes, b = G.notes.filter(n => n.part === part);
    const pitchTime = a.length === b.length && a.every((n, i) => r6(n.at) === r6(b[i].t) && n.midi === b[i].midi);
    bump('rack/' + part + ' at+midi', pitchTime); if (!pitchTime) note('rack/' + part + ' at+midi', s, JSON.stringify([a.slice(0, 3), b.slice(0, 3)]));
    const inst = b.every(n => n.instrument === R.parts[part].instrument); bump('rack/' + part + ' instrument', inst);
    const lens = pitchTime && a.every((n, i) => r6(n.len) === r6(b[i].d)); bump('rack/' + part + ' len==d', lens);
    if (!lens && pitchTime) note('rack/' + part + ' len==d', s, `jams len ${a[0].len} vs play d ${b[0].d} (ratio ${r6(b[0].d / a[0].len)})`);
  }
  // 2. score : melody midi/at vs play garden melody; names
  const S = score(s, false), mel = G.notes.filter(n => n.part === 'melody');
  const sm = S.notes.length === mel.length && S.notes.every((n, i) => r6(n.at) === r6(mel[i].t) && n.midi === mel[i].midi);
  bump('score at+midi', sm);
  const names = S.notes.map(n => n.name).join(' ') === G.melody; bump('score names', names); if (!names) note('score names', s, S.text + ' || ' + G.melody);
  // 3. genre, jazz at three rides and electronica
  for (const [st, ride] of [['jazz', null], ['jazz', 1], ['jazz', 3.5], ['electronica', null]]) {
    const A = genre(st, s, ride), B = passage('track', st, s, ride ? { ride } : {}).phrases[0];
    const key = `genre/${st}${ride ? '?ride=' + ride : ''}`;
    const chords = A.chords === B.chords; bump(key + ' chords', chords); if (!chords) note(key + ' chords', s, A.chords + ' || ' + B.chords);
    for (const part of Object.keys(A.parts)) {
      const a = A.parts[part].notes, b = B.notes.filter(n => n.part === part);
      // play sorts by t then part, jams by t only (stable); compare as multisets of (t, d, midi)
      const ka = a.map(n => `${r6(n.at)}|${r6(n.len)}|${n.midi}`).sort(), kb = b.map(n => `${r6(n.t)}|${r6(n.d)}|${n.midi}`).sort();
      const ok = ka.length === kb.length && ka.every((v, i) => v === kb[i]); bump(key + '/' + part + ' t+d+midi', ok);
      if (!ok) note(key + '/' + part + ' t+d+midi', s, `${ka.length} vs ${kb.length}; ${ka.slice(0, 2)} || ${kb.slice(0, 2)}`);
    }
  }
}
console.log(`seeds: ${seeds.length} (1..${N}, 1000 LCG, 4294967295)`);
for (const [k, v] of Object.entries(tally)) console.log(`${v.differ ? 'DIFFER' : 'same  '} ${k}: ${v.same} same, ${v.differ} differ${v.first ? '  first: ' + v.first : ''}`);
