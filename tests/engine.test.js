import test from 'node:test';
import assert from 'node:assert/strict';
import { devaToIast, devaToSlp, slpToDeva, romanToSlp, toScript, canon } from '../js/translit.js';
import { checkTyped, checkOrder } from '../js/answers.js';
import { newCard, grade, dueWords, GAPS, DAY, dayStart } from '../js/srs.js';
import { pattern } from '../js/metre.js';
import { clean } from '../js/store.js';
import { forVoice } from '../js/speech.js';
import { WORDS } from '../content/words.js';
import * as T from '../content/tables.js';
import { cells, nounTable, verbTable, lookup } from '../js/morph.js';
import { pratyahara, SOUNDS } from '../js/tables.js';

test('Devanagari turns into the standard roman spelling', () => {
  for (const [a, b] of [['कृष्णः', 'kṛṣṇaḥ'], ['ज्ञानम्', 'jñānam'], ['संस्कृतम्', 'saṃskṛtam'], ['पठामि', 'paṭhāmi'], ['ऐक्यम्', 'aikyam'], ['औषधम्', 'auṣadham'], ['सोऽहम्', "so'ham"], ['क्षत्रियः', 'kṣatriyaḥ']]) assert.equal(devaToIast(a), b);
});
test('every word survives the trip to roman and back', () => {
  for (const w of Object.keys(WORDS)) {
    assert.equal(slpToDeva(devaToSlp(w)), w);
    assert.equal(canon(slpToDeva(romanToSlp(devaToIast(w)))), canon(w), w);
  }
});
test('typed answers: exact, near and wrong', () => {
  for (const [typed, target, want] of [['रामः', 'रामः', 'exact'], ['rāmaḥ', 'रामः', 'exact'], ['raamaḥ', 'रामः', 'exact'], ['ramah', 'रामः', 'near'], ['nadi', 'नदी', 'near'], ['नदि', 'नदी', 'near'], ['phalam', 'फलम्', 'exact'], ['फलं', 'फलम्', 'exact'],
    ['फल', 'फलम्', 'wrong'], ['vanam', 'फलम्', 'wrong'], ['', 'फलम्', 'wrong'], ['  ', 'फलम्', 'wrong']]) assert.equal(checkTyped(typed, target), want, `${typed} for ${target}`);
});
test('word order is free, except for words with a fixed place', () => {
  const w = s => s.split(' ');
  assert.equal(checkOrder(w('रामः वनं गच्छति'), w('रामः वनं गच्छति')), 'exact');
  assert.equal(checkOrder(w('वनं रामः गच्छति'), w('रामः वनं गच्छति')), 'flexible');
  assert.equal(checkOrder(w('सह रामः सीतया गच्छति'), w('रामः सीतया सह गच्छति')), 'order');
  assert.equal(checkOrder(w('रामः गच्छति'), w('रामः वनं गच्छति')), 'wrong');
});
test('review gaps grow with each success and shrink after a miss', () => {
  const now = Date.UTC(2026, 0, 5, 12); let c = newCard(now);
  assert.equal(c.due, dayStart(now) + DAY);
  for (let i = 1; i < 10; i++) { c = grade(c, true, now); assert.equal(c.step, Math.min(i, GAPS.length - 1)); assert.ok(Math.abs(c.due - dayStart(now) - GAPS[c.step] * DAY) <= 3600000); }
  const miss = grade(c, false, now);
  assert.ok(miss.step < c.step && miss.due <= dayStart(now) + DAY + 3600000);
  assert.deepEqual(dueWords({ a: { step: 0, due: 5 }, b: { step: 0, due: 50 }, c: { step: 0, due: 1 } }, 10), ['c', 'a']);
});
test('metre marks light and heavy syllables', () => {
  assert.equal(pattern('धर्मक्षेत्रे कुरुक्षेत्रे'), 'gggglggg');
  assert.equal(pattern('स्यादिन्द्रवज्रा यदि तौ जगौ गः'), 'gglggllglgg');
});
test('saved data and backup files are cleaned before use', () => {
  for (const bad of [null, 5, 'x', [], { lang: 'fr', cards: { a: { step: 99, due: 1 }, b: null }, done: { x: 'yes' }, set: { size: 40, theme: 'pink' }, resume: { k1: { pos: -1, order: [] } }, stotra: { 'x9': { step: 1, due: 1 }, 5: { step: -1, due: 1 }, 6: 7 } }]) {
    const s = clean(bad);
    assert.equal(s.lang, null); assert.deepEqual(s.cards, {}); assert.deepEqual(s.stotra, {}); assert.deepEqual(s.done, {}); assert.deepEqual(s.resume, {}); assert.equal(s.set.size, 1); assert.equal(s.set.theme, 'auto');
  }
  const good = { v: 1, lang: 'hi', track: 'knows', done: { k1: 5 }, topics: {}, resume: {}, cards: { 'गजः': { step: 2, due: 9 } }, stotra: { 12: { step: 1, due: 4 }, o3: { step: 0, due: 5 } }, today: { day: '2026-1-1', done: { words: true } }, set: { roman: false, size: 1.25, speed: 'slow', theme: 'dark', voice: '' } };
  assert.deepEqual(clean(JSON.parse(JSON.stringify(good))), good);
});
test('speech text suits each voice', () => {
  assert.equal(forVoice('रामः पठति ।', 'hi'), 'रामह पठति,');
  assert.equal(forVoice('हरिः गुरुः', 'hi'), 'हरिहि गुरुहु');
  assert.equal(forVoice('पठति', 'kn'), 'ಪಠತಿ'); assert.equal(forVoice('पठति', 'te'), 'పఠతి');
  assert.equal(toScript('क्षेत्रम्', 'kn'), 'ಕ್ಷೇತ್ರಮ್');
});
test('well-known noun and verb forms are in the tables', () => {
  const n = (key, i, form) => assert.ok(cells(T.REF_NOUNS[key])[i].includes(form), `${key} ${i} ${form}`);
  n('राम.m', 6, 'रामेण'); n('राम.m', 17, 'रामाणाम्'); n('हरि.m', 9, 'हरये'); n('गुरु.m', 18, 'गुरौ'); n('पितृ.m', 3, 'पितरम्'); n('लता.f', 9, 'लतायै'); n('नदी.f', 5, 'नदीः'); n('वारि.n', 9, 'वारिणे');
  n('राजन्.m', 6, 'राज्ञा'); n('आत्मन्.m', 9, 'आत्मने'); n('विद्वस्.m', 5, 'विदुषः'); n('मनस्.n', 6, 'मनसा'); n('जगत्.n', 2, 'जगन्ति'); n('वाच्.f', 0, 'वाक्'); n('भगवत्.m', 0, 'भगवान्');
  const v = (sa, l, i, form) => assert.ok(cells(verbTable(sa)[l])[i].includes(form), `${sa} ${l} ${form}`);
  v('पठति', 'lat', 2, 'पठन्ति'); v('गच्छति', 'lrt', 0, 'गमिष्यति'); v('करोति', 'lan', 0, 'अकरोत्'); v('अस्ति', 'vl', 0, 'स्यात्'); v('भवति', 'lot', 0, 'भवतु'); v('लभते', 'lat', 6, 'लभे'); v('करोति', 'lat', 2, 'कुर्वन्ति'); v('अस्ति', 'lat', 2, 'सन्ति');
  assert.ok(cells(T.TEN_LAKARAS['भवति'].lit)[0].includes('बभूव')); assert.ok(cells(T.TEN_LAKARAS['भवति'].lun)[0].includes('अभूत्'));
});
test('tables have the right number of cells', () => {
  for (const [k, t] of Object.entries({ ...T.NOUNS, ...T.REF_NOUNS })) assert.equal(cells(t).length, 24, k);
  for (const [k, t] of Object.entries(T.PRONOUNS)) assert.ok([21, 24].includes(cells(t).length), k);
  for (const [k, v] of Object.entries({ ...T.VERBS, ...T.REF_VERBS, ...T.TEN_LAKARAS })) for (const l in v) assert.equal(cells(v[l]).length, 9, k + l);
  for (const w of Object.values(WORDS)) { if (w.gram[0] === 'v') assert.ok(verbTable(w.sa), w.sa); if (['m', 'f', 'n'].includes(w.gram)) assert.ok(nounTable(w.sa), w.sa); if (w.gram === 'adj') assert.ok(T.ADJECTIVES[w.sa], w.sa); }
});
test('a touched word is explained by its dictionary word', () => {
  assert.ok(lookup('रामेण').some(e => e.sa === 'रामः')); assert.ok(lookup('अगच्छत्').some(e => e.sa === 'गच्छति')); assert.ok(lookup('वनं').some(e => e.sa === 'वनम्'));
  assert.equal(lookup('क्ष्म्यः').length, 0);
});
test('pratyaharas come out as Panini names them', () => {
  const at = (x, it, n = 0) => SOUNDS.map((s, i) => [s, i]).filter(([s]) => s.x === x && s.it === it)[n][1];
  assert.equal(pratyahara(at('अ', false), at('च', true)).join(''), 'अइउऋऌएओऐऔ');
  assert.equal(pratyahara(at('इ', false), at('क', true)).join(''), 'इउऋऌ');
  assert.equal(pratyahara(at('य', false), at('ण', true, 1)).join(''), 'यवरल');
  assert.equal(pratyahara(at('ह', false), at('ल', true)).length, 33);
  assert.equal(pratyahara(at('ह', false), at('च', true)), null);
});
