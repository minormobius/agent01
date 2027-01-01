// Looked at AFTER the test failed, so it explains and does not rescue. What if the royal livestock depot is left out?
//   node packages/lost-towns/explore.mjs
import { evidence } from './build.mjs'; import { hiddenCities } from './test.mjs'; import { median } from './model.mjs';
const SOUTH = ['Umma', 'Nippur', 'Ur', 'Uruk', 'Girsu', 'Adab', 'Zabalam', 'Lagash', 'Nigin', 'Eridu', 'Isin', 'PuzrishDagan', 'Tummal', 'Shuruppak'];
for (const [name, skip] of [['all tablets', null], ['without Puzrish-Dagan', 'PuzrishDagan']]) { const r = hiddenCities(evidence(skip), undefined, ['ABC']), s = r.rows.filter((q) => SOUTH.includes(q.town)), m = (v, k) => Math.round(median(v.map((q) => q[k])));
  console.log(name + ': all 21', m(r.rows, 'ABC'), 'km, rivals', m(r.rows, 'middle'), m(r.rows, 'company'), 'held', r.covered + '/21 | 14 in the south', m(s, 'ABC'), 'km, rivals', m(s, 'middle'), m(s, 'company'), 'held', s.filter((q) => q.inside).length + '/14'); console.log('  ', r.rows.map((q) => q.town + ' ' + Math.round(q.ABC)).join(', ')); }
