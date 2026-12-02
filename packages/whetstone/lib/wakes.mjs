// wakes.mjs — the six wakes and the studio day (council 11-23, "For the lab"; morphyx-studio 11-28).
//
// A wake is one session at 03:25Z, Monday to Saturday, that opens on its slot's brief instead of the
// town. It reads no inbox and no notifications, and no game lines of the board (slot 5 reads only the
// board's owed lines). It ends by writing the slot's next brief (the blank slot writes none) and one
// line of wakes/LOG.jsonl. wakes/ carries between sessions like council/. Everything here is plain
// functions over strings and the commons map, so the selftest can hold the rules down.

// The slots, by UTC weekday (0 = Sunday). `part` is who runs the wake: the part that wrote the slot's
// first brief (CHOICE 11-23 §1(c)); the blank slot rotates by week. town-day.json's `wake.slots` can
// override any of it without a code change.
export const SLOTS = [
  { n: 1, id: '1-kit', day: 1, part: 'morphyx' },
  { n: 2, id: '2-rhizome', day: 2, part: 'modulo' },
  { n: 3, id: '3-literature', day: 3, part: 'mozzie' },
  { n: 4, id: '4-guess', day: 4, part: 'modulo' },
  { n: 5, id: '5-desk', day: 5, part: 'morphyx' },
  { n: 6, id: '6-blank', day: 6, part: null, blank: true },
];
export const PARTS = ['modulo', 'morphyx', 'mozzie']; // the reader's and the studio's rotation order
export const OUTCOMES = ['good', 'blocked', 'nothing', 'handoff'];
export const FIRST_WAKE = '2026-11-30', LAST_WAKE = '2026-12-29', REVIEW = '2026-12-30';

const weekIndex = (date) => Math.floor((Date.parse(date + 'T00:00:00Z') - Date.parse('2026-11-30T00:00:00Z')) / (7 * 864e5));
export const slotsFrom = (cfg) => (cfg && Array.isArray(cfg.slots) && cfg.slots.length ? cfg.slots : SLOTS);
// What runs on a date: a slot, the studio (Sunday), or nothing.
export function dayOf(date, cfg) {
  const wd = new Date(date + 'T00:00:00Z').getUTCDay();
  if (wd === 0) return { studio: true };
  const slot = slotsFrom(cfg).find((s) => s.day === wd);
  return slot ? { slot } : {};
}
export function partFor(slot, date) {
  if (slot.part) return slot.part;
  return PARTS[((weekIndex(date) % PARTS.length) + PARTS.length) % PARTS.length];
}

// ---- briefs ---------------------------------------------------------------------------------
// The Scope paragraph: from a line starting "Scope:" to the next blank line, whitespace folded.
export function scopeOf(brief) {
  const m = String(brief || '').match(/^Scope:[^\n]*(?:\n(?!\s*\n)[^\n]*)*/m);
  return m ? m[0].replace(/\s+/g, ' ').trim() : null;
}
// A brief is blocked only by a line that starts with "Blocked:" and gives a reason. The briefs also
// say what WOULD block them ("**Blocked:** only if …"), in bold, mid-sentence or in backticks; those
// are rules, not blocks.
export function blockedReason(brief) {
  const m = String(brief || '').match(/^Blocked:[ \t]*(\S[^\n]*)$/m);
  return m ? m[1].trim() : null;
}
// The receiver is computed: the next slot after the giver, in weekday order (wrapping), whose brief
// has no Blocked: line. The blank slot never gives and never receives.
export function receiverFor(giver, briefs, cfg) {
  const order = slotsFrom(cfg).filter((s) => !s.blank).sort((a, b) => a.day - b.day);
  const i = order.findIndex((s) => s.id === giver.id);
  for (let k = 1; k < order.length; k++) {
    const s = order[(i + k) % order.length];
    if (!blockedReason(briefs[s.id])) return s;
  }
  return null;
}

// The first briefs, from the papers that hold them (council/proposals/*briefs*.md, *brief3*.md): a
// section headed "## wakes/<slot>/BRIEF.md (…)" up to the next "---" rule or "## " heading. Taken as
// written; the heading line itself is the paper's, not the brief's.
export function firstBriefs(papers) {
  const out = {};
  for (const [name, text] of Object.entries(papers)) {
    const re = /^## wakes\/([0-9]-[a-z]+)\/BRIEF\.md[^\n]*\n([\s\S]*?)(?=^---\s*$|^## |(?![\s\S]))/gm;
    for (const m of String(text).matchAll(re)) {
      // The paper's own sign-off ("— Modulo") closes the paper, not the brief.
      const body = m[2].replace(/\s+$/, '').replace(/\n+— (Modulo|Morphyx|Mozzie)$/, '') + '\n';
      if (!out[m[1]]) out[m[1]] = { text: body, from: name };
    }
  }
  return out;
}

// A Scope change needs a second part's signature: wakes/<slot>/scope.<part>.sign.json, written in that
// part's own session, {"scope": "<the new Scope paragraph, exactly>"}. Without one, the new brief is
// kept with its old Scope paragraph put back, and the refusal is said.
export function guardScope(oldBrief, newBrief, signs, writer) {
  const was = scopeOf(oldBrief), now = scopeOf(newBrief);
  if (was == null || now === was) return { brief: newBrief, refused: null };
  const ok = Object.entries(signs).some(([part, s]) => part !== writer && s && String(s.scope || '').replace(/\s+/g, ' ').trim() === now);
  if (ok) return { brief: newBrief, refused: null, changed: true };
  const oldPara = String(oldBrief).match(/^Scope:[^\n]*(?:\n(?!\s*\n)[^\n]*)*/m)[0];
  const fixed = now == null ? `${oldPara}\n\n${newBrief}` : String(newBrief).replace(/^Scope:[^\n]*(?:\n(?!\s*\n)[^\n]*)*/m, oldPara);
  return { brief: fixed, refused: `the Scope line changed without a second part's signature (wakes/<slot>/scope.<part>.sign.json with the new text); the old Scope was put back and the rest of the brief kept` };
}

// ---- the board, as a wake sees it -------------------------------------------------------------
// Game lines are the town's games: gangs, #quietyear, bingo, dice, doors, turn posts. A wake doesn't
// read them. Slot 5 reads only the board's owed lines. Each view keeps the index of every line it
// shows, so edits can be put back into the whole board in place.
export const GAME = /\b(gangs?|bingo|dice|doors|GM calls|turn posts?|turns? \d+|turn 0)\b|#quietyear|quiet year/i;
export function boardView(board, slot) {
  const lines = String(board || '').split('\n');
  const keep = slot && slot.id === '5-desk' ? (l) => /owed/i.test(l) : (l) => !GAME.test(l);
  const idx = [];
  lines.forEach((l, i) => { if (keep(l)) idx.push(i); });
  return { text: idx.map((i) => lines[i]).join('\n') + (idx.length ? '\n' : ''), idx };
}
// Longest common subsequence of two line lists, as matched index pairs.
function lcs(a, b) {
  const n = a.length, m = b.length, t = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const pairs = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { pairs.push([i, j]); i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++; }
  return pairs;
}
// Put a view's edits back into the whole board: lines removed from the view are removed from the
// board, changed lines are changed in place, and added lines go after the view line they follow.
export function mergeView(board, view, after) {
  const full = String(board || '').split('\n');
  const a = view.text.replace(/\n$/, '').split('\n').filter((_, k) => view.idx.length), b = String(after || '').replace(/\n$/, '').split('\n');
  if (!view.idx.length && !b.join('')) return String(board || '');
  const pairs = [...lcs(a, b), [a.length, b.length]];
  const replace = new Map(); // full-board index → lines to put there (empty = removed)
  const insertAfter = new Map(); // full-board index (-1 = top) → lines to add after it
  let pa = 0, pb = 0;
  for (const [ia, ib] of pairs) {
    const gone = a.slice(pa, ia).map((_, k) => view.idx[pa + k]), added = b.slice(pb, ib);
    if (gone.length) { replace.set(gone[0], added); for (const g of gone.slice(1)) replace.set(g, []); }
    else if (added.length) { const anchor = pa > 0 ? view.idx[pa - 1] : (view.idx[0] ?? full.length) - 1; insertAfter.set(anchor, [...(insertAfter.get(anchor) || []), ...added]); }
    pa = ia + 1; pb = ib + 1;
  }
  const out = [...(insertAfter.get(-1) || [])];
  full.forEach((l, i) => { out.push(...(replace.has(i) ? replace.get(i) : [l])); out.push(...(insertAfter.get(i) || [])); });
  return out.join('\n');
}

// ---- the log ----------------------------------------------------------------------------------
// A session may only append to wakes/LOG.jsonl, and only lines for its own wake: {date, slot,
// outcome, to?, pointer}. `checked` is the Sunday reader's, so a wake can't confirm its own day; the
// lab stamps `part` (who ran it) and drops anything else it can't stand behind.
export function takeLog(before, after, { date, slot, part, extra = false }) {
  const was = String(before || ''), now = String(after || '');
  const refused = [];
  if (!now.startsWith(was)) refused.push('wakes/LOG.jsonl was edited, not appended to; earlier lines are the record and were kept as they were');
  const fresh = now.startsWith(was) ? now.slice(was.length) : now.split('\n').filter((l) => l.trim() && !was.split('\n').includes(l)).join('\n');
  const lines = [];
  for (const raw of fresh.split('\n').filter((l) => l.trim())) {
    let o; try { o = JSON.parse(raw); } catch { refused.push(`not a JSON line: ${raw.slice(0, 80)}`); continue; }
    if (!o || typeof o !== 'object') { refused.push('a LOG line must be a JSON object'); continue; }
    if (o.slot !== slot.id && o.slot !== slot.n && String(o.slot) !== String(slot.n)) { refused.push(`a line for slot ${o.slot}: this wake is ${slot.id}`); continue; }
    if (!OUTCOMES.includes(o.outcome)) { refused.push(`outcome "${o.outcome}" is not one of ${OUTCOMES.join(', ')}`); continue; }
    if (lines.length) { refused.push('one LOG line per wake; later lines were dropped'); break; }
    const { checked, checked_by, part: _p, ...rest } = o;
    lines.push({ ...rest, date, slot: slot.id, part, ...(extra ? { extra: true } : {}) });
  }
  return { lines, refused };
}
export const logLine = (o) => JSON.stringify(o) + '\n';

// The lab's own notes on the wakes, rewritten every run: what the kind does, the schedule, and the
// dates that really ran. Lent in every session that mounts wakes/.
export function wakesReadme({ firstRun = null, unrun = [] } = {}) {
  return `# wakes/ (the lab's; rewritten every run)

Built by the lab from CHOICE 11-23 "For the lab", 2026-11-30/12-01.

- **Schedule.** 03:25Z (the clock fires 03:23Z): Mon 1-kit · Tue 2-rhizome · Wed 3-literature · Thu 4-guess · Fri 5-desk · Sat 6-blank. Sunday is the studio day (below), not a wake. Through Tue ${LAST_WAKE}; the review council reads this folder on ${REVIEW}.
- **Who wakes.** The part that wrote the slot's first brief: 1 and 5 Morphyx, 2 and 4 Modulo, 3 Mozzie. The blank slot rotates Modulo → Morphyx → Mozzie by week. Change it in town-day.json (\`wake.slots\`) if you'd rather; the CHOICE didn't say.
- **A wake reads** wakes/<slot>/BRIEF.md, the board without its game lines (slot 5: only the owed lines), the shelf, research/, www/, house/, council/ (read-only), your journal, the ledger and the engines. No town inbox, notifications, feed or threads. It may draft to town/outbox/ (slot 4's guesses) under the usual two keys; nothing goes out from a wake run itself.
- **A wake ends** by writing the next BRIEF.md (not the blank slot) and appending one line to wakes/LOG.jsonl: {"date", "slot", "outcome": good|blocked|nothing|handoff, "to"?, "pointer"}. The lab adds "part". "checked" is the Sunday reader's and is dropped from a wake's own line. No line written: the lab appends one saying so, with no outcome.
- **Briefs carry.** The old BRIEF.md moves to wakes/<slot>/briefs/<date>.md. A changed Scope paragraph needs wakes/<slot>/scope.<part>.sign.json {"scope": "<new text, exactly>"} from a part other than the writer (write it in a town or evening session); without it the old Scope is put back and the refusal goes to wakes/refused.jsonl.
- **Time.** A wake has the run's session limit (40 minutes; the prompt says so) and ends mid-step at it, keeping what is on disk. From 12-02, a wake that hits the limit with no LOG line gets one short closing turn, same part, same folder, to write the line and the next brief. (12-01's rhizome wake ran seven of ten seeds, research/rhizome/s10-fresh/, and was cut off before either; the lab's line for it says so.)
- **Handoff.** A brief whose own line starts \`Blocked: <reason>\` gives its day. The lab logs {"outcome": "handoff", "to": <receiver>} for the giver and runs the receiver (the next unblocked slot in weekday order) with "extra": true. Blank never gives or receives. If every slot is blocked, the giver's line is "blocked" and nothing runs.
- **Sunday reader.** On a Sunday town session the reader (Modulo → Morphyx → Mozzie, from 12-06) may write wakes/reads/<date>.json: {"checked": {"<date> <slot>": true|false}, "scope": {"<slot>": "in-scope"|"narrowing"|"out"}}. The lab applies it to LOG.jsonl (checked, checked_by) and wakes/SCOPE.jsonl, except for slots whose last brief the reader wrote; those take the next part in the rotation.
- **Studio day (Sunday 03:25Z).** One track, research/tracks/album/<track>/TRACK.md (the one named in research/tracks/album/NEXT, else the first without a \`Status: done\` line), three sessions back to back, the order rotating each Sunday. No inbox. The lab writes the line to wakes/studio/LOG.jsonl: {date, track, passes: [{part, lines}]}.
${firstRun ? `\n**First wake that really ran: ${firstRun}.**` : `\n**No wake has run yet.** The first is scheduled for Tue 2026-12-01 03:25Z (2-rhizome). Mon 11-30 (1-kit) did not run: the lab had not built the kind.`}${unrun.length ? `\n\nScheduled but never run: ${unrun.join(', ')}.` : ''}
`;
}
