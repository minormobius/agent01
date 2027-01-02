// node jurassic/test/hellcreek.selftest.mjs
//
// Gates jurassic/hellcreek/: the page is what tools/bake.mjs would write, every
// citation and link lands, the countdown only ever goes forwards, every field
// note can be earned and every ending reached, the last day keeps the clock of
// the Chicxulub explorer, no dinosaur gets through it, and the small one can.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url)), D = join(HERE, '..', 'hellcreek'), at = (p) => join(D, p), read = (p) => readFileSync(at(p), 'utf8'), load = (p) => import(at(p));
let failures = 0;
const ck = (c, m) => { if (c) console.log(`  ✓ ${m}`); else { failures++; console.error(`  ✗ ${m}`); } }, near = (a, b, t) => Math.abs(a - b) <= t;

const { SOURCES, BY_KEY, shortCite } = await load('js/sources.js'), { NOTES, TAGS, mine } = await load('js/notes.js'), { FOSSILS, fate } = await load('js/fossils.js'), { OUTLINES } = await load('js/outlines.js');
const W = await load('js/words.js'), F = await load('js/figures.js'), C = await load('js/clock.js'), { skeletonSVG } = await load('js/skeleton.js'), { bake, cite } = await load('tools/bake.mjs');
const { Sim, World, CAST, YEAR, LIVES } = await load('engine/sim.js'), L = await load('engine/land.js'), K = await load('engine/sky.js'), { ANIMALS } = await load('engine/anatomy.js'), { Rig } = await load('engine/rig.js'), { unsqueeze } = await load('engine/squeeze.js'), { live } = await load('tools/bots.mjs');

console.log('— the bibliography —');
{
  const known = (ks) => ks?.length > 0 && ks.every((k) => BY_KEY[k]);
  ck(new Set(SOURCES.map((s) => s.k)).size === SOURCES.length && SOURCES.length >= 140, `${SOURCES.length} sources, no key used twice`);
  const dois = SOURCES.filter((s) => s.doi).map((s) => s.doi.toLowerCase());
  ck(new Set(dois).size === dois.length && dois.every((d) => /^10\.\d{4,}\/\S+$/.test(d)), `${dois.length} DOIs, well formed and distinct`);
  ck(SOURCES.every((s) => W.READ[s.read] && s.note && s.a && s.t && s.j), 'every source says how it was read and what it is for');
  ck(SOURCES.every((s) => s.topics.length && s.topics.every((t) => W.TOPICS[t])), 'every topic has a name in the filter');
  ck(new Set(SOURCES.map((s) => shortCite(s.k))).size === SOURCES.length, 'no two sources are cited by the same name and year');
  ck(NOTES.every((n) => known(n.src) && TAGS[n.tag]) && FOSSILS.every((f) => known(f.src)), 'notes and fossils cite sources that exist');
}

console.log('— the page —');
{
  const h = read('index.html'), src = read('tools/page.html');
  ck(bake() === h, 'index.html is what tools/bake.mjs writes');
  for (const [f, dir] of [['index.html', ''], ['play/index.html', 'play']]) {
    const t = read(f), ids = [...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), refs = [...t.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    ck(new Set(ids).size === ids.length, `${f}: no id used twice`);
    const lost = refs.filter((r) => r.startsWith('#')).filter((r) => !ids.includes(r.slice(1)));
    ck(!lost.length, `${f}: every in-page link lands${lost.length ? ': ' + lost.slice(0, 4) : ''}`);
    const gone = refs.filter((r) => !/^(#|https?:|mailto:|data:)/.test(r)).filter((r) => { const p = r.split('#')[0].split('?')[0], q = join(D, dir, p); return !existsSync(/\/$|^\.\.?$/.test(p) || !p ? join(q, 'index.html') : q); });
    ck(!gone.length, `${f}: every file it asks for is there${gone.length ? ': ' + gone : ''}`);
    for (const m of t.matchAll(/og:image" content="https:\/\/jurassic\.mino\.mobi\/hellcreek\/([^"]+)"/g)) ck(existsSync(at(m[1])), `${f}: its preview image exists`);
  }
  for (const c of ['page', 'play', 'base']) for (const m of read(`css/${c}.css`).matchAll(/url\(["']?(?!data:|#)([^)"']+)["']?\)/g)) if (!/^%23|^#/.test(m[1])) ck(existsSync(join(D, 'css', m[1])), `${c}.css: ${m[1]} is there`);
  ck(!/\d{1,2}\.\d{3,}\s*°?\s*[NW]\b|latitude\s*\d/i.test(h + NOTES.map((n) => n.b) + FOSSILS.map((f) => f.where + f.text)), 'no coordinates');
  const served = ['js', 'engine', 'play'].flatMap((d) => readdirSync(at(d)).filter((f) => f.endsWith('.js')).map((f) => d + '/' + f)), tools = served.filter((f) => /(?:from|import\() ?'[^']*tools\//.test(read(f)));
  ck(!tools.length, `nothing the site loads comes out of tools/, which is not shipped${tools.length ? ': ' + tools : ''}`);
  const S = [...src.matchAll(/data-t="([^"]+)" data-d="([\d.]+)" data-y="([\d.]+)" data-who="(\w+)"/g)].map((m) => ({ t: C.secs(m[1]), who: m[4] }));
  ck(S.length > 35 && S.every((s, i) => !i || s.t >= S[i - 1].t) && S[0].t === C.secs('-1My') && S.at(-1).t === C.secs('+1My') && S.some((s) => s.t === 0), `${S.length} stops, from a million years before to a million years after, and the clock never runs backwards`);
  ck(S.filter((s) => s.t > 7000).every((s) => s.who === 'digger') && S.filter((s) => s.t < 0).every((s) => s.who === 'mosasaur' || s.who === 'rexling' || OUTLINES[s.who]), 'after the day there is only the small one in it');
  ck(/studio\.mino\.mobi\/chicxulub\//.test(h), 'it sends people to the Chicxulub explorer');
  const say = (t) => C.gaugeWords(C.secs(t)).join(' ');
  ck(say('-850ky') === '850,000 years before' && say('-1y') === '1 year before' && say('-60s') === '1 minute before' && say('0') === '0 contact' && say('+6m') === '6 minutes after' && near(C.unstep(C.step(-12345)), -12345, .01), 'the clock reads properly');
}

console.log('— the drawings —');
{
  const wide = [340, 760], all = wide.flatMap((w) => [F.countSVG('low', w), F.countSVG('high', w), F.lostSVG(w), ...[0, 1, 10, 20, 40].map((y) => F.growSVG(y, w)), ...[38, 60, 90, 120, 150, 200].map((c) => F.hornSVG(c, w)), ...[600, 200, 60, 36].map((s) => F.skySVG(s, w)), ...[0, 14, 50, 100].map((m) => F.arriveSVG(m, w))])
    .concat(F.castButtons('digger'), F.growTicks(), F.hornTicks(), ...FOSSILS.map((f) => skeletonSVG(f.on || f.life, { keep: f.keep, unsure: f.unsure })), ...W.CAST.map((k) => W.castText(k, cite)), ...FOSSILS.map((f) => W.fossilText(f, cite)), ...[0, 1, 10, 37].map(W.growWords), ...[38, 90, 200].map(W.hornWords), ...[600, 60, 36].map(W.skyWords), ...[0, 6, 14, 60, 100].map(W.arriveWords));
  ck(all.every((s) => s && !/NaN|undefined|Infinity/.test(s)), `${all.length} drawings and captions, with no numbers gone missing`);
  const sum = (q) => q.map(([, n]) => n).join(' ');
  ck(sum(F.COUNT.low) === '11 11 6' && sum(F.COUNT.high) === '22 5 5', 'the census is the census of Horner and others, 2011');
  const most = Math.max(...Array.from({ length: 41 }, (_, y) => W.rexKg(y + 1) - W.rexKg(y)));
  ck(near(W.rexKg(0), 1.7, .01) && most < 365 && most > 330 && W.rexKg(37) > .9 * W.FULL && W.rexKg(20) < .6 * W.FULL, `the growth curve starts at 1.7 kg, never puts on more than ${most.toFixed(0)} kg in a year, and is not full grown at twenty`);
  ck(W.CAST.every((k) => CAST[k] && OUTLINES[k] && W.SIZE[k]), 'everyone in the line-up lives in the valley');
}

console.log('— the last day —');
{
  const a = K.asteroid(-60), b = K.asteroid(-600);
  ck(near(2 * a.size * 180 / Math.PI * 60, 13.5, .5) && near(a.el, 8, 1) && near(b.el, 50, 1.5) && near(b.km, 12400, 150) && near(K.SETS, -35, 1), `ten minutes before it is ${b.el.toFixed(0)}° up, one minute before ${a.el.toFixed(0)}°, and it is gone ${Math.abs(K.SETS).toFixed(0)} seconds before it lands`);
  const first = (f) => { for (let t = 0; t < 7200; t += 5) if (f(t) > .05) return t / 60; return 999; }, T = [K.quake, K.glass, (t) => K.bore(t)[1] / 9, K.pall].map(first);
  ck(near(T[0], 6.2, .5) && near(T[1], 13.6, .8) && near(T[2], 17.6, .6) && T.every((t, i) => !i || t > T[i - 1]), `shaking at ${T[0].toFixed(0)} minutes, glass at ${T[1].toFixed(0)}, water at ${T[2].toFixed(0)}, and the dark last`);
  ck(K.quake(300) === 0 && K.glass(700) === 0 && K.heat(700) === 0, 'and for the first six minutes, nothing at all');
}

console.log('— the valley —');
{
  const B = [[L.EDGE.west - 60, 0], [L.EDGE.east + 60, 0], [0, L.EDGE.north - 60], [0, L.EDGE.south + 60]].map(([x, z]) => L.heightAt(x, z));
  ck(L.WIDE === 4000 && L.LONG === 3200 && B.every(Number.isFinite), 'four kilometres by 3.2, with an edge on every side');
  ck(near(L.table(.1), L.HIGH, .01) && near(L.table(.57), L.LOW, .01), 'the river is high in spring and low at the end of summer');
  let under = 0, out = 0; for (let x = -1500; x <= 1300; x += 50) { const z = L.mainZ(x); if (L.heightAt(x, z) < L.LOW) under++; out++; } ck(under === out, 'and there is water in it all the way');
  const w = new World(5), many = w.bands.reduce((s, q) => s + q.n, 0); ck(many > 200 && W.CAST.every((k) => w.bands.some((q) => q.k === k)), `${many} animals live in it at once, of every kind in the line-up`);
  for (let i = 0; i < 4000; i++) w.tick(1.5); ck(w.year >= 9 && w.T == null && w.bands.every((q) => Number.isFinite(q.x + q.z) && q.n > 0), 'ten years go by, and the asteroid does not come unless it is asked');
  const s = JSON.stringify(w.save()), r = new World(5, JSON.parse(s)); ck(near(r.t, w.t, .2) && r.bands.length === w.bands.length && s.length < 60000, `it can be put away and taken out again, in ${(s.length / 1000).toFixed(1)} kB`);
}

console.log('— the animals —');
{
  ck(execFileSync(process.execPath, [at('tools/sculpt.mjs'), '--check']).toString().includes('matches'), 'the sculpted models match their recipe');
  const raw = gunzipSync(readFileSync(at('engine/animals.bin.gz'))), buf = Buffer.from(raw), head = JSON.parse(buf.subarray(8, 8 + buf.readUInt32LE(4)).toString());
  ck(typeof unsqueeze === 'function' && Object.keys(ANIMALS).every((k) => head[k]?.tris > 400), `the pack holds everybody (${Object.keys(head).length} models)`);
  ck(Object.keys(ANIMALS).every((k) => !OUTLINES[k] || near(OUTLINES[k].box[2], ANIMALS[k].L, ANIMALS[k].L * .2)), 'and each is as long as we say');
  const line = []; let worst = 0, few = 1e9;
  for (const k of Object.keys(ANIMALS).filter((q) => ANIMALS[q].gait?.walk && new Rig(q, 1).gait?.feet?.length)) {
    const J = ANIMALS[k]; let bad = 0;
    for (const v of [J.gait.walk * .6, J.gait.walk, (J.gait.run || J.gait.walk * 1.4) * .8]) {
      const rig = new Rig(k, 1), dt = 1 / 120, was = []; let x = 0, n = 0; rig.gait.phase = .1;
      const tips = () => rig.gait.feet.map((f, j) => rig.P[rig.index[(j > 1 ? 'fing' : 'toes') + (f.side > 0 ? 'R' : 'L')]]);
      for (let i = 0; i < 600; i++) {
        x += v * dt; rig.pose({ x, z: 0, yaw: 0, v, yawRate: 0 }, dt, () => 0); const T = tips();
        rig.gait.feet.forEach((f, j) => { const o = was[j]; if (!T[j]) return; if (f.planted && i > 240 && o?.p === f.p) { n++; bad = Math.max(bad, Math.hypot(T[j][0] - o.t[0], T[j][2] - o.t[2])); } else was[j] = f.planted && i > 240 ? { p: f.p, t: T[j].slice() } : null; });
      }
      few = Math.min(few, n);
    }
    worst = Math.max(worst, bad / J.hip); line.push(k + ' ' + (bad * 100).toFixed(2));
  }
  ck(line.length >= 10 && few > 30 && worst < .02, `the feet of all ${line.length} walkers stay where they are put down (cm: ${line.join(', ')})`);
}

console.log('— the game —');
{
  const code = read('engine/sim.js') + read('play/play.js'), made = (id) => { const [a, b] = id.split('.'); return code.includes(`'${a}.'`) && (CAST[b] || ['beetle', 'grub', 'seeds', 'air'].includes(b)); }, stuck = NOTES.filter((n) => !code.includes(`'${n.id}'`) && !made(n.id)); // some names are put together: 'hunt.' + who
  ck(!stuck.length && ['tyr', 'tri', 'dig'].every((l) => mine(l).length > 25), `all ${NOTES.length} field notes can be found${stuck.length ? ', except ' + stuck.map((n) => n.id) : ''}`);
  const causes = ['starve', 'thirst', 'drown', 'rival', 'wave', 'heat', 'dark', 'tyrannosaurus', 'nanotyrannus', 'triceratops', 'ankylosaurus', 'anzu', 'azhdarchid', 'didelphodon', 'croc', 'mosasaur'], short = { tyrannosaurus: 'tyr', triceratops: 'tri', digger: 'dig' }, got = {};
  for (const life of Object.keys(LIVES)) for (const cause of causes) for (const heirs of [0, 2]) for (const raised of [0, 3]) for (const s of [.3, .65, 1]) for (const e of [{}, { last: 1200, since: 0 }, { last: 4000, since: 0, hole: 1 }, { since: 30 }, { since: 1004 }]) { if (life !== 'digger' && e.since >= 3) continue; const f = fate({ life, raised }, { cause, heirs, s, ...e }); if (!f || f.life !== short[life]) got.BAD = life + ' ' + cause; else got[f.id] = 1; }
  const miss = FOSSILS.filter((f) => !got[f.id]).map((f) => f.id); ck(!got.BAD && !miss.length, `a life can end as each of the ${FOSSILS.length} fossils, and there are none nobody can become${miss.length ? ': ' + miss : ''}${got.BAD || ''}`);
  const why = code.match(/WHY = \{(.+)\};/)[1]; ck(causes.every((c) => why.includes(c + ':')), 'and the game can say what killed you');
  for (const [life, seed] of [['tyrannosaurus', 11], ['triceratops', 11], ['digger', 11]]) { const r = live(life, seed, 1.6); ck(r.seen.length > 8 && (life === 'triceratops' ? r.e.eat !== 0 : r.kills + (r.e.eat || 0) > 2), `a patient ${life === 'digger' ? 'digger' : life[0].toUpperCase() + life.slice(1)}: ${r.years.toFixed(1)} years, size ${r.size?.toFixed(2)}, ${r.born} young, ${r.seen.length} notes${r.deaths.length ? ', died of ' + r.deaths[0].split('@')[0] : ''}`); }
  const last = ['tyrannosaurus', 'triceratops'].map((l) => live(l, 22, .6, { last: true })); ck(last.every((r) => r.deaths.length && /\/T\d+m\/since0/.test(r.deaths.at(-1))), `no dinosaur gets through the last day (${last.map((r) => r.deaths.at(-1)?.split('/')[0]).join(', ')})`);
  const small = live('digger', 22, .6, { last: true, after: .2 }); ck(!small.deaths.some((d) => /heat|wave/.test(d)) && small.end.w.since >= 3, `and the small one can: ${small.end.w.since.toFixed(1)} years later its family is still there`);
  { const s = new Sim('triceratops', { seed: 9, s: 1 }), put = JSON.parse(JSON.stringify({ w: s.w.save(), me: s.save() })), b = Sim.load(new World(9, put.w), put.me); ck(near(b.p.x, s.p.x, .01) && b.life === 'triceratops' && near(b.p.s, s.p.s, .01), 'a life can be put away and taken up again'); }
  { const w = new World(9); w.bones.push({ k: 'tyrannosaurus', x: 3, z: 4, s: 1, yaw: 0, yr: 2, who: 'you' }); const r = new World(9, JSON.parse(JSON.stringify(w.save()))); ck(r.bones.some((q) => q.k === 'tyrannosaurus' && q.x === 3), 'and the bones of one life are there for the next'); }
  void YEAR;
}

console.log('— the thumbstick —');
{
  const { shape, RADIUS, DEAD, WALK } = await load('play/stick.js'), M = (s) => Math.hypot(s.x, s.y);
  ck(M(shape(0, -DEAD * .9 * RADIUS)) === 0 && M(shape(0, -DEAD * 1.3 * RADIUS)) > 0, 'a resting thumb does nothing, a small push does something');
  ck(!shape(0, -RADIUS * (WALK - .05)).run && shape(0, -RADIUS * (WALK + .05)).run, 'inside the ring you walk, past it you run');
  let mono = true, was = 0; for (let m = WALK + .01; m < 2; m += .01) { const l = M(shape(m * RADIUS * .6, -m * RADIUS * .8)); if (l < was - 1e-9 || l > 1 + 1e-9) mono = false; was = l; } ck(mono && near(was, 1, 1e-6), 'pushing harder never does less, and never more than all of it');
  const a = shape(RADIUS * .4, -RADIUS * .4), b = shape(-RADIUS * .4, RADIUS * .4); ck(near(a.x, -b.x, 1e-9) && near(a.y, -b.y, 1e-9), 'left is as good as right');
}

console.log(failures ? `\n✗ ${failures} failed` : '\n✓ the valley stands'); process.exit(failures ? 1 : 0);
