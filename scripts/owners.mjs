#!/usr/bin/env node
// owners.mjs — who really deploys each surface, against what this branch's registry says.
//
//   node scripts/owners.mjs            # report every surface whose owner here differs from where it last deployed
//   node scripts/owners.mjs --write    # reconcile this branch's registry to the deployers (branch + a status note)
//
// Why: every branch carries its own copy of deploy-registry.json. A handover (take-ownership.mjs) is
// recorded on the branch that takes the surface, and nowhere else until branches merge, so each
// branch's view of who owns what goes stale on its own. On 2026-12-01 this branch named the wrong
// owner for nine surfaces, the landing among them: it had been deploying from claude/focused-knuth-f0oawl
// since 11-13 while this registry still named claude/landing-page-merge-candidate-8sp0fv.
//
// The ground truth is the deploys themselves: the branch of each deploy-<surface>.yml's last successful
// push run. A run from `main` predates main's retirement as a deploy branch and is ignored. Needs the
// GitHub API: `gh` if it is installed (the agent sandbox), else GITHUB_TOKEN with fetch.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const REPO = process.env.GITHUB_REPOSITORY || 'minormobius/agent01';
const write = process.argv.includes('--write');

async function lastDeploy(surface) {
  const path = `repos/${REPO}/actions/workflows/deploy-${surface}.yml/runs?per_page=1&status=success&event=push`;
  let j;
  try { j = JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); }
  catch {
    const r = await fetch(`https://api.github.com/${path}`, { headers: { accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) } });
    if (!r.ok) return null;
    j = await r.json();
  }
  const run = j.workflow_runs?.[0];
  return run ? { branch: run.head_branch, at: run.created_at.slice(0, 10) } : null;
}

const file = join(ROOT, 'deploy-registry.json');
let text = readFileSync(file, 'utf8');
const reg = JSON.parse(text);
const off = [];
for (const s of reg.surfaces) {
  if (!existsSync(join(ROOT, '.github', 'workflows', `deploy-${s.surface}.yml`))) continue;
  const d = await lastDeploy(s.surface);
  if (!d || d.branch === 'main' || d.branch === s.branch) continue;
  off.push({ surface: s.surface, registry: s.branch, deployer: d.branch, at: d.at });
}
for (const o of off) console.log(`${o.surface.padEnd(12)} registry: ${o.registry.padEnd(46)} deploys from: ${o.deployer} (last ${o.at})`);
console.log(off.length ? `owners: ${off.length} surface(s) deploy from a branch this registry doesn't name` : 'owners: every surface deploys from the branch this registry names');

if (write && off.length) {
  // A text edit, entry by entry: the registry mixes literal characters and \u escapes, so no JSON
  // serializer reproduces it, and a rewrite would touch every line.
  for (const o of off) {
    const m = text.match(new RegExp(`"surface":\\s*"${o.surface.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s*,`));
    const start = m.index, nxt = text.indexOf('"surface":', start + m[0].length), end = nxt > 0 ? nxt : text.length;
    let block = text.slice(start, end);
    const note = `RECONCILED (${new Date().toISOString().slice(0, 10)}): this branch's copy still named ${o.registry}; the surface's last successful push deploy ran from ${o.deployer}, whose own registry records the handover. `;
    block = block.replace(/"branch":\s*"[^"]+"/, `"branch": "${o.deployer}"`);
    if (/"status":\s*"/.test(block)) block = block.replace(/("status":\s*")/, (x) => x + note.replace(/\$/g, '$$$$'));
    else block = block.replace(/(\n(\s*)"branch": "[^"]+",)/, (x, line, ind) => `${line}\n${ind}"status": ${JSON.stringify(note.trim())},`);
    text = text.slice(0, start) + block + text.slice(end);
  }
  JSON.parse(text);
  writeFileSync(file, text);
  console.log(`owners: reconciled ${off.length} entr${off.length === 1 ? 'y' : 'ies'}; now run node scripts/preflight.mjs --fix (it regenerates the workflow triggers)`);
}
