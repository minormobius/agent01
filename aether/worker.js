// One press per installation. Transactions serialize each turn, including
// guessing, awarding a seal and adding one impression to the public tally.
import { hash, headline, bearings, vantage } from './edition.js';
import { latest, issue } from './puzzles.js';

const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
class Rule extends Error {}
function check(ok, why = 'This page has changed. Reopen the edition.') {
  if (!ok) throw new Rule(why);
}
async function digest(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('');
}
export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    if (u.pathname !== '/api/press') return new Response('Not found', { status: 404 });
    const origin = request.headers.get('origin');
    if (origin && origin !== u.origin) return reply({ error: 'Open the press in Aether.' }, 403);
    if (
      request.method !== 'POST' ||
      request.headers.get('content-type') !== 'application/json' ||
      Number(request.headers.get('content-length') || Infinity) > 2048
    )
      return reply({ error: 'Invalid request.' }, 400);
    const id = env.PRESS.idFromName('bisk');
    return env.PRESS.get(id).fetch(request);
  },
};

export class Press {
  constructor(ctx) {
    this.store = ctx.storage;
    this.sql = (q, ...args) => [...this.store.sql.exec(q, ...args)];
    this.sql('CREATE TABLE IF NOT EXISTS issues (day TEXT PRIMARY KEY, data TEXT NOT NULL)');
    this.sql(
      'CREATE TABLE IF NOT EXISTS players (day TEXT, guest TEXT, progress TEXT, plate INTEGER, delve INTEGER, night INTEGER, PRIMARY KEY(day,guest))',
    );
    this.sql(
      'CREATE TABLE IF NOT EXISTS clues (id INTEGER PRIMARY KEY,day TEXT,writer TEXT,network TEXT,words TEXT,target INTEGER,plays INTEGER DEFAULT 0,hits INTEGER DEFAULT 0,flags INTEGER DEFAULT 0)',
    );
    this.sql('CREATE INDEX IF NOT EXISTS by_day ON clues(day)');
    this.sql('CREATE TABLE IF NOT EXISTS secret (salt TEXT)');
    if (!this.sql('SELECT 1 FROM secret').length)
      this.sql('INSERT INTO secret VALUES (?)', crypto.randomUUID());
    this.salt = this.sql('SELECT salt FROM secret')[0].salt;
    const last = this.sql('SELECT data FROM issues ORDER BY day DESC LIMIT 1')[0];
    if (last) this.current = JSON.parse(last.data);
  }

  async refresh() {
    try {
      const b = await latest();
      if (!/^\d{4}-\d\d-\d\d$/.test(b.date)) throw Error('Invalid edition');
      const prev = this.current;
      if (
        !prev ||
        prev.date < b.date ||
        ((!prev.mine || prev.images.length < 6) && prev.date === b.date)
      ) {
        const next = await issue(b, prev?.date !== b.date ? prev : null);
        if (prev?.date === b.date) {
          // Repair temporary outages without reshuffling an existing game.
          if (prev.mine) next.mine = prev.mine;
          if (prev.images.length === 6) {
            next.images = prev.images;
            next.sceneDate = prev.sceneDate;
          }
        }
        // Back issues only need the photos, the imprint and aggregate votes.
        this.store.transactionSync(() => {
          if (prev && prev.date < b.date) {
            const { date, images, weather, words } = prev;
            this.sql(
              'UPDATE issues SET data=? WHERE day=?',
              JSON.stringify({ date, images, weather, words }),
              date,
            );
            this.sql("UPDATE clues SET network='' WHERE day=?", date);
            this.sql('DELETE FROM players WHERE day=?', date);
          }
          this.sql('INSERT OR REPLACE INTO issues VALUES (?,?)', b.date, JSON.stringify(next));
        });
        this.current = next;
      }
      this.until = Date.now() + (this.current.mine && this.current.images.length === 6 ? 600000 : 60000);
    } catch {
      this.until = Date.now() + 30000;
    }
  }
  async fetch(request) {
    let input;
    try {
      input = await request.json();
    } catch {
      return reply({ error: 'Invalid JSON.' }, 400);
    }
    if (!input || !/^[a-f0-9-]{36}$/.test(input.key))
      return reply({ error: 'Missing visitor key.' }, 400);
    if (!this.until || Date.now() > this.until) {
      this.loading ??= this.refresh().finally(() => (this.loading = null));
      await this.loading;
    }
    if (!this.current) return reply({ error: 'Bisk is unreachable. Try the press again shortly.' }, 503);
    const guest = await digest(this.salt + input.key);
    // A short-lived per-edition bucket limits anonymous submissions. Never store IPs.
    const network = await digest(
      this.salt + this.current.date + (request.headers.get('CF-Connecting-IP') || 'local'),
    );
    try {
      const result = this.store.transactionSync(() => this.turn(input, guest, network));
      return reply(result);
    } catch (e) {
      if (e instanceof Rule) return reply({ error: e.message }, 409);
      throw e;
    }
  }

  turn(input, guest, network) {
    const { op, day, slot, id } = input;
    const sql = this.sql;
    const paper = this.current;
    const { images, date, mine } = paper;
    if (op === 'archive') {
      check(typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && day <= date);

      const previous = sql('SELECT data FROM issues WHERE day < ? ORDER BY day DESC LIMIT 1', day)[0];
      if (!previous) return { end: true };
      const past = JSON.parse(previous.data);
      return {
        date: past.date,
        images: past.images,
        weather: past.weather,
        words: past.words,
        gallery: this.gallery(past.date, guest, true),
      };
    }
    if (op !== 'view') check(day === date, 'A new issue is on the press. Reopen Bisk to play.');
    const row = sql('SELECT * FROM players WHERE day=? AND guest=?', date, guest)[0];
    const p = row
      ? JSON.parse(row.progress)
      : { level: 0, misses: [], tried: {}, hidden: [], plate: false, night: false };
    const photo = () => check(images.length === 6 && Number.isInteger(slot) && slot >= 0 && slot < 6);
    let result;
    switch (op) {
      case 'view':
        break;
      case 'align': {
        const pos = input.pose;
        check(
          pos &&
            ['x', 'z', 'yaw', 'pitch'].every((k) => Number.isFinite(pos[k])) &&
            bearings(pos, vantage(date)).exact,
        );
        p.plate = true;
        break;
      }
      case 'door': {
        const round = mine?.rounds[p.level];
        check(
          round &&
            input.level === p.level &&
            Number.isInteger(slot) &&
            round.choices[slot] &&
            !p.misses.includes(slot),
        );
        if (round.index === slot) {
          p.level++;
          p.misses = [];
          result = { right: true };
        } else {
          p.misses.push(slot);
          result = { tangent: round.choices[slot] };
        }
        break;
      }
      case 'write': {
        photo();
        const words = headline(input.words);
        check(words, 'Use five words without links or handles.');
        const list = sql('SELECT writer,network,words FROM clues WHERE day=?', date);
        check(
          list.filter((c) => c.writer === guest).length < 3,
          'You have used your three headlines for this edition.',
        );
        check(
          list.length < 300 && list.filter((c) => c.network === network).length < 20,
          'The press is full for this edition.',
        );
        check(
          !list.some((c) => c.words.toLowerCase() === words.toLowerCase()),
          'That headline is already in print.',
        );
        sql(
          'INSERT INTO clues (day,writer,network,words,target) VALUES (?,?,?,?,?)',
          date,
          guest,
          network,
          words,
          slot,
        );
        break;
      }
      case 'guess': {
        photo();
        check(
          Number.isSafeInteger(id) && p.tried[id] === undefined,
          'You have already tried this clue.',
        );
        const clue =
          id === 0
            ? { target: hash('negative' + date) % 6 }
            : sql(
                "SELECT * FROM clues WHERE day=? AND id=? AND writer<>? AND words<>'' AND flags<3",
                date,
                id,
                guest,
              )[0];
        check(clue);
        p.tried[id] = slot;
        const right = clue.target === slot;
        if (id) sql('UPDATE clues SET plays=plays+1,hits=hits+? WHERE id=?', +right, id);
        if (right) p.night = true;
        // The training negative can be tried again even on an empty opening night.
        if (!id && !right) delete p.tried[0];
        result = { right, target: id || right ? clue.target : null, slot };
        break;
      }
      case 'report':
      case 'remove': {
        check(Number.isSafeInteger(id));
        const clue = sql('SELECT * FROM clues WHERE day=? AND id=?', date, id)[0];
        check(clue && clue.words);
        if (op === 'remove') {
          check(clue.writer === guest);
          sql("UPDATE clues SET words='' WHERE id=?", id);
        } else {
          check(clue.writer !== guest && !p.hidden.includes(id));
          p.hidden.push(id);
          sql('UPDATE clues SET flags=flags+1 WHERE id=?', id);
        }
        break;
      }
      default:
        throw new Rule('Unknown press operation.');
    }
    const done = !!mine && p.level === mine.rounds.length;
    if (op !== 'view')
      sql(
        'INSERT OR REPLACE INTO players VALUES (?,?,?,?,?,?)',
        date,
        guest,
        JSON.stringify(p),
        +p.plate,
        +done,
        +p.night,
      );
    const totals = sql(
      'SELECT coalesce(sum(plate),0) AS plate,coalesce(sum(delve),0) AS delve,coalesce(sum(night),0) AS night FROM players WHERE day=?',
      date,
    )[0];
    const round = mine?.rounds[p.level];
    const gallery = this.gallery(date, guest, false, p.tried).filter((c) => !p.hidden.includes(c.id));
    const pending = gallery.filter((c) => !c.mine && p.tried[c.id] === undefined);
    const { postCount, weather, words, sceneDate } = paper;
    return {
      date,
      postCount,
      weather,
      words,
      sceneDate,
      images,
      totals,
      result,
      previous: sql('SELECT day FROM issues WHERE day<? ORDER BY day DESC LIMIT 1', date)[0]?.day,
      seals: { plate: p.plate, delve: done, night: p.night },
      delve: mine && {
        date: mine.date,
        level: p.level,
        depth: mine.rounds.length,
        misses: p.misses,
        leaf: round?.leaf || mine.root,
        choices: round?.choices.map(({ text, handle, url }) => ({ text, handle, url })),
      },
      night: {
        pending,
        negative: hash('negative' + date) % 6,
        trained: p.tried[0] !== undefined,
        gallery,
      },
    };
  }
  gallery(date, guest, archive, tried = {}) {
    return this.sql(
      "SELECT id,writer,words,target,plays,hits FROM clues WHERE day=? AND words<>'' AND flags<3 ORDER BY plays ASC,id DESC",
      date,
    ).map(({ id, writer, words, target, plays, hits }) => ({
      id,
      words,
      plays,
      hits,
      mine: guest === writer,
      target: archive || guest === writer || tried[id] !== undefined ? target : undefined,
    }));
  }
}
