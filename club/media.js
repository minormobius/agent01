// club/media.js — pictures and voice notes, in the browser. No dependencies.
//
// Pictures are downscaled before upload: longest edge ≤ 2000 px, JPEG, stepping
// quality down until it fits under MAX_IMAGE (950 KB). A phone photo is 3–8 MB
// and would be wasteful to store and slow to load; the lexicon caps images at 2 MB.
//
// Voice notes use MediaRecorder at 32 kbps Opus (≈240 KB a minute), capped at
// MAX_VOICE_MS. Chrome and Firefox record audio/webm, Safari audio/mp4; both play
// back in current browsers. The blob goes up as recorded, with its base MIME type.

export const MAX_IMAGE = 950 * 1024;
export const MAX_EDGE = 2000;
export const MAX_VOICE_MS = 3 * 60 * 1000;

/** A File → { blob, width, height } JPEG that fits under MAX_IMAGE. */
export async function shrinkImage(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bmp) throw new Error(`can't read ${file.name || 'that image'}`);
  let scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
  for (let attempt = 0; attempt < 6; attempt++) {
    const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);                 // transparent PNGs get a page, not black
    g.drawImage(bmp, 0, 0, w, h);
    for (const q of [0.86, 0.78, 0.7, 0.6]) {
      const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', q));
      if (blob && blob.size <= MAX_IMAGE) { bmp.close?.(); return { blob, width: w, height: h }; }
    }
    scale *= 0.8;
  }
  bmp.close?.();
  throw new Error('that image would not shrink under 1 MB');
}

/** The best format this browser can record, or null when it cannot record audio. */
export function recordingType() {
  if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) return null;
  for (const t of ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']) if (MediaRecorder.isTypeSupported?.(t)) return t;
  return '';
}

/**
 * Record a voice note. `start()` asks for the microphone; `stop()` resolves
 * { blob, mime, durationMs }. Stops itself at MAX_VOICE_MS. `onTick(ms)` fires
 * twice a second while recording. The microphone is released on stop.
 */
export function recorder({ onTick, onAutoStop } = {}) {
  let rec = null, stream = null, chunks = [], t0 = 0, timer = null, done = null;
  const release = () => { clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  return {
    async start() {
      const type = recordingType();
      if (type === null) throw new Error("this browser can't record audio");
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 });
      chunks = [];
      done = new Promise((resolve, reject) => {
        rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
        rec.onerror = (e) => { release(); reject(e.error || new Error('recording failed')); };
        rec.onstop = () => {
          release();
          const mime = (rec.mimeType || type || 'audio/webm').split(';')[0];
          resolve({ blob: new Blob(chunks, { type: mime }), mime, durationMs: Math.round(performance.now() - t0) });
        };
      });
      rec.start(1000);
      t0 = performance.now();
      timer = setInterval(() => {
        const ms = performance.now() - t0;
        onTick?.(ms);
        if (ms >= MAX_VOICE_MS && rec.state === 'recording') { rec.stop(); onAutoStop?.(); }
      }, 500);
    },
    stop() { if (rec && rec.state === 'recording') rec.stop(); return done; },
    get recording() { return !!rec && rec.state === 'recording'; },
    cancel() { if (rec && rec.state === 'recording') { rec.onstop = () => release(); rec.stop(); } else release(); },
  };
}

export const clock = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
