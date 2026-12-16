import { FEEDS, page, conversation, notifications, watch } from './streams.js';
import * as fpv from './walk.js';
import { sound, chime, listen } from './sound.js';
import { strike } from './machine.js';
import { icon, rose } from './icons.js';
import { arrive, visit, focusCamera } from './scene.js';
import { auth, trusted, featured, topics, read, timeline, visible, publish, scope, ref } from './sky.js';
import { textLength, postUrl } from './coin/compose.js';
const $ = (s) => document.querySelector(s);
const content = $('#content'),
  foot = $('#foot'),
  head = $('#paperHead'),
  popup = $('#popup'),
  inside = $('#inside');
document.querySelectorAll('[data-i]').forEach((el) => (el.innerHTML = icon(el.dataset.i)));
$('.compass').innerHTML = rose();
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const url = (s) => (/^https?:\/\//i.test(s) ? esc(s) : '');
const button = (action, glyph, label, extra = '') =>
  `<button title="${esc(label)}" aria-label="${esc(label)}" data-action="${action}" ${extra}>${icon(glyph)}</button>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rooms = ['The Archive', 'The Great Hall', 'Observatory'];
const saved = JSON.parse(localStorage.getItem('aether.saved') || '[]');
let deck = {
  label: 'Discover',
  posts: featured.slice(),
  index: 0,
  sources: topics.Discover.map((actor) => ({ actor })),
};
let unsubscribe,
  threadLinks = [],
  activityList = [];
let mode = 'feed',
  room = 1,
  book,
  authorDeck,
  threadPost,
  replyTo,
  people = [],
  timer;
const active = () => (mode === 'saved' ? book : mode === 'author' ? authorDeck : deck);
const current = () => (mode === 'thread' ? threadPost : active().posts[active().index]);
const bookmarked = (p) => saved.some((s) => s.uri === p.uri);
const num = (n) =>
  Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
const pad = (n) => String(n).padStart(2, '0');
function stamp(p) {
  const t = new Date(p.record.createdAt);
  const age = (Date.now() - t) / 60000;
  if (age < 60) return Math.max(1, Math.floor(age)) + 'm';
  if (age < 1440) return Math.floor(age / 60) + 'h';
  if (age < 10080) return Math.floor(age / 1440) + 'd';
  return t.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: t.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
}
function avatar(a) {
  const src = a.did === featured[0].author.did ? 'art/rak.webp' : url(a.avatar);
  return src ? `<img alt="" src="${src}">` : `<span class="avatar">${icon('user')}</span>`;
}
function byline(p) {
  return `<button data-action="author" class="byline">${avatar(p.author)}<span><strong>${esc(p.author.displayName || p.author.handle)}</strong><small>@${esc(p.author.handle)}</small></span><time>${stamp(p)}</time></button>`;
}
function rich(record) {
  const bytes = new TextEncoder().encode(record.text || '');
  const slice = (a, b) => esc(new TextDecoder().decode(bytes.slice(a, b)));
  let html = '',
    i = 0;
  for (const f of record.facets || []) {
    const { byteStart: a, byteEnd: b } = f.index || {};
    const feature = f.features?.[0];
    const link =
      url(feature?.uri) ||
      (feature?.did ? 'https://bsky.app/profile/' + encodeURIComponent(feature.did) : '');
    if (!link || !(a >= i && b > a && b <= bytes.length)) continue;
    html +=
      slice(i, a) + `<a target="_blank" rel="noopener noreferrer" href="${link}">${slice(a, b)}</a>`;
    i = b;
  }
  return html + slice(i);
}
function media(p) {
  const embed = p.embed?.media || p.embed;
  const imgs = embed?.images;
  if (imgs?.length)
    return `<div class="media ${imgs.length > 1 ? 'many' : ''}">${imgs.map((im, i) => `<button aria-label="Enlarge image" data-action="photo" data-index="${i}"><img alt="${esc(im.alt)}" src="${p.uri === featured[0].uri ? 'art/dolomites.webp' : url(im.thumb)}"></button>`).join('')}</div>`;
  const ext = embed?.external;
  if (ext && url(ext.uri))
    return `<a href="${url(ext.uri)}" target="_blank" rel="noopener noreferrer">${esc(ext.title || ext.uri)}</a>`;
  if (embed)
    return `<a href="${url(postUrl(p.uri))}" target="_blank" rel="noopener noreferrer">View attachment on Bluesky</a>`;
  return '';
}
function remembered(kind, p) {
  return localStorage.getItem(['aether', auth.getUser()?.did, kind, p.uri].join(':'));
}
function actions(p) {
  return `<div class="actions">
    <button data-action="thread" title="Replies" aria-label="Replies">${icon('reply')}${num(p.replyCount)}</button>
    <button data-action="repost" class="${remembered('repost', p) ? 'selected' : ''}" aria-label="Repost" title="Repost">${icon('repost')}${num(p.repostCount)}</button>
    <button data-action="like" class="${remembered('like', p) ? 'selected' : ''}" aria-label="Like" title="Like">${icon('heart')}${num(p.likeCount)}</button>
    ${button('save', 'bookmark', bookmarked(p) ? 'Remove from saved' : 'Save post', bookmarked(p) ? 'class="selected"' : '')}
    ${button('share', 'share', 'Share post')}</div>`;
}
function bar(title, first = 'refresh', glyph = first) {
  $('#arrivals')?.remove();
  head.innerHTML =
    button(first, glyph, first === 'refresh' ? 'Refresh feed' : 'Back') +
    title +
    button('hide', 'x', 'Hide reader');
  content.scrollTop = 0;
  foot.innerHTML = '';
}
function render() {
  document.body.classList.toggle('writing', mode === 'compose');
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.classList.toggle('active', b.dataset.action === mode));
  if (!fpv.walking()) $('#room').textContent = rooms[room];
  if (mode === 'compose') return compose();
  if (mode === 'search') return search();
  if (mode === 'thread') return thread();
  const { label, posts, index } = active();
  const p = posts[index];
  const feed = mode === 'feed';
  bar(
    feed
      ? `<button id="switch" data-action="switch">${label}${icon('down')}</button>`
      : mode === 'author'
        ? `<div class="profile-tabs">${['Posts', 'Media', 'Activity'].map((tab, i) => `<button data-action="profileTab" data-index="${i}" aria-pressed="${i === Number(authorDeck.media)}">${tab}</button>`).join('')}</div>`
        : `<h1>${esc(label)}</h1>`,
    feed ? 'refresh' : 'back',
  );
  if (feed && deck.arrivals) {
    head.insertAdjacentHTML('afterend', '<button id="arrivals" data-action="arrivals"></button>');
    updateLive();
  }
  if (!p) {
    if (feed && deck.label === 'Liked' && !deck.sources.length)
      return problem(
        'The Liked feed has no posts right now.',
        'popular',
        'See Simcluster sorted by likes',
      );
    if (mode !== 'saved' && active().error) return problem(active().error, 'retry', 'Try again');
    if (mode !== 'saved' && !active().sources?.length)
      return problem(
        'No public posts in this feed.',
        feed ? 'switch' : 'back',
        feed ? 'Choose feed' : 'Back',
      );
    content.innerHTML =
      mode === 'saved'
        ? `<div class="panel">${icon('bookmark')}<h2>No saved posts</h2>Use the bookmark on a post to keep it here on this device.<button data-action="feed" class="primary">Read feed</button></div>`
        : '<div class="panel">Retrieving posts…</div>';
    return;
  }
  content.innerHTML = `<article class="post">${byline(p)}<div class="copy" data-action="thread" dir="auto">${rich(p.record)}</div>${media(p)}</article>`;
  foot.innerHTML =
    actions(p) +
    `<div class="divider"></div><div class="paging">
    <button data-action="prev" ${index === 0 ? 'disabled' : ''}>${icon('back')}Prev</button>
    <span class="count">${pad(index + 1)}<em>/</em>${pad(posts.length)}</span>
    <button data-action="next" ${index === posts.length - 1 && !active().sources?.length ? 'disabled' : ''}>Next${icon('next')}</button></div>`;
}
render();

function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('visible');
  clearTimeout(timer);
  timer = setTimeout(() => $('#toast').classList.remove('visible'), 3100);
}
function modal(title, body, klass = '') {
  popup.className = klass;
  inside.innerHTML = (title ? `<h2>${title}</h2>` : '') + body;
  popup.showModal();
  popup.scrollTop = 0;
}
function choice(action, glyph, title, info = '', extra = '') {
  return `<button class="choice" data-action="${action}" ${extra}>${icon(glyph)}<span>${esc(title)}<small>${esc(info)}</small></span></button>`;
}
const primary = (action, text, glyph) =>
  `<button class="primary" data-action="${action}">${glyph ? icon(glyph) : ''}${esc(text)}</button>`;
function show() {
  if (fpv.walking()) arrive(fpv.zone());
  fpv.leave();
  $('.compass svg').style.transform = '';
  $('#guide span').textContent = 'Walk through the halls';
  $('#guide').dataset.action = 'walk';
  $('#room').textContent = rooms[room];
  if (document.body.classList.contains('closed')) focusCamera(0, 0, 0);
  document.body.classList.remove('closed');
  $('#reader').inert = false;
}
let exhibitPost;
const controls = {
  gallery() {
    const start = deck.posts.slice(deck.index, deck.index + 8);
    return start.concat(deck.posts.slice(0, Math.min(8 - start.length, deck.index)));
  },
  read(post) {
    exhibitPost = post;
    const src = (post.embed?.media || post.embed)?.images?.[0];
    modal(
      esc(post.author.displayName || post.author.handle),
      `<div class="meta">@${esc(post.author.handle)} · ${stamp(post)}</div>
        <p class="copy" dir="auto">${rich(post.record)}</p>
        ${src ? `<img src="${url(src.fullsize || src.thumb)}" alt="${esc(src.alt)}">` : ''}
        ${primary('exhibitOpen', 'Open in reader', 'scroll')}`,
      'exhibit',
    );
    chime('page');
  },
  names: rooms,
  begin: () => explore(),
  room(n) {
    $('#room').textContent = rooms[n];
    $('#reopen').innerHTML =
      icon(['bookmark', 'scroll', 'search'][n]) + ['Saved', 'Read feed', 'Search'][n];
    $('#guide span').textContent = matchMedia('(pointer:coarse)').matches
      ? 'Pad to walk · Drag to look'
      : 'WASD to walk · Drag to look';
    $('#guide').dataset.action = 'help';
  },
  fallback() {
    toast('3D needs WebGL. Use the compass to visit each hall.');
  },
};
fpv.configure(controls);
if (!navigator.connection?.saveData && window.WebGL2RenderingContext && $('#scene').getContext('webgl2'))
  setTimeout(() => fpv.preloadWalk(), 1200);
function explore(dest, then) {
  popup.close();
  if (!fpv.walking()) hide();
  fpv.walk(room, controls, dest, then);
}
function travelTo(to) {
  const n = to === 'saved' ? 0 : to === 'search' ? 2 : 1;
  popup.close();
  if (reduced.matches && n !== room) chime('room');
  if ((n === room && !fpv.walking()) || (fpv.walking() && n === fpv.zone()) || reduced.matches) go(to);
  else explore(n, () => go(to));
}
function returnToDesk() {
  if (fpv.walking() && fpv.zone() !== room) go(['saved', 'feed', 'search'][fpv.zone()]);
  else show();
}
function hide() {
  document.body.classList.add('closed');
  $('#reader').inert = true;
  focusCamera(0, 0, 0);
  $('#reopen').innerHTML =
    icon('scroll') +
    ({ saved: 'Show saved', search: 'Show search', compose: 'Show draft', thread: 'Show replies' }[
      mode
    ] || 'Show feed');
}
let trail = [];
function go(to, value) {
  popup.close();
  show();
  if (['feed', 'saved', 'search'].includes(to)) trail = [];
  else if (mode !== to || to === 'thread' || (to === 'author' && value.actor !== authorDeck.actor))
    trail.push({ mode, room, threadPost, authorDeck, book });
  mode = to;
  if (to === 'author') authorDeck = value;
  if (to === 'thread') threadPost = value;
  if (to === 'saved') book = { index: 0, label: 'Saved', posts: [...saved] };
  if (to === 'feed' || to === 'compose') room = 1;
  if (to === 'search') room = 2;
  if (to === 'saved') room = 0;
  visit(room);
  listen((room - 1) * 32, 0, 0);
  if (to === 'compose') focusCamera(145, 125, 0.33);
  render();
}
function back(arrived = false) {
  if (!trail.length) return travelTo('feed');
  const from = trail.at(-1);
  if (!arrived && room !== from.room && !reduced.matches) return explore(from.room, () => back(true));
  if (arrived) show();
  const previous = trail.pop(),
    prev = previous.mode;
  mode = prev;
  room = previous.room;
  threadPost = previous.threadPost;
  authorDeck = previous.authorDeck;
  book = previous.book;
  if (book && prev === 'saved') {
    book.posts = [...saved];
    book.index = Math.max(0, Math.min(book.index, saved.length - 1));
  }
  visit(room);
  listen((room - 1) * 32, 0, 0);
  render();
}
function navigate(dir) {
  const n = ((fpv.walking() ? fpv.zone() : room) + dir + 3) % 3;
  if (fpv.walking()) fpv.guide(n);
  else travelTo(['saved', 'feed', 'search'][n]);
}
function problem(message, action, label) {
  content.innerHTML = `<div class="panel">${esc(message)}${primary(action, label)}</div>`;
}
async function more(d) {
  if (d.pending) return d.pending;
  d.pending = (async () => {
    try {
      d.error = null;
      const { posts, next } =
        d.generator || d.actor ? await page(d.sources[0]) : await timeline(d.sources);
      d.sources = next;
      const seen = new Set(d.posts.map((p) => p.uri));
      if (d.label === 'Top likes') posts.sort((a, b) => b.likeCount - a.likeCount);
      for (const p of posts)
        if (!seen.has(p.uri)) {
          seen.add(p.uri);
          d.posts.push(p);
        }
      if (active() !== d || !['feed', 'author'].includes(mode)) return;
      if (!d.posts.length || !$('.count')) render();
      else {
        $('.count').innerHTML = pad(d.index + 1) + '<em>/</em>' + pad(d.posts.length);
        $('[data-action=next]').disabled = !next.length && d.index === d.posts.length - 1;
      }
    } catch (e) {
      d.error = 'Could not load these posts. Check the connection and try again.';
      if (active() === d && !d.posts.length && ['author', 'feed'].includes(mode))
        problem(d.error, 'retry', 'Try again');
      else toast('Unable to load more posts. Check your connection.');
    } finally {
      d.pending = null;
    }
  })();
  return d.pending;
}

function updateLive() {
  const el = $('#arrivals');
  if (!el || !deck.arrivals) return;
  const n = deck.arrivals.length;
  el.textContent = n
    ? `↑ ${n} new post${n === 1 ? '' : 's'}`
    : deck.connected
      ? '● Live · Following'
      : 'Following · Connecting…';
  el.disabled = !n;
}
async function choose(label, actors = topics[label], generator, live) {
  unsubscribe?.();
  const d = (deck = {
    label,
    index: 0,
    posts: [],
    sources: generator ? [{ generator }] : actors.map((actor) => ({ actor })),
    actors,
    generator,
    live,
  });
  if (live) {
    d.arrivals = [];
    unsubscribe = watch(
      live,
      (posts) => {
        if (d !== deck) return;
        const seen = new Set([...d.posts, ...d.arrivals].map((p) => p.uri));
        const fresh = posts.filter((p) => !seen.has(p.uri));
        d.arrivals = [...fresh, ...d.arrivals]
          .sort((a, b) => b.indexedAt.localeCompare(a.indexedAt))
          .slice(0, 100);
        updateLive();
      },
      (connected) => {
        d.connected = connected;
        updateLive();
      },
    );
  }
  go('feed');
  await more(d);
}
async function openProfile(actor, media = false) {
  go('author', { index: 0, label: 'Profile', actor, media, posts: [], sources: [{ actor, media }] });
  await more(authorDeck);
}
async function activity(actor) {
  modal('Public activity', '<p id="activity">Loading recent public activity…</p>');
  const el = $('#activity');
  const rows = await notifications(actor, { postDepth: 5 });
  if (!el.isConnected) return;
  activityList = rows.filter(
    (n) => n.actor && visible({ record: {}, author: n.actor }) && (!n.replyPost || visible(n.replyPost)),
  );
  el.outerHTML =
    '<p>Recent follows and interactions on the last five posts, from the public index.</p>' +
    (activityList
      .map(({ actor: a, kind, at }, i) =>
        choice(
          'activityPerson',
          { like: 'heart', reply: 'reply', follow: 'user' }[kind],
          a.displayName || a.handle,
          { like: 'Liked a post', reply: 'Replied', follow: 'Followed' }[kind] +
            (at ? ' · ' + new Date(at).toLocaleString() : ''),
          `data-index="${i}"`,
        ),
      )
      .join('') || '<p>No recent activity found.</p>');
}
async function turn(delta) {
  if (!['feed', 'saved', 'author'].includes(mode)) return;
  const d = active();
  if (delta > 0 && d.index === d.posts.length - 1 && d.sources?.length) await more(d);
  if (active() !== d || !['feed', 'author', 'saved'].includes(mode) || !d.posts[d.index + delta]) return;
  d.index += delta;
  render();
  chime('page');
  if (!reduced.matches) {
    content.animate(
      [
        { transform: `translateY(${delta * 40}px)`, opacity: 0.15 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { duration: 330, easing: 'ease-out' },
    );
  }
  if (d.sources?.length && d.posts.length - d.index === 3) more(d);
  preload(d);
}
function preload(d) {
  const thumb = d.posts[d.index + 1]?.embed?.images?.[0]?.thumb;
  if (thumb) new Image().src = thumb;
}
function feeds() {
  modal(
    'Choose feed',
    FEEDS.map((f, i) =>
      choice(
        'community',
        i ? 'heart' : 'compass',
        i ? 'Liked' : 'Simcluster',
        i ? 'Popular likes in those communities' : 'Posts crossing Bluesky communities',
        `data-index="${i}"`,
      ),
    ).join('') +
      choice('following', 'user', 'Following', 'Recent posts and live updates') +
      Object.keys(topics)
        .map((name, i) =>
          choice(
            'choose',
            ['compass', 'photo', 'search', 'book', 'sky'][i],
            name,
            [
              'Selected posts and recent discoveries',
              'Mountain and nature photography',
              'Space agencies and daily sky images',
              'Romantic painters on Bluesky',
              'News from @bsky.app',
            ][i],
            `data-name="${name}"`,
          ),
        )
        .join(''),
  );
}
async function following(handle) {
  if (!handle) {
    modal(
      'Following',
      `<form id="follows"><label>Bluesky handle<input name="handle" placeholder="name.bsky.social" required autofocus></label><button type="submit" class="primary">Read following</button><p>Read recent posts from the first 25 follows, with live updates from up to 100.</p></form>`,
    );
    return;
  }
  const { follows } = await read('graph.getFollows', { actor: handle.replace(/^@/, ''), limit: 100 });
  if (!follows.length) throw Error('No public follows found.');
  await choose(
    'Following',
    follows.slice(0, 25).map((f) => f.did),
    undefined,
    follows.map((f) => f.did),
  );
}
let query = '',
  searchId = 0;
function search() {
  bar('<h1>Search</h1>', 'back');
  content.innerHTML = `<form id="find"><input type="search" aria-label="Search Bluesky accounts" placeholder="Name or Bluesky handle" required value="${esc(query)}"><button type="submit" aria-label="Search">${icon('search')}</button></form><div id="results"></div>`;
  if (query) results();
  else {
    people = featured
      .map((p) => p.author)
      .filter((a, i, list) => list.findIndex((b) => b.did === a.did) === i);
    results('Featured accounts');
  }
}
function results(title = 'Accounts') {
  $('#results').innerHTML =
    `<p class="meta">${title}</p>` +
    (people.length
      ? people
          .map(
            (a, i) =>
              `<button data-action="profile" data-index="${i}" class="byline">${avatar(a)}<span><strong>${esc(a.displayName || a.handle)}</strong><small>@${esc(a.handle)}</small></span></button>`,
          )
          .join('')
      : 'No matching accounts.');
}
async function find(value) {
  const id = ++searchId;
  const q = value.trim().replace(/^@/, '');
  const box = $('#results');
  box.textContent = 'Searching…';
  try {
    const response = await read('actor.searchActors', { q, limit: 15 });
    if (searchId !== id || !box.isConnected) return;
    query = q;
    people = response.actors;
    results();
  } catch (e) {
    if (id === searchId) box.textContent = e.message;
  }
}
async function thread() {
  const p = threadPost;
  bar('<h1>Replies</h1>', 'back');
  content.innerHTML =
    byline(p) +
    `<p class="copy" dir="auto">${rich(p.record)}</p>${media(p)}<div id="replies">Reading replies…</div>`;
  foot.innerHTML = primary('reply', 'Write a reply', 'quill');
  const box = $('#replies');
  try {
    const { parents, children } = await conversation(p.uri);
    if (!box.isConnected) return;
    threadLinks = [];
    function entry(q) {
      const i = threadLinks.push(q) - 1;
      return `<div class="response" style="margin-left:${Math.min(4, q.level || 0) * 0.65}em">
      <button class="thread-author" data-action="threadAuthor" data-index="${i}">${esc(q.author.displayName || q.author.handle)} <small class="meta">${stamp(q)}</small></button>
      <div dir="auto">${rich(q.record) || 'Attachment'}</div>
      <button data-action="branch" data-index="${i}" class="meta">Read thread ${icon('next')}</button></div>`;
    }
    if (parents.length)
      content.insertAdjacentHTML(
        'afterbegin',
        `<details class="parents"><summary>${parents.length} earlier post${parents.length === 1 ? '' : 's'}</summary>${parents.map(entry).join('')}</details>`,
      );
    box.innerHTML = children.map(entry).join('') || 'No public replies yet.';
  } catch {
    box.textContent = 'Could not load replies.';
  }
}
function save() {
  const p = current(),
    remove = bookmarked(p);
  const next = remove ? saved.filter((item) => item.uri !== p.uri) : [p, ...saved];
  localStorage.setItem('aether.saved', JSON.stringify(next));
  saved.splice(0, saved.length, ...next);
  if (mode === 'saved') {
    book.posts = [...saved];
    book.index = Math.max(0, Math.min(book.index, saved.length - 1));
    render();
  } else $('.actions').outerHTML = actions(p);
  toast(remove ? 'Removed from the archive' : 'Saved to the archive on this device');
}
function share() {
  const link = url(postUrl(current().uri));
  modal(
    'Share post',
    `<input readonly aria-label="Post link" value="${link}">${primary('copy', 'Copy link')}<a class="choice" target="_blank" rel="noreferrer" href="${link}">${icon('link')} Open in Bluesky</a>`,
  );
}
function account(p) {
  const me = auth.getUser();
  if (me) {
    modal(
      'Your account',
      `<p>@${esc(me.handle)}</p>${choice('mine', 'user', 'My posts')}${choice('following', 'scroll', 'Following')}${choice('logout', 'x', 'Sign out')}`,
    );
  } else if (trusted) {
    modal(
      'Sign in',
      `<form id="signin"><label>Bluesky handle<input name="handle" placeholder="name.bsky.social" required autofocus></label><button class="primary" type="submit">${icon('sky')} Continue to Bluesky</button></form><p>Authorize Aether to post, like and repost through mino.mobi.</p>`,
    );
  } else {
    modal(
      'Bluesky',
      `<p>Sign-in inside Aether requires a mino.mobi address. On this preview, you can read a public following feed or continue in Bluesky.</p>${choice('following', 'scroll', 'Read a following feed')}<a class="choice" href="${p ? url(postUrl(p.uri)) : 'https://bsky.app/'}" target="_blank" rel="noreferrer">${icon('sky')} ${p ? 'Open post in Bluesky' : 'Sign in on Bluesky'}</a>`,
    );
  }
}
const draftKey = () => 'aether.draft.' + (replyTo?.uri || 'new');
function compose() {
  bar(`<h1>${replyTo ? 'Reply' : 'Compose'}</h1>`, 'back');
  content.innerHTML = `${replyTo ? `<div class="meta">Replying to @${esc(replyTo.author.handle)}</div>` : ''}<textarea id="draft" aria-label="Post text" placeholder="What’s happening?" dir="auto">${esc(localStorage.getItem(draftKey()))}</textarea>`;
  foot.innerHTML = `<div class="send"><span class="counter"></span>${primary('publish', trusted ? 'Publish' : replyTo ? 'Open thread' : 'Post on Bluesky', 'sky')}</div>`;
  const field = $('#draft');
  field.onkeydown = (e) => strike(e.key);
  field.oninput = (event) => {
    const n = textLength(field.value);
    $('.counter').textContent = n + ' / 300';
    $('.send button').disabled = !field.value.trim() || n > 300;
    localStorage.setItem(draftKey(), field.value);
    if (event) chime(event.inputType === 'insertLineBreak' ? 'carriage' : 'type');
  };
  field.oninput();
  if (!matchMedia('(pointer: coarse)').matches) field.focus();
}
async function send() {
  const value = $('#draft').value,
    parent = replyTo,
    key = draftKey();
  if (!trusted) {
    if (parent) {
      modal(
        'Reply on Bluesky',
        `<p>Copy your reply and paste it in the original thread.</p><textarea readonly>${esc(value)}</textarea>${primary('copy', 'Copy reply')}<a class="choice" target="_blank" rel="noreferrer" href="${url(postUrl(parent.uri))}">Open thread</a>`,
      );
    } else
      window.open(
        'https://bsky.app/intent/compose?text=' + encodeURIComponent(value),
        '_blank',
        'noopener',
      );
    return;
  }
  if (!auth.getUser()) return account();
  if (!(await auth.ensureScope('app.bsky.feed.post'))) return;
  const result = await publish(value, parent);
  localStorage.removeItem(key);
  go('feed');
  modal(
    'Published',
    `<a href="${url(postUrl(result.uri))}" target="_blank" rel="noreferrer">View on Bluesky</a>`,
  );
}
async function react(kind) {
  const p = current(),
    me = auth.getUser();
  if (!me) return account(p);
  const collection = 'app.bsky.feed.' + kind;
  if (!(await auth.ensureScope(collection))) return;
  const old = remembered(kind, p);
  const key = ['aether', me.did, kind, p.uri].join(':');
  if (old) {
    await auth.pds.deleteRecord(collection, old);
    localStorage.removeItem(key);
  } else {
    const result = await auth.pds.createRecord(collection, {
      $type: collection,
      subject: ref(p),
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(key, result.uri.split('/').pop());
  }
  const field = kind + 'Count';
  p[field] = Math.max(0, (p[field] || 0) + (old ? -1 : 1));
  if (current() === p && $('.actions')) $('.actions').outerHTML = actions(p);
}

function map() {
  modal(
    'The halls',
    choice('walk', 'compass', 'Walk the halls', 'First-person exploration') +
      choice('saved', 'book', rooms[0], 'Revisit saved posts') +
      choice('feed', 'scroll', rooms[1], 'Read the feed and compose') +
      choice('search', 'search', rooms[2], 'Search Bluesky accounts') +
      choice('help', 'compass', 'How to explore'),
  );
}
function help() {
  modal(
    'Exploration',
    `<p>Walk with WASD or drag the round pad. Drag the view to look around. Arrow keys turn and move, Shift speeds up, and Q and E tilt the view.</p><p>Walk west to the Archive or east to the Observatory. Tap a framed post on either bridge to read it. Press F to use the highlighted object. Use the compass to start a guided walk. Move to take over. Press Escape to return to the paper.</p><p>Turn pages with a swipe, the arrow keys or the mouse wheel over the paper. Press Escape to step back.</p>${primary('map', 'View halls', 'compass')}`,
  );
}
function enlarge(i) {
  const p = current();
  const im = (p.embed.media || p.embed).images[i];
  modal('', `<img alt="${esc(im.alt)}" src="${url(im.fullsize)}">`, 'photo');
  const pic = $('#inside img');
  pic.onerror = () => {
    pic.onerror = null;
    pic.src = $('.media img').src;
  };
}
async function handle(action, b) {
  if (['feed', 'search', 'saved'].includes(action)) {
    travelTo(action);
    return;
  }
  switch (action) {
    case 'exhibit':
      fpv.readFrame();
      break;
    case 'exhibitOpen': {
      const index = deck.posts.findIndex((p) => p.uri === exhibitPost.uri);
      if (index >= 0) deck.index = index;
      travelTo('feed');
      break;
    }
    case 'home':
      travelTo('feed');
      break;
    case 'map':
      map();
      break;
    case 'left':
      navigate(-1);
      break;
    case 'right':
      navigate(1);
      break;
    case 'help':
      help();
      break;
    case 'walk':
    case 'hide':
      explore();
      break;
    case 'show':
      returnToDesk();
      break;
    case 'close':
      popup.close();
      break;
    case 'back':
      back();
      break;
    case 'prev':
      return turn(-1);
    case 'next':
      return turn(1);
    case 'refresh':
      return choose(deck.label, deck.actors, deck.generator, deck.live);
    case 'popular':
      return choose('Top likes', undefined, FEEDS[0].uri);
    case 'community': {
      const i = Number(b.dataset.index);
      return choose(i ? 'Liked' : 'Simcluster', undefined, FEEDS[i].uri);
    }
    case 'arrivals': {
      const seen = new Set(deck.arrivals.map((p) => p.uri));
      deck.posts = [...deck.arrivals, ...deck.posts.filter((p) => !seen.has(p.uri))];
      deck.index = 0;
      deck.arrivals = [];
      render();
      chime('page');
      break;
    }
    case 'profileTab': {
      const i = Number(b.dataset.index);
      if (i === 2) return activity(authorDeck.actor);
      if (i !== Number(authorDeck.media)) return openProfile(authorDeck.actor, i === 1);
      break;
    }
    case 'activityPerson':
      return openProfile(activityList[b.dataset.index].actorDid);
    case 'threadAuthor':
      return openProfile(threadLinks[b.dataset.index].author.did);
    case 'branch':
      return go('thread', threadLinks[b.dataset.index]);
    case 'retry':
      content.textContent = 'Retrieving posts…';
      return more(active());
    case 'switch':
      feeds();
      break;
    case 'choose':
      return choose(b.dataset.name);
    case 'photo':
      enlarge(Number(b.dataset.index));
      break;
    case 'author':
      return openProfile(current().author.did);
    case 'profile':
      return openProfile(people[b.dataset.index].did);
    case 'following':
      return following(auth.getUser()?.did);
    case 'thread':
      go('thread', current());
      break;
    case 'reply':
      replyTo = threadPost;
      travelTo('compose');
      break;
    case 'compose':
      replyTo = null;
      travelTo('compose');
      break;
    case 'publish':
      return send();
    case 'like':
      return react(action);
    case 'repost':
      if (!auth.getUser()) return account(current());
      if (remembered('repost', current())) return react(action);
      modal('Repost?', primary('confirm', 'Repost to your followers', 'repost'));
      break;
    case 'confirm':
      popup.close();
      return react('repost');
    case 'save':
      save();
      break;
    case 'share':
      share();
      break;
    case 'copy': {
      const text = inside.querySelector('input,textarea');
      text.select();
      try {
        await navigator.clipboard.writeText(text.value);
        b.textContent = 'Copied';
      } catch {
        b.textContent = 'Select and copy above';
      }
      break;
    }
    case 'account':
      account();
      break;
    case 'mine':
      return openProfile(auth.getUser().did);
    case 'logout':
      unsubscribe?.();
      await auth.logout();
      if (deck.live) return choose('Discover');
      popup.close();
      go('feed');
      break;
    case 'sound':
      sound();
      break;
    case 'full':
      return document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
  }
}
function fail(e) {
  if (!popup.open) return toast(e.message);
  inside.querySelector('.error')?.remove();
  const message = document.createElement('p');
  message.className = 'error';
  message.textContent = e.message;
  inside.append(message);
}
document.addEventListener('click', async (e) => {
  if (e.target.closest('a')) return;
  const b = e.target.closest('[data-action]');
  if (!b) return;
  if (b.disabled) return;
  const lock = ['publish', 'like', 'repost', 'confirm'].includes(b.dataset.action);
  if (lock) b.disabled = true;
  try {
    await handle(b.dataset.action, b);
  } catch (e) {
    fail(e);
  } finally {
    if (lock) b.disabled = false;
  }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target,
    submit = f.querySelector('button');
  submit.disabled = true;
  try {
    const value = f.querySelector('input').value.trim();
    if (f.id === 'find') await find(value);
    if (f.id === 'signin') await auth.login(value, { scope });
    if (f.id === 'follows') await following(value);
  } catch (err) {
    fail(err);
  } finally {
    submit.disabled = false;
  }
});
popup.addEventListener('click', (e) => {
  if (e.target === popup) popup.close();
});
document.addEventListener('keydown', (e) => {
  if (popup.open) return;
  const closed = document.body.classList.contains('closed');
  if (e.key === 'Escape') {
    if (closed) returnToDesk();
    else if (mode !== 'feed') back();
    else explore();
    return;
  }
  if (e.target.matches('input,textarea') || e.altKey || e.metaKey || e.ctrlKey) return;
  fpv.keyDown(e);
  if (e.defaultPrevented) return;
  const dir = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (dir) {
    e.preventDefault();
    if (closed) navigate(dir);
    else turn(dir);
  }
});
let wheelAt = 0,
  touch;
$('#reader').addEventListener('wheel', (e) => {
  if (!['feed', 'author', 'saved'].includes(mode)) return;
  const dir = Math.sign(e.deltaY);
  if (
    content.scrollHeight > content.clientHeight &&
    e.target.closest('#content') &&
    (dir > 0
      ? content.scrollHeight - content.scrollTop - content.clientHeight > 1
      : content.scrollTop > 0)
  ) {
    wheelAt = performance.now();
    return;
  }
  if (Math.abs(e.deltaY) > 4 && performance.now() - wheelAt > 520) {
    wheelAt = performance.now();
    turn(dir);
  }
});
$('#reader').addEventListener('touchstart', (e) => (touch = e.touches[0]), { passive: true });
$('#reader').addEventListener('touchend', (e) => {
  if (!touch) return;
  const dx = touch.clientX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(touch.clientY - e.changedTouches[0].clientY) * 1.7)
    turn(Math.sign(dx));
  touch = null;
});
if (!document.fullscreenEnabled) $('#full').hidden = true;
document.onfullscreenchange = () => {
  $('#full').innerHTML = icon(document.fullscreenElement ? 'exit' : 'full');
  $('#full').ariaLabel = $('#full').title = document.fullscreenElement
    ? 'Exit full screen'
    : 'Full screen';
};
if (trusted) {
  auth.onAuthChange((user) => {
    $('#login span').textContent = user ? 'Account' : 'Sign in';
    if (mode === 'feed' && !fpv.walking()) render();
  });
  auth.init().catch(fail);
}
// Start with a curated set while the public AppView responds. Recheck
// saved seed URIs against the live service for counts and availability.
async function syncFeatured(d) {
  try {
    const { posts } = await read('feed.getPosts', { uris: featured.map((p) => p.uri) });
    const latest = new Map(posts.filter(visible).map((p) => [p.uri, p]));
    const here = d.posts[d.index]?.uri;
    if (d !== deck || !posts.length) return;
    d.posts = d.posts
      .map((post, i) => (i < featured.length ? latest.get(post.uri) : post))
      .filter(Boolean);
    d.index = Math.max(
      0,
      d.posts.findIndex((p) => p.uri === here),
    );
    if (mode === 'feed' && d.posts.length) {
      if (d.posts[d.index].uri !== here) render();
      else if ($('.actions')) {
        $('.actions').outerHTML = actions(current());
        $('.count').innerHTML = pad(d.index + 1) + '<em>/</em>' + pad(d.posts.length);
      }
    }
  } catch {
    /* Offline readers still have the featured selection. */
  }
}
preload(deck);
syncFeatured(deck);
more(deck);

// A shareable entrance directly onto the gallery floor.
if (new URLSearchParams(location.search).has('walk')) explore();
