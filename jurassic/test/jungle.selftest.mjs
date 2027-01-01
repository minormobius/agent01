// node jurassic/test/jungle.selftest.mjs
//
// Gates jurassic/jungle/: the page is what tools/bake.mjs would write, every
// citation and link lands, every field note can be earned and every ending
// reached, the snake weighs and bends the way the sources say, the forest closes
// over in the right order, and both animals can live a life and hand it on.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url)), D = join(HERE, '..', 'jungle'), at = (p) => join(D, p), read = (p) => readFileSync(at(p), 'utf8'), load = (p) => import(at(p));
let failures = 0; const ck = (c, m) => { if (c) console.log(`  ✓ ${m}`); else { failures++; console.error(`  ✗ ${m}`); } }, near = (a, b, t) => Math.abs(a - b) <= t;

const { SOURCES, BY_KEY, shortCite } = await load('js/sources.js'), { NOTES, NOTE, TAGS, mine } = await load('js/notes.js'), { FOSSILS, FOSSIL, fate } = await load('js/fossils.js'), { OUTLINES } = await load('js/outlines.js');
const W = await load('js/words.js'), F = await load('js/figures.js'), { skeletonSVG } = await load('js/skeleton.js'), { bake, cite } = await load('tools/bake.mjs'), { sky } = await load('js/grove.js');
const { Sim, World, CAST, YEAR, LIVES, SNAKE } = await load('engine/sim.js'), L = await load('engine/land.js'), { ANIMALS } = await load('engine/anatomy.js'), { Rig } = await load('engine/rig.js'), { Body, N, kgOf, lengthOf } = await load('engine/snake.js'), { live } = await load('tools/bots.mjs');

console.log('— the bibliography —');
{
  const known = (ks) => ks?.length > 0 && ks.every((k) => BY_KEY[k]);
  ck(new Set(SOURCES.map((s) => s.k)).size === SOURCES.length && SOURCES.length >= 130, `${SOURCES.length} sources, no key used twice`);
  const dois = SOURCES.filter((s) => s.doi).map((s) => s.doi.toLowerCase()); ck(new Set(dois).size === dois.length && dois.every((d) => /^10\.\d{4,}\/\S+$/.test(d)), `${dois.length} DOIs, well formed and distinct`);
  ck(SOURCES.every((s) => W.READ[s.read] && s.note && s.a && s.t && s.j), 'every source says how it was read and what it is for');
  ck(SOURCES.every((s) => s.topics.length && s.topics.every((t) => W.TOPICS[t])), 'every topic has a name in the filter');
  ck(new Set(SOURCES.map((s) => shortCite(s.k))).size === SOURCES.length, 'no two sources are cited by the same name and year');
  ck(NOTES.every((n) => known(n.src) && TAGS[n.tag]) && FOSSILS.every((f) => known(f.src)), 'notes and fossils cite sources that exist');
}

console.log('— the page —');
{
  const h = read('index.html'); ck(bake() === h, 'index.html is what tools/bake.mjs writes');
  for (const [f, dir] of [['index.html', ''], ['play/index.html', 'play']]) {
    const t = read(f), ids = [...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), refs = [...t.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    ck(new Set(ids).size === ids.length, `${f}: no id used twice`); const lost = refs.filter((r) => r.startsWith('#')).filter((r) => !ids.includes(r.slice(1))); ck(!lost.length, `${f}: every in-page link lands${lost.length ? ': ' + lost.slice(0, 4) : ''}`);
    const gone = refs.filter((r) => !/^(#|https?:|mailto:|data:)/.test(r)).filter((r) => { const p = r.split('#')[0].split('?')[0], q = join(D, dir, p); return !existsSync(/\/$|^\.\.?$/.test(p) || !p ? join(q, 'index.html') : q); }); ck(!gone.length, `${f}: every file it asks for is there${gone.length ? ': ' + gone : ''}`);
    for (const m of t.matchAll(/og:image" content="https:\/\/jurassic\.mino\.mobi\/jungle\/([^"]+)"/g)) ck(existsSync(at(m[1])), `${f}: its preview image exists`);
  }
  for (const c of ['page', 'play', 'base']) for (const m of read(`css/${c}.css`).matchAll(/url\(["']?(?!data:|#)([^)"']+)["']?\)/g)) if (!/^%23|^#/.test(m[1])) ck(existsSync(join(D, 'css', m[1])), `${c}.css: ${m[1]} is there`);
  ck(!/\d{1,2}\.\d{3,}\s*°?\s*[NW]\b|latitude\s*\d/i.test(h + NOTES.map((n) => n.b) + FOSSILS.map((f) => f.where + f.text)), 'no coordinates');
  const served = ['js', 'engine', 'play'].flatMap((d) => readdirSync(at(d)).filter((f) => f.endsWith('.js')).map((f) => d + '/' + f)), tools = served.filter((f) => /(?:from|import\() ?'[^']*tools\//.test(read(f))); ck(!tools.length, `nothing the site loads comes out of tools/, which is not shipped${tools.length ? ': ' + tools : ''}`);
  const S = [...read('tools/page.html').matchAll(/data-a="([\d.]+)" data-d="([\d.]+)" data-who="(\w+)"/g)].map((m) => [+m[1], +m[2], m[3]]), A = S.map((s) => s[0]); ck(S.length > 10 && A.every((a, i) => !i || a >= A[i - 1]) && A[0] === 0 && A.at(-1) === 6, 'scrolling down the page never goes back in time, and ends in the closed forest'); ck(S.every(([a, , who]) => a < 1 || a >= 3 ? true : who) && S.filter((s) => s[0] >= 6 && s[1]).every((s, i, q) => !i || s[1] >= q[i - 1][1]), 'and once the forest has closed the day runs forward too');
  const before = sky(.9), dark = sky(1.1), after = sky(2.6), end = sky(6); ck(before.dark === 0 && before.canopy === 0 && dark.dark > .9 && dark.ash > .5 && after.dark === 0 && end.canopy > .85 && end.ash === 0 && [3, 4, 5, 6].every((a) => sky(a).canopy > sky(a - 1).canopy), 'light, then dark and ash, then light again, and the roof closes last');
}

console.log('— the drawings —');
{
  const wide = [340, 760], all = wide.flatMap((w) => [...[-1, 0, 2, 6].map((m) => F.kindsSVG(m, w)), ...W.MARKS.map((m) => F.sizeSVG(m[0], w)), ...[0, 2, 6, 9].map((t) => F.squeezeSVG(t, w)), F.heatSVG(w)]).concat(F.castButtons('titanoboa'), F.sizeTicks(), ...FOSSILS.map((f) => skeletonSVG(f.life, { keep: f.keep, unsure: f.unsure })), ...W.CAST9.map((k) => W.castText(k, cite)), ...FOSSILS.map((f) => W.fossilText(f, cite)), ...[-1, 0, .5, 3, 6].map(W.kindsWords), ...W.MARKS.map((m) => W.sizeWords(m[0])), ...[0, 2, 6].map(W.squeezeWords), ...[0, .5, .93, 1, 1.3, 3, 6].map((a) => W.gaugeWords(a, .4)).map((q) => JSON.stringify(q))); ck(all.every((s) => s && !/NaN|undefined|Infinity/.test(s)), `${all.length} drawings and captions, with no numbers gone missing`);
  ck(W.LOST === 45 && W.BACK === 6 && W.fresh(-1) === 0 && W.fresh(6) === 45 && W.fresh(3) > 15 && W.fresh(3) < 30, 'forty-five kinds of plant in a hundred go, and it takes six million years for as many to come back'); ck(W.pressure(0) === 1 && near(W.pressure(6), .5, .01), 'half the pressure is gone in six seconds');
  ck(W.CAST9.every((k) => CAST[k] && (SNAKE[k] || OUTLINES[k])), 'everyone in the line-up lives in the forest');
}

console.log('— the snake —');
{
  ck(W.MARKS.slice(0, 3).every(([m, kg]) => near(W.snakeKg(m), kg, kg * .02)) && near(kgOf(12.8), 1135, 60) && near(lengthOf(kgOf(7)), 7, .01), `12.8 metres weighs ${kgOf(12.8).toFixed(0)} kg, and the paper says 1,135`); ck(near(kgOf(2), 5.4, .1) && LIVES.titanoboa.start < 2.2, 'and it is born two metres long');
  let worst = 0, in_ = 0; const lumpy = (x, z) => .4 * Math.sin(x * .3) * Math.cos(z * .25); for (const len of [2, 6, 12.8]) for (const swim of [0, 1]) { const b = new Body(len, 0, 0, 0, lumpy); let x = 0, z = 0, yaw = 0; for (let i = 0; i < 900; i++) { const v = len * .22; yaw += Math.sin(i * .006) * .012; x += Math.cos(yaw) * v / 60; z -= Math.sin(yaw) * v / 60; b.step(1 / 60, { L: len, x, z, yaw, v, swim, dep: .1, water: swim ? 3 : -9 }, lumpy, null); if (i < 60) continue; let s = 0; for (let k = 1; k < N; k++) s += Math.hypot(b.q[k * 3] - b.q[k * 3 - 3], b.q[k * 3 + 1] - b.q[k * 3 - 2], b.q[k * 3 + 2] - b.q[k * 3 - 1]); worst = Math.max(worst, Number.isFinite(s) ? Math.abs(s / len - 1) : 9); for (let k = 0; k < N; k++) in_ = Math.max(in_, lumpy(b.q[k * 3], b.q[k * 3 + 2]) - b.q[k * 3 + 1]); } } ck(worst < .05, `crawling and swimming, it stays as long as it is, within ${(worst * 100).toFixed(1)}%`); ck(in_ < .02, 'and never goes into the ground');
}

console.log('— the forest —');
{
  ck(L.WIDE === 2400 && L.LONG === 3200, '2.4 kilometres by 3.2'); const B = [[L.EDGE.west - 60, 0], [L.EDGE.east + 60, 0], [0, L.EDGE.north - 60], [0, L.EDGE.south + 60]].map(([x, z]) => L.heightAt(x, z)); ck(B.every(Number.isFinite), `it has an edge on every side (${B.map((v) => v.toFixed(0)).join(', ')} m)`);
  ck(near(L.table(.99), L.LOW, .1) && L.table(.4) === L.HIGH && L.HIGH - L.LOW > 2, `the river rises ${(L.HIGH - L.LOW).toFixed(1)} m and falls again`); ck(L.heightAt(310.5, -200.25) === L.heightAt(310.5, -200.25), 'the ground is the same every time you ask');
  let roof = 0, n = 0, wet = [0, 0]; for (let x = -1000; x <= 1000; x += 40) for (let z = -1400; z <= 1400; z += 40) { const c = L.channel(x, z, {}); const h = L.heightAt(x, z); if (h < L.LOW) wet[0]++; if (h < L.HIGH) wet[1]++; if (h > L.HIGH) roof += L.coverAt(x, z, null); n++; void c; } ck(roof / (n - wet[1]) > .8, `${Math.round(roof / (n - wet[1]) * 100)}% of the dry ground is under leaves`); ck(wet[1] > wet[0] * 1.5, `the flood covers ${Math.round(wet[1] / n * 100)}% of it, low water ${Math.round(wet[0] / n * 100)}%`);
  const w = new World(5), many = w.bands.reduce((s, b) => s + b.n, 0); ck(many > 300 && W.CAST9.every((k) => w.bands.some((b) => b.k === k)), `${many} animals live in it at once, of every kind in the line-up`); for (let i = 0; i < 4000; i++) w.tick(1.5); ck(w.year >= 9 && w.bands.every((b) => Number.isFinite(b.x + b.z) && b.n > 0) && W.CAST9.every((k) => w.bands.some((b) => b.k === k)), 'and ten years later nobody has died out');
  w.graves.push({ x: 1, z: 2, k: 'titanoboa', s: 9, who: 2, yr: 3 }); const s = JSON.stringify(w.save()), r = new World(5, JSON.parse(s)); ck(r.graves.some((g) => g.who === 2) && near(r.t, w.t, .2) && s.length < 40000, `a river can be put away and taken out again, in ${(s.length / 1000).toFixed(1)} kB`);
}

console.log('— the animals —');
{
  ck(execFileSync(process.execPath, [at('tools/sculpt.mjs'), '--check']).toString().includes('matches'), 'the sculpted models match their recipe');
  const buf = gunzipSync(readFileSync(at('engine/animals.bin.gz'))), head = JSON.parse(buf.subarray(8, 8 + buf.readUInt32LE(4)).toString()); ck([...Object.keys(ANIMALS), 'boa'].every((k) => head[k]?.tris > 400), `the pack holds everybody (${Object.keys(head).length} models)`);
  ck(Object.keys(ANIMALS).every((k) => !OUTLINES[k] || near(OUTLINES[k].box[2], ANIMALS[k].L, ANIMALS[k].L * .2)), 'and each is as long as we say');
  const line = []; let worst = 0, few = 1e9; for (const k of Object.keys(ANIMALS).filter((q) => ANIMALS[q].gait?.walk && new Rig(q, 1).gait?.feet?.length)) { const J = ANIMALS[k]; let bad = 0; for (const v of [J.gait.walk * .6, J.gait.walk, (J.gait.run || J.gait.walk * 1.4) * .8]) { const rig = new Rig(k, 1), dt = 1 / 120, was = []; let x = 0, n = 0; rig.gait.phase = .1; const tips = () => rig.gait.feet.map((f, j) => rig.P[rig.index[(j > 1 ? 'fing' : 'toes') + (f.side > 0 ? 'R' : 'L')]]); for (let i = 0; i < 600; i++) { x += v * dt; rig.pose({ x, z: 0, yaw: 0, v, yawRate: 0 }, dt, () => 0); const T = tips(); rig.gait.feet.forEach((f, j) => { const o = was[j]; if (!T[j]) return; if (f.planted && i > 240 && o?.p === f.p) { n++; bad = Math.max(bad, Math.hypot(T[j][0] - o.t[0], T[j][2] - o.t[2])); } else was[j] = f.planted && i > 240 ? { p: f.p, t: T[j].slice() } : null; }); } few = Math.min(few, n); } worst = Math.max(worst, bad / J.hip); line.push(k + ' ' + (bad * 100).toFixed(2)); } ck(line.length >= 4 && few > 40 && worst < .02, `the feet of all ${line.length} walkers stay where they are put down (cm: ${line.join(', ')})`);
}

console.log('— the game —');
{
  const code = read('engine/sim.js') + read('play/play.js'), stuck = NOTES.filter((n) => !new RegExp(`['"]${n.id.replace('.', '\\.')}['"]`).test(code)); ck(!stuck.length && ['titanoboa', 'cerrejonisuchus'].every((l) => mine(l).length > 25), `all ${NOTES.length} field notes can be found${stuck.length ? ', except ' + stuck.map((n) => n.id) : ''}`);
  const got = {}, causes = ['starve', 'drown', 'titanoboa', 'palaeophiid', 'anthracosuchus', 'acherontisuchus', 'cerrejonisuchus']; for (const life of Object.keys(LIVES)) for (const cause of causes) for (const grown of [0, 1]) for (const age of [.5, 3]) for (const heirs of [0, 2]) for (const s of life === 'titanoboa' ? [2, 6, 11] : [.5, 1]) { const f = fate({ life, grown }, { cause, age, heirs, s }); if (!f || f.life !== (life === 'titanoboa' ? 'boa' : 'croc')) got.BAD = cause; else got[f.id] = 1; }
  const miss = FOSSILS.filter((f) => !got[f.id]).map((f) => f.id); ck(!got.BAD && !miss.length, `a life can end as each of the ${FOSSILS.length} fossils, and there are none nobody can become${miss.length ? ': ' + miss : ''}`); const why = code.match(/WHY = \{(.+)\};/)[1]; ck(causes.every((c) => why.includes(c + ':')), 'and the game can say what killed you');
  const runs = [['titanoboa', 11, 14], ['titanoboa', 25, 14], ['cerrejonisuchus', 11, 14], ['cerrejonisuchus', 32, 14]].map(([life, seed, min]) => ({ life, ...live(life, seed, min) })); for (const l of Object.keys(LIVES)) { const R = runs.filter((r) => r.life === l), sum = (f) => R.reduce((s, r) => s + f(r), 0), big = Math.max(...R.map((r) => r.S.big)); ck(R.every((r) => r.S.meals > 3) && sum((r) => r.S.seen.size) > 30 && (l === 'titanoboa' ? big > 5 : big > .9), `patient ${l === 'titanoboa' ? 'Titanoboa' : 'Cerrejonisuchus'} players: ${sum((r) => r.S.meals)} meals, grown to ${l === 'titanoboa' ? big.toFixed(1) + ' m' : Math.round(big * 200) + ' cm'}, ${sum((r) => r.S.raised)} young, ${sum((r) => r.S.seen.size)} notes`); }
  for (const [l, s, seed, min] of [['titanoboa', 4.9, 5, 9], ['cerrejonisuchus', .98, 5, 9]]) { const sim = new Sim(l, { seed, s }), r = live(l, seed, min, { sim }); ck(r.S.raised > 0 || r.S.kin.length || r.tally.hatch || r.tally.birth, `a grown one finds a mate and has young without being told how (${Object.entries(r.tally).filter(([k]) => /suitor|birth|laid|hatch|leavehome/.test(k)).map(([k, n]) => k + ' ' + n).join(', ')})`); }
  { const s = new Sim('titanoboa', { seed: 9, s: 8 }); s._birth(true); const n = s.raised; ck(n > 10 && n < 45 && s.brood.length === 1, `an eight-metre snake has ${n} young at once, and they leave`); const put = JSON.parse(JSON.stringify({ w: s.w.save(), me: s.save() })), b = Sim.load(new World(9, put.w), put.me); ck(near(b.p.x, s.p.x, .01) && b.brood.length === 1 && b.gen === 1 && near(b.p.s, 8, .01), 'a life can be put down and picked up, with its litter'); s._hurt(9, 'titanoboa'); const e = s.drain().find((q) => q.type === 'death'), k = s.heir(); ck(e?.heirs === 1 && k?.gen === 2 && k.p.s < 5 && k.w === s.w && k.w.graves.some((q) => q.who === 1), 'one of the litter can be played next, on a river where your bones lie'); for (let i = 0; i < 600; i++) k.step(1 / 30, { mag: 1, dir: i * .01 }); ck(Number.isFinite(k.p.x + k.p.z + k.p.s), 'without a hitch'); }
  { const s = new Sim('cerrejonisuchus', { seed: 9, s: 1 }); s.nest = { x: s.p.x, z: s.p.z, n: 12, k: 1 }; s._hatch(1); ck(s.kin.length > 2, `${s.kin.length} hatchlings follow their parent`); const put = JSON.parse(JSON.stringify({ w: s.w.save(), me: s.save() })), b = Sim.load(new World(9, put.w), put.me); ck(b.kin.length === s.kin.length, 'and are still there after a reload'); s._hurt(9, 'anthracosuchus'); const k = s.heir(); ck(k?.gen === 2 && k.p.s < .6, 'and one of them can carry on'); }
  for (const life of Object.keys(LIVES)) { const q = new Sim(life, { seed: 4 }); let n = 0, d = null; while (q.phase === 'life' && n++ < 30 * YEAR * 3) { q.step(1 / 30, { mag: 0, dir: 0 }); for (const g of q.drain()) if (g.type === 'death') d = g; } ck(d && fate(q, d), `a ${life === 'titanoboa' ? 'Titanoboa' : 'Cerrejonisuchus'} that does nothing at all dies of it (${d?.cause}, ${(q.time / 60).toFixed(1)} min)`); }
}

console.log('— the thumbstick —');
{
  const { shape, RADIUS, DEAD, WALK } = await load('play/stick.js'), M = (s) => Math.hypot(s.x, s.y); ck(M(shape(0, -DEAD * .9 * RADIUS)) === 0 && M(shape(0, -DEAD * 1.3 * RADIUS)) > 0, 'a resting thumb does nothing, a small push does something'); ck(!shape(0, -RADIUS * (WALK - .05)).run && shape(0, -RADIUS * (WALK + .05)).run, 'inside the ring you go gently, past it you hurry');
  let mono = true, was = 0; for (let m = WALK + .01; m < 2; m += .01) { const l = M(shape(m * RADIUS * .6, -m * RADIUS * .8)); if (l < was - 1e-9 || l > 1 + 1e-9) mono = false; was = l; } ck(mono && near(was, 1, 1e-6), 'pushing harder never does less, and never more than all of it'); const a = shape(RADIUS * .4, -RADIUS * .4), b = shape(-RADIUS * .4, RADIUS * .4); ck(near(a.x, -b.x, 1e-9) && near(a.y, -b.y, 1e-9), 'left is as good as right');
}

console.log(failures ? `\n✗ ${failures} failed` : '\n✓ the forest stands'); process.exit(failures ? 1 : 0);
