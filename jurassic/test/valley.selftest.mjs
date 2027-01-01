// node jurassic/test/valley.selftest.mjs
//
// Gates jurassic/valley/: the page is what tools/bake.mjs would write, every
// citation and link lands, every field note can be earned and every ending
// reached, the valley is the size we say and remembers what is done in it, and
// both animals can live a life, raise young and hand it on.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url)), D = join(HERE, '..', 'valley'), at = (p) => join(D, p), read = (p) => readFileSync(at(p), 'utf8'), load = (p) => import(at(p));
let failures = 0; const ck = (c, m) => { if (c) console.log(`  ✓ ${m}`); else { failures++; console.error(`  ✗ ${m}`); } }, near = (a, b, t) => Math.abs(a - b) <= t;

const { SOURCES, BY_KEY, shortCite } = await load('js/sources.js'), { NOTES, NOTE } = await load('js/notes.js'), { FOSSILS, FOSSIL, fate } = await load('js/fossils.js'), { OUTLINES } = await load('js/outlines.js');
const { READ, TOPICS, CAST10, castText, metres, yearWords, birthWords, BORN, GROWN } = await load('js/words.js'), { placeSVG, yearSVG, CENSUS, CLANS, censusSVG, censusKey, castButtons, birthSVG } = await load('js/figures.js'), { skeletonSVG } = await load('js/skeleton.js'), { wetKm } = await load('js/seasons.js'), { bake, cite } = await load('tools/bake.mjs');
const { Sim, World, CAST, YEAR, LIVES } = await load('engine/sim.js'), L = await load('engine/land.js'), { ANIMALS } = await load('engine/anatomy.js'), { Rig } = await load('engine/rig.js'), { live } = await load('tools/bots.mjs');

console.log('— the bibliography —');
{
  const known = (ks) => ks?.length > 0 && ks.every((k) => BY_KEY[k]);
  ck(new Set(SOURCES.map((s) => s.k)).size === SOURCES.length && SOURCES.length >= 140, `${SOURCES.length} sources, no key used twice`);
  const dois = SOURCES.filter((s) => s.doi).map((s) => s.doi.toLowerCase()); ck(new Set(dois).size === dois.length && dois.every((d) => /^10\.\d{4,}\/\S+$/.test(d)), `${dois.length} DOIs, well formed and distinct`);
  ck(SOURCES.every((s) => READ[s.read] && s.note && s.a && s.t && s.j), 'every source says how it was read and what it is for');
  ck(SOURCES.every((s) => s.topics.length && s.topics.every((t) => TOPICS[t])), 'every topic has a name in the filter');
  ck(new Set(SOURCES.map((s) => shortCite(s.k))).size === SOURCES.length, 'no two sources are cited by the same name and year');
  ck(NOTES.every((n) => known(n.src) && ['found', 'inferred', 'ours'].includes(n.tag)) && FOSSILS.every((f) => known(f.src)), 'notes and fossils cite sources that exist');
}

console.log('— the page —');
{
  const h = read('index.html'); ck(bake() === h, 'index.html is what tools/bake.mjs writes');
  for (const [f, dir] of [['index.html', ''], ['play/index.html', 'play']]) {
    const t = read(f), ids = [...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), refs = [...t.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    ck(new Set(ids).size === ids.length, `${f}: no id used twice`); const lost = refs.filter((r) => r.startsWith('#')).filter((r) => !ids.includes(r.slice(1))); ck(!lost.length, `${f}: every in-page link lands${lost.length ? ': ' + lost.slice(0, 4) : ''}`);
    const gone = refs.filter((r) => !/^(#|https?:|mailto:|data:)/.test(r)).filter((r) => { const p = r.split('#')[0].split('?')[0], q = join(D, dir, p); return !existsSync(/\/$|^\.\.?$/.test(p) || !p ? join(q, 'index.html') : q); }); ck(!gone.length, `${f}: every file it asks for is there${gone.length ? ': ' + gone : ''}`);
    for (const m of t.matchAll(/og:image" content="https:\/\/jurassic\.mino\.mobi\/valley\/([^"]+)"/g)) ck(existsSync(at(m[1])), `${f}: its preview image exists`);
  }
  for (const c of ['page', 'play']) for (const m of read(`css/${c}.css`).matchAll(/url\(["']?(?!data:|#)([^)"']+)["']?\)/g)) if (!/^%23|^#/.test(m[1])) ck(existsSync(join(D, 'css', m[1])), `${c}.css: ${m[1]} is there`);
  ck(!/\d{2}\.\d{3,}\s*°?\s*[SW]\b|latitude\s*\d/i.test(h + NOTES.map((n) => n.b) + FOSSILS.map((f) => f.where + f.text)), 'no quarry coordinates');
  const served = ['js', 'engine', 'play'].flatMap((d) => readdirSync(at(d)).filter((f) => f.endsWith('.js')).map((f) => d + '/' + f)), tools = served.filter((f) => /(?:from|import\() ?'[^']*tools\//.test(read(f))); ck(!tools.length, `nothing the site loads comes out of tools/, which is not shipped${tools.length ? ': ' + tools : ''}`);
  const stops = [...read('tools/page.html').matchAll(/data-y="([\d.]+)"(?: data-d="([\d.]+)")?/g)].map((m) => [+m[1], +m[2]]); ck(stops.length > 6 && stops.every((s, i) => !i || s[0] >= stops[i - 1][0] && !(s[1] < stops[i - 1][1])), 'scrolling down the page never turns the year or the day back');
}

console.log('— the drawings —');
{
  const all = [340, 760].flatMap((w) => [placeSVG(w), ...[0, .2, .5, .97].map((y) => yearSVG(y, w)), ...CENSUS.map((_, i) => censusSVG(i, w)), ...[BORN, 6, GROWN].map((k) => birthSVG(k, w))]).concat(castButtons('eoraptor'), ...FOSSILS.map((f) => skeletonSVG(f.life, { keep: f.keep, unsure: f.unsure })), ...CENSUS.map((_, i) => censusKey(i)), ...CAST10.map((k) => castText(k, cite))); ck(all.every((s) => s && !/NaN|undefined|Infinity/.test(s)), `${all.length} drawings and captions, with no numbers gone missing`);
  ck(CENSUS.every((c) => c.rows.every((r) => OUTLINES[r[0]] && CLANS[r[4]]) && c.rows.reduce((s, r) => s + r[3], 0) <= 100), 'the count of fossils fits in its hundred places'); ck(near(CENSUS[0].rows.reduce((s, r) => s + parseFloat(r[2]), 0), 100, 3), 'and adds up to a hundred, near enough'); ck(parseFloat(CENSUS[0].rows[0][2]) === 59.5 && parseFloat(CENSUS[1].rows[0][2]) === 90.3, 'with the published shares for Hyperodapedon and Exaeretodon');
  ck(CAST10.every((k, i) => !i || OUTLINES[k].box[2] >= OUTLINES[CAST10[i - 1]].box[2] * .78), 'the line-up runs from small to large'); ck(CAST10.every((k) => NOTE['see.' + k] && CAST[k] && OUTLINES[k]), 'and everyone in it lives in the valley'); ck(/1\.7 kg/.test(birthWords(BORN)) && /12 kg/.test(birthWords(GROWN)), 'birth and death weights are the published ones');
  const [w0, all0] = wetKm(.2), [w1] = wetKm(.95); ck(w0 === all0 && w1 < all0 * .4 && w1 > 3, `water lies in ${w0.toFixed(0)} km of river bed in the green months and ${w1.toFixed(0)} at the end of the dry`); ck(yearWords(.2, ...wetKm(.2)) !== yearWords(.95, ...wetKm(.95)), 'and the page says so');
}

console.log('— the valley —');
{
  ck(L.WIDE === 5000 && L.LONG === 12000, 'five kilometres by twelve, a tenth of the real one each way'); const B = [[L.EDGE.west, 0], [L.EDGE.east, 0]].map(([x, z]) => L.heightAt(x + Math.sign(x) * 150, z)); ck(B[0] > 20 && B[1] > L.FLOOD + 3, `hills shut it in (${B.map((v) => v.toFixed(0) + ' m').join(' and ')})`);
  const P = L.findPools(); ck(P.filter((p) => p.bed < L.LOW - .2).length >= 6, `${P.length} pools, and enough of them outlast the dry season`); ck(L.heightAt(310.5, -2000.25) === L.heightAt(310.5, -2000.25), 'the ground is the same every time you ask');
  const w = new World(5), n = w.bands.reduce((s, b) => s + b.n, 0); ck(n > 700 && n < 1600, `${n} animals live in it at once`); ck([...new Set(w.bands.map((b) => b.k))].length >= 9, 'of every kind in the line-up');
  const T = w.t; w.skip(YEAR * 12); ck(near(w.t - T, YEAR * 12, 1) && w.bands.every((b) => Number.isFinite(b.x + b.z) && b.n > 0) && CAST10.every((k) => w.bands.some((b) => b.k === k)), 'and twelve years later nobody has died out');
  w.bury({ x: 10, z: 20, yaw: 1, k: 'herrerasaurus', s: 1, who: 2 }); const r = new World(5, JSON.parse(JSON.stringify(w.save()))); ck(r.bones.some((b) => b.who === 2) && near(r.t, w.t, .2) && JSON.stringify(w.save()).length < 40000, `a valley can be put away and taken out again, in ${(JSON.stringify(w.save()).length / 1000).toFixed(1)} kB`);
}

console.log('— the animals —');
{
  for (const t of ['sculpt']) ck(execFileSync(process.execPath, [at(`tools/${t}.mjs`), '--check']).toString().includes('matches'), 'the sculpted models match their recipe');
  const buf = gunzipSync(readFileSync(at('engine/animals.bin.gz'))), head = JSON.parse(buf.subarray(8, 8 + buf.readUInt32LE(4)).toString()); ck(CAST10.every((k) => head[k]?.tris > 2000) && ['bones', 'burrow', 'nest', 'egg', 'den'].every((k) => head[k]), 'the pack holds everybody, their nests, their burrows and their bones');
  ck(Object.keys(ANIMALS).every((k) => !OUTLINES[k] || near(OUTLINES[k].box[2], ANIMALS[k].L, ANIMALS[k].L * .2)), 'and each is as long as we say'); ck(parseFloat(metres('herrerasaurus')) > 3.8 && parseFloat(metres('saurosuchus')) >= 5, `Herrerasaurus ${metres('herrerasaurus')}, Saurosuchus ${metres('saurosuchus')}`);
  const line = [], tips = (rig) => rig.gait.feet.map((f, j) => rig.P[rig.index[(j > 1 ? 'fing' : 'toes') + (f.side > 0 ? 'R' : 'L')]]); let worst = 0, few = 1e9; for (const k of Object.keys(ANIMALS)) { const J = ANIMALS[k]; let bad = 0; for (const v of [J.gait.walk * .6, J.gait.walk, J.gait.run * .5, J.gait.run]) { const rig = new Rig(k, 1), dt = 1 / 120, was = []; let x = 0, n = 0; rig.gait.phase = .1; for (let i = 0; i < 600; i++) { x += v * dt; rig.pose({ x, z: 0, yaw: 0, v, yawRate: 0 }, dt, () => 0); const T = tips(rig); rig.gait.feet.forEach((f, j) => { const o = was[j]; if (f.planted && i > 240 && o?.p === f.p) { n++; bad = Math.max(bad, Math.hypot(T[j][0] - o.t[0], T[j][2] - o.t[2])); } else was[j] = f.planted && i > 240 ? { p: f.p, t: T[j].slice() } : null; }); } few = Math.min(few, n); } worst = Math.max(worst, bad / J.hip); line.push(bad * 100); } ck(few > 60 && worst < .01, `the feet of all ${line.length} stay where they are put down, to ${Math.max(...line).toFixed(2)} cm, from a stroll to a run`);
}

console.log('— the game —');
{
  const code = read('engine/sim.js') + read('play/play.js'), built = new Set([...code.matchAll(/_note\('([a-z]+)\.' \+/g)].map((m) => m[1])), stuck = NOTES.filter((n) => !new RegExp(`['"]${n.id.replace('.', '\\.')}['"]`).test(code) && !built.has(n.id.split('.')[0])); ck(!stuck.length, `all ${NOTES.length} field notes can be found${stuck.length ? ', except ' + stuck.map((n) => n.id) : ''}`);
  const bite = [...code.match(/BITE = \{([^}]+)\}/)[1].matchAll(/(\w+):/g)].map((m) => m[1]), got = {}; for (const life of ['herrerasaurus', 'chiniquodon']) for (const cause of ['starve', 'thirst', 'drown', ...bite]) for (const grown of [0, 1]) for (const age of [.5, 3]) for (const heirs of [0, 2]) for (const dry of [.1, .9]) for (const flood of cause === 'drown' ? [0, .6] : [0]) { const f = fate({ life, grown, raised: 0 }, { cause, age, heirs, dry, flood }); if (!f || f.life !== (life === 'herrerasaurus' ? 'herr' : 'cyn')) got.BAD = cause; else got[f.id] = 1; }
  const miss = FOSSILS.filter((f) => !got[f.id]).map((f) => f.id); ck(!got.BAD && !miss.length, `a life can end as each of the ${FOSSILS.length} fossils, and there are none nobody can become${miss.length ? ': ' + miss : ''}`); const why = code.match(/WHY = \{(.+)\};/)[1]; ck(['starve', 'thirst', 'drown', ...bite].every((c) => why.includes(c + ':')), 'and the game can say what killed you');
  const runs = [['herrerasaurus', 22], ['chiniquodon', 22], ['chiniquodon', 11], ['herrerasaurus', 55]].map(([life, s]) => live(life, s, 2)), of = (l) => runs.filter((r) => r.life === l); for (const l of ['herrerasaurus', 'chiniquodon']) { const R = of(l), t = (k) => R.reduce((s, r) => s + r[k], 0); ck(R.every((r) => r.years > 1.5) && t('born') > 4 && t('raised') > 2 && t('hunted') > 2 && t('notes') > 30, `patient ${l === 'herrerasaurus' ? 'Herrerasaurus' : 'Chiniquodon'} players: ${t('born')} young born, ${t('raised')} raised, hunted ${t('hunted')} times`); }
  const s = new Sim('herrerasaurus', { seed: 9 }); s.size(s.p, 1); s.beasts.push(s._beast('herrerasaurus', s.p.x + 2, s.p.z, .3, { role: 'kid', state: 'follow', fed: .8, k: 0 })); const put = JSON.parse(JSON.stringify({ w: s.w.save(), me: s.save() })), b = Sim.load(new World(9, put.w), put.me); ck(b.kin.length === 1 && near(b.p.x, s.p.x, .01) && b.gen === 1, 'a life can be put down and picked up, with its young'); s.hurt(9, 'saurosuchus'); const e = s.drain().find((q) => q.type === 'death'), k = s.heir(); ck(e?.heirs === 1 && k?.gen === 2 && k.p.s < 1 && k.w === s.w && k.w.bones.some((q) => q.who === 1), 'its young can be played next, in a valley where your bones lie'); for (let i = 0; i < 600; i++) k.step(1 / 30, { mag: 1, dir: i * .01 }); ck(Number.isFinite(k.p.x + k.p.z), 'without a hitch');
  for (const life of ['herrerasaurus', 'chiniquodon']) { const q = new Sim(life, { seed: 4 }); let n = 0, d = null; while (q.phase === 'life' && n++ < 30 * YEAR * 2) { q.step(1 / 30, { mag: 0, dir: 0 }); for (const g of q.drain()) if (g.type === 'death') d = g; } ck(d && fate(q, d), `a ${life === 'herrerasaurus' ? 'Herrerasaurus' : 'Chiniquodon'} that does nothing at all dies of it (${d?.cause}, ${(q.time / 60).toFixed(1)} min)`); }
  const c = new Sim('chiniquodon', { seed: 4 }); c.enter(c.hole); c.p.food = .01; let n = 0, d = null; while (c.phase === 'life' && n++ < 30 * 300) { c.step(1 / 30, {}); for (const g of c.drain()) if (g.type === 'death') d = g; } ck(d?.cause === 'starve' && d.hole && fate(c, d).id === 'sleepers', 'and a burrow keeps out everything except hunger');
}

console.log('— the thumbstick —');
{
  const { shape, RADIUS, DEAD, WALK } = await load('play/stick.js'), M = (s) => Math.hypot(s.x, s.y); ck(M(shape(0, -DEAD * .9 * RADIUS)) === 0 && M(shape(0, -DEAD * 1.3 * RADIUS)) > 0, 'a resting thumb does nothing, a small push does something'); ck(!shape(0, -RADIUS * (WALK - .05)).run && shape(0, -RADIUS * (WALK + .05)).run, 'inside the ring you walk, past it you run');
  let mono = true, was = 0; for (let m = WALK + .01; m < 2; m += .01) { const l = M(shape(m * RADIUS * .6, -m * RADIUS * .8)); if (l < was - 1e-9 || l > 1 + 1e-9) mono = false; was = l; } ck(mono && near(was, 1, 1e-6), 'pushing harder never does less, and never more than all of it'); const a = shape(RADIUS * .4, -RADIUS * .4), b = shape(-RADIUS * .4, RADIUS * .4); ck(near(a.x, -b.x, 1e-9) && near(a.y, -b.y, 1e-9), 'left is as good as right');
}

console.log(failures ? `\n✗ ${failures} failed` : '\n✓ the valley holds'); process.exit(failures ? 1 : 0);
