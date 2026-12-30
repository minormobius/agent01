#!/usr/bin/env node
// vendor.mjs — rebuild vendor/ from npm's own tarballs. Run by a person, never by the engine (it needs
// the network and tar). Each tarball must match the integrity below, which is npm's published value.
// Only the files bls12-381.js reaches are kept. The one edit is import paths: '@noble/hashes/x' and the
// like become relative, so nothing resolves through node_modules. MANIFEST.json records each file's
// upstream sha256 and the edits; the selftest undoes the edits and compares.
//   node vendor.mjs
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';

const PKGS = {
  'noble-curves': { npm: '@noble/curves', version: '1.9.7', integrity: 'sha512-gbKGcRUYIjA3/zCCNaWDciTMFI0dCkvou3TL8Zmy5Nc7sJ47a0jtOeZoTaMxkuqRo9cRhjOdZJXegxYE5FN/xw==' },
  'noble-hashes': { npm: '@noble/hashes', version: '1.8.0', integrity: 'sha512-jCs9ldd7NwzpgXDIf6P3+NrHh9/sD6CQdxHyjQI+h/6rDNo88ypBxxz45UDuZHz9r3tNz7N/VInSVoVdtXEI4A==' },
};
const HERE = dirname(new URL(import.meta.url).pathname), OUT = join(HERE, 'vendor');
const tmp = mkdtempSync(join(tmpdir(), 'noble-'));
for (const [dir, p] of Object.entries(PKGS)) {
  const buf = Buffer.from(await (await fetch(`https://registry.npmjs.org/${p.npm}/-/${p.npm.split('/')[1]}-${p.version}.tgz`)).arrayBuffer());
  const got = `sha512-${createHash('sha512').update(buf).digest('base64')}`;
  if (got !== p.integrity) throw new Error(`${p.npm}@${p.version}: integrity ${got}`);
  mkdirSync(join(tmp, dir)); writeFileSync(join(tmp, `${dir}.tgz`), buf);
  execFileSync('tar', ['xzf', join(tmp, `${dir}.tgz`), '-C', join(tmp, dir)]);
}
// Where an import lands. @noble/hashes/crypto is conditional upstream: node gets cryptoNode.js.
const land = (from, spec) => {
  if (spec.startsWith('.')) return posix.join(posix.dirname(from), spec);
  const m = spec.match(/^@noble\/(curves|hashes)\/(.+?)(\.js)?$/);
  return m && `noble-${m[1]}/${m[1] === 'hashes' && m[2] === 'crypto' ? 'cryptoNode' : m[2]}.js`;
};
const files = {}, todo = ['noble-curves/bls12-381.js'];
while (todo.length) {
  const f = todo.pop(); if (files[f]) continue;
  const [dir, ...rest] = f.split('/'), src = readFileSync(join(tmp, dir, 'package/esm', ...rest), 'utf8'), edits = [];
  const out = src.replace(/^((?:import|export)\b[^;]*?\bfrom\s+)(['"])([^'"]+)\2/gm, (all, head, q, spec) => {
    if (spec.startsWith('node:')) return all;
    const to = land(f, spec); if (!to) throw new Error(`${f}: cannot place ${spec}`);
    todo.push(to);
    if (spec.startsWith('.')) return all;
    let rel = posix.relative(posix.dirname(f), to); if (!rel.startsWith('.')) rel = `./${rel}`;
    edits.push([`${q}${spec}${q}`, `${q}${rel}${q}`]);
    return `${head}${q}${rel}${q}`;
  });
  files[f] = { upstream_sha256: createHash('sha256').update(src).digest('hex'), ...(edits.length ? { edits } : {}) };
  files[f].out = out;
}
rmSync(OUT, { recursive: true, force: true });
for (const [f, x] of Object.entries(files)) { mkdirSync(dirname(join(OUT, f)), { recursive: true }); writeFileSync(join(OUT, f), x.out); delete x.out; }
for (const dir of Object.keys(PKGS)) writeFileSync(join(OUT, dir, 'LICENSE'), readFileSync(join(tmp, dir, 'package/LICENSE')));
writeFileSync(join(OUT, 'package.json'), '{ "type": "module" }\n'); // node reads these .js files as ES modules
writeFileSync(join(OUT, 'MANIFEST.json'), JSON.stringify({ packages: PKGS, files: Object.fromEntries(Object.entries(files).sort()) }, null, 2) + '\n');
rmSync(tmp, { recursive: true, force: true });
console.log(`${Object.keys(files).length} files`);
