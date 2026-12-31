import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, MAP, MAP_FOR } from '../content/maps.js';
import { LESSON } from '../content/course.js';
import { TOPICS, TOPIC } from '../content/syllabus.js';
import { VERBS, TEN_LAKARAS } from '../content/tables.js';
import { nounTable, cells } from '../js/morph.js';
import { halves } from '../js/mindmap.js';
import { FIGURES, FIG_FOR, JOINS, joinVowels } from '../js/figures.js';

const DEVA = /[\u0900-\u097F]/, LATIN = /[A-Za-z]/, plain = s => s.replace(/\{[^}]*\}/g, '');
const walk = (kids, f) => kids.forEach(k => { f(k); walk(k[3]?.kids ?? [], f); });
const words = (id, i) => MAP[id].kids[i][3].kids.map(k => k[0]);

test('every map is complete in both languages and every link leads somewhere', () => {
  for (const m of MAPS) {
    for (const s of [m.en, m.hi, ...m.about]) assert.ok(s?.trim(), m.id);
    walk(m.kids, ([sa, en, hi, more = {}]) => {
      const at = `${m.id}: ${sa}`;
      assert.ok(DEVA.test(sa) && !LATIN.test(sa), at); assert.ok(en?.trim() && hi?.trim(), at); assert.ok(!DEVA.test(plain(en)), at + ' ' + en);
      if (more.ex) { assert.ok(DEVA.test(more.ex[0]) && !LATIN.test(more.ex[0]), at); assert.ok(more.ex[1] && DEVA.test(more.ex[2]), at); }
      if (more.note) assert.ok(more.note[0] && DEVA.test(more.note[1]), at);
      if (more.to) { const [, kind, id] = more.to.split('/'); assert.ok(kind === 'lesson' ? LESSON[id] : TOPIC[id], at + ' ' + more.to); }
    });
    const cut = halves(m); assert.ok(cut >= 1 && cut < m.kids.length, m.id);
  }
  for (const [k, id] of Object.entries(MAP_FOR)) assert.ok((LESSON[k] || TOPIC[k]) && MAP[id], k);
});
test('the syllabus map has every topic once', () => {
  const seen = []; walk(MAP.syllabus.kids, k => { if (k[3]?.topic) seen.push(k[3].topic); });
  assert.deepEqual(seen.sort(), TOPICS.map(x => x.id).sort());
});
test('forms in the maps agree with the checked tables', () => {
  const first = (v, l) => cells(VERBS[v][l])[0][0];
  for (const [id, v] of [['gam', 'गच्छति'], ['kr', 'करोति']]) assert.deepEqual(words(id, 0), ['lat', 'lan', 'lrt', 'lot', 'vl'].map(l => first(v, l)), id);
  const path = JSON.stringify(TEN_LAKARAS); walk(MAP.tenses.kids, k => { if (k[3]?.ex && k[0] !== 'लेट्') { const said = k[3].ex[0].split(' ').filter(w => /पठ|पाठ/.test(w)); assert.ok(said.length && said.every(w => path.includes(w)), k[3].ex[0]); } });
  const rama = cells(nounTable('रामः')), kah = cells(nounTable('कः'));
  MAP.cases.kids.slice(0, 7).forEach(([, , , more], i) => { const [q, a] = more.kids.map(k => k[0]); assert.ok(kah[i * 3].includes(q), q); assert.ok(rama[i * 3].includes(a), a); });
});
test('diagrams: placed on real pages, and vowels join by rule', () => {
  for (const [k, [id, , page]] of Object.entries(FIG_FOR)) { assert.ok(FIGURES.some(f => f.id === id), k); if (LESSON[k]) assert.ok(page < LESSON[k].teach.length, k); else assert.ok(TOPIC[k], k); }
  for (const a of 'अआइईउऊऋ') for (const b of 'अआइईउऊऋएऐओऔ') { const [r, rule, k] = joinVowels(a, b); assert.ok(r && rule && JOINS[k], a + b); }
  const SIGN = { 'ा': 'आ', 'ि': 'इ', 'ी': 'ई', 'ु': 'उ', 'ू': 'ऊ', 'ृ': 'ऋ' }, AS = { 'आ': 'ा', 'ई': 'ी', 'ऊ': 'ू', 'ॠ': 'ॄ', 'ए': 'े', 'ऐ': 'ै', 'ओ': 'ो', 'औ': 'ौ', 'अर्': 'र्' };
  for (const [k, line] of Object.entries(JOINS)) {
    const [x, y, z] = line.split(' '), end = SIGN[x.at(-1)] ?? 'अ', stem = SIGN[x.at(-1)] ? x.slice(0, -1) : x, [r, , key] = joinVowels(end, y[0]);
    assert.equal(key, k, line); assert.equal(z, stem + (AS[r] ?? '्' + r) + y.slice(1), line);
  }
});
