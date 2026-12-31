import { h, sa, rich, speakBtn, saOnly } from '../dom.js';
import { t, pick } from '../i18n.js';
import { get, save, markToday } from '../store.js';
import { LESSON } from '../../content/course.js';
import { BY_LESSON, WORDS } from '../../content/words.js';
import { VERSE } from '../../content/verses.js';
import { STORIES } from '../../content/stories.js';
import { TOPICS } from '../../content/syllabus.js';
import { buildLesson } from '../exercises.js';
import { runSession } from '../player.js';
import { drawTable, letterRow, metreLine } from '../tables.js';
import { track, lessons, finishLesson } from '../progress.js';
import { HINT } from '../../content/letters.js';
import * as speech from '../speech.js';
import { hasPic, pic, painting } from '../art.js';
import { FIG_FOR, figure } from '../figures.js';
import { MAP, MAP_FOR } from '../../content/maps.js';
import { mapCard } from './maps.js';

export const examples = list => h('ul', { class: 'examples' }, list.map(([s, en, hi]) => h('li', {}, speakBtn(s), h('div', {}, h('p', { class: 'ex' }, sa(s)), h('p', { class: 'gl' }, rich(pick([en, hi])))), hasPic(s) ? pic(s) : null)));
const head = text => h('h1', { tabindex: -1 }, text);

export default function lesson({ args: [id], refresh }) {
  const L = LESSON[id];
  if (!L) return null;
  const saved = get().resume[id], use = saved && saved.track === track() ? saved : null;
  const seed = use?.seed ?? Date.now() % 100000;
  const words = BY_LESSON[id] ?? [];
  const pages = [
    ...(L.letters ? [{ page: () => [head(t('letters')), h('p', { class: 'aside' }, t(speech.voice() ? 'letters_p' : 'letters_q')), letterRow(L.letters.map(l => [l, HINT[l]?.en ?? '', HINT[l]?.hi ?? '']))] }] : []),
    ...L.teach.map((p, i) => ({ page: () => [head(rich(pick(p)[0])), h('p', { class: 'measure' }, rich(pick(p)[1])), FIG_FOR[id]?.[2] === i ? figure(FIG_FOR[id][0], FIG_FOR[id][1]) : null, p.ex ? examples(p.ex) : null, p.table ? drawTable(p.table) : null] })),
    ...(L.rhythm ? [{ page: () => [head(t('rhythm')), h('p', { class: 'aside' }, t('rhythm_p')), ['वक्रतुण्ड महाकाय', 'सूर्यकोटिसमप्रभ'].map(x => [h('p', { class: 'ex' }, saOnly(x), speakBtn(x)), metreLine(x)])] }] : []),
    ...(words.length ? [{ page: () => [head(t('new_words')), h('p', { class: 'aside' }, t(speech.voice() ? 'new_words_p' : 'new_words_q')), examples(words.map(w => [w, WORDS[w].en, WORDS[w].hi]))] }] : []),
  ];
  // Letters read best after the first idea has been explained.
  if (L.letters) pages.splice(1, 0, pages.shift());
  const steps = [...pages, ...buildLesson(id, track(), seed)];
  const ok = use && use.order.every(i => i < steps.length) && use.pos < use.order.length;

  const end = () => {
    const added = finishLesson(id);
    markToday('words');
    const all = lessons(), next = all[all.findIndex(l => l.id === id) + 1];
    const topics = TOPICS.filter(x => x.lesson === id), reads = STORIES.filter(s => s.after === id);
    return [painting(L.stage.id), h('h1', { tabindex: -1 }, t('lesson_done')), h('p', { class: 'measure lead' }, rich(pick(L.recap))),
      added ? h('p', { class: 'aside' }, t('words_added', { n: added })) : null,
      h('div', { class: 'stack row' }, next ? h('a', { class: 'btn main', href: '#/lesson/' + next.id }, t('next_lesson'), ': ', pick(next)) : h('a', { class: 'btn main', href: '#/syllabus' }, t('syllabus')), h('a', { class: 'btn quiet', href: '#/' }, t('to_contents'))),
      L.verses || reads.length ? h('section', {}, h('h2', {}, t('read_now')), h('ul', { class: 'plain' }, (L.verses ?? []).map(v => h('li', {}, h('a', { href: '#/verse/' + v }, saOnly(VERSE[v].sa), ' ', pick(VERSE[v])))), reads.map(s => h('li', {}, h('a', { href: '#/story/' + s.id }, saOnly(s.sa), ' ', pick(s)))))) : null,
      MAP_FOR[id] ? h('section', { class: 'asmap' }, h('h2', {}, t('as_map')), mapCard(MAP[MAP_FOR[id]])) : null,
      topics.length ? h('section', {}, h('h2', {}, t('deeper')), h('ul', { class: 'plain' }, topics.map(x => h('li', {}, h('a', { href: '#/topic/' + x.id }, saOnly(x.sa), ' ', pick(x)))))) : null];
  };
  const session = runSession({ title: L.sa, steps, saved: ok ? structuredClone({ pos: use.pos, order: use.order, wrong: use.wrong }) : null, closeHref: '#/', end,
    onSave: s => save(st => { st.resume[id] = { ...structuredClone(s), seed, track: track() }; }) });
  const restart = ok && use.pos > 0 ? h('button', { type: 'button', class: 'textbtn', onclick: () => { save(s => { delete s.resume[id]; }); refresh(); } }, t('start_over')) : null;
  if (restart) session.querySelector('.sessionbar').append(restart);
  return { bare: true, title: pick(L), node: session };
}
