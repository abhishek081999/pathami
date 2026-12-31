import { h, sa, saOnly, iast, hang, rule, button, speakBtn } from '../dom.js';
import { knownCount } from '../progress.js';
import { t, pick } from '../i18n.js';
import { get, markToday, dayKey } from '../store.js';
import { STORIES } from '../../content/stories.js';
import { VERSES, VERSE, verseText } from '../../content/verses.js';
import { LESSON } from '../../content/course.js';
import { glossSheet, entry, wordBtn, tapText } from '../gloss.js';
import { playRows, metreLine } from '../tables.js';
import * as speech from '../speech.js';
import { painting } from '../art.js';

const LEVEL = { 1: 'easy', 2: 'medium', 3: 'harder' };
// One text a day for the listening part of the daily plan, easiest first.
export function readingFor() {
  const day = [...dayKey()].reduce((a, c) => a + c.charCodeAt(0), 0) + new Date().getDate();
  const ok = [...STORIES.filter(s => get().done[s.after]).map(s => '#/story/' + s.id), ...VERSES.filter(v => v.level === 1).map(v => '#/verse/' + v.id)];
  return ok[day % ok.length];
}
const row = (href, x, note) => h('a', { class: 'row', href }, hang(x.sa, 0), h('span', { class: 'rowtitle' }, pick(x)), h('span', { class: 'aside' }, note));

// The way in to the Vishnu Sahasranama, shown on Learn and Read.
export const stotraCard = () => h('a', { class: 'stotracard', href: '#/stotra' }, painting('stotra'), h('span', { class: 'hang' }, saOnly('विष्णुसहस्रनाम'), rule(knownCount() / 108)), h('span', { class: 'rowtitle' }, t('vn')), h('span', { class: 'aside' }, knownCount() ? t('vn_known', { n: knownCount(), m: 108 }) : t('vn_card')));

export default function read() {
  return { title: t('read'), node: [h('h1', { tabindex: -1 }, t('read')),
    h('section', {}, h('h2', {}, t('vn_learn')), stotraCard()),
    h('section', {}, h('h2', {}, t('stories')), h('p', { class: 'aside' }, t('stories_p')), h('ul', { class: 'cards two' }, STORIES.map(s => h('li', {}, h('a', { class: 'storycard', href: '#/story/' + s.id }, painting(s.id), h('span', { class: 'hang' }, saOnly(s.sa)), h('span', { class: 'rowtitle' }, pick(s)), h('span', { class: 'aside' }, t('after_lesson', { l: pick(LESSON[s.after]) }))))))),
    h('section', {}, h('h2', {}, t('verses')), h('p', { class: 'aside' }, t('verses_p')), VERSES.map(v => row('#/verse/' + v.id, v, `${pick(v.src)}, ${t(LEVEL[v.level])}`)))] };
}
const doneBtn = (id = 'listen') => { const b = button(t('finished_reading'), () => { markToday(id); b.textContent = t('done'); b.disabled = true; }); return b; };
const toggler = (show, hide, target) => { const b = button(t(show), () => { target.hidden = !target.hidden; b.textContent = t(target.hidden ? show : hide); b.setAttribute('aria-expanded', String(!target.hidden)); }, 'quiet'); b.setAttribute('aria-expanded', 'false'); return b; };

export function verse({ args: [id] }) {
  const v = VERSE[id];
  if (!v) return null;
  const sheet = glossSheet();
  let split = false;
  const lines = verseText(v), end = i => (i === lines.length - 1 ? '\u00a0॥' : v.lines.length === 3 || i % 2 ? '\u00a0।' : '');
  const box = h('div', { class: 'verse' + (v.metre === 'shardula' ? ' long' : '') });
  const draw = () => box.replaceChildren(...v.lines.map((q, i) => h('p', { class: 'quarter' }, h('span', { class: 'sa', lang: 'sa' }, q.map(([printed, parts], k) => [k ? ' ' : null, (split ? parts : [[printed]]).map((p, j) => [j ? ' ' : null,
    wordBtn(p[0], el => { speech.say(p[0]); sheet.show(el, split ? entry(p[0], p[1], p[2]) : [parts.length > 1 ? h('p', { class: 'joined' }, saOnly(printed), ' = ', saOnly(parts.map(x => x[0]).join(' + '))) : null, parts.map(x => entry(x[0], x[1], x[2]))]); })])]),
    h('span', { class: 'danda' }, end(i))), get().set.roman ? iast(split ? q.flatMap(w => w[1].map(p => p[0])).join(' ') : lines[i]) : null)));
  draw();
  const name = 'split', opt = (on, key) => h('label', { class: 'seg' }, h('input', { type: 'radio', name, checked: split === on, onchange: () => { split = on; draw(); } }), h('span', {}, t(key)));
  const meaning = h('div', { hidden: true }, h('p', { class: 'measure lead' }, pick(v.mean)), h('h3', {}, t('prose')), h('p', { class: 'aside' }, t('prose_p')), h('p', { class: 'ex' }, sa(v.anvaya)));
  return { title: pick(v), back: '#/read', node: [h('h1', { tabindex: -1 }, pick(v)), h('p', { class: 'aside' }, pick(v.src), '. ', t('touch_word')),
    h('div', { class: 'segs', role: 'radiogroup' }, opt(false, 'as_printed'), opt(true, 'split')), box,
    h('div', { class: 'stack row' }, playRows(() => box.children, lines, t('listen_all')), toggler('show_meaning', 'hide_meaning', meaning)), meaning,
    v.metre ? h('details', { class: 'fold' }, h('summary', {}, t('rhythm')), h('p', { class: 'aside' }, t('rhythm_p')), lines.map(metreLine)) : null,
    h('div', { class: 'stack row' }, doneBtn()), sheet.el] };
}
export function story({ args: [id] }) {
  const s = STORIES.find(x => x.id === id);
  if (!s) return null;
  const sheet = glossSheet();
  const rows = s.lines.map(([text, en, hi, who]) => h('li', {}, speakBtn(text), h('div', {}, who ? h('p', { class: 'who' }, saOnly(who)) : null, h('p', { class: 'ex' }, tapText(text, sheet, s.gloss)), get().set.roman ? h('p', {}, iast(text)) : null, h('p', { class: 'gl tr', hidden: true }, pick([en, hi])))));
  const all = button(t('show_all'), () => { const on = rows[0].querySelector('.tr').hidden; rows.forEach(r => { r.querySelector('.tr').hidden = !on; }); all.textContent = t(on ? 'hide_all' : 'show_all'); }, 'quiet');
  return { title: pick(s), back: '#/read', node: [painting(s.id), h('h1', { tabindex: -1, class: 'hanghead' }, hang(s.sa, 0), h('span', {}, pick(s))), h('p', { class: 'aside' }, s.src ? [pick(s.src), '. '] : null, t('touch_word')),
    h('ol', { class: 'examples story' }, rows), h('div', { class: 'stack row' }, playRows(() => rows, s.lines.map(l => l[0]), t('listen_all')), all, doneBtn()), sheet.el] };
}
