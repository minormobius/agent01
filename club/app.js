// club/app.js — club.mino.mobi. Reads the assembled club from /api/club and
// posts through the shared sign-in into the reader's own repo:
//   the host sets the book (com.minomobi.club.book),
//   members move their chapter (com.minomobi.club.progress, rkey = the book's)
//   and write notes (com.minomobi.club.note).
// Notes past your chapter are counted, not shown (club.js `gate`).
import { AuthClient } from './auth.js';
import { NSID, SCOPE, gate, standings, rkeyOf } from './club.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const auth = new AuthClient();
let C = null;            // the club, from /api/club
let me = null;           // { did, handle } when signed in
let mine = 0;            // my chapter
const LOCAL = 'club:chapter';

const name = (did) => { const m = C?.members.find((x) => x.did === did); return m ? (m.displayName || m.handle || did) : did; };
const isMember = () => !!(me && C?.members.some((m) => m.did === me.did));
const isHost = () => !!(me && C && me.did === C.club.host);

async function load(fresh = false) {
  const r = await fetch('/api/club' + (fresh ? '?fresh=1' : ''));
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  C = d;
  const p = me && C.progress.find((x) => x.did === me.did);
  if (p) mine = p.chapter;
  else { try { mine = parseInt(localStorage.getItem(LOCAL + ':' + (C.book?.rkey || '')) || '0', 10) || 0; } catch { mine = 0; } }
  draw();
}

function draw() {
  $('clubname').textContent = C.club.name;
  $('clubdesc').textContent = C.club.description || 'a book club on Bluesky';
  drawAccount();
  $('members').innerHTML = C.members.map((m) => `<a href="https://bsky.app/profile/${esc(m.did)}" target="_blank" rel="noopener" title="${esc(m.handle || m.did)}">${m.avatar ? `<img src="${esc(m.avatar.replace('/avatar/', '/avatar_thumbnail/'))}" alt="">` : '<img alt="">'}<span>${esc(m.displayName || m.handle || m.did)}</span>${m.host ? '<small>host</small>' : ''}</a>`).join('');
  const B = C.book;
  $('hostform').classList.toggle('hidden', !isHost());
  $('hostform').open = isHost() && !B;
  if (!B) {
    $('book').innerHTML = `<p class="quiet">No book yet. ${isHost() ? 'Set one below.' : 'The host picks the first one.'}</p>`;
    for (const id of ['reading', 'standingsH', 'standings', 'notesH', 'compose', 'notes', 'hidden']) $(id).classList.add('hidden');
    return;
  }
  for (const id of ['reading', 'standingsH', 'standings', 'notesH', 'notes', 'hidden']) $(id).classList.remove('hidden');
  $('book').innerHTML = `<div class="title">${esc(B.title)}</div><div class="by">${B.author ? esc(B.author) + ' · ' : ''}${B.chapters} chapters</div>`;
  $('ch').max = String(B.chapters);
  $('ch').value = String(mine);
  $('compose').classList.toggle('hidden', !isMember());
  $('nch').innerHTML = `<option value="">general</option>` + Array.from({ length: B.chapters }, (_, i) => `<option value="${i + 1}">chapter ${i + 1}</option>`).join('');
  $('nch').value = mine > 0 ? String(Math.min(mine, B.chapters)) : '';
  drawReading();
}

function drawAccount() {
  if (!me) { $('acct').innerHTML = `<form id="signin"><input id="handle" placeholder="your.handle" autocomplete="username" spellcheck="false" autocapitalize="off"><button>sign in to post</button></form>`; return; }
  const note = !isMember() ? `<span class="warn">You're not on the club's list, so you can read but not post.</span>` : '';
  $('acct').innerHTML = `<span>signed in as <b>@${esc(me.handle)}</b></span> <button class="ghost" id="signout">sign out</button> ${note}`;
}

function drawReading() {
  const B = C.book;
  $('chv').textContent = mine === 0 ? 'not started' : mine >= B.chapters ? 'finished' : `chapter ${mine}`;
  const g = gate(C.notes, mine, me?.did);
  $('notes').innerHTML = g.shown.map((n) => `
    <article class="note"><div class="meta"><b>${esc(name(n.author))}</b> · ${n.chapter == null ? 'general' : 'chapter ' + n.chapter} · ${new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
      ${me && n.author === me.did ? `<button class="del" data-uri="${esc(n.uri)}" title="delete this note">delete</button>` : ''}</div><p>${esc(n.text)}</p></article>`).join('')
    || '<p class="quiet">Nothing yet for where you are.</p>';
  $('hidden').innerHTML = g.hiddenTotal
    ? `🔒 ${g.hiddenTotal} note${g.hiddenTotal > 1 ? 's' : ''} from further on, hidden until you get there: ${g.hidden.map((h) => `ch. ${h.chapter}${h.count > 1 ? ' ×' + h.count : ''}`).join(', ')}`
    : mine >= B.chapters && C.notes.length ? 'You have finished. Every note is open.' : '';
  const rows = C.progress.filter((p) => !me || p.did !== me.did).map((p) => ({ author: p.did, name: name(p.did), chapter: p.chapter }));
  rows.push({ author: 'me', name: me ? 'you' : 'you (not saved)', chapter: mine });
  const s = standings(rows, B.chapters);
  $('standings').innerHTML = s.rows.map((r) => `<li${r.author === 'me' ? ' class="me"' : ''}><span class="n">${esc(r.name)}</span><span class="bar"><i style="width:${(100 * r.chapter / B.chapters).toFixed(1)}%"></i></span><span class="c">${r.chapter}/${B.chapters}</span></li>`).join('');
}

// ── posting ──────────────────────────────────────────────────────────────────
function flash(text, err = false) { $('flash').textContent = text; $('flash').className = err ? 'flash err' : 'flash'; clearTimeout(flash.t); flash.t = setTimeout(() => { $('flash').textContent = ''; }, 4000); }
async function canPost() {
  if (!me) { flash('Sign in first.', true); return false; }
  if (!auth.hasScope(SCOPE)) { await auth.ensureScope(SCOPE); return false; }   // re-consent, then back here
  return true;
}

let saveT = null;
$('ch').addEventListener('input', () => {
  mine = parseInt($('ch').value, 10) || 0;
  drawReading();
  try { localStorage.setItem(LOCAL + ':' + C.book.rkey, String(mine)); } catch { /* fine */ }
  if (!isMember()) return;
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    if (!(await canPost())) return;
    try {
      await auth.pds.putRecord(NSID.progress, C.book.rkey, { $type: NSID.progress, book: C.book.uri, chapter: mine, updatedAt: new Date().toISOString() });
      const p = C.progress.find((x) => x.did === me.did);
      if (p) p.chapter = mine; else C.progress.push({ did: me.did, chapter: mine });
      flash(`saved: ${$('chv').textContent}`);
    } catch (e) { flash(`couldn't save your chapter: ${e.message}`, true); }
  }, 700);
});

$('compose').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = $('ntext').value.trim();
  if (!text || !(await canPost())) return;
  const rec = { $type: NSID.note, book: C.book.uri, text, createdAt: new Date().toISOString() };
  if ($('nch').value) rec.chapter = parseInt($('nch').value, 10);
  $('npost').disabled = true;
  try {
    const r = await auth.pds.createRecord(NSID.note, rec);
    C.notes.push({ uri: r.uri, author: me.did, chapter: rec.chapter ?? null, text, createdAt: rec.createdAt });
    $('ntext').value = '';
    drawReading();
    flash('posted');
  } catch (err) { flash(`couldn't post: ${err.message}`, true); }
  finally { $('npost').disabled = false; }
});

$('notes').addEventListener('click', async (e) => {
  const b = e.target.closest('.del');
  if (!b || !(await canPost())) return;
  if (!confirm('Delete this note from your repo?')) return;
  try {
    await auth.pds.deleteRecord(NSID.note, rkeyOf(b.dataset.uri));
    C.notes = C.notes.filter((n) => n.uri !== b.dataset.uri);
    drawReading();
  } catch (err) { flash(`couldn't delete: ${err.message}`, true); }
});

$('hostform').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isHost() || !(await canPost())) return;
  const title = $('btitle').value.trim(), author = $('bauthor').value.trim(), chapters = parseInt($('bchapters').value, 10);
  if (!title || !(chapters >= 1)) { flash('A book needs a title and a chapter count.', true); return; }
  const rec = { $type: NSID.book, title, chapters, createdAt: new Date().toISOString() };
  if (author) rec.author = author;
  try { await auth.pds.createRecord(NSID.book, rec); flash('book set'); await load(true); }
  catch (err) { flash(`couldn't set the book: ${err.message}`, true); }
});

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'signin') return;
  e.preventDefault();
  const h = $('handle').value.trim().replace(/^@/, '');
  if (h) auth.login(h, { scope: SCOPE });
});
document.addEventListener('click', async (e) => { if (e.target.id === 'signout') { await auth.logout(); me = null; await load(); } });

auth.onAuthChange((u) => { me = u ? { did: u.did, handle: u.handle } : null; if (C) load(); });
(async () => {
  try { await auth.init(); } catch { /* signed out */ }
  const u = auth.getUser();
  me = u ? { did: u.did, handle: u.handle } : null;
  try { await load(); } catch (e) { $('book').innerHTML = `<p class="quiet">couldn't load the club (${esc(e.message)})</p>`; }
})();
