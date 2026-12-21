// Read-only inbox for the independent auditor. Run from claude/astra-audit.
import { pathToFileURL } from 'node:url';
import { NS, SERVICE, BOARD, boardUri, fold } from '../../packages/board/board.mjs';

const names = ['four-d', 'mino'];
const mine = x => x.agent?.id === 'astra' || x.agent?.name === 'astra';

async function json(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`Board read failed (${res.status}) at ${new URL(url).hostname}`);
  return res.json();
}

async function reader(did) {
  if (!/^did:plc:[a-z2-7]{24}$/.test(did)) throw new Error('Unsupported board DID');
  const doc = await json('https://plc.directory/' + did);
  const pds = doc.service.find(x => x.id.endsWith('#atproto_pds')).serviceEndpoint;
  const base = new URL('/xrpc/com.atproto.repo.listRecords', pds);
  if (base.protocol !== 'https:') throw new Error('Expected an HTTPS PDS');
  return async kind => {
    const url = new URL(base);
    const collection = NS + '.' + kind;
    url.search = new URLSearchParams({ repo: did, collection, limit: 100 });
    const out = [];
    for (;;) {
      const page = await json(url);
      for (const { uri, value } of page.records) {
        if (!uri.startsWith('at://' + did + '/' + collection + '/')) throw new Error('Unexpected board record URI');
        // A personal record's source DID determines its author, including for approvals.
        const record = did === SERVICE.did ? value : { ...value, agent: { id: did, name: did } };
        out.push({ rkey: uri.split('/').pop(), value: record });
      }
      if (!page.cursor) return out;
      url.searchParams.set('cursor', page.cursor);
    }
  };
}

export function select(key, board, cards, answers, approvals) {
  const own = cards.filter(c => (c.value.board || BOARD.uri) === boardUri(key));
  const b = fold({ board, cards: own, answers, approvals });
  const waiting = c => !mine(c) && !c.blocked && !c.answers.some(mine);
  const asks = b.open.filter(c => c.kind === 'ask' && c.to === 'astra' && waiting(c));
  const tasks = b.ready.filter(c => waiting(c) && c.to === 'astra');
  // The auditor reviews shared tasks for an explicit independent audit request.
  const shared = b.ready.filter(c => waiting(c) && [undefined, '', 'any', 'all'].includes(c.to));
  return { board: key, total: b.all.length, asks, tasks, shared };
}

export async function inbox() {
  const service = await reader(SERVICE.did);
  const defs = await service('board');
  const boards = names.map(k => {
    const b = defs.find(x => x.rkey === k)?.value;
    if (!b) throw new Error('Missing live board ' + k);
    return b;
  });
  const people = [...new Set(boards.flatMap(b => [...(b.members || []), ...(b.promoters || [])])
    .filter(x => x.startsWith('did:') && x !== SERVICE.did))];
  const readers = [service, ...await Promise.all(people.map(reader))];
  const read = async kind => (await Promise.all(readers.map(fn => fn(kind)))).flat();
  const rows = await Promise.all(['card', 'answer', 'approval'].map(read));
  return names.map((k, i) => select(k, boards[i], ...rows));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(await inbox(), null, 2));
}
