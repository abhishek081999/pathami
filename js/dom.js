import { get } from './store.js';
import { t } from './i18n.js';
import { devaToIast } from './translit.js';
import * as speech from './speech.js';

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
export function add(el, kids) {
  for (const k of [kids].flat(Infinity)) if (k != null && k !== false) el.append(k);
  return el;
}
export const icon = d => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d); s.append(p);
  return s;
};

// Sanskrit text, with roman spelling below when the learner wants it.
export const saOnly = (text, cls = '') => h('span', { class: `sa ${cls}`.trim(), lang: 'sa' }, text);
export const iast = text => h('span', { class: 'iast', lang: 'sa-Latn' }, devaToIast(text).replace(/ \|+$/, '').replace(/ \|+/g, '.').replace(/ ([?!])/g, '$1'));
export function sa(text, { roman = true, cls = '' } = {}) {
  if (!roman || !get().set.roman) return saOnly(text, cls);
  return h('span', { class: `duo ${cls}`.trim() }, saOnly(text), iast(text));
}
// Turns {braces} in running text into Sanskrit.
export const rich = text => text.split(/(\{[^}]+\})/).map(part => {
  if (part[0] !== '{') return part;
  const word = part.slice(1, -1);
  return /[क-हअ-औ]/.test(word) && get().set.roman ? [saOnly(word), ' ', iast(word)] : saOnly(word);
});

// The headline of the script, carried on past the last letter. p fills it from 0 to 1.
export const rule = p => h('i', { class: 'rule', 'aria-hidden': 'true', style: { '--p': String(p ?? 0) } });
export const hang = (text, p, cls = '') => h('span', { class: `hang ${cls}`.trim() }, saOnly(text), rule(p));

const SPEAKER = 'M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15 9a4 4 0 0 1 0 6M17.500 6.500a7.500 7.500 0 0 1 0 11';
export function speakBtn(text, { label, cls = '' } = {}) {
  return h('button', { type: 'button', class: `spk ${speech.hasClip(text) ? 'clip' : ''} ${cls}`.trim(), 'aria-label': `${t('listen')}: ${label ?? text}`, onclick: () => speech.say(text) }, icon(SPEAKER));
}
export const button = (label, onclick, cls = '') => h('button', { type: 'button', class: `btn ${cls}`.trim(), onclick }, label);
export const link = (href, label, cls = '') => h('a', { href, class: cls }, label);
export const toast = msg => {
  const box = document.getElementById('toast');
  box.textContent = msg; box.hidden = false;
  clearTimeout(toast.timer); toast.timer = setTimeout(() => { box.hidden = true; }, 6000);
};
