// Run from any cwd. Keep deployment inputs, docs and test files out of the site.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const dest = join(root, 'dist');
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest);
for (const file of [
  'index.html',
  'style.css',
  'app.js',
  'mysteries.js',
  'mysteries.css',
  'mechanisms.js',
  'vault.js',
  'edition.js',
  'duende.js',
  'tuning.js',
  'media.css',
  'media.js',
  'records.js',
  'sky.js',
  'scene.js',
  'machine.js',
  'icons.js',
  'featured.json',
  'art',
  'fonts',
]) {
  cpSync(join(root, file), join(dest, file), { recursive: true });
}
cpSync(join(root, '../rite/lexicon/data/afinn.json'), join(dest, 'afinn.json'));
cpSync(join(root, '../packages/oauth-client/auth.js'), join(dest, 'packages/oauth-client/auth.js'));
cpSync(join(root, '../b/coin/compose.js'), join(dest, 'coin/compose.js'));
for (const file of [
  'folio.js',
  'folio.css',
  'friends.js',
  'lib/compose.js',
  '../bsky/lib/feedgen.js',
  '../bsky/lib/video.js',
  '../bsky/lib/blobs.js',
  'walk.js',
  'heavens.js',
  '../studio/cycle/astro.js',
  '../studio/cycle/stars.js',
  '../studio/radio/composer.js',
  '../studio/radio/stream.js',
  '../studio/radio/worker.js',
  '../studio/cycle/music.js',
  '../studio/cycle/compose.js',
  '../studio/vendor/pfsynth/pfstream.wasm',
  '../studio/vendor/pfsynth/bodies/g34.wav',
  '../studio/vendor/pfsynth/bodies/README.md',
  'floor.js',
  'gallery.js',
  'palace.js',
  'sound.js',
  'streams.js',
  'walk.css',
  '../foam/vendor/three.module.min.js',
  '../studio/lib/band.js',
  '../studio/lib/pfsynth-core.js',
  '../studio/lib/piano-worker.js',
  '../studio/vendor/pfsynth/pfsynth.wasm',
  '../studio/vendor/pfsynth/LICENSE',
  '../bsky/lib/sources.js',
  '../bsky/lib/tid.js',
  '../packages/atproto/constellation.js',
  '../packages/atproto/bsky.js',
  '../packages/atproto/jetstream.js',
]) {
  cpSync(join(root, file), join(dest, file.replace(/^\.\.\/(bsky\/)?/, '')));
}

cpSync(join(root, 'node_modules/hls.js/dist/hls.light.min.js'), join(dest, 'lib/vendor/hls/hls.min.js'));
cpSync(join(root, 'node_modules/hls.js/LICENSE'), join(dest, 'lib/vendor/hls/LICENSE'));
