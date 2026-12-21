import { parts, webAddress, tileAddress } from './records.js';
import { icon } from './icons.js';
import { nativeHls, play, installVideo } from './lib/video.js';
import { videoUrls, imageUrl } from './lib/blobs.js';
import { postUrl } from './coin/compose.js';
import { visible } from './sky.js';

export function createMedia({ esc, url, rich, avatar, featured }) {
  function website(card, did) {
    const link = webAddress(card.uri);
    if (!link) return '';
    const thumb = url(typeof card.thumb === 'string' ? card.thumb : imageUrl(did, card.thumb));
    return `<a class="webcard" href="${esc(link.href)}" target="_blank" rel="noopener noreferrer" data-webtile>
      ${thumb ? `<img src="${thumb}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}
      <span><small>${icon('compass')}${esc(link.host)}</small><strong>${esc(card.title || link.pathname)}</strong>
      ${card.description ? `<span>${esc(card.description)}</span>` : ''}
      <em>${tileAddress(link) ? 'Open Webtile' : 'Open website'} ${icon('link')}</em></span></a>`;
  }
  function art(p, m) {
    const did = p.author.did;
    if (m.images?.length) {
      const photos = m.images
        .map((im) => {
          const src =
            p.uri === featured[0].uri ? 'art/dolomites.webp' : url(im.thumb || imageUrl(did, im.image));
          const big = url(im.fullsize || imageUrl(did, im.image, 'feed_fullsize')) || src;
          return src
            ? `<button aria-label="Enlarge image" data-photo="${big}"><img alt="${esc(im.alt)}" src="${src}" loading="lazy"></button>`
            : '';
        })
        .join('');
      return photos ? `<div class="media ${m.images.length > 1 ? 'many' : ''}">${photos}</div>` : '';
    }
    const source = m.playlist ? m : videoUrls(did, m.video);
    const hls = webAddress(source?.playlist);
    if (hls?.origin !== 'https://video.bsky.app') return '';
    const alt = esc(m.alt || 'Bluesky video');
    return `<div class="cinema">
      <video playsinline preload="none" aria-label="${alt}" poster="${url(source.thumbnail)}" data-stream="${esc(hls.href)}"></video>
      <button data-play aria-label="Play video">${icon('play')}</button>
      <a class="video-fallback" href="${url(postUrl(p.uri))}" target="_blank" rel="noopener noreferrer">Watch on Bluesky ${icon('link')}</a></div>`;
  }
  function quotation(record, q, depth) {
    if (!record) return '';
    if (!q) {
      if (record.uri?.includes('/app.bsky.feed.post/') && !record.$type && !record.value)
        return `<button class="quote-card" data-action="original" data-uri="${esc(record.uri)}">${icon('quote')} Read quoted post</button>`;
      return '<div class="quote-card missing">Quoted record unavailable</div>';
    }
    const author = q.author;
    return `<aside class="quote-card"><button class="quote-head" data-action="original" data-uri="${esc(q.uri)}" title="Read quoted post">
      ${avatar(author)}<span><strong>${esc(author.displayName || author.handle)}</strong><small>@${esc(author.handle)}</small></span>${icon('quote')}</button>
      <div dir="auto" class="quote-body">${rich(q.record)}</div>${depth < 2 ? media(q, 'all', depth + 1) : ''}</aside>`;
  }
  // The Archive puts large artwork on its left leaf. The quotation and links
  // always belong to the text, including when the artwork is a video.
  function media(p, placement = 'all', depth = 0) {
    const { media: m, record, quote } = parts(p, visible);
    if (!m) return '';
    const visual = placement === 'notes' ? '' : art(p, m);
    if (placement === 'art') return visual;
    const link = m.external && website(m.external, p.author.did);
    const note = quotation(record, quote, depth);
    return (
      visual + (link || '') + note ||
      (placement === 'all'
        ? `<a href="${url(postUrl(p.uri))}" target="_blank" rel="noopener noreferrer">View attachment on Bluesky</a>`
        : '')
    );
  }
  return media;
}

// Open links deliberately. No third-party frame is contacted while paging.
// The dialog sits above the active folio, poster or paper without replacing it.
export function installViewer(pause) {
  const viewer = document.querySelector('#viewer');
  const body = viewer.querySelector('.viewport');
  const title = viewer.querySelector('strong');
  const link = viewer.querySelector('a');
  const retry = viewer.querySelector('[data-reload]');
  let current;
  const reload = () => {
    const frame = document.createElement('iframe');
    frame.title = title.textContent;
    frame.sandbox = 'allow-scripts allow-forms';
    frame.referrerPolicy = current.startsWith('https://www.youtube-nocookie.com/embed/')
      ? 'strict-origin'
      : 'no-referrer';
    frame.allow = "camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; fullscreen";
    frame.src = current;
    body.replaceChildren(frame);
  };
  retry.onclick = reload;
  viewer.querySelector('[data-dismiss]').onclick = () => viewer.close();
  viewer.onclose = () => {
    body.replaceChildren();
    current = null;
  };
  viewer.onclick = (e) => {
    if (e.target === viewer) viewer.close();
  };
  document.addEventListener('click', (e) => {
    const photo = e.target.closest('[data-photo]');
    const card = e.target.closest('a[data-webtile]');
    if (!photo && !card) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const address = webAddress(card?.href);
    current = tileAddress(address);
    if (!photo && !current) return;
    e.preventDefault();
    pause();
    pauseVideos();
    viewer.classList.toggle('lightbox', !!photo);
    retry.hidden = !!photo;
    if (photo) {
      const preview = photo.querySelector('img');
      const image = new Image();
      image.alt = preview.alt;
      image.onerror = () => {
        image.onerror = null;
        image.src = preview.src;
      };
      image.src = photo.dataset.photo;
      body.replaceChildren(image);
      title.textContent = preview.alt || 'Photograph';
      link.href = image.src;
    } else {
      link.href = address.href;
      title.textContent = address.host;
      reload();
    }
    viewer.showModal();
  });
}

export function pauseVideos(except) {
  for (const v of document.querySelectorAll('video')) {
    if (v !== except) v.pause();
  }
}
export function installPlayers(pause) {
  // The shared player owns the HLS instances and reaps detached elements.
  installVideo();
  const stop = (v) => {
    v.pause();
    v._hls?.stopLoad();
    if (!v.isConnected && v.hasAttribute('src')) {
      v.removeAttribute('src');
      v.load();
    }
  };
  const watcher = new MutationObserver((records) => {
    for (const r of records)
      for (const node of r.removedNodes) {
        if (node.nodeType !== 1 || node.isConnected) continue;
        if (node.matches('video')) stop(node);
        node.querySelectorAll('video').forEach(stop);
      }
  });
  watcher.observe(document.body, { subtree: true, childList: true });
  document.addEventListener(
    'play',
    (e) => {
      const v = e.target;
      if (!v.matches('video[data-stream]')) return;
      if (
        document.hidden ||
        !v.getClientRects().length ||
        v.closest('[inert]') ||
        (document.querySelector('dialog[open]') && !v.closest('dialog[open]')) ||
        document.querySelector('#viewer[open]') ||
        (document.querySelector('#popup[open]') && !v.closest('#popup'))
      )
        return v.pause();
      pauseVideos(v);
      pause();
    },
    true,
  );
  window.addEventListener('resize', () => {
    for (const v of document.querySelectorAll('video')) if (!v.getClientRects().length) v.pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseVideos();
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-play]');
    if (!b || b.disabled) return;
    const frame = b.closest('.cinema');
    const v = frame.querySelector('video');
    pause();
    pauseVideos(v);
    b.disabled = true;
    b.textContent = 'Loading…';
    const failed = () => {
      if (!v.isConnected) return;
      b.remove();
      frame.classList.add('failed');
    };
    v.onerror = failed;
    v.onplaying = () => b.remove();
    try {
      v.controls = true;
      // Chromium can answer "maybe" for native HLS and still reject a
      // Bluesky segment redirect. Prefer MSE when H.264 is available.
      const mse = window.MediaSource?.isTypeSupported('video/mp4; codecs="avc1.4d401e,mp4a.40.2"');
      if (nativeHls() && (!mse || window.ManagedMediaSource)) {
        v.src = v.dataset.stream;
        await v.play();
      } else {
        v.dataset.hls = v.dataset.stream;
        await play(v);
        if (!v.isConnected) return stop(v);
        if (!v._hls?.levels?.length) return failed();
        v._hls.on(window.Hls.Events.ERROR, (_, error) => {
          if (error.fatal) failed();
        });
      }
      b.remove();
    } catch (e) {
      if (e.name === 'NotAllowedError') b.remove();
      else failed();
    }
  });
}
