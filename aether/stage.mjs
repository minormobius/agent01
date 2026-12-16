// Run from any cwd. Keep deployment inputs, docs and test files out of the site.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const dest = join(root, 'dist');
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest);
for (const file of [
  'index.html', 'style.css', 'app.js', 'sky.js', 'scene.js', 'machine.js',
  'icons.js', 'featured.json', 'art', 'fonts',
]) {
  cpSync(join(root, file), join(dest, file), { recursive: true });
}
cpSync(join(root, '../packages/oauth-client/auth.js'), join(dest, 'packages/oauth-client/auth.js'));
cpSync(join(root, '../b/coin/compose.js'), join(dest, 'coin/compose.js'));
