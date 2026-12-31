import test from 'node:test';
import assert from 'node:assert/strict';
import { NAMES } from '../content/names.js';
import { OPENING, NYASA, DHYANA, SHLOKAS, CLOSING, SPEAKERS, READINGS, LAST } from '../content/stotra.js';
import { ALL, UNIT, VERSES108, namesOf, alsoAt, nameQuiz, findNames, firstSyllable, covered } from '../js/stotra.js';
import { devaToIast } from '../js/translit.js';
import { pattern } from '../js/metre.js';

const DEVA = /[\u0900-\u097F]/, LATIN = /[A-Za-z]/;
const both = (en, hi, at) => { assert.ok(en && !DEVA.test(en), `English: ${at}`); assert.ok(DEVA.test(hi) && !LATIN.test(hi), `Hindi: ${at}`); };
const sanskrit = (s, at) => assert.ok(DEVA.test(s) && !LATIN.test(s) && s === s.normalize('NFC') && !/ {2}|^ | $/.test(s), `Sanskrit: ${at}: ${s}`);

test('the stotra is whole: 22 + 7 + 108 + 33 verses and exactly 1000 names', () => {
  assert.deepEqual([OPENING, DHYANA, SHLOKAS, CLOSING].map(x => x.length), [22, 7, 108, 33]);
  assert.equal(NAMES.length, 1000); assert.equal(SHLOKAS.reduce((a, s) => a + s[2] + s[3], 0), 1000);
  assert.equal(VERSES108[106].to, 1000); assert.equal(namesOf(UNIT[108]).length, 0); assert.equal(ALL.length, 170);
});
test('every name, verse and nyasa line is in Sanskrit, English and Hindi', () => {
  NAMES.forEach(([s, en, hi], i) => { sanskrit(s, i + 1); both(en, hi, `name ${i + 1}`); });
  [...OPENING, ...DHYANA, ...CLOSING].forEach((v, i) => { v.lines.forEach(l => sanskrit(l, i)); both(v.en, v.hi, v.lines[0]); if (v.who) assert.ok(SPEAKERS[v.who]); });
  NYASA.forEach(p => { both(...p.t, p.t[0]); p.rows.forEach(([s, en, hi]) => { sanskrit(s, s); both(en, hi, s); }); });
  both(LAST.en, LAST.hi, 'last'); SHLOKAS.forEach(s => s.slice(0, 2).forEach(l => sanskrit(l, l)));
});
// The names, joined by sandhi, must rebuild each half shloka with nothing left over but "and".
test('the names of each half shloka fill that half, in order', () => {
  const roman = s => devaToIast(s).replace(/[' ]/g, '').replace(/cch/g, 'tś').replace(/m̐l/g, 'nl');
  const stem = r => { const x = r.replace(/[ḥmtnkṃp]$/, ''); return x.replace(/(ai|au|[aāiīuūṛeo])$/, '') || x; };
  let n = 0;
  SHLOKAS.slice(0, 107).forEach(([a, b, x, y], i) => [[a, x], [b, y]].forEach(([line, k]) => {
    const r = roman(line); let p = 0;
    for (let j = 0; j < k; j++) {
      let s = stem(roman(NAMES[n++][0])), q = r.indexOf(s, p);
      if ((q < 0 || q - p > 4) && /^[aāiīuūṛeo]/.test(s)) { const q2 = r.indexOf(s.slice(1), p); if (q2 >= 0 && q2 - p <= 5) { q = q2; s = s.slice(1); } }
      assert.ok(q >= 0 && q - p <= 5, `shloka ${i + 1}: ${NAMES[n - 1][0]} in ${line}`); p = q + s.length;
    }
    assert.ok(r.slice(p).length <= 4 || r.endsWith('evaca'), `shloka ${i + 1}: left over: ${r.slice(p)}`);
  }));
});
test('each half shloka has 16 syllables; 54 and 92 have one more, as handed down', () => {
  const odd = [];
  SHLOKAS.forEach(([a, b], i) => [a, b].forEach(l => { if (pattern(l).length !== 16) odd.push([i + 1, pattern(l).length]); }));
  assert.deepEqual(odd, [[54, 17], [92, 17]]);
  for (const v of [...OPENING, ...CLOSING]) assert.ok(new Set(v.lines.map(l => pattern(l).length)).size === 1 && [16, 11, 12].includes(pattern(v.lines[0]).length), v.lines[0]);
  assert.deepEqual(DHYANA.map(v => [...new Set(v.lines.map(l => pattern(l).length))].join()), ['21', '21', '17', '11', '16', '12', '16']);
});
test('a name that comes back has a new meaning, and each other reading belongs to its shloka', () => {
  const said = new Map();
  NAMES.forEach(([s, en, hi], i) => { for (const m of [en, hi]) { const k = s + m; assert.ok(!said.has(k), `${s}: ${said.get(k)} and ${i + 1}: ${m}`); said.set(k, i + 1); } });
  assert.deepEqual(alsoAt({ n: 2, sa: 'विष्णुः' }), [258, 657]);
  for (const [n, [here]] of Object.entries(READINGS)) for (const w of here.split(', ')) assert.ok(namesOf(UNIT[n]).some(x => x.sa === w), `${n}: ${w}`);
});
test('practice on the names always has one right answer', () => {
  for (const u of VERSES108.slice(0, 107)) for (const seed of [1, 2]) {
    const qs = nameQuiz(u, seed); assert.equal(qs.length, namesOf(u).length);
    for (const q of qs) { const o = q.options.map(String); assert.ok(o.length === 4 && new Set(o).size === 4 && q.answer >= 0, `${u.id}: ${q.text}`); }
  }
});
test('names are found by number, Sanskrit, plain roman, English and Hindi', () => {
  assert.equal(findNames('1000')[0].sa, 'सर्वप्रहरणायुधः'); assert.deepEqual(findNames('1001'), []); assert.deepEqual(findNames('0'), []);
  assert.deepEqual(findNames('विष्णु').slice(0, 3).map(x => x.n), [2, 258, 657]); assert.equal(findNames('Vishnu')[0].n, 2); assert.equal(findNames('kesava')[0].n, 23);
  assert.ok(findNames('lotus').length > 5); assert.ok(findNames('कमल').length > 5); assert.deepEqual(findNames('zzz'), []); assert.deepEqual(findNames('  '), []); assert.deepEqual(findNames('(*'), []);
});
test('covering words: half, then all but the first syllable, then all', () => {
  assert.deepEqual([0, 1, 2, 3].map(l => [0, 1, 2].map(i => covered(l, i))), [[false, false, false], [false, true, false], [true, true, true], [true, true, true]]);
  assert.equal(firstSyllable('विश्वं'), 'वि'); assert.equal(firstSyllable('स्थविष्ठः'), 'स्थ'); assert.equal(firstSyllable('ऋषिर्नाम्नां'), 'ऋ'); assert.equal(firstSyllable('श्रीमान्'), 'श्री');
  for (const u of ALL) for (const l of u.lines) for (const w of l.split(' ')) assert.ok(w.startsWith(firstSyllable(w)), w);
});
