// node jurassic/test/kansas.selftest.mjs
//
// Gates jurassic/kansas/: the page is what tools/bake.mjs would write, every
// citation and link lands, every field note can be earned and every ending
// reached, and both animals can live a life, grow up and hand it on.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url)), D = join(HERE, '..', 'kansas'), at = (p) => join(D, p), read = (p) => readFileSync(at(p), 'utf8'), load = (p) => import(at(p));
let failures = 0; const ck = (c, m) => { if (c) console.log(`  ✓ ${m}`); else { failures++; console.error(`  ✗ ${m}`); } }, near = (a, b, t) => Math.abs(a - b) <= t;

const { SOURCES, BY_KEY, shortCite } = await load('js/sources.js'), { NOTES } = await load('js/notes.js'), { FOSSILS, FOSSIL, MEALS, fate } = await load('js/fossils.js'), { NEIGHBOURS } = await load('js/neighbours.js'), { OUTLINES } = await load('js/outlines.js');
const { READ, TOPICS, sizeWords, buryWords } = await load('js/words.js'), { DINERS, HOW, TAILS, webSVG, sizeSVG, burySVG, tailSVG, mmOf } = await load('js/figures.js'), { bake, uncited } = await load('tools/bake.mjs');
const S = await load('engine/sim.js'), { BODIES } = await load('engine/bodies.js'), { live } = await load('tools/bots.mjs');

console.log('— the bibliography —');
{
  const known = (ks) => ks?.length > 0 && ks.every((k) => BY_KEY[k]);
  ck(new Set(SOURCES.map((s) => s.k)).size === SOURCES.length && SOURCES.length >= 85, `${SOURCES.length} sources, no key used twice`);
  const dois = SOURCES.filter((s) => s.doi).map((s) => s.doi.toLowerCase()); ck(new Set(dois).size === dois.length && dois.every((d) => /^10\.\d{4,}\/\S+$/.test(d)), `${dois.length} DOIs, well formed and distinct`);
  ck(SOURCES.every((s) => READ[s.read] && s.note && s.a && s.t && s.j && (s.doi || s.url || s.read === 'via' || s.j)), 'every source says how it was read and what it is for');
  ck(SOURCES.every((s) => s.topics.length && s.topics.every((t) => TOPICS[t])), 'every topic has a name in the filter');
  ck(new Set(SOURCES.map((s) => shortCite(s.k))).size === SOURCES.length, 'no two sources are cited by the same name and year');
  ck(NOTES.every((n) => known(n.src) && ['found', 'inferred', 'ours'].includes(n.tag)) && FOSSILS.every((f) => known(f.src)) && MEALS.every((m) => known(m.src)) && NEIGHBOURS.every((n) => known(n.src)) && TAILS.every((t) => known(t.src)), 'notes, fossils, meals, neighbours and sketches cite sources that exist');
}

console.log('— the page —');
{
  const h = read('index.html'); ck(bake() === h, 'index.html is what tools/bake.mjs writes'); const web = new Set(MEALS.flatMap((m) => m.src)), idle = uncited().filter((k) => !web.has(k)); ck(!idle.length, `every source is used somewhere${idle.length ? ', except ' + idle : ''}`);
  for (const [f, dir] of [['index.html', ''], ['play/index.html', 'play']]) {
    const t = read(f), ids = [...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), refs = [...t.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    ck(new Set(ids).size === ids.length, `${f}: no id used twice`); const lost = refs.filter((r) => r.startsWith('#')).filter((r) => !ids.includes(r.slice(1))); ck(!lost.length, `${f}: every in-page link lands${lost.length ? ': ' + lost.slice(0, 4) : ''}`);
    const gone = refs.filter((r) => !/^(#|https?:|mailto:|data:)/.test(r)).filter((r) => { const p = r.split('#')[0].split('?')[0], q = join(D, dir, p); return !existsSync(/\/$|^\.\.?$/.test(p) || !p ? join(q, 'index.html') : q); }); ck(!gone.length, `${f}: every file it asks for is there${gone.length ? ': ' + gone : ''}`);
    for (const m of t.matchAll(/og:image" content="https:\/\/jurassic\.mino\.mobi\/kansas\/([^"]+)"/g)) ck(existsSync(at(m[1])), `${f}: its preview image exists`);
  }
  for (const m of read('css/page.css').matchAll(/url\((?!data:)([^)]+)\)/g)) ck(existsSync(join(D, 'css', m[1])), `page.css: ${m[1]} is there`);
  ck(!/\d{2}\.\d{3,}\s*°?\s*[NW]\b|latitude\s*\d/i.test(h + NOTES.map((n) => n.b) + FOSSILS.map((f) => f.where + f.text)), 'no quarry coordinates');
  const served = ['js', 'engine', 'play'].flatMap((d) => readdirSync(at(d)).filter((f) => f.endsWith('.js')).map((f) => d + '/' + f)), tools = served.filter((f) => /from '[^']*tools\//.test(read(f))); ck(!tools.length, `nothing the site loads comes out of tools/, which is not shipped${tools.length ? ': ' + tools : ''}`);
}

console.log('— the drawings —');
{
  ck(MEALS.every((m) => DINERS[m.eater] && DINERS[m.eaten] && HOW[m.how]), `${MEALS.length} arrows, each between two animals the web can draw`); ck(Object.keys(DINERS).every((n) => MEALS.some((m) => m.eater === n || m.eaten === n)), 'and nobody stands in the web with no arrow');
  ck(NEIGHBOURS.every((n) => S.CAST[n.k] && OUTLINES[n.k] && BODIES[n.k]), 'every neighbour has a body, an outline and a place in the sea');
  const all = [...[2.1, 7, 12.6].flatMap((L) => [sizeSVG(L, 340), sizeSVG(L, 900)]), webSVG(null, 340), ...Object.keys(DINERS).map((n) => webSVG(n, 760)), ...TAILS.map((_, i) => tailSVG(i)), ...[0, 50, 100].map((v) => burySVG(mmOf(v), 400))]; ck(all.every((s) => !/NaN|undefined|Infinity/.test(s)), `${all.length} drawings, with no numbers gone missing`);
  ck(buryWords(36).years === 1000, '36 mm of chalk at 0.036 mm a year is a thousand years'); ck(/30 cm/.test(sizeWords(2.1).top) && /1\.7 m/.test(sizeWords(12.1).top), 'the smallest and largest skulls come out at 30 cm and 1.7 m');
}

console.log('— the animals —');
{
  ck(execFileSync(process.execPath, [at('tools/sculpt.mjs'), '--check']).toString().includes('matches'), 'the sculpted models match their recipe');
  const buf = gunzipSync(readFileSync(at('engine/animals.bin.gz'))), head = JSON.parse(buf.subarray(8, 8 + buf.readUInt32LE(4)).toString()); ck(Object.keys(S.CAST).every((k) => head[k]?.tris > 2000) && head.pteranodonF && Object.keys(S.SHOALS).every((k) => head[k]), 'the pack holds everyone in the cast and every shoal');
  const B = BODIES.pteranodon.bones, len = (n) => { const b = B[BODIES.pteranodon.index[n]]; return Math.hypot(...b.a.map((v, i) => v - b.b[i])); }; ck(len('metaR') > len('humR') * 1.8 && len('p1R') > len('p4R') * 1.6, 'the wing is a Pteranodon’s: a long hand, and a first finger bone far longer than the last');
  ck(near(S.BORN / 7, .30, .01) && S.MOST > 12 && S.MOST < 13.1 && near(S.FLEDGED, 1.76, .001), 'newborn, biggest and smallest known sizes are the published ones'); ck(S.ADULT.m > S.ADULT.f * 1.4, 'two sizes of grown Pteranodon');
}

console.log('— the game —');
{
  const code = read('engine/sim.js') + read('play/play.js'), stuck = NOTES.filter((n) => !new RegExp(`['"]${n.id}['"]`).test(code)); ck(!stuck.length, `all ${NOTES.length} field notes can be found${stuck.length ? ', except ' + stuck.map((n) => n.id) : ''}`);
  const end = (life, cause, L, o = {}) => fate({ life, p: { L, sex: o.sex || 'f', belly: o.belly ?? .5 }, ate: o.ate || {} }, cause), got = { newborn: end('tylo', 'starve', 2.4), tail: end('tylo', 'cretoxyrhina', 6), bitten: end('tylo', 'tylosaurus', 6), plesiosaur: end('tylo', 'starve', 9, { ate: { dolichorhynchops: 1 } }), stomach: end('tylo', 'starve', 9, { ate: { hesperornis: 1, platecarpus: 1 } }), bunker: end('tylo', 'old', 12), tooth: end('ptera', 'cretoxyrhina', 3.9), chewed: end('ptera', 'squalicorax', 3.9), juvenile: end('ptera', 'starve', 2), throat: end('ptera', 'drown', 3, { belly: .9 }), ingens: end('ptera', 'starve', 5.8, { sex: 'm' }), wing: end('ptera', 'starve', 3.9), none: end('tylo', 'starve', 7) };
  const off = Object.entries(got).filter(([k, v]) => k !== v || !FOSSIL[k]); ck(!off.length && Object.keys(got).length === FOSSILS.length, `a life can end as each of the ${FOSSILS.length} fossils, and there are none nobody can become${off.length ? ': ' + JSON.stringify(off) : ''}`);
  for (const life of ['tylo', 'ptera']) { const r = live(life, 1, 13), p = r.sim.p; ck(r.sim.phase === 'life' && r.grown > 120 && r.grown < 760 && Number.isFinite(p.p[0] + p.p[1] + p.L), `a patient ${life === 'tylo' ? 'Tylosaurus' : 'Pteranodon'} grows up in ${(r.grown / 60).toFixed(1)} minutes and is alive at thirteen`); const k = r.sim.heir(5); ck(k.life === life && k.gen === 2 && k.p.L < p.L && k.phase === 'life', 'and its young can be played next'); for (let i = 0; i < 300; i++) k.step(1 / 30, { turn: 0, climb: 0 }); ck(Number.isFinite(k.p.p[1]), 'without a hitch'); }
  for (const life of ['tylo', 'ptera']) { const s = new S.Sim(life, { seed: 4 }); let n = 0, e = null; while (s.phase === 'life' && n++ < 30 * 900) { s.step(1 / 30, { turn: 0, climb: -1 }); for (const q of s.drain()) if (q.type === 'death') e = q; } ck(e && FOSSIL[fate(s, e.cause)], `a ${life === 'tylo' ? 'Tylosaurus' : 'Pteranodon'} that only ever goes down dies of it (${e?.cause}, ${(s.age / 60).toFixed(1)} min)`); }
}

console.log('— the thumbstick —');
{
  const { shape, RADIUS, DEAD } = await load('play/stick.js'), L = (s) => Math.hypot(s.x, s.y); ck(L(shape(0, -DEAD * .9 * RADIUS)) === 0 && L(shape(0, -DEAD * 1.3 * RADIUS)) > 0, 'a resting thumb does nothing, a small push does something');
  let mono = true, was = 0; for (let m = DEAD; m < 2; m += .01) { const l = L(shape(m * RADIUS * .6, -m * RADIUS * .8)); if (l < was - 1e-9 || l > 1 + 1e-9) mono = false; was = l; } ck(mono && near(was, 1, 1e-6), 'pushing harder never does less, and never more than all of it'); const d = shape(RADIUS * .5, -RADIUS * .5), e = shape(-RADIUS * .5, RADIUS * .5); ck(near(d.x, -e.x, 1e-9) && near(d.y, -e.y, 1e-9), 'left is as good as right');
}

console.log(failures ? `\n✗ ${failures} failed` : '\n✓ the Kansas sea holds water'); process.exit(failures ? 1 : 0);
