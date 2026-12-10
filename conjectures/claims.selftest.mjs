/* Selftest for claims.js, the layer of claimed resolutions:
     node conjectures/claims.selftest.mjs
   Holds every claim to the conjecture list and, for openai/math claims, to the release index
   in proofs/data.js. The cited papers must belong to the family named, and the `lean` flag must
   agree with that index's catalogue. It checks the bookkeeping, not the mathematics. */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of [join(here, 'data.js'), join(here, 'claims.js'), join(here, 'common.js'), join(here, '../proofs/data.js')])
  vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: f });
const W = ctx.window;
const CONJ = W.CONJECTURES, CL = W.CONJECTURE_CLAIMS, PROOFS = W.PROOFS, H = W.CONJ;

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { console.error('FAIL:', m); fails++; } };

const ids = new Set(CONJ.map(c => c.id));
const fam = new Map(PROOFS.families.map(f => [f.id, f]));
const ISO = /^\d{4}-\d{2}-\d{2}$/;
// proofs/data.js is another surface's build. A branch can carry an older one than the claims were
// mapped against (math's owning branch did), and then the release checks would test the wrong index.
const releaseMatches = PROOFS.meta.commit === CL.release;
ok(/^[0-9a-f]{7,}$/.test(CL.release || ''), 'release names the openai/math commit the claims were mapped against');
if (!releaseMatches) console.log(`note: proofs/data.js is built from openai/math @ ${PROOFS.meta.commit}, the claims from @ ${CL.release}; release cross-checks skipped here`);

ok(ISO.test(CL.asOf) && ISO.test(CL.since) && CL.since < CL.asOf, 'asOf / since are ISO dates in order');
for (const [k, s] of Object.entries(CL.sources)) ok(s.label && /^https:\/\//.test(s.url) && s.note.length > 40, `source ${k} has label, https url, note`);

for (const [id, list] of Object.entries(CL.claims)) {
  ok(ids.has(id), `claim key ${id} names a conjecture in data.js`);
  ok(Array.isArray(list) && list.length > 0, `${id}: non-empty list`);
  for (const k of list) {
    const tag = `${id}/${k.family || k.source}`;
    ok(['proof', 'disproof', 'partial'].includes(k.kind), `${tag}: kind`);
    ok(/^claimed/.test(k.verdict), `${tag}: verdict starts "claimed" (it is never a settled result)`);
    ok(ISO.test(k.date) && k.date >= '2024-01-01' && k.date <= CL.asOf, `${tag}: date ${k.date} in [2024, asOf]`);
    // A claim older than the entry must say why the entry does not reflect it.
    if (k.date < CL.since) ok(/predates|written later/.test(k.caveat || ''), `${tag}: dated before the entry, and the caveat says so`);
    ok(CL.sources[k.source], `${tag}: source ${k.source} declared`);
    ok(typeof k.scope === 'string' && k.scope.length > 30, `${tag}: scope says what is claimed`);
    ok(typeof k.lean === 'boolean', `${tag}: lean is a boolean`);
    ok(Array.isArray(k.papers) && k.papers.length > 0, `${tag}: cites papers`);
    if (k.source === 'openai-math') {
      // Release papers carry a dir; later papers about the result carry a url and say what they are.
      const extra = k.papers.filter(p => !p.dir);
      for (const p of extra) ok(/^https:\/\//.test(p.url || '') && p.role, `${tag}: non-release link ${p.t} has an https url and a role`);
      ok(/^\d{3}$/.test(k.family) && k.papers[0].dir, `${tag}: names a family, and a release paper comes first`);
      if (!releaseMatches) continue;
      const f = fam.get(k.family);
      ok(f, `${tag}: family ${k.family} exists in proofs/data.js`);
      if (!f) continue;
      const dirs = new Map(f.papers.map(p => [p.dir, p]));
      // A claim may cite a paper from another family only when its scope names that family.
      for (const p of k.papers.filter(p => p.dir)) {
        const home = dirs.get(p.dir) || PROOFS.families.find(g => g.papers.some(q => q.dir === p.dir));
        ok(home, `${tag}: paper dir ${p.dir} is in the release index`);
        if (home && !dirs.has(p.dir)) ok(k.scope.includes(`family ${home.id}`), `${tag}: cross-family paper ${p.dir} is named in the scope`);
        ok(H.paperUrl(p) === `https://github.com/openai/math/blob/main/preprints/${p.dir}/paper.pdf`, `${tag}: paper URL shape`);
      }
      const primary = dirs.get(k.papers[0].dir);
      ok(primary, `${tag}: first paper belongs to family ${k.family}`);
      if (primary) ok(!!primary.lean === k.lean, `${tag}: lean flag ${k.lean} matches the catalogue for "${primary.t}"`);
      if (k.page) ok(f.page === k.page, `${tag}: page ${k.page} is the family's built page (${f.page})`);
    } else {
      for (const p of k.papers) ok(/^https:\/\//.test(p.url || ''), `${tag}: non-release paper has an https url`);
    }
    // Links say what they are, and the claim's own source comes first.
    const ROLES = ['Lean', 'exposition', 'digest', 'second proof', 'follow-up', 'critique', 'announcement', 'formal check', 'background', 'our audit', 'certificates'];
    for (const p of k.papers) ok(p.role === undefined || ROLES.includes(p.role), `${tag}: role "${p.role}" is known`);
    const first = k.papers[0].role;
    ok(first === undefined || first === 'announcement' || /no paper/.test(k.caveat || '') || k.kind === 'disproof' && /consequence/.test(k.verdict),
       `${tag}: first link is the claim itself, or the caveat says there is no paper`);
  }
  // The claim layer must not have edited the entry itself.
  const c = CONJ.find(x => x.id === id);
  ok(['open', 'mostly-open', 'partial'].includes(c.status), `${id}: status untouched (${c.status})`);
}

// leadClaim prefers a whole proof or disproof over a partial result.
ok(H.leadClaim('riemann-hypothesis').kind === 'proof', 'leadClaim: RH leads with the full claim, not quasi-RH');
ok(H.leadClaim('erdos-unit-distance').kind === 'disproof', 'leadClaim: unit distance leads with the disproof, not the upper bound');
ok(H.leadClaim('kaplansky-idempotent').kind === 'disproof', 'leadClaim: idempotent leads with the characteristic-p disproof');
ok(H.leadClaim('collatz') === null, 'leadClaim: no claim → null');
ok(/claim-disproof/.test(H.claimPill(H.leadClaim('sidorenko'))), 'claimPill carries the kind class');

console.log(`${fails ? 'FAILED' : 'ok'} — ${checks} checks, ${Object.keys(CL.claims).length} entries with claims, ${Object.values(CL.claims).flat().length} claims`);
process.exit(fails ? 1 : 0);
