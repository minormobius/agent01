import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const draft = JSON.parse(read('book.json'))
const {cards, refs} = draft
assert.deepEqual(draft.notes, [])
assert.deepEqual(draft.cut, [])
assert.deepEqual(draft.reading, {})
assert.deepEqual(Object.keys(draft).sort(), ['cards','cut','notes','reading','refs','title'])
assert.equal(new Set([...cards, ...refs].map(i=>i.id)).size, cards.length + refs.length)
assert.ok(cards.some(c=>c.part===1) && cards.some(c=>c.part===2))
for (const card of cards) {
  assert.ok(existsSync(new URL('art/' + card.art + '.svg', import.meta.url)), card.id)
  assert.ok(card.refs.every(id=>refs.some(r=>r.id===id)), card.id)
  assert.ok(card.links.every(id=>cards.some(c=>c.id===id && c.part!==card.part)), card.id)
}
for (const r of refs) {
  assert.ok(r.take && r.limit && r.checked && r.access, r.id)
  for (const u of [r.url, r.alt].filter(Boolean)) assert.equal(new URL(u).protocol, 'https:')
}
const app = read('app.js')
assert.match(read('index.html'), /name="author" content="minormobius"/)
assert.deepEqual(app.match(/fetch\([^)]*\)/g), ["fetch('./book.json',{credentials:'omit'})"])
assert.doesNotMatch(app, /XMLHttpRequest|sendBeacon|WebSocket|\/api\//)
assert.match(read('_headers'), /Referrer-Policy: no-referrer/)
assert.doesNotMatch(read('wrangler.jsonc'), /custom_domain/)
console.log(cards.length + ' cards, ' + refs.length + ' references. Public edition checks passed.')
