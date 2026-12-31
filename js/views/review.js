import { h, sa } from '../dom.js';
import { t, pick } from '../i18n.js';
import { get, save, markToday } from '../store.js';
import { due, track, dueVerses, dateText } from '../progress.js';
import { grade, nextDue } from '../srs.js';
import { buildReview, buildSentences } from '../exercises.js';
import { runSession } from '../player.js';

const MAX = 20;
export default function review() {
  const list = due(), n = Math.min(MAX, list.length), cards = get().cards, verses = dueVerses().length, learnt = Object.keys(get().stotra).length;
  return { title: t('review'), node: [
    n ? [h('h1', { tabindex: -1 }, t('review_h')), h('p', { class: 'figure' }, String(list.length)), h('p', { class: 'measure' }, t('review_p')), h('a', { class: 'btn main', href: '#/review/now' }, n === 1 ? t('review_start1') : t('review_start', { n }))]
      : [h('h1', { tabindex: -1 }, t('review_none')), h('p', { class: 'measure' }, Object.keys(cards).length ? t('review_next', { d: dateText(nextDue(cards)) }) : t('review_empty'))],
    learnt ? h('section', { class: 'more' }, h('h2', {}, t('vn')), h('p', { class: 'measure' }, verses ? t(verses === 1 ? 'vn_due1' : 'vn_due', { n: verses }) : t('vn_none_p', { d: dateText(nextDue(get().stotra)) })), h('a', { class: 'btn', href: verses ? '#/recall' : '#/stotra' }, t(verses ? 'vn_recall' : 'vn_open'))) : null,
    h('section', { class: 'more' }, h('h2', {}, t('sents_h')), h('p', { class: 'measure' }, t('sents_p')), h('a', { class: 'btn', href: '#/practice/sentences' }, t('sents_start'))),
  ] };
}
export function reviewNow() {
  const list = due().slice(0, MAX);
  if (!list.length) return review();
  const steps = buildReview(list, get().cards, Date.now()).map(q => ({ ...q, onResult: (ok, again) => { if (!again) save(s => { s.cards[q.word] = grade(s.cards[q.word], ok, Date.now()); }); } }));
  const end = ({ wrong }) => {
    markToday('words');
    const m = list.length, left = due().length;
    return [h('h1', { tabindex: -1 }, t('review_done')), h('p', { class: 'lead' }, wrong.length ? t('review_done_p', { n: m - wrong.length, m }) : t('review_all', { m })),
      h('div', { class: 'stack row' }, left ? h('a', { class: 'btn main', href: '#/review' }, t('review_start', { n: Math.min(MAX, left) })) : null, h('a', { class: left ? 'btn quiet' : 'btn main', href: '#/' }, t('to_contents')))];
  };
  return { bare: true, title: t('review'), node: runSession({ title: 'पुनः', steps, closeHref: '#/review', end }) };
}
export function sentences() {
  const steps = buildSentences(get().done, track(), Date.now());
  const end = () => {
    markToday('sentences');
    return [h('h1', { tabindex: -1 }, t('sents_done')), h('ol', { class: 'copy' }, steps.map(q => h('li', {}, h('p', { class: 'ex' }, sa(q.text)), h('p', { class: 'gl' }, pick(q.m ?? q.options[q.answer]))))),
      h('div', { class: 'stack row' }, h('a', { class: 'btn main', href: '#/' }, t('to_contents')))];
  };
  return { bare: true, title: t('sents_h'), node: runSession({ title: 'वाक्यानि', steps, closeHref: '#/review', end }) };
}
