import { h, hang, rich, button } from '../dom.js';
import { t, pick } from '../i18n.js';
import { get, save } from '../store.js';
import { SYLLABUS, TOPICS, TOPIC } from '../../content/syllabus.js';
import { LESSON } from '../../content/course.js';
import { drawTables } from '../tables.js';
import { quickCheck } from '../player.js';
import { examples } from './lesson.js';
import { lessons } from '../progress.js';
import { MAP, MAP_FOR } from '../../content/maps.js';
import { FIG_FOR, figure } from '../figures.js';
import { mapCard } from './maps.js';

export default function syllabus() {
  const seen = get().topics, next = TOPICS.find(x => !seen[x.id]);
  return { title: t('syllabus'), node: [h('h1', { tabindex: -1 }, t('syllabus')), h('p', { class: 'measure' }, t('syl_p')), h('div', { class: 'cards one' }, mapCard(MAP.syllabus)),
    h('section', { class: 'contents' }, SYLLABUS.map((s, i) => h('details', { class: 'part', open: next?.stage === s }, h('summary', {}, h('span', {}, `${i + 1}. ${pick(s)}`), h('span', { class: 'when' }, t('n_of_m', { n: s.topics.filter(x => seen[x.id]).length, m: s.topics.length }))),
      s.topics.map(x => h('a', { class: 'row', href: '#/topic/' + x.id }, hang(x.sa, seen[x.id] ? 1 : 0), h('span', { class: 'rowtitle' }, pick(x)), seen[x.id] ? h('span', { class: 'vh' }, t('studied')) : null)))))] };
}
export function topic({ args: [id], refresh }) {
  const x = TOPIC[id];
  if (!x) return null;
  const at = TOPICS.indexOf(x), prev = TOPICS[at - 1], next = TOPICS[at + 1], seen = get().topics[id];
  const L = x.lesson && lessons().find(l => l.id === x.lesson) ? LESSON[x.lesson] : null;
  const mark = button(t(seen ? 'unmark' : 'mark_read'), () => { save(s => { if (s.topics[id]) delete s.topics[id]; else s.topics[id] = Date.now(); }); refresh(); }, seen ? 'quiet' : 'main');
  return { title: pick(x), back: '#/syllabus', keepScroll: true, node: [
    h('p', { class: 'aside' }, `${t('stage', { n: SYLLABUS.indexOf(x.stage) + 1 })}: ${pick(x.stage)}`),
    h('h1', { tabindex: -1, class: 'hanghead' }, hang(x.sa, seen ? 1 : 0), h('span', {}, pick(x))),
    pick(x.text).map(p => h('p', { class: 'measure' }, rich(p))),
    FIG_FOR[id] ? h('section', {}, figure(FIG_FOR[id][0], FIG_FOR[id][1])) : null,
    x.tables ? h('section', {}, drawTables(x.tables)) : null,
    x.ex ? h('section', {}, h('h2', {}, t('examples')), examples(x.ex)) : null,
    h('section', {}, h('h2', {}, t('quick')), x.q.map((q, i) => quickCheck(q, i))),
    L || x.link ? h('p', { class: 'links' }, L ? h('a', { href: '#/lesson/' + L.id }, t('practise_in'), ': ', pick(L)) : null, x.link ? h('a', { href: x.link[0] }, pick([x.link[1], x.link[2]])) : null) : null,
    MAP_FOR[id] ? h('section', { class: 'asmap' }, h('h2', {}, t('as_map')), mapCard(MAP[MAP_FOR[id]])) : null,
    h('div', { class: 'stack row' }, mark),
    h('nav', { class: 'pager' }, prev ? h('a', { href: '#/topic/' + prev.id }, h('small', {}, t('prev_topic')), pick(prev)) : h('span', {}), next ? h('a', { class: 'fwd', href: '#/topic/' + next.id }, h('small', {}, t('next_topic')), pick(next)) : null),
  ] };
}
