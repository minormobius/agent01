#!/usr/bin/env node
// user-hooks.mjs — keep the corpus hooks running after the session's root moves out of the repo.
//
// The repo's hooks live in agent01/.claude/settings.json, which loads only while the session's root
// is agent01. Attaching a second repository (the corpus repo, which root CLAUDE.md tells every session
// to attach) relaunches the session one folder up, at the parent of both checkouts, and from then on
// no project hook loads: no prompt logged, no ship, no warning. Found 2026-12-03 in a session whose
// hooks went quiet the minute after it attached chatter on 11-28; its corpus file held 1 of its prompts.
//
// So this copies the same hooks into the user's settings (~/.claude/settings.json, which loads wherever
// the session runs), with absolute paths. It is OPT-IN: the operator runs it (`node user-hooks.mjs`);
// no hook runs it, because a repo hook that writes itself into user-level settings is exactly the kind
// of self-spreading change that should be the operator's call (an auto-mode check refused it, rightly). Each copy stands down while the repo's
// own settings are the project (CLAUDE_PROJECT_DIR is the repo), so nothing runs twice. Idempotent: our
// entries are tagged and replaced, everything else in the file is kept.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..');
const TAG = '# homunculus';

const cmd = (repo, script) =>
  `[ "$CLAUDE_PROJECT_DIR" = "${repo}" ] || node "${join(repo, 'packages', 'homunculus', script)}" ${TAG}`;

/** The hooks, as they stand in the repo's settings, made to run from anywhere. */
export function userHooks(repo = REPO) {
  return {
    UserPromptSubmit: [{ type: 'command', command: cmd(repo, 'log-prompt.mjs'), timeout: 5, async: true }],
    Stop: [
      { type: 'command', command: cmd(repo, 'ship-session.mjs'), timeout: 90, async: true },
      { type: 'command', command: cmd(repo, 'ship-check.mjs'), timeout: 10 },
    ],
    SessionEnd: [
      { type: 'command', command: cmd(repo, 'capture-session.mjs'), timeout: 30 },
      { type: 'command', command: cmd(repo, 'ship-session.mjs'), timeout: 90 },
    ],
  };
}

/** Merge ours into a settings object: drop any earlier tagged entries, add the current ones. Pure. */
export function merge(settings, hooks) {
  const out = { ...settings, hooks: { ...(settings?.hooks ?? {}) } };
  for (const ev of new Set([...Object.keys(out.hooks), ...Object.keys(hooks)])) {
    const kept = (out.hooks[ev] ?? [])
      .map((g) => ({ ...g, hooks: (g.hooks ?? []).filter((h) => !String(h.command ?? '').endsWith(TAG)) }))
      .filter((g) => g.hooks.length);
    out.hooks[ev] = hooks[ev] ? [...kept, { hooks: hooks[ev] }] : kept;
    if (!out.hooks[ev].length) delete out.hooks[ev];
  }
  return out;
}

/** Write them. Returns true when the file changed. Never throws: a hook must not fail a turn. */
export function install(path = join(homedir(), '.claude', 'settings.json'), repo = REPO) {
  try {
    if (process.env.HOMUNCULUS_SHIP === '0') return false;
    const before = existsSync(path) ? readFileSync(path, 'utf8') : '';
    let cur = {}; if (before.trim()) cur = JSON.parse(before); // unparseable: leave the file alone (throws to catch)
    const after = JSON.stringify(merge(cur, userHooks(repo)), null, 2) + '\n';
    if (after === before) return false;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, after);
    return true;
  } catch { return false; }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(install() ? 'installed the corpus hooks in ~/.claude/settings.json' : 'already installed (or left alone)');
}
