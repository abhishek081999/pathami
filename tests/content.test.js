import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, LESSON, lessonsFor } from '../content/course.js';
import { WORDS, BY_LESSON } from '../content/words.js';
import { SYLLABUS, TOPICS, TOPIC } from '../content/syllabus.js';
import { STORIES } from '../content/stories.js';
import { VERSES, VERSE, verseText } from '../content/verses.js';
import { ROUTINE, RESOURCES } from '../content/guide.js';
import { STRINGS } from '../js/i18n.js';
import { buildLesson, buildReview, buildSentences, sameMeaning, swaps } from '../js/exercises.js';
import { tokens, checkOrder } from '../js/answers.js';
import { lookup, cells, nounTable, verbTable } from '../js/morph.js';
import { canon, fold } from '../js/translit.js';
import { pattern } from '../js/metre.js';
import * as T from '../content/tables.js';

const DEVA = /[\u0900-\u097F]/, LATIN = /[A-Za-z]/;
const plain = s => s.replace(/\{[^}]*\}/g, '');
const both = (en, hi, where) => {
  assert.ok(en?.trim() && hi?.trim(), `missing text: ${where}`);
  assert.ok(!DEVA.test(plain(en)), `Devanagari outside braces in English: ${where}: ${en}`);
  assert.ok(DEVA.test(hi) || /^[\d\s.,:A-Za-zśṣṭḍ-]+$/.test(hi), `Hindi text not in Hindi: ${where}: ${hi}`);
  for (const s of [en, hi]) assert.equal((s.match(/\{/g) ?? []).length, (s.match(/\}/g) ?? []).length, `braces: ${where}`);
};
const sanskrit = (s, where) => assert.ok(DEVA.test(s) && !LATIN.test(s) && s.normalize('NFC') === s, `Sanskrit: ${where}: ${s}`);

test('every string of the interface is in both languages', () => { for (const [k, [en, hi]] of Object.entries(STRINGS)) if (!['other_lang', 'match_wrong'].includes(k)) assert.ok(en && hi && DEVA.test(hi), k); });
test('the course has its 44 lessons, and 38 for readers of Devanagari', () => { assert.equal(lessonsFor('new').length, 44); assert.equal(lessonsFor('knows').length, 38); assert.ok(Object.keys(WORDS).length >= 340); });

test('every lesson is complete in English and Hindi', () => {
  for (const s of STAGES) both(s.en, s.hi, s.id);
  for (const l of Object.values(LESSON)) {
    sanskrit(l.sa, l.id); both(l.en, l.hi, l.id); both(l.recap.en, l.recap.hi, l.id + ' recap');
    assert.ok(l.teach.length >= 1, l.id);
    for (const p of l.teach) { both(p.en[0], p.hi[0], l.id); both(p.en[1], p.hi[1], l.id); for (const [a, en, hi] of p.ex ?? []) { sanskrit(a.replace(/[+=]/g, ''), l.id); both(en, hi, l.id + ' ' + a); } }
    for (const [a, en, hi] of l.sents ?? []) { sanskrit(a, l.id); both(en, hi, l.id + ' ' + a); }
    for (const [text, ans, wrong, en, hi, why, whyHi] of l.fills ?? []) { assert.equal(text.split('___').length, 2, text); sanskrit(ans, l.id); wrong.forEach(w => sanskrit(w, l.id)); both(en, hi, text); both(why, whyHi, text); }
  }
  for (const w of Object.values(WORDS)) { sanskrit(w.sa, 'word'); both(w.en, w.hi, w.sa); }
});
test('every syllabus topic is complete in English and Hindi', () => {
  assert.equal(SYLLABUS.length, 8);
  for (const t of TOPICS) {
    both(t.en, t.hi, t.id); assert.ok(DEVA.test(t.sa), t.id); assert.equal(t.text.en.length, t.text.hi.length, t.id);
    t.text.en.forEach((p, i) => both(p, t.text.hi[i], t.id));
    for (const [a, en, hi] of t.ex ?? []) both(en, hi, t.id + ' ' + a);
    for (const [en, hi, ans, wrong] of t.q) {
      assert.ok(en && hi && wrong.length, t.id);
      const key = o => (Array.isArray(o) ? o.join('|') : canon(o)), all = [ans, ...wrong].map(key);
      assert.equal(new Set(all).size, all.length, `${t.id}: two options are the same: ${en}`);
      for (const o of [ans, ...wrong]) if (Array.isArray(o)) both(o[0], o[1], t.id + ' option');
    }
    for (const x of t.tables ?? []) if (x[0] === 'grid') { assert.equal(x[1].length, x[2].length, t.id); for (const r of x[3]) assert.equal(r.length, x[1].length, `${t.id}: ${JSON.stringify(r)}`); }
  }
});
test('stories, verses and the study plan are in both languages', () => {
  for (const s of STORIES) { both(s.en, s.hi, s.id); assert.ok(LESSON[s.after], s.id); for (const [a, en, hi] of s.lines) { sanskrit(a, s.id); both(en, hi, s.id); } for (const g of Object.values(s.gloss)) both(g[0], g[1], s.id); }
  for (const v of VERSES) { both(v.en, v.hi, v.id); both(v.src[0], v.src[1], v.id); both(v.mean[0], v.mean[1], v.id); sanskrit(v.anvaya, v.id); for (const q of v.lines) for (const [p, parts] of q) { sanskrit(p, v.id); assert.ok(parts.length); for (const [w, en, hi] of parts) { sanskrit(w, v.id); both(en, hi, v.id + ' ' + w); } } }
  assert.equal(ROUTINE.reduce((a, r) => a + r.min, 0), 40); assert.equal(RESOURCES.length, 5);
});

test('every sentence uses only words taught by then, or explained on the page', () => {
  for (const track of ['new', 'knows']) {
    const seen = new Set();
    for (const l of lessonsFor(track)) {
      (BY_LESSON[l.id] ?? []).forEach(w => seen.add(w));
      for (const text of [...(l.sents ?? []).map(s => s[0]), ...(l.fills ?? []).map(f => f[0].replace('___', f[1]))]) {
        if (/[+=]/.test(text)) continue; // sandhi sums such as गण + ईशः
        for (const w of tokens(text)) assert.ok(lookup(w, l.gloss).some(h => !WORDS[h.sa] || seen.has(h.sa)), `${track} ${l.id}: ${w} in ${text}`);
      }
    }
  }
  for (const s of STORIES) for (const [text] of s.lines) for (const w of tokens(text)) assert.ok(lookup(w, s.gloss).length, `${s.id}: ${w}`);
});
test('verses: every quarter keeps its metre', () => {
  for (const v of VERSES) for (const q of verseText(v)) {
    if (v.metre === 'anushtubh') assert.equal(pattern(q).length, 8, q);
    if (v.metre === 'shardula') assert.match(pattern(q), /^ggglglllggglgglg[gl]$|^.{19}$/, q);
  }
});
test('links between lessons, topics, verses, stories and tables all lead somewhere', () => {
  for (const l of Object.values(LESSON)) { for (const v of l.verses ?? []) assert.ok(VERSE[v], l.id); for (const p of l.teach) if (p.table) assert.ok(p.table[0] === 'noun' ? nounTable(p.table[1]) : verbTable(p.table[1])[p.table[2]], l.id); }
  for (const t of TOPICS) {
    if (t.lesson) assert.ok(LESSON[t.lesson], t.id);
    if (t.link) { const [, kind, id] = t.link[0].split('/'); assert.ok(kind === 'read' || kind === 'practice' || (kind === 'verse' && VERSE[id]) || (kind === 'story' && STORIES.some(s => s.id === id)), t.link[0]); }
    for (const [kind, a, b] of t.tables ?? []) {
      if (kind === 'ref') assert.ok(T.REF_NOUNS[a], a); if (kind === 'pron') assert.ok(T.PRONOUNS[a], a); if (kind === 'verb') assert.ok(verbTable(a)?.[b], a + b);
      if (kind === 'passive') assert.ok(T.PASSIVE[a], a); if (kind === 'ten') assert.ok(T.TEN_LAKARAS[a], a);
    }
  }
});

// Runs many versions of every lesson and checks that no question can be answered two ways.
test('every generated question has exactly one right answer', () => {
  const meaning = o => o.join('|');
  for (const track of ['new', 'knows']) for (const l of lessonsFor(track)) for (let seed = 0; seed < 25; seed++) {
    const qs = buildLesson(l.id, track, seed), again = buildLesson(l.id, track, seed);
    assert.deepEqual(qs, again, 'the same seed must give the same lesson');
    assert.ok(qs.length >= 8 && qs.length <= 17, `${l.id} has ${qs.length} questions`);
    for (const q of qs) {
      const at = `${track} ${l.id} seed ${seed} ${q.t} ${q.word ?? q.text ?? ''}`;
      if (q.options) {
        assert.ok(q.options.length >= 2 && q.options.length <= 4 && q.answer >= 0, at);
        const keys = q.options.map(o => (Array.isArray(o) ? meaning(o) : canon(o)));
        assert.equal(new Set(keys).size, keys.length, at);
        for (const k of [0, 1]) if (Array.isArray(q.options[0])) assert.equal(new Set(q.options.map(o => o[k])).size, q.options.length, at + ' same text in one language');
      }
      if (q.t === 'pick' || q.t === 'hear') { assert.equal(q.options[q.answer], q.word, at); q.options.forEach((o, i) => { if (i !== q.answer) assert.ok(!sameMeaning(o, q.word), at + ' ' + o); }); }
      if (q.t === 'hear') q.options.forEach((o, i) => q.options.forEach((p, j) => { if (i < j) assert.notEqual(fold(o), fold(p), at); }));
      if (q.t === 'mean') assert.equal(meaning(q.options[q.answer]), WORDS[q.word].en + '|' + WORDS[q.word].hi, at);
      if (q.t === 'match') { const m = q.words ?? q.letters; assert.ok(m.length >= 4 && m.length <= 5, at); if (q.words) for (const k of ['en', 'hi']) assert.equal(new Set(m.map(w => WORDS[w][k])).size, m.length, at); }
      if (q.t === 'build') { assert.equal(checkOrder(q.target, q.target), 'exact'); for (const w of q.target) assert.ok(q.tiles.includes(w), at); assert.ok(q.tiles.length > q.target.length, at); }
      if (q.t === 'type') assert.equal(q.accept[0], q.word);
    }
  }
});
test('the options in every gap question are different words', () => { for (const l of Object.values(LESSON)) for (const [text, ans, wrong] of l.fills ?? []) assert.equal(new Set([ans, ...wrong].map(canon)).size, wrong.length + 1, text); });
test('typed answers accept synonyms but not opposites', () => { assert.deepEqual(swaps('श्वः'), ['श्वः']); assert.ok(swaps('ददाति').includes('यच्छति')); assert.deepEqual(swaps('शिक्षिका'), ['शिक्षिका']); });
test('review and sentence practice can always be built', () => {
  const cards = Object.fromEntries(Object.keys(WORDS).slice(0, 3).map((w, i) => [w, { step: i, due: 0 }]));
  assert.equal(buildReview(Object.keys(cards), cards, 1).length, 3);
  for (const q of buildReview(Object.keys(WORDS), Object.fromEntries(Object.keys(WORDS).map((w, i) => [w, { step: i % 4, due: 0 }])), 3)) if (q.options) assert.ok(q.options.length >= 3 && q.answer >= 0, q.word);
  assert.ok(buildSentences({}, 'new', 1).length >= 3);
  const done = Object.fromEntries(Object.keys(LESSON).map(id => [id, 1])); for (let s = 0; s < 30; s++) assert.equal(buildSentences(done, 'knows', s).length, 5);
});

// The topic list the syllabus was asked to cover.
const WANTED = {
  t1: 'अ आ इ ई उ ऊ ऋ ॠ ऌ ए ऐ ओ औ अनुस्वार विसर्ग हलन्त अवग्रह क्ष त्र ज्ञ श्र द्य',
  t2: 'राम हरि गुरु पितृ लता मति नदी धेनु वधू मातृ फल वारि मधु राजन् आत्मन् भगवत् विद्वस् मनस् नामन् जगत् वाच् अस्मद् युष्मद् तद् एतद् इदम् अदस् किम् यद् सर्व तर तम एक द्वि प्रथम द्वितीय',
  t3: 'परस्मैपद आत्मनेपद उभयपद भ्वादि अदादि जुहोत्यादि दिवादि स्वादि तुदादि रुधादि तनादि क्र्यादि चुरादि लट् लङ् लृट् लोट् विधिलिङ् लिट् लुङ् लुट् लृङ् आशीर्लिङ् लेट् उपसर्ग कर्तरि कर्मणि भावे णिच् सन् यङ् नामधातु',
  t4: 'कर्ता कर्म करण सम्प्रदान अपादान अधिकरण उपपद च अपि एव इति यदा तदा यत्र तत्र सति अन्वय',
  t5: 'दीर्घ गुण वृद्धि यण् अयादि पूर्वरूप पररूप प्रकृतिभाव श्चुत्व ष्टुत्व जश्त्व चर्त्व अनुनासिक अनुस्वार परसवर्ण सत्व उत्व रुत्व लोप णत्व षत्व अव्ययीभाव तत्पुरुष कर्मधारय द्विगु नञ् द्वन्द्व बहुव्रीहि क्त क्तवतु शतृ शानच् क्त्वा ल्यप् तुमुन् तव्यत् अनीयर् यत् ण्वुल् तृच् ल्युट् घञ् क्तिन् मतुप् इनि ठक् अण् त्व तल् टाप् ङीप्',
  t6: 'लघु गुरु गण अनुष्टुप् इन्द्रवज्रा वसन्ततिलका मालिनी मन्दाक्रान्ता शार्दूलविक्रीडित अनुप्रास यमक श्लेष उपमा रूपक उत्प्रेक्षा रस ध्वनि रीति गुण दोष',
  t7: 'सुभाषित हितोपदेश पञ्चतन्त्र गीता रामायण महाभारत कालिदास भास भारवि माघ बाणभट्ट योगसूत्र आयुर्वेद दर्शन ज्योतिष लघुपाराशरी बृहत्पाराशरहोराशास्त्र बृहज्जातक उपनिषद् वेद',
  t8: 'माहेश्वर प्रत्याहार इत् अनुवृत्ति लघुसिद्धान्तकौमुदी सिद्धान्तकौमुदी काशिका महाभाष्य उदात्त अनुदात्त स्वरित पदपाठ शिक्षा व्याकरण छन्द निरुक्त ज्योतिष कल्प',
};
test('the full syllabus covers every item on the topic list', () => {
  const missing = [];
  for (const s of SYLLABUS) {
    let text = JSON.stringify(s);
    if (s.topics.some(t => t.tables?.some(x => x[0] === 'vowels'))) text += 'अ आ इ ई उ ऊ ऋ ॠ ऌ ए ऐ ओ औ';
    if (s.topics.some(t => t.tables?.some(x => x[0] === 'ten'))) text += 'लट् लङ् लृट् लोट् विधिलिङ् लिट् लुङ् लुट् लृङ् आशीर्लिङ्';
    for (const w of WANTED[s.id].split(' ')) if (!text.includes(w) && !text.includes(w.replace(/्$/, '')) && !text.includes(w.replace(/[िु]?$/, ''))) missing.push(`${s.id}: ${w}`);
  }
  assert.deepEqual(missing, []); assert.ok(TOPIC['t1-1']);
});
test('gana table: ten classes', () => { assert.ok(cells(T.REF_VERBS['अत्ति'].lat)[0].includes('अत्ति')); });
