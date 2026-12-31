import { h, sa, saOnly, speakBtn, button } from '../dom.js';
import { t, pick } from '../i18n.js';
import { markToday } from '../store.js';
import { WORDS } from '../../content/words.js';
import { REF_NOUNS, REF_VERBS, VERBS, ADJECTIVES } from '../../content/tables.js';
import { RESOURCES } from '../../content/guide.js';
import { LESSON } from '../../content/course.js';
import { LAKARAS, nounTable, verbTable } from '../morph.js';
import { vowelChart, consonantChart, nounForms, verbForms, drawTable } from '../tables.js';
import { fold, hasDeva, canon } from '../translit.js';
import * as speech from '../speech.js';
import { hasPic, pic } from '../art.js';
import { varga } from '../figures.js';

const TABS = [['letters', 'ref_letters'], ['nouns', 'ref_nouns'], ['verbs', 'ref_verbs'], ['words', 'ref_words'], ['books', 'ref_books']];
const LAKS = ['lat', 'lan', 'lrt', 'lot', 'vl'];
const PRON = ['अस्मद्.m', 'युष्मद्.m', 'तद्.m', 'तद्.f', 'तद्.n', 'एतद्.m', 'एतद्.f', 'एतद्.n', 'इदम्.m', 'इदम्.f', 'इदम्.n', 'किम्.m', 'किम्.f', 'किम्.n', 'सर्व.m', 'सर्व.f', 'सर्व.n'];
const G = { m: 'masc', f: 'fem', n: 'neut' };
const field = (id, label, control) => { control.id = id; return h('label', { class: 'field', for: id }, h('span', {}, label), control); };
const select = (opts, value, onchange) => h('select', { class: 'sa', onchange: e => onchange(e.target.value) }, opts.map(o => (o.group ? h('optgroup', { label: o.group }, o.items.map(x => h('option', { value: x[0], selected: x[0] === value }, x[1]))) : h('option', { value: o[0], selected: o[0] === value }, o[1]))));

function nouns() {
  const out = h('div', {});
  const opts = [{ group: pick(['Model nouns', 'आदर्श शब्द']), items: Object.keys(REF_NOUNS).map(k => ['ref:' + k, `${k.split('.')[0]} (${t(G[k.split('.')[1]])})`]) }, { group: pick(['Pronouns', 'सर्वनाम']), items: PRON.map(k => ['pron:' + k, /अस्मद्|युष्मद्/.test(k) ? k.split('.')[0] : `${k.split('.')[0]} (${t(G[k.split('.')[1]])})`]) }];
  const draw = v => { const [kind, k] = v.split(':'); out.replaceChildren(drawTable([kind, k])); };
  draw('ref:राम.m');
  return [field('noun', t('choose_word'), select(opts, 'ref:राम.m', draw)), out];
}
function verbs() {
  const out = h('div', {}), all = { ...VERBS, ...REF_VERBS };
  let v = 'भवति', l = 'lat';
  const draw = () => out.replaceChildren(verbForms([sa(v), ' ', h('small', {}, saOnly(LAKARAS[l][0]))], all[v][l]));
  draw();
  return [h('div', { class: 'fields' }, field('verb', t('choose_verb'), select(Object.keys(all).sort((a, b) => a.localeCompare(b, 'sa')).map(k => [k, k]), v, x => { v = x; draw(); })), field('lak', t('choose_tense'), select(LAKS.map(k => [k, `${LAKARAS[k][0]}: ${pick([LAKARAS[k][1], LAKARAS[k][2]])}`]), l, x => { l = x; draw(); }))), out];
}
// Matches Sanskrit, roman with or without marks, Hindi and English.
export function search(q) {
  const s = q.trim().toLowerCase();
  if (!s) return Object.values(WORDS);
  const f = fold(s), deva = hasDeva(s);
  const score = w => {
    const own = deva ? canon(w.sa).startsWith(canon(s)) || w.sa.startsWith(s) : fold(w.sa).startsWith(f);
    if (own) return 3;
    const words = deva ? w.hi : w.en.toLowerCase();
    if (new RegExp('(^|[ ,(])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(words)) return 2;
    return !deva && f.length > 1 && fold(w.sa).includes(f) ? 1 : 0;
  };
  return Object.values(WORDS).map(w => [score(w), w]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
function words() {
  const out = h('ul', { class: 'wordlist' }), count = h('p', { class: 'aside', role: 'status' });
  const draw = q => {
    const list = search(q);
    out.replaceChildren(...list.map(w => h('li', {}, h('a', { href: '#/word/' + encodeURIComponent(w.sa) }, sa(w.sa), h('span', { class: 'gl' }, pick([w.en, w.hi]))), hasPic(w.sa) ? pic(w.sa) : h('span', { class: 'pic' }), speakBtn(w.sa))));
    count.textContent = list.length ? t('n_words', { n: list.length }) : t('no_match', { q: q.trim() });
  };
  draw('');
  return [field('q', t('search'), h('input', { type: 'search', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', oninput: e => draw(e.target.value) })), count, out];
}
const books = () => h('ul', { class: 'books' }, RESOURCES.map(([en, hi, en2, hi2]) => h('li', {}, h('p', {}, pick([en, hi])), h('p', { class: 'aside' }, pick([en2, hi2])))));

export default function reference({ args: [tab = 'letters'] }) {
  const body = { letters: () => [h('p', { class: 'aside needs-voice' }, t('letters_p')), h('h2', {}, t('vowels')), vowelChart(), h('h2', {}, t('consonants')), varga(), consonantChart(), h('p', { class: 'links' }, h('a', { href: '#/figure/mouth' }, t('mouth_link')))], nouns, verbs, words, books }[tab];
  if (!body) return null;
  return { title: t(TABS.find(x => x[0] === tab)[1]), keepScroll: true, node: [h('h1', { tabindex: -1 }, t('reference')),
    h('nav', { class: 'segs', 'aria-label': t('reference') }, TABS.map(([k, label]) => h('a', { class: 'seg', href: '#/reference/' + k, 'aria-current': k === tab ? 'page' : null }, h('span', {}, t(label))))), body()] };
}
export function word({ args: [id] }) {
  const w = WORDS[id];
  if (!w) return null;
  const g = w.gram, kind = G[g] ? t(G[g]) : g === 'adj' ? t('adj') : g[0] === 'v' ? t('verb') : g === 'x' ? t('indecl') : /\.([mfn])$/.test(g) ? t(G[g.slice(-1)]) : null;
  const vt = g[0] === 'v' && verbTable(id), nt = nounTable(id), L = LESSON[w.lesson];
  const forms = vt ? LAKS.map(l => h('details', { class: 'fold', open: l === 'lat' }, h('summary', {}, saOnly(LAKARAS[l][0]), ' ', h('small', {}, pick([LAKARAS[l][1], LAKARAS[l][2]]))), verbForms(h('span', { class: 'vh' }, LAKARAS[l][0]), vt[l])))
    : g === 'adj' ? ['m', 'f', 'n'].map((x, i) => h('details', { class: 'fold', open: !i }, h('summary', {}, t(G[x])), nounForms(h('span', { class: 'vh' }, t(G[x])), ADJECTIVES[id][x])))
    : nt ? nounForms(h('span', { class: 'vh' }, t('forms')), nt) : null;
  return { title: pick([w.en, w.hi]), back: '#/reference/words', node: [hasPic(id) ? pic(id) : null, h('h1', { tabindex: -1, class: 'wordhead' }, sa(id), speakBtn(id)), h('p', { class: 'lead' }, pick([w.en, w.hi])), kind ? h('p', { class: 'aside' }, kind) : null, forms ? h('h2', {}, t('forms')) : null, forms, L ? h('p', {}, t('in_lesson'), ' ', h('a', { href: '#/lesson/' + L.id }, pick(L))) : null] };
}
// A different table each day for the "say it aloud" part of the daily plan.
export function aloud() {
  const list = [...Object.keys(REF_NOUNS).map(k => ['ref', k]), ...['पठति', 'भवति', 'गच्छति', 'करोति', 'अस्ति', 'लभते'].flatMap(v => LAKS.map(l => ['verb', v, l])), ...['अस्मद्.m', 'युष्मद्.m', 'तद्.m', 'तद्.f', 'किम्.m'].map(k => ['pron', k])];
  const mixed = list.map((x, i) => [(i * 17) % list.length, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const n = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const b = button(t('mark_done'), () => { markToday('table'); location.hash = '#/'; }, 'main');
  return { title: t('aloud_h'), back: '#/', node: [h('h1', { tabindex: -1 }, t('aloud_h')), h('p', { class: 'measure' }, t(speech.voice() ? 'aloud_p' : 'aloud_p_silent')), drawTable(mixed[n % mixed.length]), h('div', { class: 'stack row' }, b)] };
}
