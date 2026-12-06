// deck.js — the deck format's shell, shared by every deck on proofs.mino.mobi:
// the phone frame, the notes sheet over each widget, page turns, progress,
// autopilot (studio's formant voice reading lecture.js) and the "ask" chatbot.
// A deck supplies its slides and lecture and calls runDeck(). LAWS.md is the
// contract; browser.selftest.mjs checks it on every deck.
//
//   runDeck({
//     key, chatKey,          localStorage keys (progress; chat log)
//     deck,                  the id /api/ask knows (worker.js DECKS)
//     title, blurb,          the desktop aside
//     back: { href, label }, the header's back link
//     SLIDES, LECTURE, DUR, LEXICON,
//     chips: (slide) => [three suggested questions],
//   })
import { theme } from './kit.js';

export const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function knob(id, label, min, max, step, val) {
  return `<div class="knob"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output id="${id}o"></output></div>`;
}
export const W = (html) => `<div class="w">${html}</div>`;

const skeleton = (cfg) => `
<div class="aside">
  <div class="k">${esc(cfg.title)}</div>
  <p>${esc(cfg.blurb)}</p>
  <ol id="toc"></ol>
  <p><a href="${esc(cfg.back.href)}">← ${esc(cfg.back.label)}</a></p>
</div>
<div class="device" id="device">
  <div class="bars" id="bars"></div>
  <div class="hdr"><a href="${esc(cfg.back.href)}">← ${esc(cfg.back.label)}</a><span class="ch" id="ch"></span><button class="lec" id="lectureBtn" aria-label="lecture mode: the deck plays itself, spoken">▶ lecture</button><button class="ask" id="askBtn" aria-label="ask a question about this slide">ask</button><button class="th" id="theme"></button></div>
  <div class="stage" id="stage"></div>
  <div class="toast" id="toast">done ✓</div>
  <div class="sub" id="sub" aria-live="polite"><p id="subText"></p><button id="apStop" aria-label="stop the lecture">stop</button></div>
  <div class="chat" id="chat" role="dialog" aria-label="ask about this deck">
    <div class="top"><b>Ask about slide <span id="chatSlide">1</span></b><small>Gemini, or Llama when busy · answers from this deck · can be wrong</small><button id="chatClose">close</button></div>
    <div class="msgs" id="msgs" aria-live="polite"></div>
    <div class="chips" id="chips"></div>
    <div class="composer"><textarea id="q" rows="1" maxlength="600" placeholder="Ask a follow-up…"></textarea><button id="send">ask</button></div>
  </div>
  <div class="sheet" id="sheet">
    <div class="handle" id="handle"><i></i></div>
    <div class="sbody" id="sbody"></div>
    <div class="nav"><button id="prev">←</button><span class="pos" id="pos"></span><button class="next" id="next">next →</button></div>
  </div>
</div>`;

export function runDeck(cfg) {
  const { SLIDES, LECTURE, DUR, LEXICON } = cfg;
  document.body.insertAdjacentHTML('afterbegin', skeleton(cfg));

  // ---------------------------------------------------------- state ---
  let S = { i: 0, done: {}, pred: {} };
  try { const s = JSON.parse(localStorage.getItem(cfg.key) || 'null'); if (s && typeof s.i === 'number') S = { ...S, ...s }; } catch {}
  const save = () => { try { localStorage.setItem(cfg.key, JSON.stringify(S)); } catch {} };

  // ---------------------------------------------------------- the deck ---
  const stage = $('stage'), sheet = $('sheet'), sbody = $('sbody');
  let live = null, full = false, mini = false; // mini: the sheet tucked away to its handle, the widget gets the screen
  const MINI = 26; // the drag's floor
  $('bars').innerHTML = SLIDES.map((_, i) => `<i data-i="${i}"></i>`).join('');
  $('bars').querySelectorAll('i').forEach((b) => b.onclick = () => go(+b.dataset.i));
  $('toc').innerHTML = SLIDES.map((s, i) => `<li data-i="${i}">${esc(s.t)}</li>`).join('');
  $('toc').querySelectorAll('li').forEach((li) => li.onclick = () => go(+li.dataset.i));

  function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1300); }

  function setPeek() {
    if (full) return;
    if (mini) { sheet.scrollTop = 0; const h = $('handle').offsetHeight + (sheet.querySelector('.nav')?.offsetHeight || 0) + 2; sheet.style.height = h + 'px'; document.documentElement.style.setProperty('--peek', h + 'px'); return; }
    // peek height = the sheet's content, capped (law 6)
    sheet.style.height = 'auto';
    const h = Math.min(sheet.scrollHeight, $('device').clientHeight * 0.46);
    sheet.style.height = h + 'px';
    document.documentElement.style.setProperty('--peek', h + 'px');
  }
  // after the sheet moves, let the widget redraw at its new size (the height transition is 0.28 s)
  const settle = () => { live?.resize?.(); setTimeout(() => live?.resize?.(), 320); };
  function setMini(on) {
    mini = on; if (on && full) setFull(false);
    sheet.classList.toggle('mini', on); stage.classList.toggle('max', on);
    setPeek(); settle();
  }
  function setFull(on) {
    if (on && mini) { mini = false; sheet.classList.remove('mini'); stage.classList.remove('max'); settle(); }
    full = on;
    sheet.classList.toggle('full', on);
    stage.classList.toggle('dim', on);
    if (on) { sheet.style.height = ($('device').clientHeight * 0.88) + 'px'; live?.onFull?.(); }
    else { sbody.scrollTop = 0; requestAnimationFrame(setPeek); }
    const m = sbody.querySelector('.more'); if (m) m.textContent = on ? '▾ close the notes' : '▴ lecture notes';
  }

  function renderSheet(i) {
    const s = SLIDES[i];
    const done = !!S.done[i];
    let h = `<h2>${esc(s.t)}</h2><p class="cap">${esc(s.cap)}</p>`;
    if (s.pred) {
      const p = S.pred[i];
      h += `<div class="pred"><div class="k">predict first</div>${esc(s.pred.q)}<div class="opts">${s.pred.opts.map((o, j) => `<button data-p="${j}" class="${p === undefined ? '' : j === s.pred.a ? 'right' : j === p ? 'wrong' : ''}">${esc(o)}</button>`).join('')}</div>${p !== undefined ? `<div class="why">${p === s.pred.a ? '✓ ' : ''}${esc(s.pred.why)}</div>` : ''}</div>`;
    }
    h += `<div class="do ${done ? 'done' : ''}"><span class="ic">${done ? '✓' : '→'}</span><span>${esc(s.do)}</span></div>`;
    h += `<button class="more">${full ? '▾ close the notes' : '▴ lecture notes'}</button><div class="notes">${s.notes}</div>`;
    sbody.innerHTML = h;
    sbody.querySelector('.more').onclick = () => setFull(!full);
    sbody.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => { if (S.pred[i] !== undefined) return; S.pred[i] = +b.dataset.p; save(); renderSheet(i); requestAnimationFrame(setPeek); });
  }

  function go(i, how = {}) {
    i = Math.max(0, Math.min(SLIDES.length - 1, i));
    if (!how.auto && AP.on && i !== S.i) { AP.k = 0; if (!AP.paused) restartLecture(); }
    live?.destroy?.();
    S.i = i; save();
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
    if (full) setFull(false);
    renderSheet(i);
    $('ch').textContent = `${SLIDES[i].ch}`;
    $('pos').textContent = `${i + 1} / ${SLIDES.length}`;
    if ($('chat').classList.contains('on')) { $('chatSlide').textContent = i + 1; renderChips(); }
    $('prev').disabled = i === 0;
    $('next').textContent = i === SLIDES.length - 1 ? 'back to start' : 'next →';
    $('bars').querySelectorAll('i').forEach((b, j) => { b.className = j < i ? 'past' : j === i ? 'cur' : ''; });
    $('toc').querySelectorAll('li').forEach((li, j) => { li.classList.toggle('cur', j === i); li.classList.toggle('done', !!S.done[j]); });
    setPeek();
    stage.innerHTML = '';
    // law 2 and law 16: the reader's own action ticks the task; autopilot never does
    const ctx = { done: () => { if (S.done[i] || (AP.on && !AP.paused)) return; S.done[i] = true; save(); toast('done ✓'); const d = sbody.querySelector('.do'); if (d) { d.classList.add('done'); d.querySelector('.ic').textContent = '✓'; } $('toc').querySelectorAll('li')[i]?.classList.add('done'); }, state: S, save };
    requestAnimationFrame(() => { live = SLIDES[i].mount(stage, ctx) || {}; });
  }

  $('prev').onclick = () => go(S.i - 1);
  $('next').onclick = () => go(S.i === SLIDES.length - 1 ? 0 : S.i + 1);
  addEventListener('keydown', (e) => { if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return; if (e.key === 'Escape' && $('chat').classList.contains('on')) { closeChat(); return; } if (e.key === 'ArrowRight') go(S.i + 1); if (e.key === 'ArrowLeft') go(S.i - 1); if (e.key === 'Escape' && full) setFull(false); });
  addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n && n - 1 !== S.i) go(n - 1); });

  // drag the sheet: up opens the notes, down closes; a sideways swipe on the handle or caption turns the page
  {
    let y0 = null, x0 = null, h0 = 0, moved = false;
    const start = (e) => { const p = e.touches ? e.touches[0] : e; y0 = p.clientY; x0 = p.clientX; h0 = sheet.getBoundingClientRect().height; moved = false; sheet.style.transition = 'none'; };
    const move = (e) => {
      if (y0 === null) return; const p = e.touches ? e.touches[0] : e;
      const dy = p.clientY - y0, dx = p.clientX - x0;
      if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) { moved = true; sheet.style.height = Math.max(MINI, Math.min($('device').clientHeight * 0.9, h0 - dy)) + 'px'; }
    };
    const end = (e) => {
      if (y0 === null) return; const p = e.changedTouches ? e.changedTouches[0] : e;
      const dy = p.clientY - y0, dx = p.clientX - x0; sheet.style.transition = '';
      if (!moved && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(S.i + (dx < 0 ? 1 : -1));
      else if (moved) {
        if (dy < -40) { if (mini) { setMini(false); if (dy < -200) setFull(true); } else setFull(true); }
        else if (dy > 40) { if (full) { setFull(false); if (dy > 260) setMini(true); } else setMini(true); }
        else if (full) setFull(true); else setPeek();
      } else if (mini) setMini(false);
      else setFull(!full);
      y0 = null;
    };
    const handle = $('handle');
    handle.addEventListener('touchstart', start, { passive: true }); handle.addEventListener('touchmove', move, { passive: true }); handle.addEventListener('touchend', end); handle.addEventListener('mousedown', start);
    addEventListener('mousemove', move); addEventListener('mouseup', (e) => { if (y0 !== null) end(e); });
    let sx = null, sy = null;
    sbody.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    sbody.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && !full) go(S.i + (dx < 0 ? 1 : -1)); sx = null; });
  }

  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (full) sheet.style.height = ($('device').clientHeight * 0.88) + 'px'; else setPeek(); live?.resize?.(); }, 120); });

  // ---------------------------------------------------------- autopilot (law 16) ---
  // studio's formant voice reads LECTURE line by line, each line driving the widget while it is said.
  // Subtitles always. The reader's own touch pauses; a page turn restarts on that slide.
  const AP = { on: false, paused: false, k: 0, token: 0, actx: null, src: null, anim: null };
  window.__autopilot = AP;   // for the browser selftest
  let voice = null, vid = 0;
  const pendingVoice = new Map(), voiceCache = new Map();
  function renderLine(text) {
    if (!voice) {
      voice = new Worker(new URL('./voice.worker.js', import.meta.url), { type: 'module' });
      voice.onmessage = (e) => { pendingVoice.get(e.data.id)?.(e.data); pendingVoice.delete(e.data.id); };
      voice.postMessage({ lexicon: LEXICON });
    }
    return new Promise((res) => { const id = ++vid; pendingVoice.set(id, res); voice.postMessage({ id, text }); });
  }
  const audioFor = (s, k) => {
    const line = LECTURE[s]?.[k]; if (!line) return null;
    const key = s + ':' + k;
    if (!voiceCache.has(key)) voiceCache.set(key, renderLine(line.say));
    return voiceCache.get(key);
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function play(rendered, seconds) {
    // falls back to silence of the line's length if audio is unavailable, so the lecture still runs
    return new Promise((resolve) => {
      const done = () => { AP.src = null; resolve(); };
      try {
        if (!AP.actx || !rendered?.audio) throw new Error('no audio');
        const buf = AP.actx.createBuffer(1, rendered.audio.length, rendered.rate);
        buf.copyToChannel(rendered.audio, 0);
        const src = AP.actx.createBufferSource(), g = AP.actx.createGain();
        g.gain.value = 0.9; src.buffer = buf; src.connect(g).connect(AP.actx.destination);
        src.onended = done; AP.src = src; src.start();
      } catch { AP.src = { stop: done }; setTimeout(() => { if (AP.src) done(); }, seconds * 1000); }
    });
  }
  function stopSound() { const s = AP.src; AP.src = null; try { s?.stop(); } catch {} cancelAnimationFrame(AP.anim); }
  const chartEl = () => stage.querySelector('.w .plot svg:not([style*="pointer-events:none"]), .w .plot canvas');
  function act(line, seconds) {
    if (line.click) stage.querySelector(line.click)?.click();
    if (line.hover) {
      const el = chartEl(), b = el?.getBoundingClientRect();
      if (b) el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: b.left + b.width * line.hover[0], clientY: b.top + b.height * line.hover[1] }));
    }
    if (line.drive) {
      const [id, from, to] = line.drive, el = $(id); if (!el) return;
      const t0 = performance.now(), T = Math.max(400, seconds * 850);
      const step = (now) => {
        const u = Math.min(1, (now - t0) / T), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        el.value = from + (to - from) * e; el.dispatchEvent(new Event('input', { bubbles: true }));
        if (u < 1) AP.anim = requestAnimationFrame(step);
      };
      AP.anim = requestAnimationFrame(step);
    }
  }
  function showSub(text) { $('subText').textContent = text; $('sub').classList.toggle('on', !!text); }
  function lectureLabel() {
    const b = $('lectureBtn');
    b.textContent = !AP.on ? '▶ lecture' : AP.paused ? '▶ resume' : '❚❚ pause';
    b.classList.toggle('on', AP.on);
  }
  async function lectureLoop(token) {
    while (AP.on && !AP.paused && token === AP.token) {
      const lines = LECTURE[S.i] || [];
      if (AP.k >= lines.length) {
        if (S.i >= SLIDES.length - 1) { stopLecture(); return; }
        await sleep(900); if (token !== AP.token) return;
        AP.k = 0; go(S.i + 1, { auto: true }); await sleep(500); if (token !== AP.token) return;
        continue;
      }
      const s = S.i, k = AP.k, line = lines[k], seconds = DUR[s]?.[k] || 3;
      audioFor(s, k + 1) || audioFor(s + 1, 0);           // render the next line while this one plays
      const rendered = await audioFor(s, k); if (token !== AP.token) return;
      showSub(line.text || line.say);
      act(line, seconds);
      await play(rendered, seconds); if (token !== AP.token) return;
      if (line.wait) { await sleep(line.wait); if (token !== AP.token) return; }
      AP.k++;
    }
  }
  function startLecture() {
    try { AP.actx = AP.actx || new (window.AudioContext || window.webkitAudioContext)(); AP.actx.resume?.(); } catch { AP.actx = null; }
    if (full) setFull(false);
    closeChat();
    AP.on = true; AP.paused = false; lectureLabel(); lectureLoop(++AP.token);
  }
  function pauseLecture() { if (!AP.on || AP.paused) return; AP.paused = true; AP.token++; stopSound(); lectureLabel(); }
  function restartLecture() { AP.token++; stopSound(); AP.paused = false; lectureLabel(); setTimeout(() => lectureLoop(AP.token), 350); }
  function stopLecture() { AP.on = false; AP.paused = false; AP.token++; AP.k = 0; stopSound(); showSub(''); lectureLabel(); }
  $('lectureBtn').onclick = () => (!AP.on ? startLecture() : AP.paused ? (AP.paused = false, lectureLabel(), lectureLoop(++AP.token)) : pauseLecture());
  $('apStop').onclick = stopLecture;
  // the reader's own hands take over (synthetic events from act() are not trusted, so they don't count)
  for (const ev of ['pointerdown', 'keydown', 'wheel']) stage.addEventListener(ev, (e) => { if (e.isTrusted && AP.on && !AP.paused) pauseLecture(); }, { capture: true, passive: true });

  // ---------------------------------------------------------- the chatbot (law 15) ---
  // POST /api/ask on the proofs worker, with this deck's id; the worker loads the deck's text itself.
  let chatLog = [];
  try { chatLog = JSON.parse(localStorage.getItem(cfg.chatKey) || '[]').slice(-30); } catch {}
  const saveChat = () => { try { localStorage.setItem(cfg.chatKey, JSON.stringify(chatLog.slice(-30))); } catch {} };
  const linkSlides = (t) => esc(t).replace(/\b[Ss]lides? (\d{1,2})\b/g, (m, n) => +n >= 1 && +n <= SLIDES.length ? `<a href="#${n}">${m}</a>` : m);
  function renderMsgs() {
    $('msgs').innerHTML = chatLog.length ? chatLog.map((m) => `<div class="msg ${m.role}${m.err ? ' err' : ''}"><span class="meta">${m.role === 'user' ? `you · slide ${m.slide}` : `answer${m.by ? ' · ' + esc(m.by) : ''}`}</span>${linkSlides(m.content)}</div>`).join('')
      : `<p style="color:var(--muted);font-size:0.8rem">Ask anything about this slide or the deck. The model has the whole deck and its notes in front of it, and it answers from them first.</p><p style="color:var(--muted);font-size:0.72rem">Your question is sent to Google (Gemini) to answer, or to Cloudflare (Llama) when Gemini is busy. Don't include anything private.</p>`;
    $('msgs').scrollTop = $('msgs').scrollHeight;
  }
  function renderChips() {
    $('chips').innerHTML = cfg.chips(SLIDES[S.i]).map((c) => `<button>${esc(c)}</button>`).join('');
    $('chips').querySelectorAll('button').forEach((b) => b.onclick = () => sendQ(b.textContent));
  }
  function openChat() { pauseLecture(); $('chat').classList.add('on'); $('chatSlide').textContent = S.i + 1; renderChips(); renderMsgs(); setTimeout(() => $('q').focus(), 50); }
  function closeChat() { $('chat').classList.remove('on'); }
  let asking = false;
  async function sendQ(q) {
    q = q.trim(); if (!q || asking) return;
    asking = true; $('send').disabled = true; $('q').value = '';
    const history = chatLog.filter((m) => !m.err).slice(-6).map(({ role, content }) => ({ role, content }));
    chatLog.push({ role: 'user', content: q, slide: S.i + 1 });
    const ans = { role: 'assistant', content: '' }; chatLog.push(ans); renderMsgs();
    try {
      const r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ deck: cfg.deck, slide: S.i + 1, q, history }) });
      if (!r.ok) { let m = `The model did not answer (${r.status}).`; try { m = (await r.json()).error || m; } catch {} throw new Error(m); }
      const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
      for (;;) {
        const { value, done } = await rd.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let k; while ((k = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, k).trim(); buf = buf.slice(k + 1);
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim(); if (data === '[DONE]') continue;
          // the worker sends every token as a string; String() and the != null test still keep a stray numeric 0
          try { const j = JSON.parse(data); if (j.provider) { ans.by = j.label || j.provider; renderMsgs(); continue; } if (j.response != null && j.response !== '') { ans.content += String(j.response); renderMsgs(); } } catch {}
        }
      }
      if (!ans.content.trim()) throw new Error('The model sent an empty answer. Try rephrasing.');
    } catch (e) { ans.content = String(e.message || e); ans.err = true; }
    saveChat(); renderMsgs(); asking = false; $('send').disabled = false;
  }
  $('askBtn').onclick = () => ($('chat').classList.contains('on') ? closeChat() : openChat());
  $('chatClose').onclick = closeChat;
  $('send').onclick = () => sendQ($('q').value);
  $('q').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendQ($('q').value); } });
  $('msgs').addEventListener('click', (e) => { if (e.target.tagName === 'A' && e.target.getAttribute('href')?.startsWith('#')) closeChat(); });

  theme.mount($('theme'));
  theme.onChange(() => live?.resize?.());
  const start = parseInt(location.hash.slice(1), 10);
  go(start ? start - 1 : S.i);
  return { state: S, autopilot: AP };
}
