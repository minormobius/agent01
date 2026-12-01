// club/app.js — club.mino.mobi. Draws the roster (live, from /api/roster) and
// the reading view. Until Spaces reach beta the reading view runs on the sample
// book in sample.js and remembers your chapter in this browser only.
import { gate, standings } from './club.js';
import { SAMPLE_BOOK, SAMPLE_NOTES, SAMPLE_PROGRESS } from './sample.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATE = { key: 'they need the new key', server: 'their server needs an update', ready: 'ready', unknown: 'could not check' };

// ── roster ───────────────────────────────────────────────────────────────────
async function loadRoster() {
  try {
    const r = await fetch('/api/roster');
    const d = await r.json();
    if (d.error) throw new Error(d.error);
    $('clubname').textContent = d.club.name;
    if (d.club.description) $('clubdesc').textContent = d.club.description;
    $('rsum').textContent = `${d.ready} of ${d.members.length} ready for Spaces`;
    $('roster').innerHTML = d.members.map((m) => `
      <li class="m ${esc(m.state)}" title="${esc(m.why)}${m.host ? ' · ' + esc(m.host) : ''}">
        ${m.avatar ? `<img src="${esc(m.avatar.replace('/avatar/', '/avatar_thumbnail/'))}" alt="">` : '<img alt="">'}
        <span class="who"><a href="https://bsky.app/profile/${esc(m.did)}" target="_blank" rel="noopener">${esc(m.displayName || m.handle || m.did)}</a>${m.owner ? ' <small>host</small>' : ''}</span>
        <span class="st">${esc(STATE[m.state] || m.state)}</span>
      </li>`).join('');
    $('checked').textContent = `checked ${new Date(d.checkedAt).toLocaleString()}`;
  } catch (e) {
    $('rsum').textContent = `couldn't load the roster (${e.message})`;
  }
}

// ── reading view (sample until Spaces) ───────────────────────────────────────
const KEY = 'club:sample:chapter';
let mine = 0;
try { mine = Math.max(0, Math.min(SAMPLE_BOOK.chapters, parseInt(localStorage.getItem(KEY) || '0', 10) || 0)); } catch { /* private window: start at 0 */ }

function drawBook() {
  $('book').innerHTML = `<div class="title">${esc(SAMPLE_BOOK.title)}</div><div class="by">${esc(SAMPLE_BOOK.author)} · ${SAMPLE_BOOK.chapters} chapters</div>`;
  $('ch').max = String(SAMPLE_BOOK.chapters);
  $('ch').value = String(mine);
  drawReading();
}
function drawReading() {
  $('chv').textContent = mine === 0 ? 'not started' : mine >= SAMPLE_BOOK.chapters ? 'finished' : `chapter ${mine}`;
  const g = gate(SAMPLE_NOTES, mine);
  $('notes').innerHTML = g.shown.map((n) => `
    <article class="note"><div class="meta"><b>${esc(n.name)}</b> · ${n.chapter == null ? 'general' : 'chapter ' + n.chapter}</div><p>${esc(n.text)}</p></article>`).join('')
    || '<p class="quiet">Nothing yet for where you are.</p>';
  $('hidden').innerHTML = g.hiddenTotal
    ? `<span class="lock">🔒</span> ${g.hiddenTotal} note${g.hiddenTotal > 1 ? 's' : ''} from further on, hidden until you get there: ${g.hidden.map((h) => `ch. ${h.chapter}${h.count > 1 ? ' ×' + h.count : ''}`).join(', ')}`
    : mine >= SAMPLE_BOOK.chapters ? 'You have finished. Every note is open.' : '';
  const s = standings([...SAMPLE_PROGRESS, { author: 'me', name: 'you', chapter: mine }], SAMPLE_BOOK.chapters);
  $('standings').innerHTML = s.rows.map((r) => `<li${r.author === 'me' ? ' class="me"' : ''}><span class="n">${esc(r.name)}</span><span class="bar"><i style="width:${(100 * r.chapter / SAMPLE_BOOK.chapters).toFixed(1)}%"></i></span><span class="c">${r.chapter}/${SAMPLE_BOOK.chapters}</span></li>`).join('');
}
$('ch').addEventListener('input', () => {
  mine = parseInt($('ch').value, 10) || 0;
  try { localStorage.setItem(KEY, String(mine)); } catch { /* fine */ }
  drawReading();
});

drawBook();
loadRoster();
