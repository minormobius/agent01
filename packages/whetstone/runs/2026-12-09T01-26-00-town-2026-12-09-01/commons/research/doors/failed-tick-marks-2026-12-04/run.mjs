// standalone: node run.mjs <path to miniphim-works.mjs>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
const B = await import(pathToFileURL(resolve(process.argv[2])).href);
const src = readFileSync(new URL('./block.mjs', import.meta.url), 'utf8');
await new (Object.getPrototypeOf(async function () {}).constructor)('assert', 'B', src)(assert, B);
console.log('9c ok');
