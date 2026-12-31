import { h, sa, saOnly, iast, rich, speakBtn, button } from './dom.js';
import { t, pick } from './i18n.js';
import * as speech from './speech.js';
import { slpToDeva, devaToIast } from './translit.js';
import { CASES, NUMBERS, PERSONS, LAKARAS, cells, nounTable, verbTable } from './morph.js';
import { scan } from './metre.js';
import { VOWEL_ROWS, SIGNS, CONSONANT_ROWS } from '../content/letters.js';
import * as T from '../content/tables.js';

// Draws every kind of table the lessons and topics ask for.

const cell = forms => h('td', {}, forms.length ? forms.map((f, i) => [i ? h('br') : null, sa(f)]) : '–');
const scroller = table => h('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': table.caption?.textContent || t('forms') }, table);

// rows: [[label, hint], [cellForms, …]]. With play, a button reads the table row by row.
function paradigm(caption, corner, rows, play = true) {
  const table = h('table', { class: 'forms' },
    h('caption', {}, caption),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, corner), NUMBERS.map(n => h('th', { scope: 'col' }, saOnly(n[0]), h('small', {}, pick([n[1], n[2]])))))),
    h('tbody', {}, rows.map(([label, forms]) => h('tr', {}, h('th', { scope: 'row' }, saOnly(label[0]), h('small', {}, pick([label[1], label[2]]))), forms.map(cell)))));
  if (!play) return scroller(table);
  return h('div', { class: 'tablebox' }, scroller(table), playRows(() => table.tBodies[0].rows, rows.map(r => r[1].map(f => f[0]).filter(Boolean).join(', '))));
}
// els: a function giving the elements to light up, one for each text.
export function playRows(els, texts, label = t('play_table')) {
  let on = false;
  const btn = button(label, async () => {
    if (on) { on = false; speech.stop(); return; }
    on = true; btn.textContent = t('stop');
    for (let i = 0; i < texts.length && on && btn.isConnected; i++) {
      const el = els()[i];
      el.classList.add('saying');
      const ok = await speech.say(texts[i]);
      el.classList.remove('saying');
      if (!ok) break;
    }
    on = false; btn.textContent = label;
  }, 'quiet needs-voice');
  return btn;
}
export function nounForms(caption, data, only) {
  const c = cells(data), rows = [];
  for (let i = 0; i * 3 < c.length; i++) if (!only || only.includes(i)) rows.push([CASES[i], c.slice(i * 3, i * 3 + 3)]);
  return paradigm(caption, t('case'), rows);
}
export function verbForms(caption, data) {
  const c = cells(data);
  return paradigm(caption, t('person'), PERSONS.map((p, i) => [p, c.slice(i * 3, i * 3 + 3)]));
}
const GENDER = { m: 'masc', f: 'fem', n: 'neut' };
const SAME = /^(अस्मद्|युष्मद्|पञ्चन्)/;      // one set of forms for every gender
const nounTitle = (key, data) => [saOnly(key.split('.')[0]), ' ', h('small', {}, saOnly(cells(data).find(x => x.length)[0]), SAME.test(key) ? null : [', ', t(GENDER[key.split('.')[1]])])];
const lakName = k => [saOnly(LAKARAS[k][0]), ', ', pick([LAKARAS[k][1], LAKARAS[k][2]])];

const text = x => (Array.isArray(x) ? pick(x) : sa(x));
function grid(headsEn, headsHi, rows) {
  const heads = pick([headsEn, headsHi]);
  return scroller(h('table', { class: 'grid' }, h('thead', {}, h('tr', {}, heads.map(x => h('th', { scope: 'col' }, rich(x))))),
    h('tbody', {}, rows.map(r => h('tr', {}, r.map(c => h('td', {}, text(c))))))));
}
const hintOf = l => pick([l[1], l[2]]);
export function letterRow(list, big = false) {
  return h('ul', { class: big ? 'letters big' : 'letters' }, list.map(l => h('li', {}, h('button', { type: 'button', class: 'letter', onclick: () => speech.say(l[0]) }, saOnly(l[0]), iast(l[0])), l[1] ? h('small', {}, hintOf(l)) : null)));
}
export const vowelChart = () => [letterRow(VOWEL_ROWS), letterRow(SIGNS)];
export const consonantChart = () => CONSONANT_ROWS.map(r => h('section', { class: 'sounds' }, h('h3', {}, pick(r)), letterRow(r.letters)));

const KRT = {
  kta: ['क्त', 'done', 'किया हुआ'], ktavat: ['क्तवतु', 'having done', 'कर चुका'], ktvA: ['क्त्वा', 'after doing', 'करके'], tumun: ['तुमुन्', 'in order to do', 'करने के लिए'], tavyat: ['तव्यत्', 'to be done', 'करना चाहिए'],
  anIyar: ['अनीयर्', 'to be done', 'करने योग्य'], Satf: ['शतृ', 'doing', 'करता हुआ'], Rvul: ['ण्वुल्', 'doer', 'करने वाला'], tfc: ['तृच्', 'doer', 'करने वाला'], lyuw: ['ल्युट्', 'the act', 'करने की क्रिया'],
};
const GANAS = [['य', 'lgg'], ['म', 'ggg'], ['त', 'ggl'], ['र', 'glg'], ['ज', 'lgl'], ['भ', 'gll'], ['न', 'lll'], ['स', 'llg']];
const marks = p => h('span', { class: 'marks', role: 'img', 'aria-label': [...p].map(x => t(x === 'g' ? 'heavy' : 'light_')).join(', ') }, [...p].map(x => h('i', { class: x })));
export function metreLine(line) {
  return h('div', { class: 'metre' }, scan(line).map(s => h('span', { class: 'syl' }, h('span', { class: 'iast', lang: 'sa-Latn' }, slpRoman(s.slp)), h('i', { class: s.weight, title: t(s.weight === 'g' ? 'heavy' : 'light_') }))));
}
const slpRoman = slp => devaToIast(slpToDeva(slp));

const SUTRAS = ['अइउण्', 'ऋऌक्', 'एओङ्', 'ऐऔच्', 'हयवरट्', 'लण्', 'ञमङणनम्', 'झभञ्', 'घढधष्', 'जबगडदश्', 'खफछठथचटतव्', 'कपय्', 'शषसर्', 'हल्'];
export const SOUNDS = SUTRAS.flatMap((s, i) => {
  const parts = s.match(/[क-ह]्|[अ-औक-ह]/g);
  return parts.map((x, k) => ({ x: x.replace('्', ''), it: k === parts.length - 1, sutra: i }));
});
export function pratyahara(from, to) { // indexes into SOUNDS
  return to > from && SOUNDS[to].it && !SOUNDS[from].it ? SOUNDS.slice(from, to).filter(s => !s.it).map(s => s.x).filter((x, i, a) => a.indexOf(x) === i) : null;
}
function sivasutra() {
  const out = h('p', { class: 'siva-out', role: 'status' });
  const opt = (it, chosen) => SOUNDS.map((s, i) => (s.it === it ? h('option', { value: String(i), selected: i === chosen }, it ? `${s.x}् (${s.sutra + 1})` : `${s.x} (${s.sutra + 1})`) : null));
  const list = h('ol', { class: 'siva' }, SUTRAS.map((s, i) => h('li', {}, SOUNDS.map((x, k) => (x.sutra === i ? h('span', { class: x.it ? 'sa it' : 'sa', lang: 'sa', 'data-k': String(k) }, x.it ? x.x + '्' : x.x) : null)))));
  const show = () => {
    const a = +from.value, b = +to.value, got = pratyahara(a, b);
    list.querySelectorAll('span').forEach(el => el.classList.toggle('in', !!got && +el.dataset.k >= a && +el.dataset.k < b && !SOUNDS[+el.dataset.k].it));
    out.replaceChildren(...(got ? [saOnly(SOUNDS[a].x + SOUNDS[b].x + '्', 'big'), ' ', saOnly(got.join(' '))] : [t('siva_none')]));
  };
  const from = h('select', { id: 'siva-a', class: 'sa', lang: 'sa', onchange: show }, opt(false, 0)), to = h('select', { id: 'siva-b', class: 'sa', lang: 'sa', onchange: show }, opt(true, SOUNDS.findIndex(s => s.it && s.x === 'च')));
  show();
  return h('div', { class: 'tablebox' }, list, h('p', {}, t('siva_p')), h('div', { class: 'fields' }, h('label', { for: 'siva-a' }, t('siva_from'), from), h('label', { for: 'siva-b' }, t('siva_to'), to)), out);
}

// Several tables on one page fold up, so the page stays short enough to scan.
export function drawTables(specs) {
  if (specs.length < 3) return specs.map(drawTable);
  return specs.map((spec, i) => {
    const node = [drawTable(spec)].flat();
    const cap = node.length === 1 ? node[0].querySelector('caption') : null;
    if (!cap) return node;
    const head = h('summary', {}, [...cap.childNodes].map(n => n.cloneNode(true)));
    cap.className = 'vh';
    return h('details', { class: 'fold', open: i === 0 }, head, node);
  });
}
export function drawTable(spec) {
  const [kind, a, b, c] = spec;
  switch (kind) {
    case 'vowels': return vowelChart();
    case 'consonants': return consonantChart();
    case 'grid': return grid(a, b, c);
    case 'ref': return nounForms(nounTitle(a, T.REF_NOUNS[a]), T.REF_NOUNS[a]);
    case 'pron': return nounForms(nounTitle(a, T.PRONOUNS[a]), T.PRONOUNS[a]);
    case 'noun': return nounForms(sa(a), nounTable(a), b);
    case 'verb': return verbForms([sa(a), ' ', h('small', {}, lakName(b))], verbTable(a)[b]);
    case 'ten': return Object.keys(T.TEN_LAKARAS[a]).map(k => verbForms([h('small', {}, lakName(k))], T.TEN_LAKARAS[a][k]));
    case 'passive': return verbForms(sa(a), T.PASSIVE[a]);
    case 'derived': return grid(['Verb', '{णिच्} make someone do', '{सन्} wish to do', '{यङ्} do again and again'], ['क्रिया', '{णिच्} करवाना', '{सन्} करने की इच्छा', '{यङ्} बार-बार करना'], Object.entries(T.DERIVED).map(([v, d]) => [v, d.nic, d.san, d.yan]));
    case 'krt': return scroller(h('table', { class: 'grid' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('root')), a.map(k => h('th', { scope: 'col' }, saOnly(KRT[k][0]), h('small', {}, pick([KRT[k][1], KRT[k][2]])))))),
      h('tbody', {}, Object.entries(T.KRT).map(([root, f]) => h('tr', {}, h('th', { scope: 'row' }, sa(root)), a.map(k => h('td', {}, f[k] && f[k] !== '-' ? f[k].split('/').map((x, i) => [i ? h('br') : null, sa(x)]) : '–')))))));
    case 'lyap': return grid(['Root with its prefix', '{ल्यप्}'], ['उपसर्ग सहित धातु', '{ल्यप्}'], Object.entries(T.LYAP));
    case 'ganas': return scroller(h('table', { class: 'grid' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('gana')), h('th', { scope: 'col' }, t('gana_pattern')))),
      h('tbody', {}, GANAS.map(([g, p]) => h('tr', {}, h('th', { scope: 'row' }, sa(g + 'गणः')), h('td', {}, marks(p)))))));
    case 'metre': return h('figure', { class: 'metrebox' }, a ? h('figcaption', {}, sa(a)) : null, b.map(l => [h('p', { class: 'line' }, saOnly(l), speakBtn(l)), metreLine(l)]), c ? h('p', { class: 'src' }, pick(c)) : null);
    case 'shivasutra': return sivasutra();
    default: throw new Error('Unknown table ' + kind);
  }
}
