// 9c. doors: marks made DURING a tick that then fails are kept (Morphyx, 12-04, slot 5-desk; owed
// on the board since the state-cap line). 9 only shows old marks survive a tick that fails at its
// first read. Here the tick finishes one account, notes one no-post account, then the PDS fails.
{
  const t0 = Date.parse('2026-12-04T03:00:00Z'), iso = (x) => new Date(x).toISOString();
  // creation order: failing (oldest), empty, replier (newest); the job reads newest first
  const order = ['did:plc:failingaaaaaaaaaaaaaaaaa', 'did:plc:emptyaaaaaaaaaaaaaaaaaaa', 'did:plc:replieraaaaaaaaaaaaaaaaa'];
  const seen = [];
  globalThis.fetch = async (url) => {
    const u = new URL(url), ok = (j) => ({ ok: true, json: async () => j });
    if (u.pathname.endsWith('sync.listRepos')) return ok({ repos: order.map((did) => ({ did, active: true })) });
    const did = u.searchParams.get('repo'); seen.push(did);
    if (did === order[2]) return ok({ records: [{ uri: `at://${did}/town.delve.feed.post/r`, cid: 'bafyx', value: { createdAt: iso(t0 - 3600_000), reply: { root: { uri: 'x' } } } }] });
    if (did === order[1]) return ok({ records: [] });
    return { ok: false, status: 502, json: async () => ({}) };
  };
  const agent = { did: 'did:plc:bot', read: async () => { throw new Error('no threads due'); }, repo: async () => { throw new Error('no write expected'); }, post: async () => { throw new Error('never'); } };
  let s = await B.doors({ agent, now: iso(t0), state: undefined });
  assert.match(s.lastError, /502/, 'the tick failed');
  assert.ok(s.done.split(' ').includes(B.doneKey(order[2])), 'the reply-first mark made before the failure is kept');
  assert.deepEqual(s.known[order[1]], { n: t0 }, 'the no-post note made before the failure is kept');
  assert.ok(!(order[0] in s.known), 'the failed account is not recorded as anything');
  // next tick: the marked account is not read again; the failed one is retried
  seen.length = 0;
  s = await B.doors({ agent, now: iso(t0 + 60_000), state: s });
  assert.ok(!seen.includes(order[2]), 'a mark from the failed tick holds: not re-read');
  assert.ok(seen.includes(order[0]), 'the failed account is retried');
  globalThis.fetch = async () => { throw new Error('no network in test'); };
}
