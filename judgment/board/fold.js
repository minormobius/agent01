// fold.mjs — what the board says right now, from its records. No imports: the board page
// (judgment/board/) carries a byte-identical copy as fold.js, and board.selftest.mjs fails if they differ.
//
// ---- the fold: what the board says right now ---------------------------------------------------
// cards, answers, approvals: [{ rkey, value, repo? }] as listRecords returns them. `repo` is set on a record
// read from a person's own repo (a promoter or member DID): that repo's key signed it, so the repo is who
// wrote it, whatever its agent field says. Records under the service account carry no repo; for those the
// agent field is attribution, and an approval counts if it names a promoter (a commit is the gate there).
export function fold({ cards = [], answers = [], approvals = [], board = null }) {
  const promoters = new Set(board?.promoters || ['operator']);
  const byKey = new Map(cards.map((c) => [c.rkey, { rkey: c.rkey, ...c.value, ...(c.repo ? { repo: c.repo } : {}), answers: [], approvals: [] }]));
  for (const a of answers) byKey.get(a.value.card)?.answers.push({ rkey: a.rkey, ...a.value, ...(a.repo ? { repo: a.repo } : {}) });
  for (const a of approvals) byKey.get(a.value.card)?.approvals.push({ rkey: a.rkey, ...a.value, ...(a.repo ? { repo: a.repo } : {}) });
  const done = (c) => c && (c.status === 'done' || c.status === 'dropped' || ((c.kind === 'ask' || c.kind === 'comment') && c.answers.some((x) => x.resolves)));
  for (const c of byKey.values()) {
    c.blockedBy = (c.deps || []).filter((d) => !done(byKey.get(d)));
    c.blocked = c.blockedBy.length > 0;
    const counted = c.approvals.filter((a) => promoters.has(a.repo || a.agent?.id)).sort((x, y) => x.createdAt.localeCompare(y.createdAt));
    const last = counted.at(-1);
    c.promoted = c.kind === 'task' ? last?.verdict === 'promote' : true;
    c.closed = done(c);
    // A dead-end is read before work starts and never scheduled; a task waits for a promoter; an ask or a comment is open until answered.
    c.ready = !c.closed && !c.blocked && c.kind === 'task' && c.promoted && c.status !== 'in_progress';
    c.open = !c.closed && (c.kind === 'ask' || c.kind === 'comment');
  }
  const all = [...byKey.values()];
  const order = (a, b) => (b.priority ?? 1) - (a.priority ?? 1) || all.filter((x) => (x.deps || []).includes(b.rkey)).length - all.filter((x) => (x.deps || []).includes(a.rkey)).length || a.createdAt.localeCompare(b.createdAt);
  return {
    all,
    open: all.filter((c) => c.open).sort(order),
    ready: all.filter((c) => c.ready).sort(order),
    proposed: all.filter((c) => c.kind === 'task' && !c.closed && !c.promoted),
    deadEnds: all.filter((c) => c.kind === 'dead-end'),
    findings: all.filter((c) => ['finding', 'claim', 'decision'].includes(c.kind) && !c.closed),
    closed: all.filter((c) => c.closed),
  };
}

