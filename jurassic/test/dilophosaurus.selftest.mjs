// node jurassic/test/dilophosaurus.selftest.mjs
//
// Gates jurassic/dilophosaurus/: the page is what tools/bake.mjs would write,
// every citation and link lands, the game's seven endings and eight injuries
// line up with the museum's records, and the animal still weighs, measures and
// walks as the page says it does.

import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url)), D = join(HERE, '..', 'dilophosaurus'), at = (p) => join(D, p), read = (p) => readFileSync(at(p), 'utf8'), load = (p) => import(at(p));
let failures = 0; const ck = (c, m) => { if (c) console.log(`  ✓ ${m}`); else { failures++; console.error(`  ✗ ${m}`); } }, near = (a, b, t) => Math.abs(a - b) <= t;

const { SOURCES, BY_KEY } = await load('js/sources.js'), { SPECIMENS, SPEC } = await load('js/specimens.js'), { NOTES, INJURY, TAGS } = await load('js/notes.js'), { BONES_INFO } = await load('js/bones.js'), { BONES, JOINTS } = await load('js/skeleton.js');
const { READ, TOPICS } = await load('js/words.js'), { speedOf, armPose, TREES, bodyOf } = await load('js/figures.js'), { bake } = await load('tools/bake.mjs');

console.log('— the bibliography —');
{
  const known = (ks) => ks.every((k) => BY_KEY[k]);
  ck(new Set(SOURCES.map((s) => s.k)).size === SOURCES.length && SOURCES.length >= 100, `${SOURCES.length} sources, no key used twice`);
  const dois = SOURCES.filter((s) => s.doi).map((s) => s.doi.toLowerCase()); ck(new Set(dois).size === dois.length && dois.every((d) => /^10\.\d{4,}\/\S+$/.test(d)), `${dois.length} DOIs, well formed and distinct`);
  ck(SOURCES.every((s) => READ[s.read] && s.note && s.a && s.t && s.j), 'every source says how it was read and what it is for');
  ck(SOURCES.every((s) => s.topics.length && s.topics.every((t) => TOPICS[t])), 'every topic has a name in the filter');
  ck(SPECIMENS.every((s) => known(s.src)) && NOTES.every((n) => n.src.length && known(n.src) && TAGS[n.tag]) && Object.values(BONES_INFO).every((b) => b.src.length && known(b.src)) && TREES.every((t) => known(t.src)), 'specimens, field notes, bones and trees cite sources that exist');
}

console.log('— the page —');
{
  const h = read('index.html'); ck(bake() === h, 'index.html is what tools/bake.mjs writes');
  for (const [f, dir] of [['index.html', ''], ['play/index.html', 'play']]) {
    const t = read(f), ids = [...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), refs = [...t.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    ck(new Set(ids).size === ids.length, `${f}: no id used twice`);
    const lost = refs.filter((r) => r.startsWith('#')).filter((r) => !ids.includes(r.slice(1))); ck(!lost.length, `${f}: every in-page link lands${lost.length ? ': ' + lost.slice(0, 4) : ''}`);
    const gone = refs.filter((r) => !/^(#|https?:|mailto:|data:)/.test(r)).filter((r) => { const [p, hash] = r.split('#'), q = join(D, dir, p.split('?')[0]), file = /\/$|^\.\.?$/.test(p) || !p ? join(q, 'index.html') : q; return !existsSync(file) || (hash && file === at('index.html') && !h.includes(`id="${hash}"`)); }); ck(!gone.length, `${f}: every local file is there${gone.length ? ': ' + gone.slice(0, 4) : ''}`);
    for (const m of t.matchAll(/og:image" content="https:\/\/jurassic\.mino\.mobi\/dilophosaurus\/([^"]+)"/g)) ck(existsSync(at(m[1])), `${f}: its preview image exists`);
  }
  ck(!/\d{2}\.\d{3,}\s*°?\s*N|latitude\s*\d/i.test(h), 'no quarry coordinates');
}

console.log('— bones, injuries and endings —');
const { World } = await load('engine/world.js'), S = await load('engine/sim.js'), W = new World();
{
  const ids = new Set(BONES.map((b) => b.id)); ck(SPECIMENS.every((s) => Object.keys(s.has).every((k) => ids.has(k))), 'every bone a specimen keeps is one we can draw');
  ck([...ids].every((k) => BONES_INFO[k.replace(/[LR]$/, '')]), 'every bone we draw has something to say');
  ck(S.INJURIES.length === 8 && S.INJURIES.every((k) => INJURY[k]) && Object.keys(INJURY).length === 8, 'eight injuries, the same eight in game and page');
  const code = read('engine/sim.js') + read('play/play.js'), stuck = NOTES.filter((n) => !new RegExp(`note\\([^)]*'${n.id}'`).test(code)); ck(!stuck.length, `all ${NOTES.length} field notes can be found in the game${stuck.length ? ', except ' + stuck.map((n) => n.id) : ''}`);
  // Put a body in each kind of place and see which drawer it ends up in.
  const spot = (ok) => { for (let r = 0; r < 260; r += 3) for (let a = 0; a < 6.28; a += 0.21) { const x = r * Math.cos(a), z = r * Math.sin(a); if (ok(x, z)) return [x, z]; } return null; };
  const { duneness } = await load('engine/world.js'), bank = spot((x, z) => W.fromRiver(x, z) > 2 && W.fromRiver(x, z) < 20 && duneness(x, z) < 0.1), away = spot((x, z) => W.fromRiver(x, z) > 60 && duneness(x, z) < 0.3), dune = spot((x, z) => duneness(x, z) > 0.7);
  const body = ([x, z], { year = 7, mass = 300, hurt = 0, mate = 0, sarah = 0 } = {}) => { const s = new S.Sim(W, 1); Object.assign(s.p, { x, z, mass }); s.t = S.YEAR * (year - 1) + 1; s.year = year; S.INJURIES.slice(0, hurt).forEach((k) => { s.injuries[k] = 1; }); const b = s.beasts.find((q) => q.kind === (sarah ? 'sarahsaurus' : 'dilophosaurus') && q !== s.p); s.beasts = mate || sarah ? [Object.assign(b, { x: x + 3, z })] : []; if (sarah) { b.deadT = 5; b.dead = 1; } return S.ending(s); };
  const got = { none: body(dune), TMM43646: body(bank, { sarah: 1 }), MNA: body(away), TMM47006: body(bank, { year: 1, mass: 100 }), UCMP37302: body(bank, { hurt: 6 }), UCMP37303: body(bank, { mate: 1 }), UCMP77270: body(bank, { mass: 360 }) };
  for (const [want, g] of Object.entries(got)) ck(g === want && SPEC[want], `a life can end as ${want}${g === want ? '' : ' (got ' + g + ')'}`);
  ck(Object.keys(got).length === SPECIMENS.length, 'and there are no specimens nobody can become');
  const s = new S.Sim(W, 3); let n = 0, end = null; while (s.phase !== 'over' && n++ < 60 * 400) { s.step(1 / 30, { mx: 0, mz: 0 }); for (const e of s.drain()) if (e.type === 'end') end = e; } ck(end && SPEC[end.ending] && end.cause, `standing still kills you (${end && end.cause}, year ${Math.ceil(s.age)}), without a crash`);
}

console.log('— the animal —');
{
  const { ANIMALS } = await load('engine/anatomy.js'), { Rig } = await load('engine/rig.js'), A = ANIMALS.dilophosaurus, len = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  const buf = gunzipSync(readFileSync(at('engine/animals.bin.gz'))), head = JSON.parse(buf.subarray(8, 8 + buf.readUInt32LE(4)).toString()); ck(head.dilophosaurus.tris > 5000 && Object.keys(ANIMALS).every((k) => head[k]), 'the packed models hold every animal');
  const leg = len(A.leg[0], A.leg[1]) + len(A.leg[1], A.leg[2]) + len(A.leg[2], A.leg[3]); ck(near(leg, 1.412, 0.03), `hindlimb ${(leg * 1000).toFixed(0)} mm; Dececchi et al. (2020) use 1412`);
  const arm = len(A.arm[0], A.arm[1]) / len(A.leg[0], A.leg[1]); ck(near(arm, 0.5, 0.05), `humerus ${(arm * 100).toFixed(0)}% of the femur; Marsh & Rowe: half`);
  ck(near(bodyOf(372).length, 6.03, 0.01) && near(bodyOf(372).hip, 1.13, 0.01), 'the size slider starts at the published length and hip height');
  // Speed: Alexander (1976) with a 33 cm footprint and a 2.60 m stride, worked by hand.
  ck(near(speedOf(33, 260), 0.25 * 9.81 ** 0.5 * 2.6 ** 1.67 / 1.32 ** 1.17, 1e-9) && near(speedOf(33, 260), 2.79, 0.01), 'the trackway calculator gives 2.79 m/s where it should');
  const angle = (p, q, r) => Math.acos(((p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1])) / (Math.hypot(p[0] - q[0], p[1] - q[1]) * Math.hypot(r[0] - q[0], r[1] - q[1]))) * 180 / Math.PI, a0 = armPose(0, 0), a1 = armPose(0, 48), b1 = armPose(85, 0);
  ck(angle(a1.s, a1.e, a1.w) > 90 && angle(a0.s, a0.e, a0.w) < 180 && near(angle(a0.s, a0.e, a0.w) - angle(a1.s, a1.e, a1.w), 48, 0.5), 'the elbow never straightens and never quite makes a right angle, 48° apart'); ck(near(angle(a0.e, a0.s, b1.e), 85, 0.5), 'the upper arm swings 85°'); void JOINTS;
  let worst = 0, few = 1e9, line = [];
  for (const v of [0.8, 1.9, 4, 7, 9.4]) { const r = new Rig('dilophosaurus', 1), dt = 1 / 120; let x = 0, was = {}, slip = 0, n = 0; r.gait.phase = 0.1; for (let i = 0; i < 720; i++) { x += v * dt; r.pose({ x, z: 0, yaw: 0, v, yawRate: 0 }, dt, () => 0); r.gait.feet.forEach((f, k) => { const t = r.P[r.index['toes' + (f.side > 0 ? 'R' : 'L')]]; if (f.planted && i > 240) { const o = was[k]; if (o && o.p === f.p) { n++; slip = Math.max(slip, Math.hypot(t[0] - o.t[0], t[2] - o.t[2])); } else was[k] = { p: f.p, t: t.slice() }; } else was[k] = null; }); } worst = Math.max(worst, slip); few = Math.min(few, n); line.push(`${v} m/s ${(slip * 100).toFixed(1)} cm`); }
  ck(worst < 0.03 && few > 150, `planted feet stay put: ${line.join(', ')}`);
}

console.log('— the thumbstick —');
{
  const { shape, RADIUS, DEAD, WALK } = await import('../dilophosaurus/play/stick.js'), L = (s) => Math.hypot(s.x, s.y), up = (m, was) => shape(0, -m * RADIUS, was);
  ck(L(up(DEAD * 0.9)) === 0 && L(up(DEAD * 1.1)) > 0.2, 'a resting thumb does nothing, a small push does something');
  let mono = true, kind = '', flips = 0; for (const run of [false, true]) { let was = 0; for (let m = DEAD + 0.005; m < 2; m += 0.005) { const s = up(m); if (s.run !== run) continue; if (L(s) < was - 1e-9 || L(s) > 1 + 1e-9) mono = false; was = L(s); } }
  for (let m = 0; m < 1.5; m += 0.01) { const k = up(m).run ? 'run' : 'walk'; if (kind && k !== kind) flips++; kind = k; }
  ck(mono && flips === 1 && up(3).run && near(L(up(3)), 1, 1e-9), 'pushing harder never slows you, and walking becomes running exactly once');
  ck(!up(WALK - 0.02).run && up(WALK - 0.02, true).run, 'a thumb trembling on the ring does not flicker between the two');
  let off = 0; for (let a = 0; a < 6.28; a += 0.1) { const s = shape(Math.cos(a) * 45, Math.sin(a) * 45); off = Math.max(off, Math.abs(Math.sin(Math.atan2(s.y, s.x) - a))); } ck(off < 1e-9, 'it goes where the thumb points');
}

console.log('— the models match their recipe —');
try { console.log('  ✓ ' + execFileSync(process.execPath, [at('tools/sculpt.mjs'), '--check'], { encoding: 'utf8' }).trim().split('\n').pop()); } catch (e) { failures++; console.error('  ✗ ' + String(e.stdout || e.message).trim()); }

if (failures) { console.error(`\n${failures} failure(s)`); process.exit(1); }
console.log('\nall good');
