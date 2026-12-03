// roast/app.js — the page: run a handle, draw the cards, save them as PNGs.
// Decides nothing: the numbers and the words are roast.js, the reads are feed.js.
import { resolveHandle } from '../lib/identity.js';
import { yearOfPosts, likesGiven } from './feed.js';
import { roast, fmt } from './roast.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PALETTE = [
  ['#1d3fd8', '#f6f0e4'], ['#e2190c', '#f6f0e4'],   // card 2 is zero likes: red, after the original ['#111111', '#ff5a3c'], ['#ff6fae', '#1c0710'],
  ['#c6ef3a', '#121208'], ['#ff7b17', '#1a0c00'], ['#5b21b6', '#f6f0e4'], ['#0f6b5c', '#f6f0e4'],
];
const postLink = (uri) => { const [, , did, , rkey] = String(uri).split('/'); return `https://bsky.app/profile/${did}/post/${rkey}`; };
const status = (t, err) => { $('status').textContent = t; $('status').classList.toggle('err', !!err); };

const thisYear = new Date().getFullYear();
for (const y of [thisYear, thisYear - 1, thisYear - 2]) $('year').add(new Option(String(y), String(y)));

let run = null, current = null;

async function go(handle, year) {
  run?.abort(); run = new AbortController(); const { signal } = run;
  $('deck').innerHTML = ''; $('end').classList.add('hidden'); $('run').disabled = true;
  try {
    status('finding them…');
    const id = await resolveHandle(handle);
    const prof = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(id.did)}`, { signal }).then((r) => r.json());
    const shown = prof.handle || id.handle;
    history.replaceState(null, '', `?h=${encodeURIComponent(shown)}${year !== thisYear ? '&y=' + year : ''}`);
    try { localStorage.setItem('roast:last', shown); } catch {}
    const likes = likesGiven(id.pdsUrl, id.did, year, { signal }).catch(() => ({ n: 0, capped: false }));
    const feed = await yearOfPosts(id.did, id.did, year, { signal, onPage: ({ posts, oldest }) =>
      status(`reading ${fmt(posts)} posts… back to ${new Date(oldest).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}`) });
    status('counting the likes you gave…');
    const lg = await likes;
    current = { handle: shown, year, ...roast({ handle: shown, did: id.did, year, posts: feed.posts, reposts: feed.reposts, likesGiven: lg, followers: prof.followersCount || 0 }) };
    draw(current);
    status(`${fmt(feed.posts.length)} posts read${feed.truncated ? ' (stopped at the page limit; the year goes back further)' : ''}. It was worse than we thought.`);
  } catch (e) {
    if (e.name !== 'AbortError') status(String(e.message || e), true);
  } finally { $('run').disabled = false; }
}

function draw({ handle, cards }) {
  $('deck').innerHTML = cards.map((c, i) => {
    const [bg, fg] = PALETTE[i % PALETTE.length];
    const k = Math.min(c.post ? 22 : 36, 150 / Math.max(1, c.big.length));
    return `<article class="card" style="--c-bg:${bg};--c-fg:${fg};--k:${k.toFixed(1)}" data-i="${i}">
      <header><span class="mark">b</span><span>${esc(handle)}</span></header>
      <div class="tools"><button type="button" data-act="copy">copy</button><button type="button" data-act="save">save</button></div>
      <h2>${esc(c.title)}</h2>
      <div class="big">${esc(c.big)}</div>
      ${c.post ? `<blockquote><a href="${postLink(c.post.uri)}" target="_blank" rel="noopener">“${esc(c.post.text)}”</a></blockquote>` : ''}
      <p>${esc(c.caption)}</p>
    </article>`;
  }).join('');
  $('end').classList.remove('hidden');
}

// ── the PNG: the same card, drawn by hand, 1500×900 ─────────────────────────
function wrap(ctx, text, width, maxLines) {
  const words = String(text).split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > width && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
  return lines;
}

async function renderPng(i) {
  await Promise.all(['400 200px Anton', '800 40px Archivo', '500 40px Archivo'].map((f) => document.fonts.load(f)));
  const c = current.cards[i], [bg, fg] = PALETTE[i % PALETTE.length];
  const W = 1500, H = 900, P = 72, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.textBaseline = 'top';
  x.font = '400 46px Anton'; x.fillText('b', P, P - 4);
  x.font = '800 44px Archivo'; x.fillText(current.handle, P + 52, P);
  x.font = '800 74px Archivo';
  const title = wrap(x, c.title, W - 2 * P, 2);
  let y = P + 78;
  for (const l of title) { x.fillText(l, P, y); y += 80; }
  // bottom-up: footer, caption, quote; the number takes what is left
  x.font = '500 30px Archivo'; x.globalAlpha = .7; x.fillText('b.mino.mobi/roast', P, H - P + 10 - 30); x.globalAlpha = 1;
  x.font = '500 50px Archivo';
  const cap = wrap(x, c.caption, W - 2 * P - 80, 3);
  let bottom = H - P - 40 - cap.length * 62;
  cap.forEach((l, j) => x.fillText(l, P, bottom + j * 62));
  if (c.post) {
    x.font = '500 34px Archivo';
    const q = wrap(x, `“${c.post.text}”`, W - 2 * P - 60, 2);
    bottom -= q.length * 44 + 26;
    x.fillRect(P, bottom - 4, 8, q.length * 44);
    q.forEach((l, j) => x.fillText(l, P + 30, bottom + j * 44));
  }
  const room = bottom - y - 30;
  let size = Math.min(room / 0.86, 440);
  x.font = `400 ${size}px Anton`;
  const wid = x.measureText(c.big).width;
  if (wid > W - 2 * P) { size *= (W - 2 * P) / wid; x.font = `400 ${size}px Anton`; }
  x.textBaseline = 'alphabetic';
  x.fillText(c.big, P - size * 0.02, y + 10 + size * 0.86);
  return new Promise((res) => cv.toBlob(res, 'image/png'));
}

const fileName = (i) => `roast-${current.handle}-${current.year}-${current.cards[i].key}.png`;
async function save(i) {
  const blob = await renderPng(i), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = fileName(i); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function copy(i, btn) {
  // the ClipboardItem wraps the PROMISE: Safari drops the gesture if we await first
  navigator.clipboard.write([new ClipboardItem({ 'image/png': renderPng(i) })])
    .then(() => { btn.textContent = 'copied'; setTimeout(() => (btn.textContent = 'copy'), 1500); })
    .catch(() => save(i));
}

$('deck').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const i = Number(b.closest('.card').dataset.i);
  if (b.dataset.act === 'save') save(i); else copy(i, b);
});
$('saveall').onclick = async () => { for (let i = 0; i < current.cards.length; i++) { await save(i); await new Promise((r) => setTimeout(r, 250)); } };
$('copylink').onclick = () => navigator.clipboard.writeText(location.href).then(() => { $('copylink').textContent = 'Copied'; setTimeout(() => ($('copylink').textContent = 'Copy link'), 1500); });
$('go').onsubmit = (e) => { e.preventDefault(); const h = $('handle').value.trim(); if (h) go(h, Number($('year').value)); };

const q = new URLSearchParams(location.search);
const y = Number(q.get('y')); if (y && [...$('year').options].some((o) => o.value === String(y))) $('year').value = String(y);
let last = ''; try { last = localStorage.getItem('roast:last') || ''; } catch {}
$('handle').value = q.get('h') || last;
if (q.get('h')) go(q.get('h'), Number($('year').value));
