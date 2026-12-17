import { createMedia, installViewer, installPlayers, pauseVideos } from './media.js';
import { parts, webAddress } from './records.js';
import { createFolio } from './folio.js';
import { circle, personalPage, FOR_YOU, coversFeedAuth, SERVICE_AUTH_SCOPE } from './friends.js';
import { FEEDS, page, conversation, notifications, watch } from './streams.js';
import * as fpv from './walk.js';
import {
  installMysteries,
  openMystery,
  holdingPlate,
  lowerPlate,
  checkPress,
  inspectPlate,
} from './mysteries.js';
import { sound, chime, listen, scorePost } from './sound.js';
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
const rooms = ['The Archive', 'The Great Hall', 'Observatory', 'Alchemical Annex'];
const routes = ['archive', 'feed', 'search', 'annex'];
const queryParams = new URLSearchParams(location.search);
const personalisedReturn = location.origin + '/?feed=for-you';
let mutualDeck = null,
  mutualFetch = 0,
  pendingRepost,
  quoteTo,
  loadingCircle = false,
  feedPreview = false;

const saved = JSON.parse(localStorage.getItem('aether.saved') || '[]');
let deck = {
  label: 'Simcluster',
  posts: [],
  index: 0,
  generator: FEEDS[0].uri,
  sources: [{ generator: FEEDS[0].uri }],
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
  const src = url(a.avatar) || (a.did === featured[0].author.did ? 'art/rak.webp' : '');
  return src ? `<img alt="" src="${src}">` : `<span class="avatar">${icon('user')}</span>`;
}
function byline(p) {
  return `<button data-action="author" class="byline">${avatar(p.author)}<span><strong>${esc(p.author.displayName || p.author.handle)}</strong><small>@${esc(p.author.handle)}</small></span><time>${stamp(p)}</time></button>`;
}
function webLink(href, label) {
  const dest = webAddress(href);
  return dest
    ? `<a data-webtile href="${esc(dest.href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`
    : esc(label);
}
function plain(text) {
  // Unfaceted links occur in older posts and in some third-party clients.
  const re = /https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]]/gi;
  let html = '',
    start = 0;
  for (const m of text.matchAll(re)) {
    html += esc(text.slice(start, m.index)) + webLink(m[0], m[0]);
    start = m.index + m[0].length;
  }
  return html + esc(text.slice(start));
}
function rich(record) {
  const bytes = new TextEncoder().encode(record.text || '');
  const slice = (a, b) => new TextDecoder().decode(bytes.slice(a, b));
  let html = '',
    i = 0;
  for (const f of record.facets || []) {
    const { byteStart: a, byteEnd: b } = f.index || {};
    const feature = f.features?.find((item) => item.uri || item.did);
    if (!feature || !(a >= i && b > a && b <= bytes.length)) continue;
    html +=
      plain(slice(i, a)) +
      (feature.uri
        ? webLink(feature.uri, slice(a, b))
        : `<a target="_blank" rel="noopener noreferrer" href="https://bsky.app/profile/${encodeURIComponent(feature.did)}">${esc(slice(a, b))}</a>`);
    i = b;
  }
  return html + plain(slice(i));
}
const media = createMedia({ esc, url, rich, avatar, featured });
function remembered(kind, p) {
  return localStorage.getItem(['aether', auth.getUser()?.did, kind, p.uri].join(':'));
}
function actions(p) {
  return `<div class="actions">
    <button data-action="thread" title="Replies" aria-label="Replies">${icon('reply')}${num(p.replyCount)}</button>
    <button data-action="repost" class="${remembered('repost', p) ? 'selected' : ''}" aria-label="Repost" title="Repost">${icon('repost')}${num(p.repostCount)}</button>
    <button data-action="like" class="${remembered('like', p) ? 'selected' : ''}" aria-label="Like" title="Like">${icon('heart')}${num(p.likeCount)}</button>
    ${button('quote', 'quote', 'Quote post')}
    ${button('save', 'bookmark', bookmarked(p) ? 'Remove from saved' : 'Save post', bookmarked(p) ? 'class="selected"' : '')}
    ${button('share', 'share', 'Share post')}</div>`;
}
const folio = createFolio({
  esc,
  url,
  avatar,
  rich,
  stamp,
  actions,
  more,
  media,
  followPost,
  changed(d) {
    if (d === deck && mode === 'feed') render();
    fpv.rehang();
  },
});
installViewer(folio.pause);
installPlayers(folio.pause);
function targetPost() {
  return popup.open && popup.classList.contains('exhibit') ? exhibitPost : folio.item() || current();
}
function followPost() {
  const reader = !$('#reader').inert && ['feed', 'thread', 'author', 'saved'].includes(mode);
  const viewing = (popup.open && popup.classList.contains('exhibit')) || folio.open || reader;
  scorePost(viewing ? targetPost() : null);
}
function updateActions(p) {
  if (exhibitPost === p && popup.open && popup.classList.contains('exhibit'))
    inside.querySelector('.actions').outerHTML = actions(p);
  if (folio.item() === p) $('#folio .actions').outerHTML = actions(p);
  if (current() === p && foot.querySelector('.actions'))
    foot.querySelector('.actions').outerHTML = actions(p);
}
function bar(title, first = 'refresh', glyph = first) {
  $('#arrivals')?.remove();
  head.parentNode.querySelector('.feed-status')?.remove();
  head.innerHTML =
    button(first, glyph, first === 'refresh' ? 'Refresh feed' : 'Back') +
    title +
    button('hide', 'x', 'Hide reader');
  content.scrollTop = 0;
  foot.innerHTML = '';
}
function render() {
  followPost();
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
  if (feed && deck.generator === FOR_YOU) {
    head.insertAdjacentHTML(
      'afterend',
      '<small class="feed-status">Personalized for @' + esc(auth.getUser()?.handle) + '</small>',
    );
  }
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
    if (mode !== 'saved' && active().error)
      return active().generator === FOR_YOU
        ? problem(active().error, 'personalize', 'Reconnect For You')
        : problem(active().error, 'retry', 'Try again');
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
  pauseVideos();
  popup.className = klass;
  inside.innerHTML = (title ? `<h2>${title}</h2>` : '') + body;
  popup.showModal();
  followPost();
  popup.scrollTop = 0;
}
function choice(action, glyph, title, info = '', extra = '') {
  return `<button class="choice" data-action="${action}" ${extra}>${icon(glyph)}<span>${esc(title)}<small>${esc(info)}</small></span></button>`;
}
const primary = (action, text, glyph) =>
  `<button class="primary" data-action="${action}">${glyph ? icon(glyph) : ''}${esc(text)}</button>`;
// The walk owns the visitor's position. A reader opened from a frame, a
// folio or Escape is a layer over that spot. Only choosing a destination
// from the navigation can move the reader to another room.
function show(destination) {
  const wasWalking = fpv.walking();
  if (wasWalking) room = fpv.zone();
  folio.close();
  fpv.leave();
  if (destination !== undefined) {
    room = destination;
    document.body.classList.remove('anchored');
    if (wasWalking) arrive(room);
    else visit(room);
    listen((room - 1) * 32, 0, 0);
  } else if (wasWalking) document.body.classList.add('anchored');
  if (!document.body.classList.contains('anchored')) $('.compass svg').style.transform = '';
  $('#guide span').textContent = 'Walk through the halls';
  $('#guide').dataset.action = 'walk';
  $('#room').textContent = rooms[room];
  focusCamera(0, 0, 0);
  document.body.classList.remove('closed');
  $('#reader').inert = false;
  followPost();
}
let exhibitPost;
const controls = {
  gallery() {
    const start = deck.posts.slice(deck.index, deck.index + 8);
    return start.concat(deck.posts.slice(0, Math.min(8 - start.length, deck.index)));
  },
  visions() {
    return mutualDeck?.posts.slice(0, 8);
  },
  picture: inspectPlate,
  read(post) {
    exhibitPost = post;
    modal(
      '',
      `<div class="exhibit-sound"><button data-action="sound" aria-label="Toggle sound"></button><span data-station hidden></span></div>${byline(post)}
        <p class="copy" dir="auto">${rich(post.record)}</p>
        ${media(post)}
        ${actions(post)}
        <div class="exhibit-buttons"><button data-action="comment">${icon('reply')}Comment</button>${primary('exhibitOpen', 'Read post', 'scroll')}</div>`,
      'exhibit',
    );
    chime('page');
  },
  names: rooms,
  begin: () => explore(),
  room(n) {
    checkPress();
    room = n;
    $('#room').textContent = rooms[n];
    if (n === 3) autoCircle();

    $('#reopen').innerHTML =
      icon(['book', 'scroll', 'search', 'flask'][n]) +
      ['Manuscript', 'Read feed', 'Search', 'Visions'][n];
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
installMysteries((n, done) => {
  pauseVideos();
  if (fpv.walking() && fpv.zone() === n) return done();
  if (fpv.walking() && !reduced.matches) return explore(n, done);
  if (fpv.walking()) fpv.leave();
  enterRoom(n, () => {
    if (!fpv.walking()) show();
    done();
  });
});
if (!navigator.connection?.saveData && window.WebGL2RenderingContext && $('#scene').getContext('webgl2'))
  setTimeout(() => fpv.preloadWalk(), 1200);
function explore(dest, then, startRoom = room) {
  popup.close();
  if (!fpv.walking()) {
    trail = [];
    hide();
  }
  fpv.walk(startRoom, controls, dest, then);
}

function preview() {
  return (
    mutualDeck || {
      label: 'Feed preview · Find mutuals',
      index: 0,
      posts: controls.gallery().length ? controls.gallery() : featured,
    }
  );
}
function autoCircle() {
  if (!mutualDeck && !feedPreview && !loadingCircle && auth.getUser())
    loadCircle(auth.getUser().did, false);
}
function openVolume(n) {
  pauseVideos();
  if (n === 3) {
    autoCircle();
    folio.show(preview(), true);
  } else folio.show(deck, false);
}
function travelTo(to) {
  const n = routes.indexOf(['compose', 'saved'].includes(to) ? 'feed' : to);
  popup.close();
  folio.close();
  const volume = to === 'archive' || to === 'annex';
  const done = () => (volume ? openVolume(n) : go(to, undefined, n));
  if (volume && reduced.matches && fpv.walking() && fpv.zone() !== n) {
    fpv.leave();
    return enterRoom(n, done);
  }
  if (volume && !fpv.walking() && (n === room || reduced.matches)) {
    if (reduced.matches) {
      done();
      return;
    }
    enterRoom(n, done);
  } else if ((n === room && !fpv.walking()) || (fpv.walking() && n === fpv.zone()) || reduced.matches)
    done();
  else explore(n, done);
}
async function enterRoom(n, done) {
  hide();
  const started = await fpv.walk(n, controls);
  if (started !== false) done?.();
}
function returnToDesk() {
  if (fpv.walking()) go(fpv.zone() === 2 ? 'search' : 'feed');
  else show();
}
function reopen() {
  if (fpv.walking() && [0, 3].includes(fpv.zone())) openVolume(fpv.zone());
  else returnToDesk();
}
function hide() {
  pauseVideos();
  document.body.classList.add('closed');
  $('#reader').inert = true;
  followPost();
  focusCamera(0, 0, 0);
  $('#reopen').innerHTML =
    icon('scroll') +
    ({ saved: 'Show saved', search: 'Show search', compose: 'Show draft', thread: 'Show replies' }[
      mode
    ] || 'Show feed');
}
let trail = [];
function go(to, value, destination) {
  const print = popup.open && popup.classList.contains('exhibit') && exhibitPost;
  const restore = print ? () => controls.read(print) : folio.bookmark();
  const inWorld = fpv.walking();
  if (['feed', 'saved', 'search'].includes(to) || destination !== undefined) trail = [];
  else if (
    restore ||
    inWorld ||
    mode !== to ||
    to === 'thread' ||
    (to === 'author' && value.actor !== authorDeck.actor)
  )
    trail.push({
      mode,
      threadPost,
      authorDeck,
      book,
      restore,
      inWorld,
      scroll: content.scrollTop,
      replyTo,
      quoteTo,
    });
  popup.close();
  show(destination);
  mode = to;
  if (to === 'author') authorDeck = value;
  if (to === 'thread') threadPost = value;
  if (to === 'saved') book = { index: 0, label: 'Saved', posts: [...saved] };
  if (to === 'compose') {
    quoteTo = value?.quote;
    replyTo = value?.reply;
    focusCamera(145, 125, 0.33);
  }
  render();
}
function back() {
  if (!trail.length) return explore();
  const previous = trail.pop();
  ({ mode, threadPost, authorDeck, book, replyTo, quoteTo } = previous);
  if (book && mode === 'saved') {
    book.posts = [...saved];
    book.index = Math.max(0, Math.min(book.index, saved.length - 1));
  }
  focusCamera(0, 0, 0);
  render();
  content.scrollTop = previous.scroll;
  if (previous.inWorld) enterRoom(room, previous.restore);
  else previous.restore?.();
}
function navigate(dir) {
  const n = ((fpv.walking() ? fpv.zone() : room) + dir + 4) % 4;
  if (fpv.walking()) fpv.guide(n);
  else travelTo(routes[n]);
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
        d.generator === FOR_YOU
          ? await personalPage(d.sources[0]?.cursor, d.owner)
          : d.generator || d.actor
            ? await page(d.sources[0])
            : await timeline(d.sources);
      const firstPage = !d.posts.length;
      d.sources = next;
      const seen = new Set(d.posts.map((p) => p.uri));
      if (d.label === 'Top likes') posts.sort((a, b) => b.likeCount - a.likeCount);
      for (const p of posts)
        if (!seen.has(p.uri)) {
          seen.add(p.uri);
          d.posts.push(p);
        }
      if (d === deck) {
        fpv.rehang();
        // A direct Archive visit can render before its first feed request finishes.
        // The open manuscript shares d, so it already has an item after the push.
        if (firstPage) folio.refresh(d);
        if (firstPage && !mutualDeck && $('#folio.visions[open]')) openVolume(3);
      }
      if (active() !== d || !['feed', 'author'].includes(mode)) return;
      if (!d.posts.length || !$('.count')) render();
      else {
        $('.count').innerHTML = pad(d.index + 1) + '<em>/</em>' + pad(d.posts.length);
        $('[data-action=next]').disabled = !next.length && d.index === d.posts.length - 1;
      }
    } catch (e) {
      d.error =
        d.generator === FOR_YOU
          ? e.message
          : 'Could not load these posts. Check the connection and try again.';
      if (active() === d && !d.posts.length && ['author', 'feed'].includes(mode)) render();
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
    owner: generator === FOR_YOU ? auth.getUser()?.did : null,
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
    choice(
      'forYou',
      'sky',
      'For You',
      auth.getUser() ? 'Personalized by @spacecowboy17’s feed' : 'Sign in for your personalized feed',
    ) +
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
async function forYou() {
  await authReady;
  if (!auth.getUser() || !coversFeedAuth(auth.getUser().scope)) return personalize();
  return choose('For You', undefined, FOR_YOU);
}
function personalize() {
  if (!trusted)
    return modal(
      'For You',
      '<a href="https://aether.mino.mobi/?feed=for-you">Open the live site to sign in</a>',
    );
  const me = auth.getUser();
  modal(
    'Your For You feed',
    `<p>Allow the For You generator by @spacecowboy17 to recognize your Bluesky account and rank posts for you.</p>
  ${me ? primary('authorize', 'Authorize For You', 'sky') : '<form id="personal"><label>Bluesky handle<input name="handle" placeholder="name.bsky.social" required></label><button type="submit" class="primary">Continue to Bluesky</button></form>'}`,
  );
}
function mutuals() {
  const me = auth.getUser();
  modal(
    'Featured mutuals',
    `<p>See recent public posts and replies from up to twelve people who follow this account back. Aether checks its first 100 follows.</p>
  <form id="circle"><label>Bluesky handle<input name="handle" value="${esc(me?.handle || mutualDeck?.handle || '')}" placeholder="name.bsky.social" required></label><button type="submit" class="primary">Find mutuals</button></form>
  ${choice('preview', 'flask', 'Play current feed', 'Use these posts in the annex')}`,
  );
}
async function loadCircle(actor, explicit = true) {
  const id = ++mutualFetch;
  loadingCircle = true;
  try {
    const data = await circle(actor);
    if (id !== mutualFetch) return;
    feedPreview = false;
    mutualDeck = { ...data, label: '@' + data.handle + ' · Mutuals', index: 0 };
    fpv.rehang();
    if (explicit && popup.open && $('#circle')) popup.close();
    if (folio.open && $('#folio').classList.contains('visions')) openVolume(3);
  } catch (e) {
    if (explicit) throw e;
    if (id === mutualFetch) toast('No mutuals loaded. Select the preview title to choose a profile.');
  } finally {
    if (id === mutualFetch) loadingCircle = false;
  }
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
      <div dir="auto">${rich(q.record)}</div>${media(q)}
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
function save(p) {
  const remove = bookmarked(p);
  const next = remove ? saved.filter((item) => item.uri !== p.uri) : [p, ...saved];
  localStorage.setItem('aether.saved', JSON.stringify(next));
  saved.splice(0, saved.length, ...next);
  if (mode === 'saved') {
    book.posts = [...saved];
    book.index = Math.max(0, Math.min(book.index, saved.length - 1));
    render();
  }
  updateActions(p);
  toast(remove ? 'Bookmark removed' : 'Saved on this device');
}
function share(p) {
  const link = url(postUrl(p.uri));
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
const draftKey = () => 'aether.draft.' + (quoteTo ? 'quote.' + quoteTo.uri : replyTo?.uri || 'new');
function compose() {
  bar(`<h1>${quoteTo ? 'Quote' : replyTo ? 'Reply' : 'Compose'}</h1>`, 'back');
  content.innerHTML = `${quoteTo ? `<div class="quotation">Quoting @${esc(quoteTo.author.handle)} · ${rich(quoteTo.record)}</div>${media(quoteTo)}` : replyTo ? `<div class="meta">Replying to @${esc(replyTo.author.handle)}</div>` : ''}<textarea id="draft" aria-label="Post text" placeholder="What’s happening?" dir="auto">${esc(localStorage.getItem(draftKey()))}</textarea>`;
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
    quote = quoteTo,
    key = draftKey();
  if (!trusted) {
    if (parent) {
      modal(
        'Reply on Bluesky',
        `<p>Copy your reply and paste it in the original thread.</p><textarea readonly>${esc(value)}</textarea>${primary('copy', 'Copy reply')}<a class="choice" target="_blank" rel="noreferrer" href="${url(postUrl(parent.uri))}">Open thread</a>`,
      );
    } else
      window.open(
        'https://bsky.app/intent/compose?text=' +
          encodeURIComponent(value + (quote ? ' ' + postUrl(quote.uri) : '')),
        '_blank',
        'noopener',
      );
    return;
  }
  if (!auth.getUser()) return account();
  if (!(await auth.ensureScope('app.bsky.feed.post'))) return;
  const result = await publish(value, parent, quote);
  localStorage.removeItem(key);
  go('feed');
  modal(
    'Published',
    `<a href="${url(postUrl(result.uri))}" target="_blank" rel="noreferrer">View on Bluesky</a>`,
  );
}
async function react(kind, p) {
  const me = auth.getUser();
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
  updateActions(p);
}

function map() {
  modal(
    'The halls',
    choice('walk', 'compass', 'Walk the halls', 'First-person exploration') +
      choice('mysteries', 'seal', 'Bisk · Daily mysteries', 'Find three seals for the shared press') +
      choice('archive', 'book', rooms[0], 'Illuminated manuscripts · Auto-turn') +
      choice('annex', 'flask', rooms[3], 'Visions of mutuals and recent posts') +
      choice('feed', 'scroll', rooms[1], 'Read the feed and compose') +
      choice('search', 'search', rooms[2], 'Search Bluesky accounts') +
      choice('help', 'compass', 'How to explore'),
  );
}
function help() {
  modal(
    'Exploration',
    `<p>Walk with WASD or drag the round pad. Drag the view to look around. Arrow keys turn and move, Shift speeds up, and Q and E tilt the view.</p><p>Walk west to the Archive, east to the Observatory or behind the press to the Alchemical Annex. Tap a framed post on either bridge to read it. Press F to use the highlighted object. Use the compass to start a guided walk. Move to take over. Press Escape to return to the paper.</p><p>Turn pages with a swipe, the arrow keys or the mouse wheel over the paper. Press Escape to step back. In Visions and the Archive, tap Exit in the top right.</p>
    <p>Tap the speaker to hear Duende Radio. English words in the post tune the piano and guitar. The dial shows the station and average AFINN score, from −5 to +5. Walk to hear the music of the halls.</p>
    ${primary('map', 'View halls', 'compass')}
    <p><small><a href="https://github.com/fnielsen/afinn" target="_blank" rel="noopener">AFINN</a> by Finn Årup Nielsen. The guitar uses Robert Mores’ <a href="https://zenodo.org/records/4604577" target="_blank" rel="noopener">recording of a 1971 Manuel Contreras</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>).</small></p>`,
  );
}
async function original(uri, root) {
  // A reply, its parent and the active post can all contain different quotes.
  const roots = mode === 'thread' ? [root, ...threadLinks] : [root];
  for (let p of roots) {
    for (let depth = 0; p && depth < 3; depth++) {
      const { quote, record } = parts(p, visible);
      if (record?.uri === uri) {
        if (quote) return go('thread', quote);
        if (record.$type || record.value) break;
        const { posts } = await read('feed.getPosts', { uris: [uri] });
        if (root !== targetPost()) return;
        if (posts?.[0] && visible(posts[0])) return go('thread', posts[0]);
        return toast('The quoted post is unavailable.');
      }
      p = quote;
    }
  }
}
async function handle(action, b) {
  const post = targetPost();
  if (['feed', 'search', 'saved', 'archive', 'annex'].includes(action)) {
    travelTo(action);
    return;
  }
  switch (action) {
    case 'mysteries':
      popup.close();
      pauseVideos();
      return openMystery();
    case 'forYou':
      return forYou();
    case 'personalize':
      return personalize();
    case 'authorize': {
      const user = auth.getUser();
      if (!user) return personalize();
      if (coversFeedAuth(user.scope))
        return auth.login(user.handle, { scope: user.scope, returnTo: personalisedReturn });
      return auth.ensureScope(SERVICE_AUTH_SCOPE, { returnTo: personalisedReturn });
    }
    case 'mutuals':
      return mutuals();
    case 'preview':
      mutualFetch++;
      loadingCircle = false;
      feedPreview = true;
      mutualDeck = null;
      popup.close();
      fpv.rehang();
      return openVolume(3);
    case 'exhibit':
      fpv.readFrame();
      break;
    case 'exhibitOpen': {
      const index = deck.posts.findIndex((p) => p.uri === exhibitPost.uri);
      if (index < 0) return go('thread', exhibitPost);
      deck.index = index;
      go('feed');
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
      reopen();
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
      if (deck.generator === FOR_YOU) return forYou();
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
    case 'original':
      return original(b.dataset.uri, mode === 'compose' && b.closest('#content') ? quoteTo : post);
    case 'author':
      return openProfile(post.author.did);
    case 'profile':
      return openProfile(people[b.dataset.index].did);
    case 'following':
      return following(auth.getUser()?.did);
    case 'thread':
      go('thread', post);
      break;
    case 'quote':
      return go('compose', { quote: post });
    case 'comment':
    case 'reply':
      return go('compose', { reply: post });
    case 'compose':
      quoteTo = replyTo = null;
      travelTo('compose');
      break;
    case 'publish':
      return send();
    case 'like':
      return react(action, post);
    case 'repost':
      if (!auth.getUser()) return account(post);
      if (remembered('repost', post)) return react(action, post);
      pendingRepost = post;
      modal('Repost?', primary('confirm', 'Repost to your followers', 'repost'));
      break;
    case 'confirm':
      popup.close();
      return react('repost', pendingRepost);
    case 'save':
      save(post);
      break;
    case 'share':
      share(post);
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
      if (deck.live || deck.owner) return choose('Simcluster', undefined, FEEDS[0].uri);
      popup.close();
      go('feed');
      break;
    case 'sound':
      followPost();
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
    if (f.id === 'personal')
      await auth.login(value, { scope: scope + ' ' + SERVICE_AUTH_SCOPE, returnTo: personalisedReturn });
    if (f.id === 'circle') {
      submit.textContent = 'Finding mutuals…';
      try {
        await loadCircle(value);
      } finally {
        submit.textContent = 'Find mutuals';
      }
    }
    if (f.id === 'follows') await following(value);
  } catch (err) {
    fail(err);
  } finally {
    submit.disabled = false;
  }
});
popup.addEventListener('close', () => {
  followPost();
  if (!popup.open) inside.replaceChildren();
});
popup.addEventListener('click', (e) => {
  if (e.target === popup) popup.close();
});
document.addEventListener('keydown', (e) => {
  if (popup.open || folio.open || $('#viewer').open || $('#mysteries').open || e.target.closest('video'))
    return;
  if (holdingPlate()) {
    if (e.key === 'Escape') lowerPlate();
    else fpv.keyDown(e);
    return;
  }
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
$('#reader').addEventListener(
  'touchstart',
  (e) => (touch = e.touches.length !== 1 || e.target.closest('.cinema') ? null : e.touches[0]),
  { passive: true },
);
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
let authReady = Promise.resolve();
if (trusted) {
  auth.onAuthChange((user) => {
    $('#login span').textContent = user ? 'Account' : 'Sign in';
    if (!user) {
      mutualFetch++;
      mutualDeck = null;
      loadingCircle = false;
      fpv.rehang();
    }
    if (user && ((fpv.walking() && fpv.zone() === 3) || $('#folio.visions[open]'))) autoCircle();
    if (mode === 'feed' && !fpv.walking()) render();
  });
  authReady = auth.init().catch(fail);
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
    fpv.rehang();
    if (mode === 'feed' && d.posts.length) {
      if (d.posts[d.index].uri !== here) render();
      else if (foot.querySelector('.actions')) {
        foot.querySelector('.actions').outerHTML = actions(current());
        $('.count').innerHTML = pad(d.index + 1) + '<em>/</em>' + pad(d.posts.length);
      }
    }
  } catch {
    /* Offline readers still have the featured selection. */
  }
}

async function start() {
  if (queryParams.get('feed') === 'for-you') {
    await authReady;
    if (auth.getUser() && coversFeedAuth(auth.getUser().scope)) return forYou();
    personalize();
  }
  const d = deck;
  await more(d);
  if (d === deck && !d.posts.length) {
    Object.assign(d, {
      label: 'Discover',
      posts: featured.slice(),
      generator: undefined,
      sources: topics.Discover.map((actor) => ({ actor })),
      error: null,
    });
    if (mode === 'feed') render();
    fpv.rehang();
    folio.refresh(d);
    syncFeatured(d);
    more(d);
    toast('Simcluster is empty or offline. Showing Discover.');
  }
  preload(deck);
}
start().catch(fail);
if (queryParams.has('mysteries') || queryParams.has('mystery')) openMystery(queryParams.get('mystery'));
else if (queryParams.has('archive')) enterRoom(0, () => openVolume(0));
else if (queryParams.has('annex')) enterRoom(3, () => openVolume(3));
else if (queryParams.has('walk')) {
  const n = routes.indexOf(queryParams.get('walk'));
  explore(undefined, undefined, n < 0 ? 1 : n);
}
