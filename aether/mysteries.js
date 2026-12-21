import * as walk from './walk.js';
import { chime } from './sound.js';
import { icon } from './icons.js';
import { vantage, bearings, headline } from './edition.js';

const $ = (s) => document.querySelector(s);
const pane = $('#mysteries'),
  finder = $('#finder');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const roman = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const games = {
  plate: ['The Missing Perspective', 'Great Hall', 'Align a glass plate with the press.', 'hall'],
  delve: ['The Delvers', 'Archive', 'Trace a conversation back to its first words.', 'archive'],
  night: ['Night Shift', 'Observatory', 'Match a headline to one of six photographs.', 'observatory'],
};
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const b = (op, label, cl = '', attrs = '') =>
  `<button data-do="${op}" class="${cl}" ${attrs}>${label}</button>`;
const link = (url, label) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${icon('link')}</a>`;
const issueLink = (day, label = 'Read Bisk') => link('https://bisk.mino.mobi/#' + day, label);
const date = (day) =>
  new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
const btn = (k, label, attrs = '') => b(k, label, 'gilt', attrs);
const close = b('exit', icon('x') + ' Exit', 'exit-m');
const back = b('index', icon('back') + ' Bisk');
const keyName = 'aether.press.key';
let key = localStorage.getItem(keyName);
if (!/^[a-f0-9-]{36}$/.test(key)) {
  key =
    crypto.randomUUID?.() ??
    Array.from(crypto.getRandomValues(new Uint8Array(18)), (n) => n.toString(16).padStart(2, '0')).join(
      '',
    );
  localStorage.setItem(keyName, key);
}
let paper,
  route,
  epoch = 0,
  unmount,
  delveGate,
  mode,
  selected = -1,
  hint,
  previous,
  lowerFlat;
const current = () => paper.date;
const count = () => Object.values(paper.totals).filter(Boolean).length;
const top = (title, subtitle = '', left = back) =>
  `<div class="case-top">${left}<div><h2>${title}</h2><small>${esc(subtitle)}</small></div>${close}</div>`;
const frame = (p) =>
  `<p class="quotation-m" dir="auto">${esc(p.text)}</p><small>${link(p.url, '@' + esc(p.handle))}</small>`;
const done = (game) => (paper.seals[game] ? '✦ Solved' : 'Play ' + icon('next'));
const crest = icon('seal');
const atSeal = (k) =>
  `<span class="stamp ${paper.totals[k] ? 'set' : ''}" title="${games[k][0]}">${paper.totals[k] ? crest : roman[Object.keys(games).indexOf(k)]}</span>`;

async function request(op = 'view', data = {}) {
  const res = await fetch('/api/press', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key, day: paper?.date, op, ...data }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.headers.get('content-type')?.includes('application/json'))
    throw Error('The press is offline. Try again in a moment.');
  const next = await res.json();
  if (!res.ok) throw Error(next.error || 'The press is resting.');
  return next;
}
function sync(next) {
  paper = next;
  lastCheck = Date.now();
  walk.printIssue(paper);
  $('#bisk').classList.toggle('inked', count() === 3);
}
// A new seal should reach walkers who never opened the broadsheet.
// Avoid rerendering an active puzzle or a half-written clue.
let lastCheck = 0;
export async function checkPress() {
  if (
    document.hidden ||
    pane.open ||
    !finder.hidden ||
    !walk.walking() ||
    Date.now() - lastCheck < 45000
  )
    return;
  const token = epoch;
  lastCheck = Date.now();
  try {
    const next = await request();
    if (epoch === token && !pane.open && finder.hidden) sync(next);
  } catch {
    /* A walk remains available while the press is offline. */
  }
}
setInterval(checkPress, 45000);
function reset() {
  unmount?.();
  unmount = null;
  delveGate = null;
}
function show(kind, html) {
  reset();
  pane.className = kind;
  pane.innerHTML = html + '<p role="status" id="press-error" hidden></p>';
  if (!pane.open) pane.showModal();
  pane.scrollTop = 0;
  pane.querySelector('.exit-m')?.focus({ preventScroll: true });
}
function leave() {
  epoch++;
  reset();
  endPlate();
  pane.close();
  pane.replaceChildren();
}
function trouble(e) {
  const error = $('#press-error');
  if (!error || !pane.open) return;
  error.hidden = false;
  error.textContent =
    e.name === 'TimeoutError' ? 'The press took too long. Please try again.' : e.message;
}
function wait() {
  show(
    'waiting',
    `${top('Bisk', 'Daily mysteries', '<span></span>')}<div class="typeset">${crest}<p>Gathering the edition…</p></div>`,
  );
}
export function installMysteries(travel) {
  route = travel;
  $('#relic').onclick = () => openMystery(['delve', 'plate', 'night'][walk.zone()]);
}
export async function openMystery(game) {
  const token = ++epoch;
  pane.removeAttribute('aria-busy');
  wait();
  try {
    const next = await request();
    if (token !== epoch) return;
    sync(next);
    if (Object.hasOwn(games, game)) launch(game);
    else index();
  } catch (e) {
    if (token !== epoch) return;
    show(
      'waiting',
      `${top('Bisk', 'Daily mysteries', '<span></span>')}<div class="typeset"><p>${esc(e.message)}</p>${btn('index', 'Try again')} ${link('https://bisk.mino.mobi/', 'Open Bisk')}</div>`,
    );
  }
}
function launch(k) {
  const n = ['delve', 'plate', 'night'].indexOf(k);
  const token = ++epoch;
  reset();
  pane.close();
  route(n, () => {
    if (token !== epoch) return;
    if (k === 'plate') paper.seals.plate ? reveal() : startPlate();
    if (k === 'delve') delvers();
    if (k === 'night') night();
  });
}

function index() {
  const { postCount, weather, words, totals } = paper;
  const n = count();
  show(
    'front',
    `${top('The SimCluster Daily', date(current()), b('index', icon('refresh') + ' Refresh'))}
 <div class="broadsheet">
  <div class="nameplate"><div>${esc(weather)}<small>Weather</small></div><strong>Bisk</strong><div>${postCount}<small>Posts</small></div></div>
  <h1>Daily Mysteries</h1>
  <div class="columns">${Object.entries(games)
    .map(([k, [title, location, desc, art]], i) =>
      b(
        'play',
        `
    <span class="woodcut" style="background-image:url(art/${art}.webp)"><i>${roman[i]}</i></span>
    <span class="chapter"><small>${location}</small><strong>${title}</strong><span>${desc}</span><em>${done(k)}</em></span>`,
        'chapter-button',
        `data-game="${k}"`,
      ),
    )
    .join('')}</div>
  <div class="press-count"><div>${Object.keys(games).map(atSeal).join('')}</div><span><strong>${n === 3 ? 'The edition is in print' : `The shared press · ${n} of 3 seals`}</strong>
   <small>${n === 3 ? `${totals.plate + totals.delve + totals.night} puzzles solved together` : 'One solve per mystery starts the press. Everyone contributes.'}</small></span>
   ${n === 3 ? btn('print', 'Unroll ' + icon('scroll')) : ''}
   </div>
  <div class="tail">${issueLink(current(), 'Full edition')} <i>${words.map(esc).join(' ✧ ')}</i> ${b('gallery', 'Night gallery ' + icon('next'))}</div>
 </div>`,
  );
}
function printed() {
  chime('carriage');
  show(
    'front',
    `${top('The press is running', 'Three seals struck')}
 <div class="broadsheet printed"><div class="nameplate"><div>Extra</div><strong>Bisk</strong><div>Extra</div></div>
 <h2>${date(current())} · ${esc(paper.weather)}</h2>
 <p class="edition-words">${paper.words.map(esc).join(' ✦ ')}</p>
 <div class="press-prints">${paper.images
   .map((img, i) => {
     const best = paper.night.gallery
       .filter((c) => c.target === i)
       .sort((a, b) => balance(b) - balance(a))[0];
     return `<figure><img src="${esc(img.thumb)}" alt="${esc(img.alt)}"><figcaption>${best ? esc(best.words) : ''} <small>${link(img.url, '@' + esc(img.handle))}</small></figcaption></figure>`;
   })
   .join(
     '',
   )}</div><div class="tail">${issueLink(current(), 'Read the full edition')} ${b('gallery', 'Headlines ' + icon('next'))}</div></div>`,
  );
}
// A headline gets its best reception when readers are split.
function balance(c) {
  return c.plays ? (4 * c.hits * (c.plays - c.hits)) / c.plays ** 2 : 0;
}

const glassURL = 'art/negative.webp';
function reveal() {
  show(
    'plate-result',
    `${top('The Missing Perspective', 'Glass plate · Registered')}
 <div class="origin"><figure><img src="${glassURL}" alt="The colossal typewriter in the original image"><figcaption>Plate I &nbsp; · &nbsp; ${link('https://bsky.app/profile/brennan.computer/post/3n4qkhhsa3s2s', '@brennan.computer')}</figcaption></figure>
 <div><small>The Great Hall &nbsp; ✦ &nbsp; 16 December 2026</small><h2>The room you’re standing in was a post.</h2>
 <p>Brennan pictured a machine the size of a temple. Later that day, another post invited people to step inside it.</p>
 <blockquote>“I just gave the machine the brennan post more or less”</blockquote>
 ${link('https://bsky.app/profile/minormobius.bsky.social/post/3n4qqoekis22t', '@minormobius.bsky.social')}
 <p>Both appeared in ${issueLink('2026-12-16', 'the same issue of Bisk')}.</p>
 <div class="press-tools">${btn('index', 'See the seals')} ${b('again', 'Align again')}</div></div></div>`,
  );
}
function endPlate() {
  if (finder.hidden) return;
  if (finder.classList.contains('beam')) {
    walk.dropLight();
    finder.classList.remove('beam');
  }
  lowerFlat?.();
  lowerFlat = null;
  walk.endSight();
  document.body.classList.remove('sighting');
  finder.hidden = true;
  finder.replaceChildren();
}
function startPlate() {
  pane.close();
  const target = vantage(current());
  let still = 0,
    aligned = false;
  document.body.classList.add('sighting');
  finder.hidden = false;
  finder.innerHTML = `<canvas></canvas><div class="reticle"></div><div class="case-top">${back}<div><h2>The Missing Perspective</h2><small>Great Hall · ${date(current())}</small></div>${close}</div>
 <div class="meter"><span>Line up the ghost image</span><strong></strong><progress value="0" max="1"></progress>
 <small></small>${btn('aim', 'Face the press', 'hidden')}</div>`;
  const arrow = finder.querySelector('strong'),
    meter = finder.querySelector('progress'),
    tip = finder.querySelector('.meter small'),
    canvas = finder.querySelector('canvas');
  function tick(p, dt) {
    if (aligned) return;
    const match = bearings(p, target);
    const { distance, yaw, pitch, forward, right, exact } = match;
    const motion =
      Math.abs(forward) > Math.abs(right)
        ? forward > 0
          ? 'Move forward'
          : 'Step back'
        : right > 0
          ? 'Step right'
          : 'Step left';
    const angle =
      Math.abs(yaw) > Math.abs(pitch)
        ? yaw > 0
          ? 'Turn right'
          : 'Turn left'
        : pitch > 0
          ? 'Look up'
          : 'Look down';
    const close = distance < 0.62;
    finder.querySelector('[data-do=aim]').hidden = !close || exact;
    arrow.textContent = exact
      ? 'Hold still…'
      : close
        ? angle
        : motion + ' · ' + distance.toFixed(1) + ' m';
    meter.value = match.match;
    tip.textContent = close
      ? 'Drag to look · Q / E to tilt'
      : matchMedia('(pointer:coarse)').matches
        ? 'Move with the pad · Drag to look'
        : 'Move with WASD · Drag to look';
    canvas.style.opacity = 0.29 + 0.28 * match.match;
    still = exact ? still + dt : 0;
    if (still > 0.32) {
      aligned = true;
      resolveGlass(p);
    }
  }
  if (!walk.sightPlate(target, canvas, tick)) {
    // A light table for browsers without a 3D context. Register two prints
    // of the same plate in screen space with a single pointer or arrow keys.
    const table = document.createElement('div');
    table.className = 'flat-table';
    table.innerHTML = '<div></div>';
    canvas.replaceWith(table);
    finder.querySelector('h2').textContent = 'The Missing Perspective';
    finder.querySelector('.meter span').textContent = 'Light table · Align the two prints';
    tip.textContent = 'Drag the image or use the arrow keys';
    let dx = target.x * 5,
      dy = target.z * 5,
      grab;
    const render = () => {
      const offset = Math.hypot(dx, dy);
      table.firstElementChild.style.transform = 'translate(' + dx + '%, ' + dy + '%)';
      meter.value = 1 - Math.min(1, offset / 65);
      arrow.textContent = offset < 2 ? 'In register' : Math.round(meter.value * 100) + '% in register';
      if (offset < 2 && !aligned) {
        aligned = true;
        resolveGlass(target);
      }
    };
    const move = (x, y) => {
      dx = Math.min(45, Math.max(-45, dx + x));
      dy = Math.min(40, Math.max(-40, dy + y));
      render();
    };
    table.onpointerdown = (e) => {
      table.setPointerCapture(e.pointerId);
      grab = e;
    };
    table.onpointermove = (e) => {
      if (e.pointerId !== grab?.pointerId) return;
      move(
        (100 * (e.clientX - grab.clientX)) / innerWidth,
        (100 * (e.clientY - grab.clientY)) / innerHeight,
      );
      grab = e;
    };
    table.onlostpointercapture = () => (grab = null);
    const keys = (e) => {
      const delta = { ArrowLeft: [-2, 0], ArrowUp: [0, -2], ArrowRight: [2, 0], ArrowDown: [0, 2] }[
        e.key
      ];
      if (delta) {
        e.preventDefault();
        e.stopImmediatePropagation();
        move(...delta);
      }
    };
    window.addEventListener('keydown', keys, true);
    lowerFlat = () => window.removeEventListener('keydown', keys, true);
    render();
  }
}
async function resolveGlass(pose) {
  endPlate();
  chime('resolve');
  const token = ++epoch;
  pane.removeAttribute('aria-busy');
  wait();
  try {
    const next = await request('align', { pose });
    if (token !== epoch) return;
    sync(next);
    reveal();
  } catch (e) {
    if (token === epoch) {
      index();
      trouble(e);
    }
  }
}
finder.onclick = (e) => {
  const op = e.target.closest('[data-do]')?.dataset.do;
  if (op === 'aim') walk.aimAtPlate();
  if (op === 'wall-prev' || op === 'wall-next') goLight((lampSlot + (op === 'wall-next' ? 1 : 5)) % 6);
  if (op === 'wall-open' && lit !== undefined) inspectPlate(lit);
  if (op === 'all') {
    endPlate();
    night(mode === 'write', hint);
  }
  if (op === 'exit' || op === 'index') {
    endPlate();
    if (op === 'index') index();
  }
};
export function holdingPlate() {
  return !finder.hidden;
}
export function lowerPlate() {
  endPlate();
}

function delvers(tangent) {
  const d = paper.delve;
  if (!d) return unavailable('The Delvers', 'No connected public thread is available yet.');
  const title = top('The Delvers', `Depth ${d.depth - d.level} of ${d.depth} · ${date(d.date)}`);
  if (paper.seals.delve) {
    show(
      'depths',
      title +
        `<div class="reading"><small>✦ The surface · ${d.depth} replies traced</small><h2>The first words</h2>${frame(d.leaf)}
   <div class="press-tools">${btn('index', 'Return to Bisk')}${issueLink(d.date, 'Read the issue')}</div></div>`,
    );
    return;
  }
  if (tangent) {
    show(
      'depths',
      title +
        `<div class="reading"><small>Side passage · ${esc(tangent.handle)}</small><h2>A different branch</h2>
    ${frame(tangent)}<hr>${tangent.context ? `<small>This was answering</small><p dir="auto">${esc(tangent.context)}</p>` : '<p>This post started the thread. Another reply came between the two.</p>'}
    ${btn('retry-door', 'Return to the fork')}</div>`,
    );
    return;
  }
  show(
    'depths',
    title +
      `<div class="mine">
   <div class="question"><small>Which post did this answer?</small>${frame(d.leaf)}</div>
   <div class="tunnels"><canvas></canvas>
    ${d.choices.map((c, i) => b('door', `<span>${roman[i]}</span>`, 'gate', `data-slot="${i}" aria-label="Enter passage ${roman[i]}" ${d.misses.includes(i) ? 'disabled' : ''}`)).join('')}
   </div>
   <small class="inspect-hint">Tap I, II or III to compare the inscriptions.</small><div class="doors">${d.choices.map((c, i) => `<div class="inscribed ${d.misses.includes(i) ? 'wrong' : ''}">${b('door', `<span>${roman[i]}</span><span dir="auto">${esc(c.text)}</span><small>@${esc(c.handle)}</small><em>Enter passage ${roman[i]} →</em>`, '', `data-slot="${i}" ${d.misses.includes(i) ? 'disabled' : ''}`)}</div>`).join('')}</div>
   <small class="desktop-hint">Choose a passage to climb one reply toward the surface.</small>
 </div>`,
  );
  const holder = $('.tunnels');
  const doors = [...pane.querySelectorAll('[data-do=door]')];
  const tabs = matchMedia('(max-width:700px)');
  const selectPassage = (slot) => {
    const panels = pane.querySelectorAll('.inscribed');
    if (!panels[slot] || d.misses.includes(slot)) return;
    panels.forEach((panel, i) => panel.classList.toggle('previewing', i === slot));
    holder
      .querySelectorAll('button')
      .forEach((gate, i) => gate.setAttribute('aria-pressed', String(i === slot)));
    delveGate?.light(slot);
  };
  selectPassage(d.choices.findIndex((_, i) => !d.misses.includes(i)));
  for (const gate of holder.querySelectorAll('button')) {
    gate.onclick = (e) => {
      if (tabs.matches) {
        e.stopPropagation();
        selectPassage(+gate.dataset.slot);
      }
    };
  }

  import('./vault.js')
    .then(({ vault }) => {
      if (!holder.isConnected || !pane.open) return;
      const gate = vault(holder, d.choices.length, d.misses);
      if (!gate) return;
      delveGate = gate;
      unmount = gate.stop;
      for (const el of doors) {
        el.onmouseenter = el.onfocus = () => gate.light(+el.dataset.slot);
        el.onmouseleave = el.onblur = () => gate.light(-1);
      }
    })
    .catch(() => {
      /* The numbered passages work without WebGL. */
    });
}
function unavailable(title, message) {
  show(
    'waiting',
    top(title) + `<div class="typeset"><p>${message}</p>${btn('index', 'Refresh the edition')}</div>`,
  );
}
function picture(i, large = false) {
  const img = paper.images[i];
  return `<img src="${esc(large ? img.fullsize : img.thumb)}" alt="${esc(img.alt || 'Photograph ' + roman[i])}" draggable="false">`;
}
function night(write = false, clue) {
  if (paper.images.length < 6)
    return unavailable(
      'Night Shift',
      'Six public images are needed. The plates are still being collected.',
    );
  selected = -1;
  mode = write ? 'write' : 'guess';
  const { pending, negative, trained } = paper.night;
  hint = clue || pending[0];
  if (!hint && trained && !write) return gallery();
  const words = hint?.words || 'Find the missing glass fragment';
  show(
    'observing',
    top('Night Shift', 'Observatory · ' + date(paper.sceneDate)) +
      `
  <div class="negative">
  <div class="caption">${
    write
      ? '<div><small>Set a puzzle for the next visitor</small><h3>Choose your photograph</h3></div>'
      : `${hint ? '' : `<div class="sample">${picture(negative)}</div>`}<div><small>${hint ? 'A visitor’s five-word clue' : 'Practice · Match this detail'}</small><h3>${esc(words)}</h3></div>`
  }</div>
  <div class="photos">${paper.images.map((img, i) => b('spot', `${picture(i)}<span>${roman[i]}</span>`, 'photograph', `aria-pressed="false" aria-label="Illuminate image ${roman[i]} · ${esc(img.alt || img.handle)}" data-slot="${i}"`)).join('')}</div>
  <div class="selection"><span id="illuminate">Tap a frame to illuminate it.</span>
    ${b('enlarge', icon('search') + ' Inspect', '', 'hidden')}
    ${btn(write ? 'compose' : 'commit', write ? 'Write clue' : 'Choose frame', 'disabled')}
  </div>
  <div class="press-tools">${write ? b('night', 'Solve a clue') : b('write', icon('quill') + ' Set a clue')}${walk.walking() ? b('carry', 'Walk the gallery') : ''}${b('gallery', 'Headlines')}${hint && !write ? b('report', 'Report & hide') : ''}</div>
  </div>`,
  );
  for (const img of pane.querySelectorAll('.photograph img, .sample img')) {
    const mark = () => {
      if (img.naturalWidth) img.classList.add('loaded');
      else if (!img.dataset.retried) {
        img.dataset.retried = 'yes';
        img.src = paper.images[img.closest('.photograph')?.dataset.slot ?? negative].fullsize;
      } else {
        img.classList.add('loaded');
        img.alt = 'Plate unavailable · ' + img.alt;
      }
    };
    img.onload = img.onerror = mark;
    if (img.complete) mark();
  }
}
function spotlight(i) {
  selected = i;
  for (const el of pane.querySelectorAll('.photograph'))
    el.setAttribute('aria-pressed', String(+el.dataset.slot === i));
  $('#illuminate').textContent = 'Plate ' + roman[i];
  pane.querySelector('[data-do=enlarge]').hidden = false;
  const button = pane.querySelector('.selection .gilt');
  button.disabled = false;
  button.textContent = mode === 'write' ? 'Write clue' : 'Choose ' + roman[i];
  chime('type');
}
function compose() {
  const mine = paper.night.gallery.filter((c) => c.mine);
  show(
    'observing',
    top('Night Shift', 'Leave a five-word clue') +
      `
 <div class="reading darkroom">
 <div class="picked">${picture(selected)}<small>${link(paper.images[selected].url, '@' + esc(paper.images[selected].handle))}</small></div>
 <form id="headline"><label for="words">Write a cryptic headline</label>
 <input id="words" type="text" maxlength="90" placeholder="Five words" autocomplete="off" required>
 <div class="proof"><output for="words" id="counter">0 of 5 words</output><small>${mine.length} in print</small></div>
 <p>Other visitors will see your headline anonymously in Aether. Keep it kind. You can withdraw it from the gallery during this edition.</p>
 <div class="press-tools">${b('write', 'Change photo', '', 'type="button"')}<button type="submit" class="gilt" disabled>Publish clue</button></div></form></div>`,
  );
  const field = $('#words');
  field.oninput = () => {
    const n = field.value.match(/\S+/g)?.length || 0;
    const ok = headline(field.value);
    $('#counter').textContent =
      n === 5 && !ok ? 'Use words without links or handles.' : n + ' of 5 words';
    $('#headline [type=submit]').disabled = !ok;
  };
  field.onkeydown = () => chime('type');
  field.focus({ preventScroll: true });
}
function verdict({ right, target, slot }) {
  const missed = target === null;
  const i = target ?? slot;
  const img = paper.images[i];
  show(
    'observing',
    top('Night Shift', right ? 'Light registered' : missed ? 'Practice plate' : 'Light missed') +
      `
 <div class="reading verdict"><small>${right ? '✦ Night seal struck' : missed ? 'Look more closely' : 'You chose ' + roman[slot]}</small>
 <h2>${missed ? 'Try another frame' : 'The light falls on ' + roman[i]}</h2>
 ${picture(i, true)}
 <p>${esc(hint?.words || 'Find the missing glass fragment')}</p>${link(img.url, '@' + esc(img.handle))}
 <div class="press-tools">${missed ? btn('night', 'Try again') : paper.night.pending.length || !paper.night.trained ? btn('night', 'Next clue') : btn('gallery', 'See the gallery')}${b('write', 'Set a clue')}</div></div>`,
  );
}
function gallery(archive = null, notice = '') {
  previous = archive;
  const list = archive?.gallery || paper.night.gallery;
  const photos = archive?.images || paper.images;
  const day = archive?.date || current();
  show(
    'observing',
    top('Night Gallery', date(day)) +
      `
 <div class="reading ledger">${notice ? `<p role="status">${esc(notice)}</p>` : ''}
 <div class="press-tools">${archive ? btn('gallery', 'Today') : btn('write', 'Set a clue')}
 ${!archive && (!paper.night.trained || paper.night.pending.length) ? b('night', 'Play Night Shift') : ''}
 ${archive || paper.previous ? b('older', 'Earlier issue') : ''} ${issueLink(day)}</div>
 <p>Five words, six pictures. The most intriguing clues split the room.</p>
 ${list.length ? '' : '<p>No headlines have been left for this edition.</p>'}
 ${list
   .slice()
   .sort((a, b) => balance(b) - balance(a))
   .map((c) => {
     const img = photos[c.target];
     return `<article>${img ? `<img src="${esc(img.thumb)}" alt="${esc(img.alt)}">` : crest}
    <div><small>${c.mine ? 'Your headline · ' : ''}${c.plays ? c.hits + ' of ' + c.plays + ' guessed correctly' : 'Awaiting a reader'}</small><h3>${esc(c.words)}</h3>
    ${img ? link(img.url, '@' + esc(img.handle)) : b('solve', 'Solve this clue', '', `data-id="${c.id}"`)}
    ${archive ? '' : b(c.mine ? 'remove' : 'report', c.mine ? 'Withdraw' : 'Report & hide', 'withdraw', `data-id="${c.id}"`)}
    </div></article>`;
   })
   .join('')}
 </div>`,
  );
}
async function act(op, el) {
  const token = epoch;
  const slot = Number(el.dataset.slot);
  const id = Number(el.dataset.id) || hint?.id;
  async function post(action, values) {
    const next = await request(action, values);
    if (epoch !== token) return;
    sync(next);
    return next;
  }
  switch (op) {
    case 'play':
      return launch(el.dataset.game);
    case 'again':
      return launchAgain();
    case 'print':
      return printed();
    case 'retry-door':
      return delvers();
    case 'door': {
      const next = await post('door', { slot, level: paper.delve.level });
      if (!next) return;
      const { right, tangent } = next.result;
      chime(right ? 'carriage' : 'step');
      if (!reduced.matches) await delveGate?.travel(slot, right);
      if (epoch === token) {
        if (paper.seals.delve) chime('resolve');
        delvers(tangent);
      }
      return;
    }
    case 'spot':
      return spotlight(slot);
    case 'enlarge': {
      const zoom = document.createElement('dialog');
      zoom.className = 'inspection';
      zoom.innerHTML = picture(selected, true) + '<button>Close</button>';
      pane.append(zoom);
      zoom.showModal();
      zoom.onclick = () => zoom.close();
      zoom.onclose = () => zoom.remove();
      return;
    }
    case 'compose':
      return compose();
    case 'write':
      return night(true);
    case 'night':
      return night();
    case 'carry':
      return carry();
    case 'solve':
      return night(
        false,
        paper.night.pending.find((c) => c.id === id),
      );
    case 'commit': {
      const next = await post('guess', { id: hint?.id || 0, slot: selected });
      if (!next) return;
      chime(next.result.right ? 'resolve' : 'step');
      return verdict(next.result);
    }
    case 'publish':
      if (await post('write', { words: $('#words').value, slot: selected })) {
        chime('carriage');
        gallery(null, 'Your headline is in print.');
      }
      return;
    case 'gallery':
      if (await post('view')) gallery();
      return;
    case 'remove':
    case 'report':
      if (!el.dataset.confirm) {
        el.dataset.confirm = 1;
        el.textContent = op === 'report' ? 'Confirm report' : 'Confirm withdrawal';
        return;
      }
      if (await post(op, { id }))
        gallery(null, op === 'report' ? 'Reported and hidden.' : 'Headline withdrawn.');
      return;
    case 'older': {
      const older = await request('archive', { day: previous?.date || current() });
      if (token !== epoch) return;
      if (older.end) {
        el.textContent = 'First issue';
        el.disabled = true;
      } else gallery(older);
      return;
    }
  }
}
function launchAgain() {
  epoch++;
  startPlate();
}
async function run(op, el) {
  if (op === 'exit') return leave();
  if (op === 'index') return openMystery();
  if (pane.hasAttribute('aria-busy')) return;
  const token = epoch;
  pane.setAttribute('aria-busy', 'true');
  $('#press-error').hidden = true;
  try {
    await act(op, el);
  } catch (e) {
    if (token === epoch) trouble(e);
  } finally {
    if (token === epoch || !pane.open) pane.removeAttribute('aria-busy');
  }
}
pane.addEventListener('click', (e) => {
  const el = e.target.closest('[data-do]');
  if (el && !el.disabled) run(el.dataset.do, el);
});
pane.addEventListener('submit', (e) => {
  e.stopPropagation();
  e.preventDefault();
  run('publish', e.target);
});
pane.addEventListener('cancel', (e) => {
  e.preventDefault();
  leave();
});
pane.addEventListener('keydown', (e) => {
  if (e.target.closest('input, .inspection') || pane.hasAttribute('aria-busy')) return;
  const num = Number(e.key);
  if (num >= 1 && num <= 6) pane.querySelector(`[data-slot="${num - 1}"]`)?.click();
  if (!pane.querySelector('.photos')) return;
  if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    spotlight(
      (Math.max(selected, 0) + { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key] + 6) %
        6,
    );
  }
});

let lampSlot = 4,
  lit;
function carry() {
  const clue = $('.caption').innerHTML;
  pane.close();
  document.body.classList.add('sighting');
  finder.classList.add('beam');
  finder.hidden = false;
  finder.innerHTML = `<div class="case-top">${b('all', icon('back') + ' All')}<div class="caption">${clue}</div>${close}</div>
 <div class="crosshair"></div>
 <div class="meter"><small>Tap a photo or centre it in the light</small>
 <div>${b('wall-prev', icon('left'), '', 'aria-label="Walk to previous photo"')}
 ${btn('wall-open', 'Walking…', 'disabled')}${b('wall-next', icon('right'), '', 'aria-label="Walk to next photo"')}</div></div>`;
  goLight(selected >= 0 ? selected : 4);
}
function goLight(slot) {
  lampSlot = slot;
  lit = undefined;
  const take = finder.querySelector('[data-do=wall-open]');
  take.disabled = true;
  take.textContent = 'Walking…';
  walk.followLight(slot, (i) => {
    if (i !== undefined) lampSlot = i;
    lit = i;
    take.disabled = i === undefined;
    take.textContent = i === undefined ? 'Find a frame' : 'Inspect ' + roman[i];
  });
}
export async function inspectPlate(slot) {
  if (finder.classList.contains('beam')) {
    endPlate();
    night(mode === 'write', hint);
  } else {
    await openMystery('night');
    if (!pane.open) return;
    if (pane.querySelector('.ledger') && paper?.images.length === 6) night(true);
  }
  if (pane.querySelector('.photos')) spotlight(slot);
}
