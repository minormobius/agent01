import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Radio, KNOBS, STATIONS } from '../studio/radio/composer.js';
import { sentiment, tuning } from './tuning.js';

const lexicon = JSON.parse(readFileSync(new URL('../rite/lexicon/data/afinn.json', import.meta.url)));
const rate = (text) => tuning(text, lexicon, STATIONS, KNOBS);
assert.equal(sentiment('I can’t stand this', lexicon).score, -3);
assert.equal(sentiment('not good', lexicon).score, -2);
assert.equal(sentiment('This does not work.', lexicon).count, 1);
assert.equal(sentiment('I love joy but hate grief', lexicon).count, 4);
assert.equal(rate('https://host.example/hate @love.example').count, 0);
assert.equal(rate('constructor').count, 0);
const lines = [
  ['', 'rain on glass'],
  ['happy', 'first light'],
  ['amazing joy!', 'feria'],
  ['sad', '3 am'],
  ['awful', 'soleá'],
  ['love hate', 'blue note'],
  ['love hate love hate', 'duel'],
  ['agree', 'lullaby'],
];
const radio = new Radio({ seed: 19 });
for (const [text, station] of lines) {
  const { name, knobs } = rate(text);
  assert.equal(name, station);
  assert(KNOBS.every((k) => knobs[k] >= 0 && knobs[k] <= 1));
  const bar = radio.next(knobs);
  assert(bar.sec > 0 && bar.notes.length);
}
assert(rate('happy').knobs.light > rate('sad').knobs.light);
assert(rate('happy! happy! happy!').knobs.pace > rate('happy').knobs.pace);
console.log('AFINN phrases and all eight Duende tunings passed');
