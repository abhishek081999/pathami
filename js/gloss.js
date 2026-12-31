import { h, sa, saOnly, speakBtn } from './dom.js';
import { t, pick } from './i18n.js';
import { WORDS } from '../content/words.js';
import { lookup } from './morph.js';
import { sameWord } from './answers.js';
import * as speech from './speech.js';

// A panel at the foot of the page that explains the word just touched.
export function glossSheet() {
  const body = h('div', { class: 'sheetbody', role: 'status' });
  let last = null;
  const close = () => { el.hidden = true; last?.classList.remove('on'); if (el.contains(document.activeElement)) last?.focus(); };
  const el = h('aside', { class: 'sheet', hidden: true, 'aria-label': t('meaning'), onkeydown: e => { if (e.key === 'Escape') close(); } }, body, h('button', { type: 'button', class: 'textbtn', onclick: close }, t('close')));
  const show = (btn, nodes) => { last?.classList.remove('on'); last = btn; btn.classList.add('on'); body.replaceChildren(...[nodes].flat(Infinity).filter(Boolean)); el.hidden = false; };
  return { el, show };
}
export const entry = (word, en, hi) => h('div', { class: 'entry short' }, speakBtn(word), h('p', { class: 'headword' }, sa(word)), h('p', {}, pick([en, hi])));
const wordLink = w => (WORDS[w] ? h('a', { href: '#/word/' + encodeURIComponent(w) }, t('full_word')) : null);

// Explains any form: "रामाय" -> Rama, "to, for; one".
export function explain(token, gloss) {
  const all = lookup(token, gloss), own = all.filter(e => e.own), use = own.length ? own : all;
  if (!use.length) return null;
  const heads = [...new Set(use.map(e => e.sa))].slice(0, 2);
  return heads.map(head => {
    const es = use.filter(e => e.sa === head), e = es[0];
    const tags = es.map(x => x.tag && pick(x.tag)).filter(Boolean).slice(0, 3);
    return h('div', { class: 'entry' }, h('p', { class: 'headword' }, sa(token), speakBtn(token)),
      h('p', {}, sameWord(head, token) || !WORDS[head] ? null : [saOnly(head), ': '], pick([e.en, e.hi])),
      tags.length ? h('p', { class: 'aside' }, tags.join(pick(['; or ', '; या ']))) : null, wordLink(head));
  });
}
export const wordBtn = (label, onclick) => h('button', { type: 'button', class: 'w sa', lang: 'sa', onclick: e => onclick(e.currentTarget) }, label);

// Running text in which every known word can be touched.
export function tapText(text, sheet, gloss) {
  // A verse mark stays on the same line as the word before it.
  return h('span', { class: 'sa', lang: 'sa' }, text.replace(/ (?=[।॥?!,])/g, '\u00a0').split(' ').map((part, i) => {
    const word = part.replace(/[।॥?!,“”\u00a0]/g, ''), info = word && explain(word, gloss);
    const [a, b] = word ? part.split(word) : [part, ''];
    const tail = b && h('span', { class: /[।॥]/.test(b) ? 'danda' : null }, b);
    return [i ? ' ' : null, info ? h('span', { class: 'keep' }, a, wordBtn(word, el => { speech.say(word); sheet.show(el, explain(word, gloss)); }), tail) : part];
  }));
}
