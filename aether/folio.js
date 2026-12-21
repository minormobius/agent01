import { icon } from './icons.js';
import { chime, sound } from './sound.js';

const dialog = document.querySelector('#folio');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const pad = (n) => String(n).padStart(2, '0');

export function createFolio({
  esc,
  url,
  avatar,
  rich,
  stamp,
  actions,
  more,
  changed,
  media,
  followPost,
}) {
  let epoch,
    deck,
    visions,
    playing = false,
    elapsed = 0,
    tick,
    turning = false,
    last,
    interval;
  const item = () => (dialog.open ? deck?.posts[deck.index] : null);
  const control = (cmd, glyph, text) =>
    `<button type="button" data-turn="${cmd}" title="${text}" aria-label="${text}">${icon(glyph)}</button>`;
  function show(d, cinema, play = cinema && !reduce.matches) {
    epoch = performance.now();
    deck = d;
    visions = cinema;
    playing = play;
    dialog.className = cinema ? 'visions' : 'manuscript';
    dialog.innerHTML = `<div class="volume">
      <div class="folio-title">
        <div class="edition-label">
          <button data-action="${cinema ? 'mutuals' : 'switch'}">${icon(cinema ? 'flask' : 'book')}<span id="edition"></span>${icon('down')}</button>
          <span data-station hidden></span>
        </div>
        <button data-turn="sound" aria-label="Toggle sound">${document.querySelector('#sound').innerHTML}</button>
        <button type="button" data-turn="close" aria-label="Exit to the hall" title="Exit to the hall">${icon('x')} Exit</button>
      </div>
      <div id="leaves"></div>
      <div class="folio-nav">
        ${control('prev', 'back', 'Previous post')}
        <button id="play" data-turn="play"></button>
        ${control('next', 'next', 'Next post')}
      </div>
      <div class="progress"><b></b></div></div>`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTo(0, 0);
    draw();
    clearInterval(tick);
    last = performance.now();
    tick = setInterval(clock, 70);
  }
  function playLabel() {
    const b = dialog.querySelector('#play');
    if (!b) return;
    b.innerHTML =
      icon(playing ? 'pause' : 'play') + (playing ? 'Pause' : visions ? 'Play visions' : 'Auto-turn');
    b.setAttribute('aria-pressed', String(playing));
    dialog.classList.toggle('running', playing);
  }
  function pause() {
    if (playing) {
      playing = false;
      playLabel();
    }
  }
  function draw() {
    const p = item();
    if (!dialog.open) return;
    followPost();
    elapsed = 0;
    last = performance.now();
    dialog.querySelector('.progress b').style.transform = 'scaleX(0)';
    const label = dialog.querySelector('#edition');
    label.textContent = visions ? deck.label : 'The Archive · ' + deck.label;
    label.parentElement.title = label.textContent;
    const target = dialog.querySelector('#leaves');
    playLabel();
    if (!p) {
      target.innerHTML =
        '<p class="no-pages">The manuscript is waiting for posts. Choose a feed above.</p>';
      return;
    }
    const a = p.author,
      im = (p.embed?.media || p.embed)?.images?.[0];
    const name = a.displayName || a.handle;
    const visual = media(p, 'art');
    const notes = media(p, 'notes');
    const context = p.context
      ? `<div class="response-to">Replying to <b>@${esc(p.context.author)}</b> · ${esc(p.context.text || 'Attachment')}</div>`
      : '';
    const body = context + `<div class="inscription" dir="auto">${rich(p.record)}</div>`;
    const credit = `<button class="scribe" data-action="author">${avatar(a)}<span><strong>${esc(name)}</strong><small>@${esc(a.handle)} · ${stamp(p)}</small></span></button>`;
    const caption = `<div class="colophon"><span>✦</span> ${pad(deck.index + 1)} / ${pad(deck.posts.length)} <span>✦</span></div>`;
    const act = `<div class="folio-actions">${actions(p)}<button data-action="comment">${icon('reply')}Comment</button></div>`;

    if (visions) {
      const satellites = deck.posts.filter((q) => q.author.did !== a.did);
      const seen = new Set();
      const orbit = satellites
        .filter((q) => !seen.has(q.author.did) && seen.add(q.author.did))
        .slice(0, 7)
        .map(
          (q, i) =>
            `<button class="satellite" style="--i:${i}" data-turn="jump" data-index="${deck.posts.indexOf(q)}" aria-label="Show ${esc(q.author.handle)}">${avatar(q.author)}</button>`,
        )
        .join('');
      target.innerHTML = `<div class="prism" style="--tone:${(deck.index * 63) % 360}deg"></div>
        <div class="orbit" style="--delay:-${(performance.now() - epoch) / 1000}s">${orbit}</div><article class="vision ${im ? 'photo-vision' : ''}">
        ${im ? `<img class="vision-photo" alt="${esc(im.alt)}" src="${url(im.fullsize || im.thumb)}">` : a.avatar ? `<img class="apparition" alt="" src="${url(a.avatar)}">` : ''}
        <div class="vision-copy">${caption}${credit}<div class="story">${body}${im ? notes : visual + notes}</div>${act}</div></article>`;
    } else {
      const artwork = visual
        ? `<div class="miniature">${visual}</div>`
        : `<div class="illuminated">${avatar(a)}</div>`;
      target.innerHTML = `<article class="codex">
      <div class="leaf verso"><div class="folio-art">${caption}${artwork}
      <div class="rubric">${esc(name)}</div></div></div>
      <div class="leaf recto"><div class="folio-text"><div class="mobile-number">${caption}</div>${credit}<div class="story">${body}${visual ? '<div class="small-art">' + visual + '</div>' : ''}${notes}</div>${act}</div></div>
      </article>`;
    }
    const story = dialog.querySelector('.story');
    // Include quoted text when timing the automatic page turns.
    const characters = story.textContent.trim().length;
    interval = visions ? Math.max(6600, characters * 42) : Math.max(9800, 4800 + characters * 47);
    story.onwheel = story.ontouchstart = pause;
    if (!reduce.matches) {
      target.firstElementChild?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 460 });
      if (!visions)
        target.querySelector('.recto').animate(
          [
            { transform: 'perspective(1000px) rotateY(-58deg)', filter: 'brightness(.72)' },
            { transform: 'perspective(1000px) rotateY(0)', filter: 'brightness(1)' },
          ],
          { duration: 545, easing: 'ease-out' },
        );
    }
    const next = deck.posts[deck.index + 1]?.embed?.images?.[0];
    if (next) new Image().src = next.thumb;
  }
  async function flip(dir, idx) {
    if (turning || !item()) return;
    const d = deck;
    turning = true;
    try {
      if (dir === 1 && d.index === d.posts.length - 1 && d.sources?.length) await more(d);
      if (!dialog.open || deck !== d) return;
      d.index = idx ?? (d.index + dir + d.posts.length) % d.posts.length;
      draw();
      changed(d);
      chime(visions ? 'room' : 'page');
      if (d.sources?.length && d.index === d.posts.length - 3) more(d);
    } finally {
      turning = false;
    }
  }
  function clock() {
    const now = performance.now(),
      dt = now - last;
    last = now;
    if (
      !playing ||
      !item() ||
      document.hidden ||
      document.querySelector('#popup[open],#viewer[open]') ||
      turning
    )
      return;
    elapsed += Math.min(500, dt);
    const progress = Math.min(elapsed / interval, 1);
    const story = dialog.querySelector('.story');
    if (story)
      story.scrollTop = Math.max(
        0,
        (story.scrollHeight - story.clientHeight) * Math.min(1, (progress - 0.18) / 0.67),
      );
    dialog.querySelector('.progress b').style.transform = 'scaleX(' + progress + ')';
    if (progress === 1) flip(1);
  }
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('[data-turn]');
    if (!b) {
      if (e.target.closest('button,a')) pause();
      return;
    }
    switch (b.dataset.turn) {
      case 'sound':
        sound();
        return;
      case 'prev':
        return flip(-1);
      case 'next':
        return flip(1);
      case 'jump':
        return flip(0, Number(b.dataset.index));
      case 'play':
        playing = !playing;
        playLabel();
        return;
      case 'close':
        dialog.close();
        return;
    }
  });
  let finger;
  dialog.addEventListener(
    'touchstart',
    (e) =>
      (finger =
        e.touches.length !== 1 || e.target.closest('.cinema,.folio-title,.folio-nav')
          ? null
          : e.touches[0]),
    { passive: true },
  );
  dialog.addEventListener('touchcancel', () => {
    finger = null;
  });
  dialog.addEventListener('touchend', (e) => {
    if (!finger) return;
    const dx = finger.clientX - e.changedTouches[0].clientX,
      dy = finger.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.6) flip(Math.sign(dx));
    finger = null;
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.target.closest('video')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      flip(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) {
      clearInterval(tick);
      playing = false;
      dialog.innerHTML = '';
      followPost();
    }
  });
  return {
    show,
    item,
    bookmark() {
      if (!dialog.open) return null;
      const restoreDeck = deck,
        cinema = visions,
        offset = dialog.querySelector('.story')?.scrollTop || 0;
      return () => {
        show(restoreDeck, cinema, false);
        const story = dialog.querySelector('.story');
        if (story) story.scrollTop = offset;
      };
    },
    pause,
    refresh(d) {
      if (dialog.open && deck === d) draw();
    },
    close: () => dialog.close(),
    get open() {
      return dialog.open;
    },
  };
}
