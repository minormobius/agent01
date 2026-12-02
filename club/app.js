// club/app.js — club.mino.mobi. Reads the assembled club from /api/club and
// posts through the shared sign-in into the reader's own repo:
//   the host sets the book (com.minomobi.club.book), optionally from the club's
//     announcement post (parts + "Ch N by Mon D" deadlines);
//   members mark where they are (com.minomobi.club.progress, rkey = the book's:
//     one record per member per book, each change overwrites it);
//   members write notes (com.minomobi.club.note) into a milestone's discussion.
// A milestone's discussion opens once you have read through its last chapter.
import { AuthClient } from './auth.js';
import { attachHandleTypeahead } from './typeahead.js';
import { NSID, SCOPE, rkeyOf, chapterName, rangeName, schedulePoint, milestones, discussion, expectedChapter, parseSchedule, cleanTitle, authorFrom } from './club.js';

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

async function load(fresh = false) {
  const r = await fetch('/api/club' + (fresh ? '?fresh=1' : ''));
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  C = d;
  if (me) me.avatar = member(me.did)?.avatar || me.avatar;
  const p = me && C.progress.find((x) => x.did === me.did);
  if (p) mine = p.chapter;
  else { try { mine = parseInt(localStorage.getItem(LOCAL + ':' + (C.book?.rkey || '')) || '0', 10) || 0; } catch { mine = 0; } }
  draw();
}

function draw() {
  $('clubname').textContent = C.club.name;
  drawAccount();
  $('members').textContent = `${C.members.length} member${C.members.length === 1 ? '' : 's'}`;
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
function noteHtml(n) {
  const m = member(n.author);
  return `<div class="note"><div class="meta">${m?.avatar ? `<img src="${esc(thumb(m.avatar))}" alt="">` : ''}<b>${esc(name(n.author))}</b><span>${esc(new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }))}</span>
    ${me && n.author === me.did ? `<button class="del" data-uri="${esc(n.uri)}">delete</button>` : ''}</div><p>${esc(n.text)}</p></div>`;
}
const addHtml = (key, label) => (isMember() ? `<form class="add" data-ch="${key}"><textarea maxlength="3000" placeholder="${esc(label)}"></textarea><button>post</button></form>` : '');

function drawTalk() {
  const B = C.book, D = discussion(B, C.notes, mine, me?.did);
  const { next } = schedulePoint(B.schedule, today());
  const parts = [`<h2>discussion</h2>`, `<section class="ms" data-k="general"><header><span class="n">General</span><span class="d">not tied to a chapter</span></header><div class="body">${D.general.map(noteHtml).join('')}${addHtml('', 'anything not tied to a chapter…')}</div></section>`];
  for (const s of D.sections) {
    const current = next && s.by === next.by;
    const show = s.open && (open.has(s.i) || current || s.notes.length);
    const due = s.by ? `due ${day(s.by, true)}` : 'unscheduled';
    if (!s.open) {
      const mineIn = s.notes.length ? `<div class="body">${s.notes.map(noteHtml).join('')}</div>` : '';
      parts.push(`<section class="ms locked${current ? ' current' : ''}"><header><span class="n">${esc(s.name)}</span><span class="d">${esc(due)}</span></header><div class="lockmsg">🔒 ${s.locked ? `${s.locked} note${s.locked > 1 ? 's' : ''} · ` : ''}opens when you've read through ${esc(chapterName(B, s.end))}</div>${mineIn}</section>`);
      continue;
    }
    parts.push(`<section class="ms${current ? ' current' : ''}" data-k="${s.i}"><header data-toggle="${s.i}"><span class="n">${esc(s.name)}</span><span class="d">${esc(due)} · ${s.notes.length} note${s.notes.length === 1 ? '' : 's'}</span></header>${show ? `<div class="body">${s.notes.map(noteHtml).join('') || '<p class="quiet">No notes yet.</p>'}${addHtml(s.end, `on ${s.name}…`)}</div>` : ''}</section>`);
  }
  $('talk').innerHTML = parts.join('');
}

// ── posting ──────────────────────────────────────────────────────────────────
function flash(text, err = false) { $('flash').textContent = text; $('flash').className = err ? 'flash err' : 'flash'; clearTimeout(flash.t); flash.t = setTimeout(() => { $('flash').textContent = ''; }, 4000); }
async function canPost() {
  if (!me) { flash('Sign in first.', true); return false; }
  if (!auth.hasScope(SCOPE)) { await auth.ensureScope(SCOPE); return false; }   // re-consent, then back here
  return true;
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
      await auth.pds.putRecord(NSID.progress, C.book.rkey, { $type: NSID.progress, book: C.book.uri, chapter: mine, updatedAt: new Date().toISOString() });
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
  const b = e.target.closest('.del');
  if (!b || !(await canPost())) return;
  if (!confirm('Delete this note from your repo?')) return;
  try {
    await auth.pds.deleteRecord(NSID.note, rkeyOf(b.dataset.uri));
    C.notes = C.notes.filter((n) => n.uri !== b.dataset.uri);
    drawTalk();
  } catch (err) { flash(`couldn't delete: ${err.message}`, true); }
});
$('talk').addEventListener('submit', async (e) => {
  const f = e.target.closest('.add');
  if (!f) return;
  e.preventDefault();
  const text = f.querySelector('textarea').value.trim();
  if (!text || !(await canPost())) return;
  const rec = { $type: NSID.note, book: C.book.uri, text, createdAt: new Date().toISOString() };
  if (f.dataset.ch) rec.chapter = parseInt(f.dataset.ch, 10);
  f.querySelector('button').disabled = true;
  try {
    const r = await auth.pds.createRecord(NSID.note, rec);
    C.notes.push({ uri: r.uri, author: me.did, chapter: rec.chapter ?? null, text, createdAt: rec.createdAt });
    if (rec.chapter) open.add(milestones(C.book).find((m) => rec.chapter >= m.start && rec.chapter <= m.end)?.i);
    drawTalk();
    flash('posted');
  } catch (err) { flash(`couldn't post: ${err.message}`, true); f.querySelector('button').disabled = false; }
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
  try { await auth.pds.createRecord(NSID.book, rec); flash('book set'); $('hostform').open = false; await load(true); }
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
