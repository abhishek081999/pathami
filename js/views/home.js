import { h, hang, rich } from '../dom.js';
import { t, pick, lang } from '../i18n.js';
import { get, save, today } from '../store.js';
import { APP } from '../config.js';
import { STAGES } from '../../content/course.js';
import { SYLLABUS, TOPICS } from '../../content/syllabus.js';
import { ROUTINE } from '../../content/guide.js';
import { lessons, current, share, due } from '../progress.js';
import { readingFor, stotraCard } from './read.js';
import { painting, thumb } from '../art.js';
import { MAP } from '../../content/maps.js';
import { mapCard } from './maps.js';

const TILE = { table: ['conch', 'b', 1, 128], words: ['book', 'h', 0.9], sentences: ['pen', 'g', 1.15], listen: ['parrot', 'y', 1, 110] };

export const lessonRow = l => h('a', { class: 'row', href: '#/lesson/' + l.id }, hang(l.sa, share(l)), h('span', { class: 'rowtitle' }, pick(l)), get().done[l.id] ? h('span', { class: 'vh' }, t('done')) : null);

export default function home({ refresh }) {
  const all = lessons(), now = current(), done = all.filter(l => get().done[l.id]).length, ready = due().length;
  const ticks = today();
  const goal = { table: '#/aloud', words: ready ? '#/review' : now ? '#/lesson/' + now.id : '#/review', sentences: '#/practice/sentences', listen: readingFor() };
  const half = now && get().resume[now.id];
  return { title: t('learn'), node: [
    h('div', { class: 'topline' },
      h('button', { type: 'button', class: 'textbtn', lang: lang() === 'hi' ? 'en' : 'hi', onclick: () => { save(s => { s.lang = lang() === 'hi' ? 'en' : 'hi'; }); refresh(); } }, t('other_lang')),
      h('a', { class: 'textbtn', href: '#/settings' }, t('settings'))),
    h('h1', { class: 'wordmark', tabindex: -1 }, hang(APP.sa, done / all.length)),
    h('p', { class: 'under' }, done ? t('done_of', { n: done, m: all.length }) : rich(t('lede'))),
    now ? h('section', { class: 'next' }, painting(now.stage.id), h('div', { class: 'nexttext' },
      h('h2', {}, t(half ? 'half_lesson' : done ? 'next_lesson' : 'first_lesson')),
      h('p', { class: 'nexttitle' }, pick(now)),
      h('p', { class: 'aside' }, `${t('stage', { n: STAGES.indexOf(now.stage) + 1 })}: ${pick(now.stage)}`),
      h('a', { class: 'btn main', href: '#/lesson/' + now.id }, t(half ? 'resume' : 'start'))))
      : h('section', { class: 'next' }, painting('s6'), h('div', { class: 'nexttext' }, h('h2', {}, t('course_done')), h('p', {}, t('course_done_p')), h('a', { class: 'btn main', href: '#/syllabus' }, t('syllabus')))),
    h('section', { class: 'today' }, h('h2', {}, t('today')), h('p', { class: 'aside' }, t('today_p')),
      h('ul', {}, ROUTINE.map(r => h('li', { class: ticks[r.id] ? 'is-done' : null }, thumb(...TILE[r.id]), h('a', { href: goal[r.id] }, h('span', {}, pick(r)[0]), h('small', {}, r.id === 'words' && ready ? (ready === 1 ? t('word_ready') : t('words_ready', { n: ready })) : pick(r)[1])), h('span', { class: 'when' }, ticks[r.id] ? t('done') : t('min', { n: r.min })))))),
    h('section', { class: 'contents' }, h('h2', {}, t('course')),
      h('div', { class: 'pothi' }, STAGES.map((s, i) => {
        const ls = all.filter(l => l.stage === s), n = ls.filter(l => get().done[l.id]).length;
        return h('details', { class: 'patra' + (n === ls.length ? ' full' : ''), style: { '--done': String(n / ls.length) }, open: now ? now.stage === s : i === 0 }, h('summary', {}, painting(s.id), h('span', { class: 'patratitle' }, h('span', {}, `${i + 1}. ${pick(s)}`), h('span', { class: 'when' }, t('n_of_m', { n, m: ls.length })))), h('div', { class: 'patrabody' }, ls.map(lessonRow)));
      }))),
    h('section', {}, h('h2', {}, t('vn_learn')), stotraCard()),
    h('section', {}, h('h2', {}, t('map_home')), h('ul', { class: 'cards two' }, ['world', 'gam'].map(id => h('li', {}, mapCard(MAP[id])))), h('p', { class: 'links' }, h('a', { href: '#/maps' }, t('all_maps')))),
    h('section', { class: 'more' }, h('h2', {}, h('a', { href: '#/syllabus' }, t('syllabus'))), h('p', {}, t('syl_home')), h('p', { class: 'aside' }, t('n_of_m', { n: TOPICS.filter(x => get().topics[x.id]).length, m: TOPICS.length }))),
  ] };
}
