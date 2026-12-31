import { h, hang, button, saOnly } from '../dom.js';
import { t } from '../i18n.js';
import { get, save } from '../store.js';
import { APP } from '../config.js';
import { painting, rootTree } from '../art.js';

// Two questions, then the course begins.
export default function welcome({ refresh }) {
  const setLang = l => { save(s => { s.lang = l; }); refresh(); };
  const setTrack = k => { save(s => { s.track = k; s.set.roman = k === 'new'; }); location.hash = '#/'; refresh(); };
  if (!get().lang) {
    return { bare: true, title: '', node: h('div', { class: 'welcome hero' }, rootTree('पठ्, पठति, पाठः, पठनम्, पाठकः'),
      h('div', { class: 'welcometext' }, h('h1', { class: 'wordmark', tabindex: -1 }, hang(APP.sa, 1)),
      h('p', { class: 'lead' }, 'Sanskrit from the first letter to the Gita.', h('br'), h('span', { lang: 'hi' }, 'पहले अक्षर से गीता तक संस्कृत।')),
      h('div', { class: 'stack' }, h('button', { type: 'button', class: 'btn main', lang: 'en', onclick: () => setLang('en') }, 'Learn in English'), h('button', { type: 'button', class: 'btn main', lang: 'hi', onclick: () => setLang('hi') }, 'हिन्दी में सीखें')))) };
  }
  return { bare: true, title: '', node: h('div', { class: 'welcome' }, painting('parichaya'),
    h('h1', { tabindex: -1 }, t('can_read')),
    h('p', { class: 'giant' }, saOnly('नमस्ते')),
    h('p', { class: 'measure' }, t('can_read_p')),
    h('div', { class: 'stack' }, button(t('can_read_yes'), () => setTrack('knows'), 'main'), button(t('can_read_no'), () => setTrack('new'), 'main'))) };
}
