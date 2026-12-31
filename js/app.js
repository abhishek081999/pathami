import { h, add, icon } from './dom.js';
import { t, lang } from './i18n.js';
import { APP } from './config.js';
import * as store from './store.js';
import * as speech from './speech.js';
import { toast } from './dom.js';
import welcome from './views/welcome.js';
import home from './views/home.js';
import lesson from './views/lesson.js';
import review, { reviewNow, sentences } from './views/review.js';
import read, { verse, story } from './views/read.js';
import reference, { word, aloud } from './views/reference.js';
import syllabus, { topic } from './views/syllabus.js';
import settings from './views/settings.js';
import maps, { map, figurePage } from './views/maps.js';

// The stotra and its thousand names load when they are first opened.
let chant = null;
const late = name => ctx => {
  if (chant) return chant[name](ctx);
  const here = location.hash;
  import('./views/stotra.js').then(m => { chant = m; if (location.hash === here) render(); }, () => { if (location.hash === here) main.replaceChildren(h('p', {}, t('load_fail'))); });
  return { title: t('vn'), node: h('p', { class: 'aside', role: 'status' }, t('loading')) };
};

const ROUTES = {
  '': home, lesson, review: c => (c.args[0] === 'now' ? reviewNow(c) : review(c)), practice: sentences, read, verse, story,
  reference, word, aloud, syllabus, topic, settings, maps, map, figure: figurePage,
  stotra: late('default'), shloka: late('shloka'), recite: late('recite'), recall: late('recall'), nyasa: late('nyasa'), names: late('names'), namequiz: late('namequiz'),
};
const TABS = [
  ['', 'learn', 'M12 7C9 5 6 4.500 3 5v13c3-.5 6 0 9 2c3-2 6-2.500 9-2V5c-3-.5-6 0-9 2zM12 7v13'],
  ['review', 'review', 'M5 11a7.200 7.200 0 0 1 12.500-3.500L19 9M19 4.500V9h-4.500M19 13a7.200 7.200 0 0 1-12.500 3.500L5 15M5 19.500V15h4.500'],
  ['maps', 'maps', 'M3 12h18M7 12c5 0 3-7 8-7h6M7 12c5 0 3 7 8 7h6'],
  ['read', 'read', 'M3 5h18M6.500 5v5M12 5v7M17.500 5v4M3 15h18M6.500 15v6M12 15v4M17.500 15v5'],
  ['reference', 'reference', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
];
const SIDE = [...TABS, ['syllabus', 'syllabus', 'M4 5h16M4 10h11M4 15h16M4 20h8'], ['settings', 'settings', 'M3 7h10M17 7h4M15 4.500v5M3 17h4M11 17h10M9 14.500v5']];
const TAB_OF = { lesson: '', aloud: '', topic: 'syllabus', verse: 'read', story: 'read', word: 'reference', practice: 'review', map: 'maps', figure: 'maps', stotra: 'read', shloka: 'read', recite: 'read', recall: 'read', nyasa: 'read', names: 'read', namequiz: 'read' };

const main = document.getElementById('main'), nav = document.getElementById('nav'), side = document.getElementById('side');
const seen = new Map();
let route = '';

export function applySettings() {
  const root = document.documentElement, s = store.get().set;
  root.style.fontSize = s.size === 1 ? '' : `${s.size * 100}%`;
  root.dataset.theme = s.theme;
}
function navs(name) {
  const here = TAB_OF[name] ?? name;
  const item = here => ([k, label, d]) => h('a', { href: '#/' + k, 'aria-current': k === here ? 'page' : null }, icon(d), h('span', {}, t(label)), h('i', { class: 'rule', 'aria-hidden': 'true', style: { '--p': '1' } }));
  // The phone bar has no tab for the syllabus or settings; both open from Learn.
  nav.replaceChildren(...TABS.map(item(here === 'syllabus' || here === 'settings' ? '' : here))); side.replaceChildren(...SIDE.map(item(here)));
  nav.setAttribute('aria-label', t('menu')); side.setAttribute('aria-label', t('menu'));
  document.getElementById('skip').textContent = t('skip');
}
function parse() {
  const [name = '', ...args] = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } });
  return { name, args };
}
function render(keep = false) {
  speech.stop();
  const { name, args } = parse(), st = store.get(), ready = st.lang && st.track;
  const ctx = { args, applySettings, refresh: () => render(true) };
  const view = !ready ? welcome(ctx) : ROUTES[name]?.(ctx) ?? { title: t('not_found'), node: [h('h1', { tabindex: -1 }, t('not_found')), h('p', {}, t('not_found_p')), h('a', { class: 'btn main', href: '#/' }, t('learn'))] };
  const y = window.scrollY;
  document.body.classList.toggle('bare', !!view.bare); document.body.classList.toggle('wide', !!view.wide);
  document.documentElement.lang = lang();
  navs(name);
  main.replaceChildren();
  add(main, [view.back ? h('a', { class: 'textbtn backlink', href: view.back }, t('back')) : null, view.node]);
  document.title = view.title ? `${view.title} | ${APP.sa}` : APP.sa;
  route = location.hash;
  if (keep) return window.scrollTo(0, y);
  window.scrollTo(0, seen.get(route) ?? 0);
  if (render.started) main.querySelector('h1')?.focus({ preventScroll: true });
  render.started = true;
}
let back = false;
window.addEventListener('popstate', () => { back = true; });
window.addEventListener('scroll', () => { if (route === location.hash) seen.set(route, window.scrollY); }, { passive: true });
window.addEventListener('hashchange', () => { if (!back) seen.delete(location.hash); back = false; render(); });

store.load();
applySettings();
speech.setOnFail(() => toast(t('voice_fail')));
speech.init();
// Listen buttons appear by CSS as soon as a voice loads; Settings names the voice, so it redraws.
speech.onVoices(() => { if (parse().name === 'settings') render(true); });
render();
document.fonts?.load('20px "Tiro Sanskrit"', 'प');
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js');
