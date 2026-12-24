#!/usr/bin/env node
// preflight.mjs — the one command to run before pushing a merge candidate.
//
// WHY THIS EXISTS: this repo has good generators and a good registry lint, but
// until now nothing ran them. There were zero `pull_request`-triggered
// workflows — every check lived inside a deploy workflow, i.e. it ran AFTER the
// decision to ship. So a merge candidate's only gate was whoever remembered to
// run things by hand, and each assembled candidate turned up the same class of
// gap: a feature branch that appended itself to a workflow's `branches:` list
// (breaking the one-owner invariant), a new surface with no landing-page entry,
// a new surface with no spec family, a generated file left stale.
//
// Every one of those is mechanically detectable. They're all checks below.
//
// Usage:
//   node scripts/preflight.mjs            # check everything, exit non-zero on any failure
//   node scripts/preflight.mjs --fix      # regenerate what's stale, then re-check
//   node scripts/preflight.mjs --quick    # skip the selftest sweep (slow part)

import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { loadRegistry, loadLanding, loadCurated, loadCatalogue, surfaceResolver } from './lib/landing.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const fix = process.argv.includes('--fix');
const quick = process.argv.includes('--quick');

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? '  ✓' : '  ✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};

function run(script, args = []) {
  try {
    const out = execFileSync('node', [join(ROOT, 'scripts', script), ...args], {
      cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { ok: true, out };
  } catch (e) {
    return { ok: false, out: (e.stdout || '') + (e.stderr || '') };
  }
}

const lastLine = (s) => (s || '').trim().split('\n').filter(Boolean).pop() || '';

// ------------------------------------------------------- 1. the invariants --
console.log('\nregistry');
{
  const r = run('lint-deploy-registry.mjs');
  record('registry invariant', r.ok, r.ok ? '' : lastLine(r.out));
}

// ------------------------------------------------- 2a. history analytics ----
// stats/data.json is derived from the FULL git history, so it can only be
// checked where the full history is present. CI checks out fetch-depth: 0 and
// is authoritative; agent sandboxes are shallow clones, where re-deriving it
// would compare against a truncated history and fail for the wrong reason.
// So: skip loudly rather than fail.
console.log('\nhistory analytics');
{
  if (existsSync(join(ROOT, '.git', 'shallow'))) {
    record('stats/data.json is current', true, 'skipped — shallow clone, needs `git fetch --unshallow`');
  } else {
    let r = run('build-git-stats.mjs', ['--check']);
    if (!r.ok && fix) { run('build-git-stats.mjs', ['--write']); r = run('build-git-stats.mjs', ['--check']); }
    record('stats/data.json is current', r.ok, r.ok ? lastLine(r.out) : lastLine(r.out));
  }
}

// -------------------------------------------- 2b. generated files are current --
// Each of these is a file a human/Claude can leave stale by hand-editing its
// source. --fix regenerates; without it, drift is a failure.
console.log('\ngenerated artefacts in sync');
const GENERATED = [
  { name: 'workflow triggers',      script: 'gen-deploy-triggers.mjs',      write: ['--write'] },
  { name: 'docs/SURFACES.md index', script: 'gen-surface-index.mjs',        write: ['--write'] },
  { name: 'per-surface docs exist', script: 'gen-surface-docs.mjs',         write: ['--write'] },
  { name: 'dataviz copies',         script: 'sync-dataviz.mjs',             write: ['--write'] },
  // Everything derived from catalogue.json. rethink/data.js is what the landing
  // renders from; the others are the site maps that drifted for months
  // precisely because none of them was in this list.
  { name: 'landing data',           script: 'build-rethink.mjs',            write: ['--write'] },
  // The landing reads the stats above. Search in turn reads the generated landing.
  { name: 'search catalogue',       script: 'generate-search-catalog.mjs',  write: [] },
  { name: 'stumble portal',         script: 'generate-sites-json.mjs',      write: [] },
  { name: 'office site map',        script: 'build-office.mjs',             write: ['--write'] },
  { name: 'mappa atlas',            script: 'build-mappa.mjs',              write: [] },
  { name: 'orrery map',             script: 'build-orrery.mjs',             write: [] },
  // loop/data/graph.json is generated from the ledger in .github/loop/. If it
  // drifts, the public page shows a graph that is not the graph the scheduler
  // reads — a divergence that is invisible from outside, because the page still
  // renders. It is just wrong.
  { name: 'loop graph view',        script: 'gen-loop-data.mjs',            write: ['--write'] },
  // docs/BACKENDS.md: every worker, its tier and state, reconciled with the account snapshot
  { name: 'backend inventory',      script: 'backend-inventory.mjs',        write: ['--write'] },
];
for (const g of GENERATED) {
  if (!existsSync(join(ROOT, 'scripts', g.script))) { record(g.name, false, 'script missing'); continue; }
  let r = run(g.script, ['--check']);
  if (!r.ok && fix) {
    run(g.script, g.write);
    r = run(g.script, ['--check']);
  }
  record(g.name, r.ok, r.ok ? '' : lastLine(r.out));
}
{
  // spec/data.js has no --check (it embeds the HEAD commit, so it always
  // differs); regenerate it under --fix and just prove it builds otherwise.
  const r = run('build-spec.mjs', fix ? ['--write'] : []);
  record('spec builds', r.ok, r.ok ? lastLine(r.out).trim() : lastLine(r.out));
}

// ------------------------------------------ 3. registration completeness ----
// The gaps that keep showing up when a feature branch half-registers itself.
console.log('\nregistration completeness');
{
  const reg = loadRegistry(ROOT);
  const landing = loadLanding(ROOT);
  const curated = loadCurated(ROOT);
  const resolver = surfaceResolver(reg);

  // Every surface must be DISCOVERABLE. A visitor-facing surface earns a
  // landing-page entry; a headless backend (no page of its own) is covered by
  // its capsule in spec/curated.js instead. Neither = invisible to the landing
  // page, the search bot and the spec — which is how `human` shipped in a
  // merge candidate with no catalogue entry at all.
  const owned = new Set(landing.P.map((p) => resolver.ownerOf(p.u)).filter(Boolean));
  const capsules = curated.descOverrides || {};
  const invisible = reg.surfaces
    .filter((s) => !owned.has(s.surface) && !capsules[s.surface])
    .map((s) => `${s.surface} (${s.type})`);
  record('every surface is discoverable', invisible.length === 0,
    invisible.length
      ? `${invisible.join(', ')} — add to index.html var P, or a capsule in spec/curated.js if headless`
      : '');

  // every surface has a spec family
  const fams = curated.families || {};
  const noFam = reg.surfaces.filter((s) => !fams[s.surface]).map((s) => s.surface);
  record('every surface has a spec family', noFam.length === 0,
    noFam.length ? `missing: ${noFam.join(', ')} — add to spec/curated.js families` : '');

  // registry prose stays short — the long form belongs in <dir>/CLAUDE.md
  const fat = reg.surfaces
    .filter((s) => (s.note || '').length > 1200)
    .map((s) => `${s.surface} (${s.note.length}c)`);
  record('registry notes stay short', fat.length === 0,
    fat.length ? `move prose to <dir>/CLAUDE.md: ${fat.join(', ')}` : '');

  // every surface's dir actually exists
  const ghosts = reg.surfaces.filter((s) => s.dir && !existsSync(join(ROOT, s.dir))).map((s) => s.surface);
  record('every surface dir exists', ghosts.length === 0, ghosts.join(', '));

  // Every catalogue entry's `surface` must resolve to a real registry surface.
  // This is the foreign key that ties "what a person can visit" to "what
  // deploys it"; a dangling one means the catalogue is pointing at a surface
  // that was renamed or removed, and nothing else would notice.
  const cat = loadCatalogue(ROOT);
  const known = new Set(reg.surfaces.map((s) => s.surface));
  const dangling = cat.entries
    .filter((e) => e.surface && !known.has(e.surface))
    .map((e) => `${e.n} -> ${e.surface}`);
  record('catalogue surface keys resolve', dangling.length === 0, dangling.join(', '));

  const unkeyed = cat.entries.filter((e) => !e.surface).map((e) => e.n);
  record('every catalogue entry names its surface', unkeyed.length === 0,
    unkeyed.length ? `no surface key: ${unkeyed.join(', ')}` : '');
}

// -------------------------------------------- 3b. every endpoint is decided --
// The root worker serves the whole repo, so every directory with an index.html
// is a live URL. This asserts each one is either in the catalogue or explicitly
// declared in catalogue.json's notListed — no silent live endpoints.
console.log('\nendpoint coverage');
{
  const r = run('catalogue-coverage.mjs', ['--check']);
  const counts = (r.out.match(/pending {2}\(backlog\) {2}: (\d+)/) || [])[1];
  record('every reachable endpoint is listed or declared', r.ok,
    r.ok ? (counts ? `${counts} in the pending backlog` : '') : lastLine(r.out));
}

// ------------------------------------------ 3c. is every surface shipping trunk? --
// `main` does not deploy; a surface ships from its OWNING branch. A branch that forked from trunk
// and never came back keeps deploying the tree it had that day, from green runs, and Static Assets
// republishes the whole manifest — so what trunk added is simply absent. `hoop` was found a month
// and ~5300 lines behind trunk this way, with nothing reporting it.
//
// Per surface, over its own registry paths: do the trees agree, and which side moved? Only a
// MISSING owning branch is fatal (that surface cannot deploy at all); `behind` is a backlog and
// rides as a count on a passing check, the way endpoint coverage reports its pending list.
// Skips loudly on a shallow clone — there is no merge base to find there.
console.log('\ndeploy drift');
{
  const r = run('deploy-drift.mjs', ['--check']);
  const line = lastLine(r.out);
  const skipped = /SKIPPED/.test(r.out);
  const m = r.out.match(/behind (\d+) · diverged (\d+)/);
  record('every surface ships from a branch that exists', r.ok,
    skipped ? line
      : (r.ok ? (m ? `${m[1]} behind trunk, ${m[2]} diverged — \`node scripts/deploy-drift.mjs\`` : line) : line));
}

// The golden rule, enforced rather than documented: every surface's config binds the host
// its registry entry names, as a custom domain or as a plain route (and a route surface's
// workflow creates its DNS). Hand-bound hosts are declared in the registry's `binding`.
console.log('\nhost bindings');
{
  const r = run('binding-check.mjs', ['--check']);
  record('every surface binds its host (custom domain or route)', r.ok, lastLine(r.out) + (r.ok ? '' : '\n' + r.out.trim()));
}

// ------------------------------------------------------ 4. no leaked hosts --
// The root worker serves `assets.directory: "."`, so generated files are
// internet-facing. Redaction lives in scripts/lib/landing.mjs; verify it held.
console.log('\nredaction');
{
  const PUBLISHED = ['docs/SURFACES.md', 'spec/data.js', 'functions/search.js', 'docs/BACKENDS.md'];
  const leaked = PUBLISHED.filter((f) => existsSync(join(ROOT, f))
    && /ascential/i.test(readFileSync(join(ROOT, f), 'utf8')));
  record('no work-facing hosts in generated output', leaked.length === 0, leaked.join(', '));

  // The prompt corpus is the principal's own words, captured by the
  // UserPromptSubmit hook in .claude/settings.json. The root worker serves
  // `assets.directory: "."`, so a missing .assetsignore line publishes every
  // prompt ever typed to mino.mobi. The log is gitignored today, but that
  // protects the repo, not the upload — a local run leaves the file on disk
  // and `wrangler deploy` uploads what it finds.
  const LOG_DIR = 'packages/homunculus/log/';
  const assetsIgnore = existsSync(join(ROOT, '.assetsignore'))
    ? readFileSync(join(ROOT, '.assetsignore'), 'utf8').split('\n').map((l) => l.trim())
    : [];
  const logIgnored = assetsIgnore.includes(LOG_DIR);
  record('prompt log stays unserved', logIgnored,
    logIgnored ? '' : `${LOG_DIR} missing from .assetsignore`);

  const INBOX_DIR = 'homunculus/inbox/';
  record('inbox stays unserved', assetsIgnore.includes(INBOX_DIR),
    assetsIgnore.includes(INBOX_DIR) ? '' : `${INBOX_DIR} missing from .assetsignore`);

  // Recovery-pass transcripts ride feature branches while the repo is
  // temporarily private, and must never reach main — the permanent public
  // trunk. The network-wide gate is scripts/../assert-public-safe.mjs; this is
  // the local backstop that keeps a merge candidate from carrying one in.
  // Scoped to main so it does not fire on the feature branches that carry the
  // files on purpose during a pass.
  let branch = '';
  try {
    branch = execFileSync('git', ['branch', '--show-current'], { cwd: ROOT }).toString().trim();
  } catch { /* detached HEAD in CI — fall through */ }
  if (branch === 'main') {
    let tracked = '';
    try {
      tracked = execFileSync('git', ['ls-files', INBOX_DIR], { cwd: ROOT }).toString().trim();
    } catch { /* none */ }
    record('no transcripts on main', tracked === '',
      tracked ? `${INBOX_DIR} committed to main — strip before merging` : '');
  }
}

// ------------------------------------------ 4a. the loop's blast radius -----
// A push is what wakes the next workflow, and 140 of this repo's 151 workflows
// are push-triggered. An autonomous loop that commits is therefore a chain
// reaction, and docs/CLOSED-LOOP.md §7 requires — before the first autonomous
// commit — a check asserting its diff cannot match any other workflow's
// triggers.
//
// IT LIVES HERE, NOT ONLY IN THE LOOP'S OWN WORKFLOWS, because the thing that
// breaks it is usually not a change to the loop. It is somebody adding a
// `paths:` entry to an unrelated workflow that happens to overlap the loop's
// write tree — a change that would go green in every other check in this file.
console.log('\nloop containment');
{
  if (!existsSync(join(ROOT, '.github', 'loop', 'config.json'))) {
    record('loop blast radius', true, 'no loop configured — skipped');
  } else {
    const r = run('loop-blast-radius.mjs', ['--check']);
    record('loop blast radius', r.ok, r.ok ? '' : lastLine(r.out));
    const l = run('beads.mjs', ['lint']);
    record('loop ledger is a valid graph', l.ok, l.ok ? lastLine(l.out).trim() : lastLine(l.out));
  }
}

// -------------------------------------------- 4b. workflow shell parses -----
// EVERY `run:` BLOCK IS A SHELL SCRIPT NOBODY EVER PARSES. GitHub does not
// check them; YAML validity says nothing about the shell inside; and the only
// way to find a quoting bug has been to burn a real run — which is expensive
// when the run is somebody's website request and the failure arrives as "that
// one didn't make it" in their replies.
//
// Found the hard way: lab-build.yml's brief step used the `'"'"'` idiom, which
// escapes an apostrophe inside a SINGLE-quoted string, inside a DOUBLE-quoted
// one — where an apostrophe is already literal. It opened an unterminated quote
// that swallowed the next line. It sat there through several green runs because
// the block was only reached when a requester was present, and the first request
// from a real person was the first one to have one.
//
// `bash -n` is a parse, not an execution: nothing runs, nothing is installed.
console.log('\nworkflow shell');
{
  // A targeted extractor rather than a YAML dependency. Workflows here are
  // regular: `run: |` opens a block scalar that continues while indentation
  // exceeds the key's, and anything else on the line is a one-liner. The block
  // COUNT is reported so a silently-broken extractor shows up as a suspiciously
  // small number rather than a quiet pass.
  const runBlocks = (text) => {
    const out = [];
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^(\s*)run:\s*(\S.*)?$/);
      if (!m) continue;
      const indent = m[1].length;
      if (m[2] && !/^[|>]/.test(m[2])) { out.push(m[2]); continue; }
      const body = [];
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim() === '') { body.push(''); continue; }
        const ind = lines[j].match(/^\s*/)[0].length;
        if (ind <= indent) break;
        body.push(lines[j]);
      }
      out.push(body.join('\n'));
    }
    return out;
  };

  const wfDir = join(ROOT, '.github', 'workflows');
  const bad = [];
  let blocks = 0;
  for (const f of existsSync(wfDir) ? readdirSync(wfDir) : []) {
    if (!/\.ya?ml$/.test(f)) continue;
    for (const raw of runBlocks(readFileSync(join(wfDir, f), 'utf8'))) {
      // ${{ }} is interpolated by Actions before bash ever sees it. Substitute a
      // harmless token so this checks OUR syntax, not expression syntax.
      const script = raw.replace(/\$\{\{[^}]*\}\}/g, 'X');
      if (!script.trim()) continue;
      blocks++;
      const r = spawnSync('bash', ['-n'], { input: script, encoding: 'utf8' });
      if (r.status !== 0) bad.push(`${f}: ${lastLine(r.stderr)}`);
    }
  }
  record(`workflow shell parses (${blocks} run blocks)`, bad.length === 0, bad.join('; '));

  // ---- every seat that changes the QUEUE must wake the reactor ----
  //
  // loop-tick watches three paths: runs.jsonl, config.json and wake. A seat
  // whose commit changes what is schedulable WITHOUT touching one of those
  // proposes into silence — the work is real, committed, and nothing ever looks
  // at it again.
  //
  // This has now happened three times to the same design (lp-a4030e): the
  // reviewer could not wake the tick when it promoted nothing; the planner
  // could not wake it at all and stalled a five-hour run 8 minutes in; and the
  // outbox schema could not carry `createsGate`. Every instance was a message
  // that could not be expressed, and every symptom was SILENCE rather than an
  // error — which is why a human found each one instead of CI.
  //
  // loop-work and loop-judge are exempt and it is worth saying why rather than
  // listing them as exceptions: work/ and runs.jsonl are themselves watched
  // paths, so those two wake the next stage by doing their ordinary job.
  {
    const MUST_WAKE = ['loop-plan.yml', 'loop-review.yml'];
    const missing = MUST_WAKE.filter((f) => {
      const p = join(wfDir, f);
      return existsSync(p) && !readFileSync(p, 'utf8').includes('.github/loop/wake');
    });
    // ---- the published org chart must match the model actually invoked ----
    //
    // config.seats.roles[*].tier is PUBLISHED on loop.mino.mobi. It said `opus`
    // for plan, implement and review while all three workflows ran
    // claude-sonnet-5, so the governor on the public page was describing a
    // fleet that did not exist — and the operator's read of the output ("not a
    // shocking amount of progress for 30 opus turns") was fighting a caption
    // that was simply false.
    //
    // This is the golden rule wearing different clothes: a published fact that
    // nothing checks drifts, and drifts toward the flattering value.
    {
      const TIER_MODEL = { opus: 'claude-opus-5', cheap: 'claude-haiku-4-5' };
      const SEAT_WF = { plan: 'loop-plan.yml', implement: 'loop-work.yml', review: 'loop-review.yml' };
      const cfgPath = join(ROOT, '.github', 'loop', 'config.json');
      const bad = [];
      if (existsSync(cfgPath)) {
        const roles = (JSON.parse(readFileSync(cfgPath, 'utf8')).seats?.roles) ?? {};
        for (const [seat, wf] of Object.entries(SEAT_WF)) {
          const want = TIER_MODEL[roles[seat]?.tier];
          const p = join(wfDir, wf);
          if (!want || !existsSync(p)) continue;
          const m = readFileSync(p, 'utf8').match(/--model\s+([\w.-]+)/);
          if (m && m[1] !== want) bad.push(`${seat}: chart says ${roles[seat].tier} (${want}), ${wf} runs ${m[1]}`);
        }
      }
      record('the published org chart matches the model each seat runs',
        bad.length === 0, bad.join('; '));
    }

    // A DISPATCHED ORDER MUST BE A CONSUMED ORDER.
    //
    // loop-work picks its order with `head -1` of the work files in the push, so
    // it consumes exactly ONE per run. If the tick may issue more than one per
    // tick, the surplus is silently dropped — and a dropped order is not merely
    // lost work, it is a file in .github/loop/work/ that the tick counts as
    // committed spend forever, holding a concurrency slot. Two of those and the
    // loop halts at `at concurrency` permanently with every run still green.
    //
    // These two numbers are a PAIR and they live in different files, which is
    // exactly the shape of drift nothing catches. Asserted here rather than
    // commented, because a comment did not stop it the first time.
    {
      const cfgPath = join(ROOT, '.github', 'loop', 'config.json');
      const wfPath = join(wfDir, 'loop-work.yml');
      let why = '';
      if (existsSync(cfgPath) && existsSync(wfPath)) {
        const perRun = JSON.parse(readFileSync(cfgPath, 'utf8')).budget?.turnsPerRun ?? 1;
        const takesOne = /grep '\^\\\.github\/loop\/work\/.*\| head -1/.test(readFileSync(wfPath, 'utf8'))
          || readFileSync(wfPath, 'utf8').includes('head -1');
        if (takesOne && perRun > 1) {
          why = `budget.turnsPerRun is ${perRun} but loop-work consumes one order per run (head -1), `
            + `so ${perRun - 1} order(s) per tick would be stranded and hold a concurrency slot forever`;
        }
      }
      record('the tick issues no more orders than a turn can consume', why === '', why);
    }

    // THE COP MUST STAY OUT OF THE FLEET'S REACH.
    //
    // scripts/loop-capability.mjs is the only signal in this system that is not
    // the fleet's own homework: every other gate is a test the fleet wrote. That
    // is worth exactly as much as the fleet's inability to edit it.
    //
    // loop-work's containment gate reverts any diff outside config.writes, so
    // the guarantee holds as long as the cop lives outside those paths. Moving
    // it under plant/ or loop/ would not fail anything at runtime — it would
    // quietly convert a measurement into a self-report, which is the failure
    // this repo is least able to detect from the outside. So: assert it.
    {
      const cfgPath = join(ROOT, '.github', 'loop', 'config.json');
      const COP = 'scripts/loop-capability.mjs';
      let why = '';
      if (existsSync(cfgPath)) {
        const writes = (JSON.parse(readFileSync(cfgPath, 'utf8')).writes ?? [])
          .map((w) => w.replace(/\/\*\*$/, '/'));
        if (!existsSync(join(ROOT, COP))) why = `${COP} is missing — the only non-self-graded signal is gone`;
        else if (writes.some((w) => COP.startsWith(w))) {
          why = `${COP} is INSIDE the loop's write paths (${writes.join(', ')}) — the fleet could edit its own scorer`;
        }
      }
      record('the capability cop is outside the loop\'s write paths', why === '', why);
    }

    record('every seat that changes the queue wakes the reactor',
      missing.length === 0,
      missing.length ? `${missing.join(', ')} never writes .github/loop/wake — it would propose into silence` : '');
  }

  // ---- and: `'\"'\"'` must not appear at all ----
  //
  // `bash -n` PROVES PARSEABILITY, NOT CORRECTNESS, and I over-claimed it. The
  // check above was added after `'"'"'` — the idiom for escaping an apostrophe
  // inside a SINGLE-quoted string — appeared inside a DOUBLE-quoted one and
  // opened an unterminated quote. It was verified against that instance and
  // announced as covering the class.
  //
  // It does not. Four hours later the same idiom went into the same file again,
  // and this time the quotes happened to BALANCE across the block: it parsed
  // cleanly, preflight passed, and the step died at runtime with
  //
  //     line 150: when: command not found        (exit 127)
  //
  // taking two strangers' builds with it. Syntactically valid, semantically
  // shredded — text after the mangled quote was handed to the shell as commands.
  //
  // So the rule is now the sequence itself, which is exact and cheap: inside a
  // double-quoted string an apostrophe is ALREADY literal, so this idiom is
  // never needed there, and there is currently no legitimate use anywhere in
  // this repo. If one ever arises it can be argued for then; until then, twice
  // written and twice wrong is enough evidence.
  const idiom = [];
  for (const f of existsSync(wfDir) ? readdirSync(wfDir) : []) {
    if (!/\.ya?ml$/.test(f)) continue;
    for (const raw of runBlocks(readFileSync(join(wfDir, f), 'utf8'))) {
      const line = raw.split('\n').findIndex((l) => l.includes(`'"'"'`));
      if (line !== -1) idiom.push(`${f}: \`'"'"'\` on line ${line + 1} of a run block — inside "..." an apostrophe is already literal; just write it`);
    }
  }
  record(`no '"'"' quote-escape idiom in run blocks`, idiom.length === 0, idiom.join('; '));

  // ---- and: a block that reads an exit code must have turned -e off ----
  //
  // GitHub runs every `run:` block as `bash -e {0}`. `set -uo pipefail` — the
  // idiom used across this repo to mean "I will check the codes myself" — DOES
  // NOT cancel that: it adds -u and pipefail and leaves -e exactly as it was.
  // So the first command that fails ends the step, and every line after it is
  // unreachable.
  //
  // lab-build.yml's smoke step was built entirely on that assumption: an
  // exit-code ladder, a "2 means could-not-check, publish unverified" branch,
  // and a whole repair pass in which a second agent is handed the browser's
  // error report. None of it could ever execute. The step could only pass or
  // hard-fail, and it hard-failed on its first real run — costing a published
  // page and putting "that one didn't make it" in a stranger's replies.
  //
  // The tell is mechanical: the block captures `$?` or `${PIPESTATUS[...]}` and
  // never says `set +e`. That is checkable, so it is checked.
  const dead = [];
  for (const f of existsSync(wfDir) ? readdirSync(wfDir) : []) {
    if (!/\.ya?ml$/.test(f)) continue;
    for (const raw of runBlocks(readFileSync(join(wfDir, f), 'utf8'))) {
      // COMMENTS ARE NOT CODE. First cut of this check tested the raw block, so
      // the comment explaining why `set +e` matters satisfied it — the check
      // passed with the fix deliberately removed. Verified by removing it.
      const code = raw.split('\n').map((l) => l.replace(/(^|\s)#.*$/, '')).join('\n');
      if (!/(^|\s)\w+=\$\?|\$\{PIPESTATUS\[/.test(code)) continue;
      if (!/(^|\s)set\s+\+e\b/.test(code)) {
        const line = code.split('\n').find((l) => /=\$\?|\$\{PIPESTATUS\[/.test(l))?.trim().slice(0, 60);
        dead.push(`${f}: "${line}" is unreachable under \`bash -e\` — add \`set +e\``);
      }
    }
  }
  record('exit-code ladders are reachable', dead.length === 0, dead.join('; '));

  // ---- `git diff-tree HEAD` needs a parent commit to diff against ----
  //
  // actions/checkout defaults to a DEPTH-1 clone, in which HEAD has no parent —
  // so `git diff-tree -r HEAD` prints nothing at all. It does not error. It
  // reports "no files changed", which reads as a legitimate answer.
  //
  // publish-lexicons.yml gated publishing on exactly that, in a job with the
  // default checkout. The run went green, the publish step was skipped, and
  // NOTHING WAS PUBLISHED — the commit that bumped the marker was in the diff
  // the whole time. Reproduced afterwards with `git clone --depth 1`: 0 lines,
  // where depth 2 gives 5. lab-build.yml already had `fetch-depth: 2` on its
  // select job for this reason, which is what makes it a class of bug rather
  // than an incident.
  //
  // Checked per FILE rather than per job: a workflow that diffs HEAD anywhere
  // and never asks for depth is the shape that fails.
  const shallow = [];
  for (const f of existsSync(wfDir) ? readdirSync(wfDir) : []) {
    if (!/\.ya?ml$/.test(f)) continue;
    const src = readFileSync(join(wfDir, f), 'utf8');
    const usesDiffTree = runBlocks(src).some((raw) => {
      const code = raw.split('\n').map((l) => l.replace(/(^|\s)#.*$/, '')).join('\n');
      return /git\s+diff-tree[^\n]*\bHEAD\b/.test(code);
    });
    if (!usesDiffTree) continue;
    // SCAN THE CONFIG, NOT THE PROSE. First cut matched `fetch-depth:` anywhere
    // in the file — which this very workflow's own ERROR MESSAGE contains
    // ("Set 'fetch-depth: 2' on actions/checkout"), so the check passed with the
    // fix deliberately removed. Same trap as the `set +e` check's comments.
    // Strip run blocks and comments first; what is left is YAML.
    let config = src;
    for (const raw of runBlocks(src)) config = config.replace(raw, '');
    config = config.split('\n').map((l) => l.replace(/(^|\s)#.*$/, '')).join('\n');
    const depths = [...config.matchAll(/fetch-depth:\s*(\d+)/g)].map((m) => Number(m[1]));
    // 0 means "everything" and is fine; anything else must be at least 2.
    if (!depths.some((d) => d === 0 || d >= 2)) {
      shallow.push(`${f}: uses \`git diff-tree HEAD\` but no checkout sets fetch-depth >= 2 (depth 1 has no parent, so the diff is silently empty)`);
    }
  }
  record('diff-tree jobs check out a parent commit', shallow.length === 0, shallow.join('; '));

  // ---- a push trigger without `branches:` fires on EVERY branch ----
  //
  // A `paths:`-only push trigger fires on any branch that first *receives* the
  // file — which is exactly what a merge candidate does, and then again when it
  // is merged to main. bsky-hello.yml learned this the hard way and carries the
  // lesson in a comment; the two bake-off sentinels (bakeoff/RUN, which starts a
  // paid harness x model matrix, and bakeoff/PUBLISH, which republishes a run)
  // were written afterwards and did not inherit the guard. Assembling them into
  // a merge candidate for the first time would have started a full paid run
  // nobody asked for, and merging that candidate would have started a second.
  //
  // So: every push trigger must name its branches, unless it is on the list
  // below of ones that are meant to fire from anywhere. Adding to that list is
  // a deliberate act — the question to answer first is "what happens when a
  // merge candidate carries this path for the first time?"
  const UNGUARDED_ON_PURPOSE = new Map([
    // The publishing pair. These fire from any branch BY DESIGN: content is
    // authored on a feature branch and the push is the publish. They are also
    // the sharpest edge in the repo — see the danger zones in CLAUDE.md — and a
    // merge candidate must never carry a file under these paths.
    ['post-to-bluesky.yml', 'posts time/posts/**.md to the live Bluesky accounts'],
    ['publish-whtwnd.yml', 'publishes time/entries/**.md to WhiteWind'],
    // Pure recomputation of a committed artefact from its own source. No spend,
    // no publish, no deploy; safe to re-run wherever the source lands.
    ['anchor-cosines.yml', 'recomputes a committed data file'],
    ['build-cult-basis.yml', 'rebuilds a committed data file'],
    // Prints "set"/"not set" for provider keys. Spends nothing, deploys
    // nothing, and being push-triggered from anywhere is the entire point:
    // an agent session cannot dispatch a workflow, but it can push.
    ['secrets-doctor.yml', 'zero-token secret-presence check'],
  ]);
  const unguarded = [];
  for (const f of existsSync(wfDir) ? readdirSync(wfDir) : []) {
    if (!/\.ya?ml$/.test(f)) continue;
    let config = readFileSync(join(wfDir, f), 'utf8');
    for (const raw of runBlocks(config)) config = config.replace(raw, '');
    config = config.split('\n').map((l) => l.replace(/(^|\s)#.*$/, '')).join('\n');
    // The `push:` mapping runs until the next key at its own indent.
    const push = config.match(/^([ \t]*)push:[ \t]*\n([\s\S]*?)(?=^\1\S|\Z)/m);
    if (!push) continue;
    if (/^\s+branches(-ignore)?:/m.test(push[2])) continue;
    if (UNGUARDED_ON_PURPOSE.has(f)) continue;
    unguarded.push(`${f}: push trigger has no \`branches:\` — it fires on every branch, including this merge candidate and main`);
  }
  record('push triggers name their branches', unguarded.length === 0, unguarded.join('; '));

  // ---- the ideas ledgers are written through one script, not three loops ----
  //
  // pull, review and post all commit .github/ideas/ and all push to the same
  // branch, so all three race. All three used to carry a copy of the same retry
  // loop, and the copy was broken in two ways that only showed under load:
  //
  //   for attempt in 1 2 3 4; do
  //     git push && break || { git pull --rebase --autostash; sleep …; }
  //   done
  //
  // A textual rebase cannot merge a JSONL ledger, and `run:` blocks are
  // `bash -e {0}` with errexit NOT suspended inside the `{ … }` on the right of an
  // `||` — so the first CONFLICT killed the step with the rebase half-applied and
  // attempts 2-4 never ran (run 30500800107, a whole review's work lost). And had
  // the loop survived, a fourth failed push would have ended it with `sleep`
  // returning 0: green, having pushed nothing, on a runner about to be deleted.
  //
  // The fix is scripts/ideas-push.sh plus `merge=union` in .gitattributes, and it
  // only works if EVERY writer uses it — one workflow keeping its own loop puts
  // the conflict back for all of them. Verified against bash, not assumed:
  // `bash -e` exits 1 on the failing recovery and 0 on an exhausted loop.
  const ledgerWriters = ['ideas-pull.yml', 'ideas-review.yml', 'ideas-post.yml'];
  const rogue = [];
  for (const f of ledgerWriters) {
    const p = join(wfDir, f);
    if (!existsSync(p)) continue;
    const src = readFileSync(p, 'utf8');
    const code = runBlocks(src)
      .map((raw) => raw.split('\n').map((l) => l.replace(/(^|\s)#.*$/, '')).join('\n'))
      .join('\n');
    if (/\bgit\s+push\b/.test(code) || /\bgit\s+pull\b/.test(code)) {
      rogue.push(`${f}: pushes the ideas ledgers itself — call scripts/ideas-push.sh instead`);
    } else if (!/scripts\/ideas-push\.sh/.test(code)) {
      rogue.push(`${f}: writes .github/ideas/ but never calls scripts/ideas-push.sh`);
    }
  }
  if (existsSync(join(ROOT, '.gitattributes'))) {
    const attrs = readFileSync(join(ROOT, '.gitattributes'), 'utf8');
    if (!/\.github\/ideas\/\*\.jsonl\s+merge=union/.test(attrs)) {
      rogue.push('.gitattributes: `.github/ideas/*.jsonl merge=union` is gone, so a rebase can conflict again');
    }
  } else {
    rogue.push('.gitattributes is missing — the ideas ledgers lose their union merge');
  }
  record('the ideas ledgers have exactly one writer', rogue.length === 0, rogue.join('; '));

  // ---- the smoke test's CSP must BE the production CSP ----
  //
  // lab-smoke.mjs serves tenant pages under a copy of lab/www/_headers' policy,
  // and the copy is the whole point: a smoke test under a LAXER policy than
  // production is worse than none, because it certifies pages the real site will
  // break. Two files, one value, kept in step by a comment saying "kept
  // byte-identical on purpose" — which is not a mechanism.
  //
  // It nearly drifted the first time it mattered: adding 'wasm-unsafe-eval' to
  // enable WebAssembly needs BOTH edits, and doing only the header would have
  // made every wasm page fail smoke while working in production; doing only the
  // smoke test would have passed pages the browser then refuses to run.
  // THREE copies, not two. lab/www/worker.js carries its own — it covers the
  // responses Static Assets does not serve directly (404s, /.well-known/*), and
  // its comment says "the two must be kept identical". This check originally
  // compared only _headers against lab-smoke.mjs, and the worker's copy had
  // ALREADY drifted by the time anyone looked: no 'wasm-unsafe-eval', no
  // host.bsky.network. A drift check that covers two of three copies is how the
  // third one drifts.
  // THE HARNESS COPY MOVED, AND THIS CHECK IS HOW ANYONE FOUND OUT. It lived in
  // lab-smoke.mjs until lab-bench.mjs needed the same server; both now import it
  // from lib/headless.mjs, which is one copy instead of the two a second harness
  // would otherwise have created. The check failed on the move — pointing here is
  // the fix, and the failure is the evidence that it still watches the right file.
  const headersFile = join(ROOT, 'lab', 'www', '_headers');
  const copies = [
    ['scripts/lib/headless.mjs', join(ROOT, 'scripts', 'lib', 'headless.mjs')],
    ['lab/www/worker.js', join(ROOT, 'lab', 'www', 'worker.js')],
  ];
  if (existsSync(headersFile)) {
    const live = (readFileSync(headersFile, 'utf8')
      .split('\n').find((l) => /^\s*Content-Security-Policy:/i.test(l)) ?? '')
      .replace(/^\s*Content-Security-Policy:\s*/i, '').trim();
    const norm = (s) => s.split(';').map((d) => d.trim()).filter(Boolean).sort().join(' | ');
    const bad = [];
    for (const [label, file] of copies) {
      if (!existsSync(file)) continue;
      const block = (readFileSync(file, 'utf8').match(/CSP = \[([\s\S]*?)\]\.join/) ?? [])[1] ?? '';
      const copy = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]).join('; ');
      if (!copy) { bad.push(`${label}: could not read its CSP array`); continue; }
      if (norm(live) !== norm(copy)) bad.push(`${label} differs:\n      live: ${live}\n      copy: ${copy}`);
    }
    record(`CSP is identical in all ${copies.length + 1} places`, Boolean(live) && bad.length === 0,
      !live ? 'no CSP found in lab/www/_headers' : bad.join('; '));
  }
}

// ------------------------------------------------------------ 5. selftests --
// The repo carries 182 *.selftest.mjs outside the hoop/v* snapshots — too many
// to sweep on every push. So by DEFAULT we run only the ones under directories
// this branch actually touched (vs origin/main), which is the right scope both
// locally and on a PR. `--all-tests` forces the full sweep.
if (!quick) {
  const all = process.argv.includes('--all-tests');
  // hoop-archive is the frozen hoop museum — its selftests ran when that code
  // was live; sweeping a museum on every push buys nothing.
  const SKIP = /(^|\/)(node_modules|hoop\/v\d+|hoop-archive|\.git)(\/|$)/;
  const found = [];
  (function walk(dir, depth = 0) {
    if (depth > 4) return;
    let entries; try { entries = readdirSync(dir); } catch { return; }
    for (const e of entries) {
      const p = join(dir, e);
      const rel = relative(ROOT, p);
      if (SKIP.test(rel)) continue;
      let st; try { st = statSync(p); } catch { continue; }
      if (st.isDirectory()) walk(p, depth + 1);
      else if (e.endsWith('.selftest.mjs')) found.push(rel);
    }
  })(ROOT);

  let scope = found, scopeLabel = 'all';
  if (!all) {
    let changedDirs = null;
    for (const base of ['origin/main', 'main']) {
      try {
        // no `...HEAD`: diff the WORKING TREE against the base, so uncommitted
        // edits count too — locally that's the whole point.
        // maxBuffer: a long-lived branch's file list runs to megabytes (9 MB on
        // claude/agent-social-media-drlzxn, 2026-10-18); past node's 1 MB default
        // this threw ENOBUFS, the catch fell through, and every selftest ran.
        const out = execFileSync('git', ['diff', '--name-only', base],
          { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
        // Documentation-only changes cannot affect a node selftest, and every
        // surface now carries a <dir>/CLAUDE.md — so counting .md edits would
        // run a surface's whole suite every time someone writes a sentence
        // about it. Scope on code.
        const files = out.split('\n').filter(Boolean).filter((f) => !/\.md$/i.test(f));
        changedDirs = new Set(files.map((f) => f.split('/')[0]));
        break;
      } catch { /* try next base */ }
    }
    if (changedDirs) {
      scope = found.filter((f) => changedDirs.has(f.split('/')[0]));
      scopeLabel = `changed dirs: ${[...changedDirs].filter((d) => found.some((f) => f.startsWith(d + '/'))).join(', ') || 'none'}`;
    }
  }

  // How long a selftest gets. 120 s catches a hang in something that should
  // take seconds, which is nearly everything here — but a test that drives a
  // REAL BROWSER is legitimately slower, and capping it at the same number
  // turns a passing test red on a machine one second slower than the last one.
  // Give the browser tests room; leave the tight cap where it does its job.
  // whetstone.selftest.mjs runs whole lab days against a fake model (41 tests, ~170 s alone on
  // 2026-10-04): slow by design, not hung.
  // four/atom/test/atom4.selftest.mjs is ATOM⁴'s whole book (202 checks, ~107 s alone on 2026-11-21): killed at 120 s on CI.
  // DICE simulates whole cities for its traffic checks (~141 s on the integration runner).
  const SLOW = [/^ana\/dice\/test\/dice\.selftest\.mjs$/, /browser\.selftest\.mjs$/, /whetstone\.selftest\.mjs$/, /atom4\.selftest\.mjs$/];
  const timeoutFor = (f) => (SLOW.some((re) => re.test(f)) ? 420000 : 120000);
  console.log(`\nselftests (${scope.length} of ${found.length} — ${scopeLabel}; --all-tests for every one)`);
  let pass = 0; const failed = [];
  // SHOW WHAT A FAILING TEST SAID. This used to be `stdio: 'ignore'`, so a red
  // sweep reported a FILENAME and nothing else — and the selftests worth having
  // are the ones whose output is the diagnosis. Chasing one of them across
  // sandbox and runner, with two node versions and with and without a browser,
  // cost an afternoon that the test's own first line would have ended: it is
  // environment-dependent failures, the ones you cannot reproduce where you
  // are, that most need their output, and those are exactly the ones where CI
  // is the only place it exists.
  //
  // Captured, not inherited: 90 passing tests' chatter would bury the result.
  // Only failures print, tail only, and `timeout` is called out by name because
  // a killed test otherwise looks identical to one that failed an assertion.
  for (const f of scope) {
    const ms = timeoutFor(f);
    try {
      execFileSync('node', [f], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], timeout: ms });
      pass++;
    } catch (e) {
      failed.push(f);
      const out = `${e.stdout ?? ''}${e.stderr ?? ''}`.split('\n').filter(Boolean);
      // A TIMED-OUT TEST IS NOT A FAILING ONE, and telling them apart needs
      // more than `signal === 'SIGTERM'`: execFileSync's timeout sends SIGTERM,
      // but a child that HANDLES it — anything driving Playwright does — exits
      // on its own terms, and node then reports `signal: null, status: 1,
      // code: 'ETIMEDOUT'`. That reads as a failed assertion. It cost an hour
      // on 2026-09-22: browser.selftest.mjs had grown to 125 s against the
      // 120 s cap, printed every check green, and was reported as `exit 1`.
      const timedOut = e.signal === 'SIGTERM' || e.code === 'ETIMEDOUT';
      const why = timedOut ? `killed after ${ms / 1000}s — it hung, or it needs longer than its cap` : `exit ${e.status ?? '?'}`;
      console.log(`  ✗ ${f} (${why})`);
      for (const line of out.slice(-25)) console.log(`      ${line}`);
      if (!out.length) console.log('      (no output)');
    }
  }
  record(`selftests (${scope.length} run)`, failed.length === 0,
    failed.length ? `failing: ${failed.join(', ')}` : `${pass} passed`);
}

// ---------------------------------------------------------------- verdict ---
const bad = results.filter((r) => !r.ok);
console.log('');
if (!bad.length) {
  console.log(`✓ preflight passed — ${results.length} checks\n`);
  process.exit(0);
}
console.error(`✗ preflight FAILED — ${bad.length} of ${results.length} checks:`);
for (const b of bad) console.error(`    ${b.name}${b.detail ? ` — ${b.detail}` : ''}`);
console.error(fix ? '' : '\n  many of these self-heal: node scripts/preflight.mjs --fix\n');
process.exit(1);
