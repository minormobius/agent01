// club/app.js — club.mino.mobi. The club lives in a private atproto SPACE (a
// member space; the host is its authority). The page reads the public part from
// GET /api/club; a signed-in member's page asks their own PDS (through
// auth.mino.mobi) for a single-use delegation token and hands it to POST
// /api/club, which reads the whole club with it. Writes go through the shared
// sign-in into the member's own repo IN THE SPACE (com.atproto.space.*):
//   the host sets the book (com.minomobi.club.book), optionally from the club's
//     announcement post (parts + "Ch N by Mon D" deadlines);
//   members mark where they are (com.minomobi.club.progress, rkey = the book's:
//     one record per member per book, each change overwrites it);
//   members write notes (com.minomobi.club.note) into a milestone's discussion.
// A milestone's discussion opens once you have read through its last chapter.
import { AuthClient } from './auth.js';
import { attachHandleTypeahead } from './typeahead.js';
import { shrinkImage, recorder, recordingType, clock, MAX_VOICE_MS } from './media.js';
import { NSID, SCOPE, MEDIA_SCOPE, SPACE, SPACE_SCOPE, MANAGE_SCOPE, PUBLIC_SCOPE, rkeyOf, chapterName, rangeName, schedulePoint, milestones, discussion, expectedChapter, parseSchedule, cleanTitle, authorFrom, memberDiff, canSee, chapterFor, sectionEnd, parseNoteLink, noteLink, focus, LISTING_SCOPE, listingOf, listingCurrent } from './club.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const thumb = (u) => (u ? String(u).replace('/img/avatar/', '/img/avatar_thumbnail/') : '');
const auth = new AuthClient();
let C = null;            // the club, from /api/club
let me = null;           // { did, handle, avatar } when signed in
let mine = 0;            // chapters I have read through
const LOCAL = 'club:chapter';
const open = new Set();  // milestone sections the reader has unfolded

const member = (did) => C?.members.find((x) => x.did === did);
const name = (did) => { const m = member(did); return m ? (m.displayName || m.handle || did) : did; };
const isMember = () => !!(me && member(me.did));
const isHost = () => !!(me && C && me.did === C.club.host);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const day = (iso, long = false) => new Date(iso + 'T12:00:00').toLocaleDateString([], long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' });

// ── the space ────────────────────────────────────────────────────────────────
// where this reader stands: 'public' (signed out, or not on the list), 'consent'
// (signed in from before the club was private: approve once), 'nospace' (the
// host has not opened the club's space yet), 'open', or 'error'
let gate = 'public', gateErr = '';
async function pdsCall(path, { method = 'GET', params, body } = {}) {
  const q = params ? '?' + new URLSearchParams(params) : '';
  const res = await auth.request('/pds/' + path + q, method === 'GET' ? {} : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(j.message || j.error || `HTTP ${res.status}`); e.code = j.error || ''; e.status = res.status; throw e; }
  return j;
}
// a fresh, single-use delegation token for the club's space, minted by MY PDS
const spaceToken = () => pdsCall('space/getDelegationToken', { params: { space: SPACE } }).then((j) => j.token);
// a write into my own repo in the space; the proxy fills in `repo`
const spaceWrite = (op, collection, record, rkey) => pdsCall('space/' + op, { method: 'POST', body: { space: SPACE, collection, ...(rkey ? { rkey } : {}), ...(record ? { record } : {}) } });
const notFound = (e) => /SpaceNotFound|space not found/i.test(`${e.code} ${e.message}`);

async function load() {
  const r = await fetch('/api/club');
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  C = d;
  gate = 'public'; gateErr = '';
  if (me && member(me.did)) {
    if (!auth.hasScope(SPACE_SCOPE)) gate = 'consent';
    else {
      try {
        const token = await spaceToken();
        const pr = await fetch('/api/club', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token }) });
        const pd = await pr.json();
        if (!pr.ok) throw Object.assign(new Error(pd.detail || pd.error), { status: pr.status, code: pd.error });
        C = pd; gate = 'open';
      } catch (e) {
        gate = notFound(e) ? 'nospace' : /scope/i.test(e.message) ? 'consent' : 'error';
        gateErr = e.message;
      }
    }
  }
  if (me) me.avatar = member(me.did)?.avatar || me.avatar;
  const p = me && C.progress.find((x) => x.did === me.did);
  if (p) mine = p.chapter;
  else { try { mine = parseInt(localStorage.getItem(LOCAL + ':' + (C.book?.rkey || '')) || '0', 10) || 0; } catch { mine = 0; } }
  draw();
  autoSync();
  keepListing();
}

function draw() {
  $('clubname').textContent = C.club.name;
  drawAccount();
  $('members').textContent = `${C.members.length} member${C.members.length === 1 ? '' : 's'}`;
  drawGate();
  if (gate !== 'open') {
    for (const id of ['road', 'where', 'hostform']) $(id).classList.add('hidden');
    $('book').innerHTML = '<span class="quiet">🔒 A private book club.</span>';
    $('pace').textContent = ''; $('talk').innerHTML = '';
    return;
  }
  const B = C.book;
  $('hostform').classList.toggle('hidden', !isHost());
  if (isHost() && !B) $('hostform').open = true;
  for (const id of ['road', 'where']) $(id).classList.toggle('hidden', !B);
  if (!B) {
    $('book').innerHTML = `<span class="quiet">No book yet. ${isHost() ? 'Set one below.' : 'The host picks the first one.'}</span>`;
    $('pace').textContent = ''; $('talk').innerHTML = '';
    return;
  }
  $('book').innerHTML = `<span class="t">${esc(B.title)}</span>${B.author ? `<span class="a">${esc(B.author)}</span>` : ''}`;
  drawRoad();
  drawTalk();
}

// ── account: avatar top-right when signed in, a typeahead sign-in otherwise ──
function drawAccount() {
  if (!me) {
    if ($('signin')) return;                       // keep a half-typed handle
    $('acct').innerHTML = `<form id="signin"><input id="handle" placeholder="your.handle" autocomplete="username" spellcheck="false" autocapitalize="off" aria-label="your Bluesky handle"><button>sign in</button></form>`;
    attachHandleTypeahead($('handle'), { gateway: 'https://public.api.bsky.app' });
    return;
  }
  $('acct').innerHTML = `<button class="me" id="mebtn" aria-label="account" title="@${esc(me.handle)}">${me.avatar ? `<img src="${esc(thumb(me.avatar))}" alt="">` : ''}</button>
    <div class="menu hidden" id="menu"><span>@${esc(me.handle)}</span>${isMember() ? '' : '<span class="note-warn">not on the club list: you can read, not post</span>'}<button class="ghost" id="signout">sign out</button></div>`;
}

// ── the road: the schedule as a bar, members along it ────────────────────────
function drawRoad() {
  const B = C.book, N = B.chapters, ms = milestones(B), t = today();
  const pct = (ch) => `${(100 * ch / N).toFixed(2)}%`;
  const { due, next } = schedulePoint(B.schedule, t);
  // part names over their stretch, from the labels ("Nightside 1" … "Lake 13")
  const parts = [];
  (B.chapterLabels || []).forEach((l, i) => { const p = l.replace(/\s*\d+$/, ''); if (!parts.length || parts.at(-1).name !== p) parts.push({ name: p, start: i }); });
  const partsHtml = parts.length > 1 ? `<div class="parts">${parts.map((p, k) => `<span style="left:${pct(p.start)};width:${pct((parts[k + 1]?.start ?? N) - p.start)}">${esc(p.name)}</span>`).join('')}</div>` : '';
  // members at their chapter; avatars that would overlap are nudged up a step
  const rows = C.progress.filter((p) => !me || p.did !== me.did).map((p) => ({ did: p.did, chapter: p.chapter }));
  if (me && isMember()) rows.push({ did: me.did, chapter: mine, self: true });
  rows.sort((a, b) => a.chapter - b.chapter);
  const atCh = new Map();
  const avs = rows.map((r) => { const m = member(r.did); const k = atCh.get(r.chapter) || 0; atCh.set(r.chapter, k + 1); return `<span class="av${r.self ? ' self' : ''}" style="left:calc(${pct(Math.max(0.35, r.chapter))} + ${k * 13}px)" title="${esc(name(r.did))}: ${esc(chapterName(B, r.chapter))}">${m?.avatar ? `<img src="${esc(thumb(m.avatar))}" alt="">` : ''}</span>`; }).join('');
  const ticks = Array.from({ length: N - 1 }, (_, i) => `<i class="tick" style="left:${pct(i + 1)}"></i>`).join('');
  const stns = ms.filter((m) => m.by).map((m) => `<i class="stn${mine >= m.end ? ' done' : due && m.by <= due.by ? ' due' : ''}" style="left:${pct(m.end)}" title="${esc(rangeName(B, m.start, m.end))} by ${esc(day(m.by, true))}"></i>`).join('');
  const exp = expectedChapter(B, t);
  const todayMark = exp != null && exp < N ? `<i class="today" style="left:${pct(exp)}" title="where the schedule is today"></i>` : '';
  // labels alternate between two rows so close deadlines (two chapters apart) never collide
  const labels = ms.filter((m) => m.by).map((m, k) => `<span class="${next && m.by === next.by ? 'next' : m.by < t ? 'past' : ''}${k % 2 ? ' low' : ''}${m.end / N > 0.92 ? ' end' : m.end / N < 0.08 ? ' start' : ''}" style="left:${pct(m.end)}">${esc(day(m.by))}<br>${esc(shortName(B, m.end))}</span>`).join('');
  $('road').innerHTML = `${partsHtml}<div class="lane">${avs}</div><div class="track" id="track" role="slider" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${mine}" aria-label="where I am" tabindex="0"><div class="fill" style="width:${pct(mine)}"></div>${ticks}${stns}${todayMark}</div><div class="stations">${labels}</div>`;
  $('chv').textContent = mine === 0 ? 'not started' : mine >= N ? 'finished' : chapterName(B, mine);
  $('back').disabled = mine <= 0 || !isMember(); $('fwd').disabled = mine >= N || !isMember();
  $('where').title = isMember() ? 'tap the bar or use the arrows; it saves to your repo' : 'sign in as a member to save your place';
  const paceBits = [];
  if (next) paceBits.push(`next: <b>${esc(chapterName(B, next.chapter))}</b> by ${esc(day(next.by, true))}`);
  else if (B.schedule?.length) paceBits.push('the schedule is done');
  if (exp != null && exp > 0 && exp < N) paceBits.push(`<span class="today-k">today's pace: ${esc(chapterName(B, Math.floor(exp)))}</span>`);
  if (due && mine < due.chapter) paceBits.push(`<span class="warn">you're behind: ${esc(chapterName(B, due.chapter))} was due ${esc(day(due.by))}</span>`);
  $('pace').innerHTML = paceBits.join(' · ');
}
// station labels are tight on a phone: "N3" for "Nightside 3", "ch 3" otherwise
function shortName(B, n) { const l = chapterName(B, n); const m = /^(\S)\S*\s+(\d+)$/.exec(l); return m && B.chapterLabels ? m[1] + m[2] : `ch ${n}`; }

// ── discussion, by milestone ─────────────────────────────────────────────────
// Pictures and voice notes in a space are not on any public endpoint: each comes
// through the worker (POST /api/blob) with its own single-use token, once, as it
// is drawn, and is kept as an object URL for the rest of the visit.
const blobs = new Map();                 // cid -> object URL
const blobAttrs = (n, cid, mime) => (blobs.get(cid) || n.local?.[cid] ? `src="${esc(blobs.get(cid) || n.local[cid])}"` : `data-repo="${esc(n.author)}" data-cid="${esc(cid)}" data-mime="${esc(mime || '')}"`);
function mediaHtml(n) {
  const imgs = (n.images || []).filter((i) => i.cid);
  const pics = imgs.length ? `<div class="pics n${imgs.length}">${imgs.map((i) => `<img ${blobAttrs(n, i.cid, i.mime || 'image/jpeg')} alt="${esc(i.alt)}"${i.w && i.h ? ` width="${i.w}" height="${i.h}"` : ''}>`).join('')}</div>` : '';
  const voice = n.audio?.cid ? `<div class="voice"><audio controls preload="none" ${blobAttrs(n, n.audio.cid, n.audio.mime)}></audio><span>${esc(clock(n.audio.durationMs))}</span></div>` : '';
  return pics + voice;
}
let hydrating = 0;
async function hydrateMedia() {
  const todo = [...document.querySelectorAll('[data-cid]:not([data-loading])')];
  const next = async () => {
    const el = todo.shift(); if (!el) return;
    el.dataset.loading = '1';
    const cid = el.dataset.cid;
    try {
      let url = blobs.get(cid);
      if (!url) {
        const token = await spaceToken();
        const r = await fetch('/api/blob', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, repo: el.dataset.repo, cid, mime: el.dataset.mime }) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        url = URL.createObjectURL(await r.blob());
        blobs.set(cid, url);
      }
      for (const same of document.querySelectorAll(`[data-cid="${CSS.escape(cid)}"]`)) { same.src = url; same.removeAttribute('data-cid'); }
    } catch { el.removeAttribute('data-loading'); el.title = "couldn't load this"; }
    return next();
  };
  hydrating++;
  try { await Promise.all([next(), next(), next()]); } finally { hydrating--; }
}
// ── a note, as on Bluesky: reply and quote under it, its thread beneath ──────
let replying = null;                    // the uri of the note being answered, if any
// A link to one note (/n/<did>/<rkey>) opens it alone: the thread if this reader
// has read that far, a lock with the road above it if not.
const linkTo = () => { const l = parseNoteLink(location.pathname); return l ? `${SPACE}/${l.did}/${NSID.note}/${l.rkey}` : null; };
let focusUri = linkTo();
const linkChapter = () => { const c = parseInt(new URLSearchParams(location.search).get('c') || '', 10); return c > 0 ? c : null; };
function unfocus() { focusUri = null; replying = null; asReader = false; history.pushState(null, '', '/'); drawGate(); drawTalk(); scrollTo({ top: 0 }); }
addEventListener('popstate', () => { focusUri = linkTo(); if (C) { drawGate(); if (gate === 'open' && C.book) drawTalk(); } });
// Your own notes always open for you, so on your own note the lock is shown as a
// PREVIEW: what a reader at your current place on the road would get.
let asReader = false;
function lockHtml(B, F, preview) {
  return `<div class="lockcard${preview ? ' preview' : ''}">${preview ? `<p class="quiet">👁 Preview: what a member through ${esc(chapterName(B, mine))} sees. <button type="button" class="ghost" data-asreader="0">back to your view</button></p>` : ''}
    <p>🔒 This discussion is about <b>${esc(chapterName(B, F.need))}</b> and everything before it. You're through <b>${esc(chapterName(B, mine))}</b>.</p>
    <p class="quiet">Read on and move your place on the road above, and it opens here. Nothing in it can spoil what you haven't read.</p>
    ${isMember() ? `<button data-reach="${F.need}"${preview ? ' disabled title="a preview: your own note is already open to you"' : ''}>I've read through ${esc(chapterName(B, F.need))}</button>` : ''}</div>`;
}
function focusHtml() {
  const B = C.book, F = focus(B, C.notes, focusUri, mine, me?.did);
  const back = '<a class="back" href="/" data-unfocus>← all discussion</a>';
  if (F.state === 'missing') return `${back}<p class="quiet">This note was deleted, or it isn't in this club.</p>`;
  if (F.state === 'locked') return back + lockHtml(B, F, false);
  const R = me ? focus(B, C.notes, focusUri, mine, null) : F;        // the same link, for someone else at your place
  if (asReader && R.state === 'locked') return back + lockHtml(B, R, true);
  const own = me && noteBy(focusUri)?.author === me.did;
  const hint = !own ? '' : R.state === 'locked'
    ? `<p class="quiet owncue">This is yours, so it's always open to you. <button type="button" class="ghost" data-asreader="1">👁 see it as a reader through ${esc(chapterName(B, mine))} does</button></p>`
    : `<p class="quiet owncue">This is yours. A reader through ${esc(chapterName(B, mine))} can read it too; move your place back on the road to preview the lock.</p>`;
  const sk = Number.isInteger(F.thread.chapter) ? String(sectionEnd(B, F.thread.chapter)) : '';
  return `${back}${hint}<section class="ms focusview"><div class="body">${noteHtml(F.thread, sk)}</div></section>`;
}
const noteBy = (uri) => C.notes.find((x) => x.uri === uri);
const clip = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
const face = (did) => { const m = member(did); return m?.avatar ? `<img src="${esc(thumb(m.avatar))}" alt="">` : ''; };
function quoteHtml(uri) {
  const q = noteBy(uri);
  if (!q) return `<div class="qt gone">a note that has been deleted</div>`;
  if (!canSee(C.book, q, mine, me?.did)) return `<div class="qt gone">🔒 a note on ${esc(chapterName(C.book, q.chapter))}, hidden until you've read that far</div>`;
  const extra = [q.images?.length ? `📷 ${q.images.length}` : '', q.audio ? '🎙 voice note' : ''].filter(Boolean).join(' · ');
  return `<button type="button" class="qt" data-goto="${esc(q.uri)}"><span class="meta">${face(q.author)}<b>${esc(name(q.author))}</b>${Number.isInteger(q.chapter) ? `<span>${esc(shortName(C.book, q.chapter))}</span>` : ''}</span>${q.text ? `<span class="qtext">${esc(clip(q.text, 280))}</span>` : ''}${extra ? `<span class="qx">${esc(extra)}</span>` : ''}</button>`;
}
function replyBox(n) {
  const root = n.reply && noteBy(n.reply.root) ? n.reply.root : n.uri;
  const ch = chapterFor(noteBy(root)?.chapter, n.chapter);
  return addHtml('r:' + n.uri, `reply to ${name(n.author)}…`, { ch: ch ?? '', root, parent: n.uri, cancel: true });
}
function noteHtml(n, sk = '', inThread = false) {
  const parent = n.reply && n.reply.parent !== n.reply.root ? noteBy(n.reply.parent) : null;
  const orphan = n.reply && !noteBy(n.reply.root);
  const kids = C.notes.filter((x) => x.reply?.parent === n.uri).length;
  const can = isMember() && gate === 'open';
  const own = me && n.author === me.did;
  const acts = `<div class="acts">${can ? `<button type="button" class="act" data-reply="${esc(n.uri)}" title="reply">💬 ${kids || ''}</button><button type="button" class="act" data-quote="${esc(n.uri)}" data-sk="${esc(sk)}" title="quote">❝ quote</button><button type="button" class="act" data-share="${esc(n.uri)}" title="a link to this note that spoils nothing">🔗 link</button>` : kids ? `<span class="act">💬 ${kids}</span>` : ''}${own ? `<button class="del" data-uri="${esc(n.uri)}">delete</button>` : ''}</div>`;
  const card = `<div class="note${inThread ? ' reply' : ''}" data-uri="${esc(n.uri)}">${parent ? `<div class="re">replying to ${esc(name(parent.author))}</div>` : orphan ? `<div class="re">replying to a deleted note</div>` : ''}<div class="meta">${face(n.author)}<b>${esc(name(n.author))}</b><span>${esc(new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }))}</span></div>${n.text ? `<p>${esc(n.text)}</p>` : ''}${mediaHtml(n)}${n.quote ? quoteHtml(n.quote) : ''}${acts}</div>`;
  if (inThread) return card + (replying === n.uri ? replyBox(n) : '');
  const thread = n.replies?.length || n.hiddenReplies
    ? `<div class="replies">${(n.replies || []).map((r) => noteHtml(r, sk, true)).join('')}${n.hiddenReplies ? `<div class="quiet">🔒 ${n.hiddenReplies} more repl${n.hiddenReplies > 1 ? 'ies' : 'y'}, open at ${esc(chapterName(C.book, n.hiddenUntil))}</div>` : ''}</div>` : '';
  return `<div class="thread">${card}${thread}${replying === n.uri ? replyBox(n) : ''}</div>`;
}

// ── drafts: a section's text, pictures and voice note survive every redraw ───
// (moving your chapter redraws the discussion). Text also survives a sign-in
// round trip, in sessionStorage; attachments are only ever picked after the
// upload permission is in hand, so they never have to.
const drafts = new Map();          // key ('' = general, a stretch's last chapter, or 'r:<uri>' for a reply) -> { text, images: [], audio, quote }
const draft = (key) => { if (!drafts.has(key)) { let text = ''; try { text = sessionStorage.getItem('club:draft:' + key) || ''; } catch { /* fine */ } drafts.set(key, { text, images: [], audio: null, quote: null }); } return drafts.get(key); };
function attachHtml(d) {
  const ims = d.images.map((im, k) => `<span class="att"><img src="${esc(im.url)}" alt=""><input data-alt="${k}" maxlength="2000" placeholder="describe it" value="${esc(im.alt)}"><button type="button" class="x" data-rmimg="${k}" aria-label="remove picture">×</button></span>`).join('');
  const au = d.audio ? `<span class="att aud"><audio controls src="${esc(d.audio.url)}"></audio><span>${esc(clock(d.audio.durationMs))}</span><button type="button" class="x" data-rmaud aria-label="remove voice note">×</button></span>` : '';
  const qt = d.quote ? `<span class="att qatt">${quoteHtml(d.quote)}<button type="button" class="x" data-rmq aria-label="remove quote">×</button></span>` : '';
  return qt + ims + au;
}
const canRecord = () => recordingType() !== null;
function addHtml(key, label, { ch = key, root = '', parent = '', cancel = false } = {}) {
  if (!isMember()) return '';
  const d = draft(String(key));
  return `<form class="add${root ? ' replybox' : ''}" data-key="${esc(key)}" data-ch="${esc(ch)}"${root ? ` data-root="${esc(root)}" data-parent="${esc(parent)}"` : ''}><textarea maxlength="3000" placeholder="${esc(label)}">${esc(d.text)}</textarea>
    <div class="atts">${attachHtml(d)}</div>
    <div class="tools"><button type="button" class="ghost" data-pick ${d.images.length >= 4 ? 'disabled' : ''} title="add pictures (up to 4)">📷</button><input type="file" accept="image/*" multiple hidden>
    ${canRecord() ? `<button type="button" class="ghost rec" data-rec ${d.audio ? 'disabled' : ''} title="record a voice note (up to ${MAX_VOICE_MS / 60000} min)">🎙</button>` : ''}<span class="rect"></span>
    ${cancel ? '<button type="button" class="ghost" data-cancel>cancel</button>' : ''}<button class="post">${root ? 'reply' : 'post'}</button></div></form>`;
}

function drawTalk() {
  if (focusUri) {
    $('talk').innerHTML = focusHtml();
    document.querySelector(`.note[data-uri="${CSS.escape(focusUri)}"]`)?.classList.add('target');
    if (gate === 'open') hydrateMedia();
    return;
  }
  const B = C.book, D = discussion(B, C.notes, mine, me?.did);
  const { next } = schedulePoint(B.schedule, today());
  const parts = [`<h2>discussion</h2>`, `<section class="ms" data-k="general"><header><span class="n">General</span><span class="d">not tied to a chapter</span></header><div class="body">${D.general.map((n) => noteHtml(n, '')).join('')}${addHtml('', 'anything not tied to a chapter…')}</div></section>`];
  for (const s of D.sections) {
    const current = next && s.by === next.by;
    const show = s.open && (open.has(s.i) || current || s.notes.length);
    const due = s.by ? `due ${day(s.by, true)}` : 'unscheduled';
    if (!s.open) {
      const mineIn = s.notes.length ? `<div class="body">${s.notes.map((n) => noteHtml(n, String(s.end))).join('')}</div>` : '';
      parts.push(`<section class="ms locked${current ? ' current' : ''}"><header><span class="n">${esc(s.name)}</span><span class="d">${esc(due)}</span></header><div class="lockmsg">🔒 ${s.locked ? `${s.locked} note${s.locked > 1 ? 's' : ''} · ` : ''}opens when you've read through ${esc(chapterName(B, s.end))}</div>${mineIn}</section>`);
      continue;
    }
    parts.push(`<section class="ms${current ? ' current' : ''}" data-k="${s.i}"><header data-toggle="${s.i}"><span class="n">${esc(s.name)}</span><span class="d">${esc(due)} · ${s.notes.length} note${s.notes.length === 1 ? '' : 's'}</span></header>${show ? `<div class="body">${s.notes.map((n) => noteHtml(n, String(s.end))).join('') || '<p class="quiet">No notes yet.</p>'}${addHtml(s.end, `on ${s.name}…`)}</div>` : ''}</section>`);
  }
  $('talk').innerHTML = parts.join('');
  if (gate === 'open') hydrateMedia();
}

// ── the gate: what a reader who cannot see the club yet is told ──────────────
function drawGate() {
  const g = $('gate');
  const msg = {
    public: !me ? 'This club is private. Members sign in to read and post.' : "You're signed in, but not on the club's list, so the club stays closed to you. Ask the host.",
    consent: 'The club has moved into a private space. Approve it once and you are back in.',
    nospace: isHost() ? "The club's private space isn't open yet. Opening it creates the space, adds everyone on the club's list, and moves your earlier public club records into it." : "The host hasn't opened the club's private space yet.",
    error: `Couldn't open the club: ${gateErr}`,
    open: '',
  }[gate];
  const btn = gate === 'consent' ? '<button id="approve">approve</button>' : gate === 'nospace' && isHost() ? '<button id="openspace">open the club</button>' : gate === 'error' ? '<button class="ghost" id="retry">try again</button>' : '';
  const c = linkChapter();
  const via = focusUri && gate !== 'open' ? `This link is to one note in the club's private space${c ? `, about chapter ${c} and everything before it` : ''}. ` : '';
  g.innerHTML = msg ? `<p>${esc(via + msg)}</p>${btn}` : '';
  g.classList.toggle('hidden', !msg);
  $('sync').classList.toggle('hidden', !(gate === 'open' && isHost()));
  drawCardBtn();
}

// ── the link card: the host may publish the book and schedule ────────────────
// A public `listing` record in the host's own repo, which club.mino.mobi's link
// card draws. Off until the host turns it on; once on, it follows the book.
function drawCardBtn() {
  const b = $('cardbtn'); if (!b) return;
  b.classList.toggle('hidden', !(gate === 'open' && isHost() && C.book));
  b.dataset.on = C.listing ? '1' : '0';
  b.textContent = C.listing ? "take the book off the club's link card" : "show the book and schedule on the club's link card";
}
async function publishListing() {
  const rec = listingOf(C.book, SPACE);
  await auth.pds.putRecord(NSID.listing, 'self', rec);
  C.listing = rec;
}
/** Once the host has published it, keep the listing in step with the book. */
async function keepListing() {
  if (!isHost() || gate !== 'open' || !C.book || !C.listing || listingCurrent(C.listing, C.book) || !auth.hasScope(LISTING_SCOPE)) return;
  try { await publishListing(); flash("the club's link card now shows the current book"); } catch (e) { console.warn('listing', e); }
}

// The host opens the club: create the member space, add the list, and move the
// club's earlier public records (book, notes, progress) into it. Each step can
// be re-run safely: an existing space is kept, members are put (not added
// twice), and only records still in the public collections are moved.
async function openClubSpace() {
  const need = `atproto ${SPACE_SCOPE} ${MANAGE_SCOPE} ${PUBLIC_SCOPE} ${MEDIA_SCOPE}`;
  if (!auth.hasScope(need)) { await auth.ensureScope(need); return; }
  const say = (t) => { $('gate').innerHTML = `<p>${esc(t)}</p>`; };
  try {
    say('creating the private space…');
    try { await pdsCall('space/createSpace', { method: 'POST', body: { spaceType: SPACE.split('/')[2], skey: SPACE.split('/')[3], policy: { $type: 'com.atproto.memberspace.policy' } } }); }
    catch (e) { if (!/exist|already/i.test(`${e.code} ${e.message}`)) throw e; }
    say('adding the members…');
    await putMembers();
    say('moving the earlier public records in…');
    const moved = await movePublicRecords();
    flash(`the club is private now${moved ? ` · ${moved} earlier record${moved > 1 ? 's' : ''} moved in` : ''}`);
    await load();
  } catch (e) { gate = 'error'; gateErr = e.message; drawGate(); }
}
async function putMembers(dids = C.members.map((m) => m.did).filter((d) => d !== C.club.host)) {
  for (let i = 0; i < dids.length; i += 100) {
    await pdsCall('memberspace/putMembers', { method: 'POST', body: { space: SPACE, members: dids.slice(i, i + 100).map((did) => ({ did, read: true, write: true })) } });
  }
  return dids.length;
}
/** Make the space's members match the list: add who is new, remove who left. Host only. */
async function syncMembers() {
  const current = []; let cursor;
  do {
    const r = await pdsCall('memberspace/listMembers', { params: { space: SPACE, limit: 100, ...(cursor ? { cursor } : {}) } });
    current.push(...(r.members || []).map((m) => m.did)); cursor = r.cursor;
  } while (cursor);
  const { add, remove } = memberDiff(C.members.map((m) => m.did), current, C.club.host);
  if (add.length) await putMembers(add);
  for (let i = 0; i < remove.length; i += 100) await pdsCall('memberspace/removeMembers', { method: 'POST', body: { space: SPACE, dids: remove.slice(i, i + 100) } });
  return { add: add.length, remove: remove.length };
}
const syncNote = ({ add, remove }) => (add || remove ? `members updated from the list: ${add} added, ${remove} removed` : 'members already match the list');
let synced = false;
/** On the host's own visit, quietly bring the space in line with the list. */
async function autoSync() {
  if (synced || !me || me.did !== C.club.host || gate !== 'open' || !auth.hasScope(MANAGE_SCOPE)) return;
  synced = true;
  try { const r = await syncMembers(); if (r.add || r.remove) flash(syncNote(r)); } catch (e) { console.warn('member sync', e); }
}
async function movePublicRecords() {
  const all = async (col) => { const out = []; let cursor; do { const r = await auth.pds.listRecords(col, 100, cursor); out.push(...(r.records || [])); cursor = r.cursor; } while (cursor); return out; };
  const [books, notes, progress] = await Promise.all([all(NSID.book), all(NSID.note), all(NSID.progress)]);
  const map = new Map();                                   // public book URI -> space book URI
  for (const b of books.sort((a, c) => (rkeyOf(a.uri) < rkeyOf(c.uri) ? -1 : 1))) {
    const r = await spaceWrite('createRecord', NSID.book, b.value, rkeyOf(b.uri));
    map.set(b.uri, r.uri);
  }
  for (const n of notes) {
    const v = { ...n.value, book: map.get(n.value.book) || n.value.book };
    await spaceWrite('createRecord', NSID.note, v, rkeyOf(n.uri));
  }
  for (const p of progress) {
    const to = map.get(p.value.book);
    if (!to) continue;                                     // progress on a book that did not come along
    await spaceWrite('putRecord', NSID.progress, { ...p.value, book: to }, rkeyOf(to));
  }
  // only once every copy is in: delete the public originals
  for (const [col, list] of [[NSID.note, notes], [NSID.progress, progress], [NSID.book, books]]) for (const r of list) await auth.pds.deleteRecord(col, rkeyOf(r.uri));
  return books.length + notes.length + progress.length;
}

// ── posting ──────────────────────────────────────────────────────────────────
function flash(text, err = false) { $('flash').textContent = text; $('flash').className = err ? 'flash err' : 'flash'; clearTimeout(flash.t); flash.t = setTimeout(() => { $('flash').textContent = ''; }, 4000); }
// Text needs the space: grant; pictures and voice notes also need blob: uploads.
async function canPost(withMedia = false) {
  if (!me) { flash('Sign in first.', true); return false; }
  const need = withMedia ? SCOPE : `atproto ${SPACE_SCOPE}`;
  if (!auth.hasScope(need)) { await auth.ensureScope(need); return false; }   // re-consent, then back here
  return true;
}
async function mediaAllowed() {
  if (auth.hasScope(MEDIA_SCOPE)) return true;
  if (!confirm('To add pictures or voice notes, Bluesky needs to let this site upload files to your account. You will come straight back here.')) return false;
  await auth.ensureScope(SCOPE);
  return false;
}

// Where I am. One record per member per book (rkey = the book's), overwritten on
// every change; written 0.7 s after the last tap so a run of taps is one write.
let saveT = null;
function setMine(ch) {
  const N = C.book.chapters;
  mine = Math.max(0, Math.min(N, ch));
  drawRoad(); drawTalk();
  try { localStorage.setItem(LOCAL + ':' + C.book.rkey, String(mine)); } catch { /* fine */ }
  if (!isMember()) return;
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    if (!(await canPost())) return;
    try {
      await spaceWrite('putRecord', NSID.progress, { $type: NSID.progress, book: C.book.uri, chapter: mine, updatedAt: new Date().toISOString() }, C.book.rkey);
      const p = C.progress.find((x) => x.did === me.did);
      if (p) p.chapter = mine; else C.progress.push({ did: me.did, chapter: mine });
      flash(`saved: through ${$('chv').textContent}`);
    } catch (e) { flash(`couldn't save your place: ${e.message}`, true); }
  }, 700);
}
$('back').addEventListener('click', () => setMine(mine - 1));
$('fwd').addEventListener('click', () => setMine(mine + 1));
$('road').addEventListener('click', (e) => {
  const t = e.target.closest('#track');
  if (!t || !isMember()) return;
  const r = t.getBoundingClientRect();
  setMine(Math.round(((e.clientX - r.left) / r.width) * C.book.chapters));
});
$('road').addEventListener('keydown', (e) => {
  if (!e.target.closest('#track') || !isMember()) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); setMine(mine + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); setMine(mine - 1); }
});

$('talk').addEventListener('click', async (e) => {
  const tg = e.target.closest('[data-toggle]');
  if (tg) { const i = +tg.dataset.toggle; if (open.has(i)) open.delete(i); else open.add(i); drawTalk(); return; }
  if (e.target.closest('[data-unfocus]')) { e.preventDefault(); unfocus(); return; }
  const ar = e.target.closest('[data-asreader]');
  if (ar) { asReader = ar.dataset.asreader === '1'; drawTalk(); return; }
  const reach = e.target.closest('[data-reach]');
  if (reach) { setMine(+reach.dataset.reach); return; }
  const sh = e.target.closest('[data-share]');
  if (sh) {
    const n = noteBy(sh.dataset.share), url = noteLink(C.book, n);
    const about = Number.isInteger(n.chapter) ? `it says only that it's about ${chapterName(C.book, sectionEnd(C.book, n.chapter))}` : "it says nothing about what's in it";
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ url, title: `${C.club.name}: a discussion` });
      else { await navigator.clipboard.writeText(url); flash(`link copied · ${about}`); }
    } catch (err) { if (err.name !== 'AbortError') prompt('Copy this link:', url); }
    return;
  }
  const rb = e.target.closest('[data-reply]');
  if (rb) { replying = replying === rb.dataset.reply ? null : rb.dataset.reply; drawTalk(); focusForm('r:' + rb.dataset.reply); return; }
  const qb = e.target.closest('[data-quote]');
  if (qb) { draft(qb.dataset.sk).quote = qb.dataset.quote; replying = null; if (focusUri) unfocus(); else drawTalk(); focusForm(qb.dataset.sk); return; }
  if (e.target.closest('[data-cancel]')) { replying = null; drawTalk(); return; }
  if (e.target.closest('[data-rmq]')) { const f = e.target.closest('.add'); draft(f.dataset.key).quote = null; redrawAtts(f); return; }
  const go = e.target.closest('[data-goto]');
  if (go) { const el = document.querySelector(`.note[data-uri="${CSS.escape(go.dataset.goto)}"]`); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('lit'); setTimeout(() => el.classList.remove('lit'), 1600); } return; }
  const b = e.target.closest('.del');
  if (!b || !(await canPost())) return;
  if (!confirm('Delete this note from your repo?')) return;
  try {
    await spaceWrite('deleteRecord', NSID.note, null, rkeyOf(b.dataset.uri));
    C.notes = C.notes.filter((n) => n.uri !== b.dataset.uri);
    drawTalk();
  } catch (err) { flash(`couldn't delete: ${err.message}`, true); }
});
function focusForm(key) {
  const f = document.querySelector(`form.add[data-key="${CSS.escape(String(key))}"]`);
  if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); f.querySelector('textarea').focus({ preventScroll: true }); }
}
$('talk').addEventListener('input', (e) => {
  const f = e.target.closest('.add'); if (!f) return;
  const d = draft(f.dataset.key);
  if (e.target.matches('textarea')) { d.text = e.target.value; try { sessionStorage.setItem('club:draft:' + f.dataset.key, d.text); } catch { /* fine */ } }
  if (e.target.dataset.alt !== undefined) d.images[+e.target.dataset.alt].alt = e.target.value;
});
const redrawAtts = (f) => { const d = draft(f.dataset.key); f.querySelector('.atts').innerHTML = attachHtml(d); f.querySelector('[data-pick]').disabled = d.images.length >= 4; const r = f.querySelector('[data-rec]'); if (r) r.disabled = !!d.audio; };
$('talk').addEventListener('change', async (e) => {
  const f = e.target.closest('.add'); if (!f || e.target.type !== 'file') return;
  const d = draft(f.dataset.key);
  for (const file of [...e.target.files].slice(0, 4 - d.images.length)) {
    try { const s = await shrinkImage(file); d.images.push({ ...s, url: URL.createObjectURL(s.blob), alt: '' }); }
    catch (err) { flash(err.message, true); }
  }
  e.target.value = '';
  redrawAtts(f);
});
let rec = null;
$('talk').addEventListener('click', async (e) => {
  const f = e.target.closest('.add'); if (!f) return;
  const d = draft(f.dataset.key);
  if (e.target.closest('[data-pick]')) { if (await mediaAllowed()) f.querySelector('input[type=file]').click(); return; }
  if (e.target.closest('[data-rmimg]')) { const k = +e.target.closest('[data-rmimg]').dataset.rmimg; URL.revokeObjectURL(d.images[k].url); d.images.splice(k, 1); redrawAtts(f); return; }
  if (e.target.closest('[data-rmaud]')) { URL.revokeObjectURL(d.audio.url); d.audio = null; redrawAtts(f); return; }
  const rb = e.target.closest('[data-rec]');
  if (!rb) return;
  const tick = f.querySelector('.rect');
  if (rec?.recording) {                                            // stop
    const out = await rec.stop(); rec = null;
    rb.classList.remove('on'); rb.textContent = '🎙'; tick.textContent = '';
    if (out.durationMs < 600) { flash('too short to keep', true); return; }
    d.audio = { ...out, url: URL.createObjectURL(out.blob) };
    redrawAtts(f);
    return;
  }
  if (!(await mediaAllowed())) return;
  rec = recorder({ onTick: (ms) => { tick.textContent = `● ${clock(ms)} / ${clock(MAX_VOICE_MS)}`; }, onAutoStop: () => rb.click() });
  try { await rec.start(); rb.classList.add('on'); rb.textContent = '■'; tick.textContent = '● 0:00'; }
  catch (err) { rec = null; flash(`couldn't record: ${err.message || err}`, true); }
});
$('talk').addEventListener('submit', async (e) => {
  const f = e.target.closest('.add');
  if (!f) return;
  e.preventDefault();
  const d = draft(f.dataset.key);
  const text = f.querySelector('textarea').value.trim();
  const media = d.images.length > 0 || !!d.audio;
  if (!text && !media && !d.quote) return;
  if (d.images.some((im) => !im.alt.trim()) && !confirm('Some pictures have no description. Post anyway?')) return;
  if (!(await canPost(media))) return;
  const btn = f.querySelector('.post');
  btn.disabled = true;
  try {
    const rec = { $type: NSID.note, book: C.book.uri, text, createdAt: new Date().toISOString() };
    // filed at the latest of where it is posted, its thread, and what it quotes: never a spoiler
    const ch = chapterFor(f.dataset.ch ? parseInt(f.dataset.ch, 10) : undefined, d.quote ? noteBy(d.quote)?.chapter : undefined);
    if (ch !== undefined) rec.chapter = ch;
    if (f.dataset.root) rec.reply = { root: { uri: f.dataset.root }, parent: { uri: f.dataset.parent } };
    if (d.quote) rec.quote = { uri: d.quote };
    const local = {};                                   // show what we just sent without waiting on the PDS
    if (d.images.length) {
      btn.textContent = 'uploading…';
      rec.images = [];
      for (const im of d.images) {
        const blob = await auth.pds.uploadBlob(im.blob, 'image/jpeg');   // returns the blob ref itself
        rec.images.push({ image: blob, alt: im.alt.trim(), aspectRatio: { width: im.width, height: im.height } });
        local[blob.ref.$link] = im.url;
      }
    }
    if (d.audio) {
      btn.textContent = 'uploading…';
      const blob = await auth.pds.uploadBlob(d.audio.blob, d.audio.mime);
      rec.audio = { blob, durationMs: d.audio.durationMs };
      local[blob.ref.$link] = d.audio.url;
    }
    const r = await spaceWrite('createRecord', NSID.note, rec);
    C.notes.push({ uri: r.uri, author: me.did, chapter: rec.chapter ?? null, text, createdAt: rec.createdAt, local,
      images: (rec.images || []).map((i) => ({ cid: i.image.ref.$link, alt: i.alt, w: i.aspectRatio.width, h: i.aspectRatio.height })),
      audio: rec.audio ? { cid: rec.audio.blob.ref.$link, durationMs: rec.audio.durationMs } : null,
      reply: rec.reply ? { root: rec.reply.root.uri, parent: rec.reply.parent.uri } : null, quote: rec.quote?.uri || null });
    if (f.dataset.root) replying = null;
    if (rec.chapter) open.add(milestones(C.book).find((m) => rec.chapter >= m.start && rec.chapter <= m.end)?.i);
    drafts.delete(f.dataset.key); try { sessionStorage.removeItem('club:draft:' + f.dataset.key); } catch { /* fine */ }
    drawTalk();
    flash('posted');
  } catch (err) { flash(`couldn't post: ${err.message}`, true); btn.disabled = false; btn.textContent = 'post'; }
});

// ── the host: set a book, optionally from the announcement post ──────────────
let parsed = null;
$('bfrom').addEventListener('click', async () => {
  const m = /profile\/([^/]+)\/post\/([a-z0-9]+)/i.exec($('bpost').value.trim());
  if (!m) { flash('Paste a bsky.app post link.', true); return; }
  try {
    const actor = m[1].startsWith('did:') ? m[1] : (await (await fetch(`https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(m[1])}`)).json()).did;
    const t = await (await fetch(`https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?uri=${encodeURIComponent(`at://${actor}/app.bsky.feed.post/${m[2]}`)}&depth=0&parentHeight=0`)).json();
    const p = t.thread?.post;
    if (!p) throw new Error('post not found');
    const text = p.record?.text || '';
    const card = p.embed?.external || p.embed?.media?.external;
    parsed = parseSchedule(text, p.record?.createdAt, { title: cleanTitle(card?.title), author: authorFrom(text) });
    if (!parsed) { flash('No "Ch N by Mon D" lines in that post.', true); return; }
    $('btitle').value = parsed.title; $('bauthor').value = parsed.author || ''; $('bchapters').value = String(parsed.chapters);
    $('bpreview').innerHTML = `${parsed.chapters} chapters${parsed.chapterLabels ? ` (${esc(parsed.chapterLabels[0])} … ${esc(parsed.chapterLabels.at(-1))})` : ''} · ${parsed.schedule.length} deadlines: ` + parsed.schedule.map((s) => `${esc(chapterName(parsed, s.chapter))} by ${esc(day(s.by))}`).join(', ');
  } catch (err) { flash(`couldn't read that post: ${err.message}`, true); }
});
$('hostform').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isHost() || !(await canPost())) return;
  const title = $('btitle').value.trim(), author = $('bauthor').value.trim(), chapters = parseInt($('bchapters').value, 10);
  if (!title || !(chapters >= 1)) { flash('A book needs a title and a chapter count.', true); return; }
  const rec = { $type: NSID.book, title, chapters, createdAt: new Date().toISOString() };
  if (author) rec.author = author;
  // the post's parts and deadlines ride along unless the chapter count was changed by hand
  if (parsed && parsed.chapters === chapters) { if (parsed.chapterLabels) rec.chapterLabels = parsed.chapterLabels; rec.schedule = parsed.schedule; }
  try { await spaceWrite('createRecord', NSID.book, rec); flash('book set'); $('hostform').open = false; await load(); }
  catch (err) { flash(`couldn't set the book: ${err.message}`, true); }
});

// ── sign in / out ────────────────────────────────────────────────────────────
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'signin') return;
  e.preventDefault();
  const h = $('handle').value.trim().replace(/^@/, '');
  if (h) auth.login(h, { scope: SCOPE });
});
document.addEventListener('click', async (e) => {
  if (e.target.id === 'approve') { await auth.ensureScope(SCOPE); return; }
  if (e.target.id === 'openspace') { await openClubSpace(); return; }
  if (e.target.id === 'retry') { await load(); return; }
  if (e.target.id === 'cardbtn') {
    if (!auth.hasScope(LISTING_SCOPE)) { await auth.ensureScope(`atproto ${LISTING_SCOPE}`); return; }
    try {
      if (e.target.dataset.on === '1') { await auth.pds.deleteRecord(NSID.listing, 'self'); C.listing = null; flash("the link card no longer shows the book"); }
      else {
        if (!confirm(`This publishes the book's title, author, chapter count and deadlines in a public record on your account, so club.mino.mobi's link card can show the schedule. Notes and everyone's progress stay private. Go ahead?`)) return;
        await publishListing(); flash("the club's link card shows the book and schedule (sites that cached the old card may take a while)");
      }
    } catch (err) { flash(`couldn't change the link card: ${err.message}`, true); }
    drawCardBtn();
    return;
  }
  if (e.target.id === 'syncbtn') {
    const need = `atproto ${SPACE_SCOPE} ${MANAGE_SCOPE}`;
    if (!auth.hasScope(need)) { await auth.ensureScope(need); return; }
    try { flash(syncNote(await syncMembers())); } catch (err) { flash(`couldn't update members: ${err.message}`, true); }
    return;
  }
  if (e.target.closest('#mebtn')) { $('menu').classList.toggle('hidden'); return; }
  if (e.target.id === 'signout') { await auth.logout(); me = null; await load(); return; }
  if ($('menu') && !e.target.closest('#menu')) $('menu').classList.add('hidden');
});

auth.onAuthChange((u) => { me = u ? { did: u.did, handle: u.handle } : null; if (C) load(); });
(async () => {
  try { await auth.init(); } catch { /* signed out */ }
  const u = auth.getUser();
  me = u ? { did: u.did, handle: u.handle } : null;
  try { await load(); } catch (e) { $('book').innerHTML = `<span class="quiet">couldn't load the club (${esc(e.message)})</span>`; }
})();
