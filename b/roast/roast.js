// roast.js — a mean year in review. Pure: posts in, cards out. No DOM, no network.
//
// A post here is already normalised (see feed.js `normalise`):
//   { uri, text, at (ms), likes, reposts, replies, quotes,
//     isReply, parentUri, parentDid, parentHandle, hasMedia, isQuote }
//
// `roast(input)` returns { stats, cards }. Each card is
//   { key, title, big, caption, post? }   (post = { text, uri, likes } to quote)
// and a card whose stat has nothing to say is left out rather than faked.
//
// The captions are mean about POSTING (volume, timing, reach, habits), never
// about the person. Keep it that way: the joke is that the numbers are cold.

const STOP = new Set(`that this with have just like what they from about your there their would been were when will
more some than them then into only also really because which could being think know here even still those these
over much very going make good people thing things want dont it's that's i'm don't can't didn't doesn't isn't
you're they're we're i've i'll there's what's yeah sure well back time need said does doing every other where after
before right something anything getting does should while maybe though through first last year years today
anyone someone everyone always never again same most made many each such since lot lots gonna wanna kind actually
probably pretty great little point look looks feel feels thought thank thanks youre theyre dont cant didnt doesnt
isnt im ive ill whats thats theres were it’s don’t i’m can’t that’s their they’ll you’ll we’ll he's she's here's`.split(/\s+/));

export const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** 0.21 → "about one in five"; 0.6 → "more than half". */
export function fractionWords(f) {
  if (!(f > 0)) return 'none';
  if (f >= 0.95) return 'nearly all of them';
  if (f >= 0.66) return 'about two in three';
  if (f > 0.55) return 'more than half';
  if (f >= 0.45) return 'about half';
  const n = Math.round(1 / f);
  if (n <= 10) return `about one in ${WORDS[n]}`;
  if (n <= 20) return `about one in ${n}`;
  return `fewer than one in twenty`;
}

export const fmt = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '0');
const pct = (f) => `${Math.round(f * 100)}%`;
const hour12 = (h) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;

/** A stable pick among variants, so re-running the same handle says the same thing. */
export function pick(seed, list) {
  let h = 2166136261;
  for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return list[(h >>> 0) % list.length];
}

export function median(xs) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** The longest run of the author replying to themself: [first … last] posts. */
export function longestThread(posts) {
  const byUri = new Map(posts.map((p) => [p.uri, p]));
  const depth = new Map();
  const chain = (p) => {
    if (depth.has(p.uri)) return depth.get(p.uri);
    depth.set(p.uri, 1);                                   // cycle guard
    const parent = p.parentUri && byUri.get(p.parentUri);
    const d = parent ? chain(parent) + 1 : 1;
    depth.set(p.uri, d);
    return d;
  };
  let best = null, bestD = 0;
  for (const p of posts) { const d = chain(p); if (d > bestD) { bestD = d; best = p; } }
  return { length: bestD, last: best };
}

/** The word in the most posts (document frequency), past the stopwords. */
export function signatureWord(posts) {
  const df = new Map();
  for (const p of posts) {
    const words = new Set(String(p.text || '').toLowerCase()
      .replace(/https?:\/\/\S+/g, ' ').replace(/[@#][\w.:-]+/g, ' ').replace(/’/g, "'")
      .match(/\p{L}[\p{L}']*/gu) || []);
    for (const w of words) if (w.length >= 4 && !STOP.has(w) && !STOP.has(w.replace(/'/g, ''))) df.set(w, (df.get(w) || 0) + 1);
  }
  let word = null, n = 0;
  for (const [w, c] of df) if (c > n || (c === n && w < word)) { word = w; n = c; }
  return { word, n };
}

const clip = (s, n = 240) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const quote = (p) => p && { text: clip(p.text) || (p.hasMedia ? '[a picture, no words]' : '[no text]'), uri: p.uri, likes: p.likes };

/**
 * input: { handle, did, year, now (ms), posts, reposts (count), likesGiven ({n, capped}),
 *          followers, hourOf? (ms → 0..23, default local time) }
 */
export function roast(input) {
  const { handle, did, year, posts, followers = 0 } = input;
  const reposts = input.reposts || 0;
  const likesGiven = input.likesGiven || { n: 0, capped: false };
  const hourOf = input.hourOf || ((ms) => new Date(ms).getHours());
  const now = input.now || Date.now();
  const seed = handle || did || '';
  const start = Date.UTC(year, 0, 1), end = Math.min(now, Date.UTC(year + 1, 0, 1));
  const days = Math.max(1, (end - start) / 864e5);

  const originals = posts.filter((p) => !p.isReply || p.parentDid === did);
  const replies = posts.filter((p) => p.isReply && p.parentDid !== did);
  const zero = posts.filter((p) => p.likes === 0);
  const likesGot = posts.reduce((s, p) => s + p.likes, 0);
  const med = median(posts.map((p) => p.likes));
  const cards = [];
  const stats = { posts: posts.length, originals: originals.length, replies: replies.length, zero: zero.length, likesGot, median: med, reposts, likesGiven: likesGiven.n, followers };

  if (!posts.length) {
    cards.push({ key: 'silence', title: `Posts in ${year}`, big: '0',
      caption: 'Nothing. Not one post. Honestly? The healthiest account we have ever roasted.' });
    return { stats, cards };
  }

  // 1. volume
  const perDay = posts.length / days;
  cards.push({ key: 'volume', title: `Posts in ${year}`, big: fmt(posts.length),
    caption: perDay >= 20 ? `That's ${Math.round(perDay)} a day. Every day. Bluesky is not a diary, but you've made it one.`
      : perDay >= 5 ? `That's ${perDay.toFixed(1)} a day. Somewhere, a draft folder weeps for the restraint you never showed.`
      : perDay >= 1 ? `About ${perDay.toFixed(1)} a day. Steady. Relentless. Like a dripping tap.`
      : `That's one every ${Math.round(1 / perDay)} days. Lurking is also a personality.` });

  // 2. zero likes (the one in the picture)
  if (zero.length) {
    const f = zero.length / posts.length;
    cards.push({ key: 'zero', title: 'Posts that got zero likes', big: fmt(zero.length),
      caption: `That's ${fractionWords(f)}. ` + pick(seed + 'z', [
        'You hit send, and the Atmosphere just… kept scrolling.',
        'Into the void they went. The void did not like them either.',
        'Each one a message in a bottle. The sea is very big.',
      ]) });
  } else {
    cards.push({ key: 'zero', title: 'Posts that got zero likes', big: '0',
      caption: 'Every single post got at least one like. Either you are loved, or you have a burner. We have our suspicions.' });
  }

  // 3. the flop: the zero-like original you clearly worked hardest on
  const flop = zero.filter((p) => !p.isReply)
    .map((p) => ({ p, effort: String(p.text || '').length + (p.hasMedia ? 200 : 0) + (p.isQuote ? 40 : 0) }))
    .sort((a, b) => b.effort - a.effort)[0]?.p;
  if (flop && (String(flop.text || '').length >= 60 || flop.hasMedia)) {
    cards.push({ key: 'flop', title: 'Your biggest flop', big: '0', post: quote(flop),
      caption: flop.hasMedia ? 'You even attached a picture. Nobody liked it. Not even out of pity.'
        : `${fmt(String(flop.text).length)} characters of genuine effort. Zero likes. You can see why.` });
  }

  // 4. median
  cards.push({ key: 'median', title: 'Likes on a typical post', big: fmt(med),
    caption: med === 0 ? 'Your median post got nothing. Half of everything you said landed on no one.'
      : med <= 2 ? `Half your posts got ${fmt(med)} or fewer. One of them was probably your mum.`
      : med <= 10 ? `Half your posts got ${fmt(med)} or fewer. A small, loyal audience. Possibly the same people every time.`
      : `Half your posts got ${fmt(med)} or more. Fine. You're doing fine. Don't let it go to your head.` });

  // 5. best post
  const best = [...posts].sort((a, b) => b.likes - a.likes || a.at - b.at)[0];
  if (best && best.likes > 0) {
    const share = likesGot ? best.likes / likesGot : 0;
    const bestOwn = [...originals].sort((a, b) => b.likes - a.likes)[0];
    cards.push({ key: 'best', title: 'Your most-liked post', big: fmt(best.likes), post: quote(best),
      caption: best.isReply && best.parentDid !== did
        ? `Your best post of the year was a reply to @${best.parentHandle || 'someone'}. Your own material peaked at ${fmt(bestOwn?.likes || 0)}.`
        : share >= 0.2 ? `That one post earned ${pct(share)} of every like you got all year. The rest was filler.`
        : pick(seed + 'b', ['Your peak. It is all downhill from here.', 'Frame it. You may never do this again.']) });
  }

  // 6. replies
  const rf = replies.length / posts.length;
  cards.push({ key: 'replies', title: 'Of your posts were replies', big: pct(rf),
    caption: rf >= 0.6 ? "You're not a poster. You're a reply guy with a profile picture."
      : rf >= 0.35 ? 'A healthy mix of having your own thoughts and having thoughts about other people\'s.'
      : rf >= 0.1 ? 'You mostly post into the open and rarely answer anyone. A broadcaster. A lighthouse. A bit lonely.'
      : 'You almost never reply. You talk, you leave. Like a podcast.' });

  // 7. who you replied to most
  const targets = new Map();
  for (const p of replies) if (p.parentDid) {
    const t = targets.get(p.parentDid) || { did: p.parentDid, handle: p.parentHandle, n: 0 };
    t.n++; targets.set(p.parentDid, t);
  }
  const top = [...targets.values()].sort((a, b) => b.n - a.n)[0];
  if (top && top.n >= 3) {
    cards.push({ key: 'target', title: `Replies to @${top.handle || 'one account'}`, big: fmt(top.n),
      caption: pick(seed + 't', [
        'They have definitely noticed. Whether that is good news is another matter.',
        `That's ${pct(top.n / replies.length)} of all your replies. Have you considered just DMing them?`,
        'Somewhere, someone sighs every time they see your avatar.',
      ]) });
  }

  // 8. likes given vs got
  if (likesGiven.n) {
    const r = likesGot ? likesGiven.n / likesGot : Infinity;
    cards.push({ key: 'likes', title: 'Likes you handed out', big: fmt(likesGiven.n) + (likesGiven.capped ? '+' : ''),
      caption: `You got ${fmt(likesGot)} back. ` + (likesGiven.capped && r < 3 ? 'And that is only where we stopped counting. Your thumb needs a holiday.'
        : r >= 3 ? 'Generous. Or desperate. Hard to tell from here.'
        : r >= 1 ? 'You give more than you get. Story of the year, really.'
        : r >= 0.33 ? 'Roughly a fair trade. Transactional. Businesslike. Cold.'
        : 'You take far more than you give. Everyone likes you, and you like almost no one back. Iconic. Awful.') });
  }

  // 9. reposts
  if (reposts >= 10) {
    cards.push({ key: 'reposts', title: 'Times you reposted someone else', big: fmt(reposts),
      caption: reposts > posts.length ? 'More reposts than posts. Your best material this year was other people\'s.'
        : pick(seed + 'r', ['Every one of them a quiet admission that someone else said it better.', `${fmt(reposts)} times you let someone else do the talking.`]) });
  }

  // 10. late night
  const late = posts.filter((p) => { const h = hourOf(p.at); return h >= 1 && h < 5; }).length;
  if (late >= 5) {
    cards.push({ key: 'late', title: 'Posts between 1am and 5am', big: fmt(late),
      caption: pick(seed + 'l', ['Nothing good gets posted after 1am. You tested that theory thoroughly.', 'Your phone brightness was at 4% and so was your judgement.']) });
  }

  // 11. timing: when you post vs when it works
  const byHour = Array.from({ length: 24 }, () => []);
  for (const p of posts) byHour[hourOf(p.at)].push(p.likes);
  const busiest = byHour.map((l, h) => [l.length, h]).sort((a, b) => b[0] - a[0])[0][1];
  const scored = byHour.map((l, h) => [l.length >= 5 ? median(l) : -1, h]).filter(([m]) => m >= 0).sort((a, b) => b[0] - a[0]);
  if (scored.length >= 3 && scored[0][1] !== busiest && scored[0][0] > median(byHour[busiest])) {
    cards.push({ key: 'timing', title: 'When you post the most', big: hour12(busiest),
      caption: `Your posts do best at ${hour12(scored[0][1])}. You know this now. You will not change.` });
  }

  // 12. signature word
  const sig = signatureWord(posts);
  if (sig.word && sig.n >= 5) {
    cards.push({ key: 'word', title: `Posts where you said “${sig.word}”`, big: fmt(sig.n),
      caption: pick(seed + 'w', ['We get it.', 'A signature move. Like a catchphrase, but nobody asked for it.', 'It was charming the first forty times.']) });
  }

  // 13. longest self-thread
  const th = longestThread(posts);
  if (th.length >= 4) {
    cards.push({ key: 'thread', title: 'Posts in your longest thread', big: fmt(th.length), post: quote(th.last),
      caption: `The last one got ${fmt(th.last.likes)} like${th.last.likes === 1 ? '' : 's'}. ` +
        (th.last.likes === 0 ? 'Nobody made it to the end. Not one person.' : 'A few brave souls made it to the end.') });
  }

  // 14. reach
  if (followers > 0) {
    const avg = likesGot / posts.length, f = avg / followers;
    cards.push({ key: 'reach', title: 'Of your followers like a typical post', big: f >= 0.01 ? pct(f) : f > 0 ? '<1%' : '0%',
      caption: `${fmt(followers)} followers. An average post got ${avg < 10 ? avg.toFixed(1) : fmt(avg)} likes. ` +
        (f < 0.02 ? 'The rest followed you once and have been politely ignoring you since.' : 'Not bad. They tolerate you.') });
  }

  // last: the verdict
  cards.push({ key: 'verdict', title: `${year}, in summary`, big: fmt(posts.length),
    caption: `posts. ${fmt(zero.length)} went nowhere. ${fmt(likesGot)} likes in all. See you next year. Unfortunately.` });

  return { stats, cards };
}
