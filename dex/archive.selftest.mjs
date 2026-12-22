import {readFileSync, existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const file = p => new URL(p, import.meta.url)
const {sites, posts, logs} = JSON.parse(readFileSync(file('archive.json'), 'utf8'))
const ids = new Set(sites.map(a => a.id))
assert.equal(ids.size, sites.length)
assert.ok(sites.length >= 843 && posts.length >= 729 && logs.length >= 3913)
for (const a of sites) {
  assert.ok(a.id && a.name && a.intro && a.subject && Date.parse(a.date))
  assert.ok(!a.url || a.url.startsWith('https://'))
  for (const id of a.links) assert.ok(ids.has(id), id)
}
for (const item of [...logs, ...posts]) {
  for (const id of item.sites) assert.ok(ids.has(id), id)
  assert.ok(Date.parse(item.date))
}
for (const p of ['index.html','book.svg','wiki.js','style.css','art/coast.webp','art/places.webp','art/scenes.webp','fonts/inter-normal.woff2','fonts/lora-normal.woff2','fonts/lora-italic.woff2']) assert.ok(existsSync(file(p)), p)
console.log('Minodex archive OK', sites.length, posts.length, logs.length)
