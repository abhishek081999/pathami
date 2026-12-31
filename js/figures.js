import { h, sa, saOnly, iast, rich, speakBtn } from './dom.js';
import { t, pick } from './i18n.js';
import { PIG, THINGS as T, kit, svg, water } from './art.js';
import { VERBS } from '../content/tables.js';
import * as speech from './speech.js';

// Diagrams that explain one idea each. Every one works by touch and by keyboard.
const { at, path, line, dot, oval, box, ring, turn } = kit;
const P = PIG, SKIN = '#D9A877';

// A row of buttons of which one is chosen.
let uid = 0;
function choose(label, items, start, show, cls = '') {
  const group = 'fig' + ++uid;
  return h('div', { class: 'segs ' + cls, role: 'radiogroup', 'aria-label': label }, items.map(([key, label]) => h('label', { class: 'seg' }, h('input', { type: 'radio', name: group, value: key, checked: key === start, onchange: () => show(key) }), h('span', {}, label))));
}
const name = id => pick(FIGURES.find(f => f.id === id));
const frame = (...kids) => h('figure', { class: 'figure-box' }, kids);

// ---- Where each sound is made -------------------------------------------------
// Tongue shapes are outlines inside one side view of the head, facing left.
const PLACES = {
  kantha: { sa: 'कण्ठः', en: 'throat', hi: 'कण्ठ', at: [203, 135], letters: 'अ आ क ख ग घ ङ ह', how: ['The back of the tongue rises to the soft palate.', 'जीभ का पिछला भाग कोमल तालु को छूता है।'],
    tongue: 'M112 206C110 186 134 184 158 172C176 162 182 138 202 134C222 134 232 180 228 220C224 250 206 258 188 256C152 250 118 232 112 206Z' },
  talu: { sa: 'तालु', en: 'palate', hi: 'तालु', at: [150, 123], letters: 'इ ई च छ ज झ ञ य श', how: ['The middle of the tongue rises to the hard palate.', 'जीभ का मध्य भाग कठोर तालु को छूता है।'],
    tongue: 'M108 204C102 178 116 140 138 125C152 118 170 126 182 146C200 166 228 184 228 220C224 250 206 258 188 256C152 250 116 232 108 204Z' },
  murdha: { sa: 'मूर्धा', en: 'roof of the mouth', hi: 'मूर्धा', at: [126, 131], letters: 'ऋ ट ठ ड ढ ण र ष', how: ['The tip of the tongue curls back to the roof of the mouth.', 'जीभ की नोक पीछे मुड़कर मूर्धा को छूती है।'],
    tongue: 'M110 206C100 186 104 156 118 137C124 128 138 128 138 138C136 150 130 160 138 168C156 178 180 160 206 176C224 186 230 204 228 222C224 250 206 258 188 256C152 250 118 232 110 206Z' },
  danta: { sa: 'दन्ताः', en: 'teeth', hi: 'दाँत', at: [99, 157], letters: 'ऌ त थ द ध न ल स', how: ['The tip of the tongue touches the back of the upper teeth.', 'जीभ की नोक ऊपर के दाँतों को पीछे से छूती है।'],
    tongue: 'M112 208C100 192 96 170 99 160C104 153 118 158 130 166C156 178 184 162 208 178C224 188 230 206 228 222C224 250 206 258 188 256C152 250 122 232 112 208Z' },
  oshtha: { sa: 'ओष्ठौ', en: 'lips', hi: 'होंठ', at: [67, 159], letters: 'उ ऊ प फ ब भ म', how: ['The two lips meet; the tongue rests.', 'दोनों होंठ मिलते हैं; जीभ विश्राम में रहती है।'],
    tongue: 'M108 204C106 186 130 180 160 178C194 174 226 190 228 222C224 250 206 258 188 256C152 250 116 232 108 204Z' },
};
export function mouth({ start = 'kantha' } = {}) {
  const pic = svg('0 0 340 330', box(0, 0, 340, 330, P.sky)
    + path('M92 0C80 30 92 58 88 76C80 94 62 108 56 122C54 130 66 132 76 132C70 138 58 142 58 150L62 158L58 168C60 178 72 180 76 184C70 196 74 218 92 228C116 240 150 240 170 262C182 280 180 306 176 330L292 330C290 250 312 180 306 100C302 50 288 20 270 0Z', SKIN)
    + path('M82 0C100 30 150 46 196 44C216 60 214 90 232 108C258 112 262 96 270 108C284 132 296 176 340 190L340 0Z', P.kajjala)
    + path('M74 126C100 100 150 84 206 92C226 94 238 100 244 112C256 150 252 240 256 330L222 330C224 280 224 246 212 214C190 252 120 232 104 206C96 194 92 182 92 172L72 164L72 152L94 152C98 138 116 128 140 124C170 120 200 130 214 150L222 118C200 104 140 104 74 126Z', '#5B2436')
    + line('M100 136C114 120 146 112 172 118C194 122 210 134 216 152', '#C77C76', 11) + path('M90 134L102 132L99 156L92 156Z', P.shankha) + path('M91 176L100 174L101 190L92 190Z', P.shankha)
    + '<g id="lips"></g><g id="tongue"></g><g id="spots"></g>', { cls: 'mouthpic' });
  const part = (id, markup) => { const g = pic.querySelector('#' + id); g.replaceChildren(...svg('0 0 1 1', markup).childNodes); };
  pic.querySelectorAll('[id]').forEach(g => g.removeAttribute('aria-hidden'));
  const out = h('div', { class: 'figtext', role: 'status' });
  const show = key => {
    const p = PLACES[key], shut = key === 'oshtha';
    part('tongue', path(p.tongue, P.kamala) + line(p.tongue.replace(/Z$/, '').split('C').slice(0, 4).join('C'), '#B85C70', 3));
    part('lips', shut ? path('M60 142C50 146 50 156 58 159L80 159L78 146Z', P.hingula) + path('M58 159C50 164 52 176 64 178L78 172L80 159Z', P.hingula) + line('M57 159L80 159', '#6E2018', 2) : path('M62 138C50 142 50 152 60 154L80 152L78 142Z', P.hingula) + path('M60 166C50 170 54 180 66 182L80 178L80 168Z', P.hingula));
    part('spots', Object.entries(PLACES).map(([k, q]) => (k === key ? `<circle cx="${q.at[0]}" cy="${q.at[1]}" r="13" fill="none" stroke="${P.haritala}" stroke-width="4"/>` + dot(...q.at, 5.5, P.haritala) : dot(...q.at, 4, P.shankha))).join(''));
    out.replaceChildren(h('p', { class: 'headword' }, sa(p.sa), speakBtn(p.sa)), h('p', {}, pick(p.how)), h('div', { class: 'keys' }, p.letters.split(' ').map(l => h('button', { type: 'button', class: 'key', onclick: () => speech.say(l), 'aria-label': l }, saOnly(l)))));
  };
  show(start);
  return frame(h('div', { class: 'figpair' }, pic, h('div', {}, choose(name('mouth'), Object.entries(PLACES).map(([k, p]) => [k, pick(p)]), start, show), out)));
}

// ---- The eight cases in one scene ----------------------------------------------
const CASE_WORDS = [
  ['रामः', 1, 'प्रथमा', ['Rama: the doer', 'राम: कर्ता'], ['who? {कः}', 'कौन? {कः}']], ['फलम्', 2, 'द्वितीया', ['a fruit: what he takes', 'फल को: जिसे वह लेता है'], ['what? {किम्}', 'क्या? {किम्}']],
  ['हस्तेन', 3, 'तृतीया', ['with his hand: the tool', 'हाथ से: साधन'], ['with what? {केन}', 'किससे? {केन}']], ['सीतायै', 4, 'चतुर्थी', ['for Sita: who receives', 'सीता के लिए: पाने वाली'], ['for whom? {कस्यै}', 'किसके लिए? {कस्यै}']],
  ['वृक्षात्', 5, 'पञ्चमी', ['from the tree: where it leaves', 'पेड़ से: जहाँ से अलग हुआ'], ['from what? {कस्मात्}', 'किससे? {कस्मात्}']], ['रामस्य', 6, 'षष्ठी', ['Rama’s: whose it is', 'राम का: किसका है'], ['whose? {कस्य}', 'किसका? {कस्य}']],
  ['वने', 7, 'सप्तमी', ['in the forest: the place', 'वन में: स्थान'], ['where? {कुत्र}', 'कहाँ? {कुत्र}']], ['राम', 8, 'सम्बोधनम्', ['Rama! Sita calls him', 'हे राम! सीता पुकारती है'], ['calling out', 'पुकारना']],
];
const LIT = { 1: ['rama', 'hand'], 2: ['fruit'], 3: ['hand'], 4: ['sita'], 5: ['tree'], 6: ['rama', 'hand', 'fruit'], 7: ['forest'], 8: ['sita', 'call'] };
export function casesScene({ start = 1 } = {}) {
  const g = (name, body) => `<g class="k" data-k="${name}">${body}</g>`;
  const pic = svg('0 0 720 340', box(0, 0, 720, 340, P.haritala) + g('forest', [[34, 0.9], [112, 1.15], [236, 0.95], [300, 0.8], [690, 1.2]].map(([x, s]) => at(x, 268, s, T.tree({ base: '#2E5A43', tip: '#8CB06B' }))).join('') + path('M0 262C120 252 260 272 380 264C520 254 620 270 720 260L720 340L0 340Z', P.harita))
    + g('tree', at(556, 318, 2.7, T.tree({ fruit: T.mango(), base: P.vana }))) + g('sita', at(150, 338, 2, T.person({ robe: P.kamala, woman: true, skin: '#C98E5E' })))
    + g('rama', at(352, 340, 2.05, T.person({ robe: P.neel, arms: false }))) + g('hand', at(352, 340, 2.05, line('M10 -40C24 -44 32 -58 40 -80', '#B97F52', 10) + path('M35 -80C33 -90 39 -98 43 -92L44 -96C47 -100 50 -96 49 -91C53 -92 53 -86 50 -80L45 -74Z', '#B97F52'))) + g('fruit', at(452, 146, 0.62, T.mango()))
    + g('call', line('M212 164C224 156 232 158 240 150M216 178C230 174 240 178 250 172M212 190C222 192 232 198 240 198', P.hingula, 5)) + `<rect x="9" y="9" width="702" height="322" fill="none" stroke="${P.hingula}" stroke-width="2.5"/>`, { cls: 'scene' });
  const out = h('div', { class: 'figtext', role: 'status' }), btns = new Map();
  const show = n => {
    const [w, , name, what, ask] = CASE_WORDS[n - 1];
    pic.classList.add('dim'); pic.querySelectorAll('.k').forEach(k => k.classList.toggle('lit', LIT[n].includes(k.dataset.k)));
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === n)));
    out.replaceChildren(h('p', { class: 'headword' }, sa(w), speakBtn(w)), h('p', {}, pick(what)), h('p', { class: 'aside' }, saOnly(name), '. ', rich(pick(ask))));
  };
  const word = (n, text = CASE_WORDS[n - 1][0]) => { const b = h('button', { type: 'button', class: 'w sa', lang: 'sa', onclick: () => { speech.say(text); show(n); } }, text); btns.set(n, b); return b; };
  const say = (...parts) => h('p', { class: 'sa', lang: 'sa' }, parts.map(x => [x, ' ']));
  const node = frame(pic, h('div', { class: 'casewords' }, say(word(7), word(1), word(3), word(5), word(4), word(2), 'गृह्णाति', '।'), h('p', { class: 'aside' }, t('cases_line')),
    say('एतत्', word(6), 'फलम्', '।'), h('p', { class: 'aside' }, t('cases_of')), say('हे', word(8), '!'), h('p', { class: 'aside' }, t('cases_call'))), out);
  show(start);
  return node;
}

// ---- One, two, many ------------------------------------------------------------
export function numbers() {
  const tile = list => svg('0 0 300 220', box(0, 0, 300, 220, P.harita) + path('M0 178C80 170 220 186 300 176L300 220L0 220Z', P.vana) + list.map(([x, y, s]) => at(x, y, s, T.elephant())).join('') + `<rect x="7" y="7" width="286" height="206" fill="none" stroke="${P.haritala}" stroke-width="2.5"/>`);
  return frame(h('ul', { class: 'three' }, [
    [[[146, 196, 1.02]], 'एकवचनम्', 'गजः चलति', ['one', 'एक']], [[[80, 182, 0.6], [206, 200, 0.66]], 'द्विवचनम्', 'गजौ चलतः', ['two, a form of its own', 'दो, इनका अलग रूप']], [[[58, 172, 0.4], [146, 170, 0.4], [232, 173, 0.4], [92, 204, 0.52], [210, 205, 0.52]], 'बहुवचनम्', 'गजाः चलन्ति', ['three or more', 'तीन या अधिक']],
  ].map(([list, name, s, what]) => h('li', {}, tile(list), h('p', { class: 'ex' }, sa(s), speakBtn(s)), h('p', { class: 'aside' }, saOnly(name), ': ', pick(what))))));
}

// ---- Yesterday, today, tomorrow ------------------------------------------------
export function timeline() {
  const verbs = [['पठति', ['read', 'पढ़ना']], ['गच्छति', ['go', 'जाना']], ['करोति', ['do', 'करना']], ['खादति', ['eat', 'खाना']], ['गायति', ['sing', 'गाना']]];
  const sky = (ground, body) => svg('0 0 200 110', box(0, 0, 200, 110, ground) + body + `<rect x="5" y="5" width="190" height="100" fill="none" stroke="${P.haritala}" stroke-width="2"/>`);
  const pics = [sky(P.night, at(100, 100, 0.72, T.moon()) + [[36, 34], [58, 62], [152, 30], [168, 66]].map(([x, y]) => dot(x, y, 2.4, P.haritala)).join('')), sky(P.sky, at(100, 98, 0.86, T.sun())), sky(P.geru, at(100, 116, 0.86, T.sun()) + path('M0 84C60 74 140 92 200 80L200 110L0 110Z', P.vana))];
  const cols = [['lan', 'ह्यः', ['yesterday', 'बीता कल']], ['lat', 'अद्य', ['today', 'आज']], ['lrt', 'श्वः', ['tomorrow', 'आने वाला कल']]];
  const wish = [['lot', 'लोट्', ['please, let him', 'आज्ञा, प्रार्थना']], ['vl', 'विधिलिङ्', ['he should, he may', 'चाहिए']]];
  const NAME = { lan: 'लङ्', lat: 'लट्', lrt: 'लृट्' }, out = h('div', { class: 'timebox', role: 'status' });
  const show = v => {
    const f = k => VERBS[v][k].split(' ')[0].split('/')[0], cell = x => [sa(x), speakBtn(x)];
    out.replaceChildren(h('ul', { class: 'three times' }, cols.map(([k, day, what], i) => h('li', {}, pics[i], h('p', { class: 'aside' }, saOnly(day), ' ', pick(what)), h('p', { class: 'ex' }, cell(f(k))), h('p', { class: 'aside' }, saOnly(NAME[k]))))),
      h('p', { class: 'aside wishhead' }, t('wishes')), h('ul', { class: 'wishes' }, wish.map(([k, name, what]) => h('li', {}, h('p', { class: 'ex' }, cell(f(k))), h('p', { class: 'aside' }, saOnly(name), ': ', pick(what))))));
  };
  show('पठति');
  return frame(choose(name('time'), verbs.map(([v, m]) => [v, [saOnly(v), ' ', h('small', {}, pick(m))]]), 'पठति', show), out);
}

// ---- Joining two vowels ----------------------------------------------------------
const LONG = { अ: 'आ', इ: 'ई', उ: 'ऊ', ऋ: 'ॠ' }, SHORT = { आ: 'अ', ई: 'इ', ऊ: 'उ' }, SIGN = { अ: '', आ: 'ा', इ: 'ि', ई: 'ी', उ: 'ु', ऊ: 'ू', ऋ: 'ृ', ए: 'े', ऐ: 'ै', ओ: 'ो', औ: 'ौ' };
export const JOINS = { AA: 'हिम आलयः हिमालयः', AI: 'देव इन्द्रः देवेन्द्रः', AU: 'सूर्य उदयः सूर्योदयः', AR: 'महा ऋषिः महर्षिः', AE: 'सदा एव सदैव', AO: 'महा ओषधिः महौषधिः', II: 'कवि इन्द्रः कवीन्द्रः', I: 'इति आदिः इत्यादिः', UU: 'गुरु उपदेशः गुरूपदेशः', U: 'सु आगतम् स्वागतम्', RR: 'पितृ ऋणम् पितॄणम्', R: 'पितृ आज्ञा पित्राज्ञा' };
export function joinVowels(a, b) { // -> [result, rule, example key]
  const x = SHORT[a] ?? a, y = SHORT[b] ?? b, key = { अ: 'A', इ: 'I', उ: 'U', ऋ: 'R' };
  if (x === y) return [LONG[x], 'दीर्घः', key[x] + key[x]];
  if (x === 'अ') return { इ: ['ए', 'गुणः', 'AI'], उ: ['ओ', 'गुणः', 'AU'], ऋ: ['अर्', 'गुणः', 'AR'], ए: ['ऐ', 'वृद्धिः', 'AE'], ऐ: ['ऐ', 'वृद्धिः', 'AE'], ओ: ['औ', 'वृद्धिः', 'AO'], औ: ['औ', 'वृद्धिः', 'AO'] }[y];
  return [{ इ: 'य', उ: 'व', ऋ: 'र' }[x] + SIGN[b], 'यण्', key[x]];
}
const RULE = { 'दीर्घः': ['Two like vowels make one long vowel.', 'समान स्वर मिलकर एक दीर्घ स्वर बनाते हैं।'], 'गुणः': ['a meets i, u or ṛ.', 'अ के बाद इ, उ या ऋ।'], 'वृद्धिः': ['a meets e, ai, o or au.', 'अ के बाद ए, ऐ, ओ या औ।'], 'यण्': ['i, u, ṛ become y, v, r before an unlike vowel.', 'असमान स्वर से पहले इ, उ, ऋ बनते हैं य्, व्, र्।'] };
export function joiner() {
  let a = 'अ', b = 'इ';
  const out = h('div', { class: 'joinbox', role: 'status' });
  const threads = () => svg('0 0 300 70', line('M62 0C62 44 147 22 147 70', 'var(--i-neel)', 6) + line('M238 0C238 44 153 22 153 70', 'var(--i-hingula)', 6), { cls: 'threads' });
  const show = () => {
    const [r, rule, k] = joinVowels(a, b), [x, y, z] = JOINS[k].split(' ');
    out.replaceChildren(h('div', { class: 'joinrow' }, h('span', { class: 'chip one' }, sa(a)), h('span', { class: 'chip two' }, sa(b))), threads(), h('div', { class: 'joinrow result' }, h('span', { class: 'chip sum' }, sa(r)), speakBtn(r)),
      h('p', {}, saOnly(rule), ': ', pick(RULE[rule])), h('p', { class: 'ex' }, saOnly(x), ' + ', saOnly(y), ' = ', sa(z), speakBtn(z)));
  };
  const row = (list, start, set, label, cls) => h('div', { class: 'joinpick' }, h('p', { class: 'aside' }, t(label)), choose(t(label), list.map(v => [v, saOnly(v)]), start, v => { set(v); show(); }, cls));
  show();
  return frame(row([...'अआइईउऊऋ'], a, v => { a = v; }, 'join_a', 'vowels one'), row([...'अआइईउऊऋएऐओऔ'], b, v => { b = v; }, 'join_b', 'vowels two'), out);
}

// ---- The 25 stops as a grid --------------------------------------------------------
const VARGA = [['कखगघङ', ['throat', 'कण्ठ'], 'neel'], ['चछजझञ', ['palate', 'तालु'], 'hingula'], ['टठडढण', ['roof', 'मूर्धा'], 'harita'], ['तथदधन', ['teeth', 'दन्त'], 'geru'], ['पफबभम', ['lips', 'ओष्ठ'], 'laksha']];
export function varga() {
  return frame(h('div', { class: 'scroll' }, h('table', { class: 'varga' }, h('caption', { class: 'vh' }, t('consonants')),
    h('thead', {}, h('tr', {}, h('td', {}), [['plain', 'अल्पप्राण'], ['with breath', 'महाप्राण'], ['voiced', 'घोष'], ['voiced, breath', 'घोष, महाप्राण'], ['nasal', 'अनुनासिक']].map(x => h('th', { scope: 'col' }, pick(x))))),
    h('tbody', {}, VARGA.map(([row, place, ink]) => h('tr', { style: { '--c': `var(--i-${ink})` } }, h('th', { scope: 'row' }, pick(place)), [...row].map((l, i) => h('td', {}, h('button', { type: 'button', class: 'tileletter t' + i, onclick: () => speech.say(l) }, saOnly(l), iast(l))))))))), h('p', { class: 'aside' }, t('varga_p')));
}

// ---- Nine rasas, in the colours Bharata gave them ------------------------------------
const RASAS = [
  ['शृङ्गारः', '#2F5A57', 'रतिः', ['love', 'प्रेम'], ['dark, śyāma', 'श्याम']], ['हास्यः', '#F6F1E2', 'हासः', ['laughter', 'हँसी'], ['white', 'श्वेत']], ['करुणः', '#A3A4A2', 'शोकः', ['sorrow', 'शोक'], ['dove grey', 'कपोत, धूसर']], ['रौद्रः', '#B23A26', 'क्रोधः', ['anger', 'क्रोध'], ['red', 'लाल']],
  ['वीरः', '#EBCB8B', 'उत्साहः', ['heroic energy', 'उत्साह'], ['fair, gaura', 'गौर']], ['भयानकः', '#1C2230', 'भयम्', ['fear', 'भय'], ['black', 'काला']], ['बीभत्सः', '#274B7A', 'जुगुप्सा', ['disgust', 'घृणा'], ['blue', 'नीला']], ['अद्भुतः', '#E3B431', 'विस्मयः', ['wonder', 'आश्चर्य'], ['yellow', 'पीला']], ['शान्तः', null, 'शमः', ['peace', 'शान्ति'], null],
];
export function rasas() {
  const petal = 'M0 -34C-34 -58 -34 -112 0 -140C34 -112 34 -58 0 -34Z';
  const pic = svg('0 0 320 320', RASAS.map(([name, c], i) => `<g class="petal" data-i="${i}" transform="translate(160 160) rotate(${i * 40})">${path(petal, c ?? 'none', `stroke="${c ? '#87938F' : 'var(--edge)'}" stroke-width="1.5" ${c ? '' : 'stroke-dasharray="4 4"'}`)}</g>`).join('') + dot(160, 160, 30, P.haritala) + `<text x="160" y="169" text-anchor="middle" font-family="Tiro Sanskrit" font-size="24" fill="${P.kajjala}">रसः</text>`, { cls: 'lotuspic' });
  const out = h('div', { class: 'figtext', role: 'status' });
  const show = key => { const [name, , base, what, colour] = RASAS[+key]; pic.querySelectorAll('.petal').forEach((p, i) => p.classList.toggle('on', i === +key)); out.replaceChildren(h('p', { class: 'headword' }, sa(name), speakBtn(name)), h('p', {}, saOnly(base), ': ', pick(what)), h('p', { class: 'aside' }, colour ? [t('rasa_colour'), ' ', pick(colour)] : t('rasa_ninth'))); };
  const picks = choose(name('rasas'), RASAS.map(([n], i) => [String(i), saOnly(n)]), '0', show);
  pic.addEventListener('click', e => { const p = e.target.closest('.petal'); if (p) { picks.querySelectorAll('input')[+p.dataset.i].checked = true; show(p.dataset.i); } });
  show('0');
  return frame(h('div', { class: 'figpair' }, pic, h('div', {}, picks, out)));
}

const tile = (ground, body) => () => svg('0 0 160 160', box(0, 0, 160, 160, ground) + body + `<rect x="5" y="5" width="150" height="150" fill="none" stroke="${ground === P.haritala || ground === P.patra ? P.hingula : P.haritala}" stroke-width="2"/>`, { cls: 'pic' });
export const FIGURES = [
  { id: 'mouth', sa: 'उच्चारणस्थानानि', en: 'Where each sound is made', hi: 'हर ध्वनि कहाँ से निकलती है', draw: mouth, icon: tile(P.sky, path('M22 80C44 48 64 46 80 58C96 46 116 48 138 80C116 118 44 118 22 80Z', P.hingula) + path('M36 80C60 70 100 70 124 80C100 94 60 94 36 80Z', '#5B2436') + path('M52 75L108 75L104 82L56 82Z', P.shankha)) },
  { id: 'varga', sa: 'वर्गाः', en: 'The pattern behind 25 consonants', hi: '25 व्यञ्जनों का क्रम', draw: varga, icon: tile(P.patra, [P.neel, P.hingula, P.harita, P.geru, P.laksha].map((c, r) => [0, 1, 2, 3, 4].map(k => box(24 + k * 23, 24 + r * 23, 19, 19, c, 2)).join('')).join('')) },
  { id: 'numbers', sa: 'वचनानि', en: 'One, two, many', hi: 'एक, दो, बहुत', draw: numbers, icon: tile(P.harita, at(76, 132, 0.62, T.elephant())) },
  { id: 'cases', sa: 'कारकाणि', en: 'All the cases in one scene', hi: 'एक दृश्य में सभी विभक्तियाँ', draw: casesScene, icon: tile(P.haritala, at(80, 140, 1.12, T.tree({ fruit: T.mango() }))) },
  { id: 'time', sa: 'कालः', en: 'Yesterday, today, tomorrow', hi: 'बीता कल, आज, आने वाला कल', draw: timeline, icon: tile(P.geru, at(80, 142, 1.1, T.sun()) + path('M0 104C50 94 110 114 160 100L160 160L0 160Z', P.vana)) },
  { id: 'join', sa: 'स्वरसन्धिः', en: 'Join two vowels', hi: 'दो स्वर जोड़ें', draw: joiner, icon: tile(P.shankha, line('M40 24C40 84 76 64 76 134', P.neel, 11) + line('M120 24C120 84 84 64 84 134', P.hingula, 11)) },
  { id: 'rasas', sa: 'नव रसाः', en: 'The nine rasas and their colours', hi: 'नौ रस और उनके रंग', draw: rasas, icon: tile(P.night, RASAS.map(([, c], i) => turn(i * 40, path('M0 -10C-14 -20 -14 -48 0 -60C14 -48 14 -20 0 -10Z', c === '#1C2230' ? '#4A5264' : c ?? P.patra), 80, 80)).join('') + dot(80, 80, 11, P.haritala)) },
];
export const figure = (id, opts) => FIGURES.find(f => f.id === id).draw(opts);

// Which diagram belongs to which lesson or topic: [figure, options, page of the lesson].
export const FIG_FOR = {
  e3: ['mouth', { start: 'kantha' }, 1], e4: ['mouth', { start: 'murdha' }, 0], e5: ['mouth', { start: 'oshtha' }, 0], k1: ['mouth', { start: 'talu' }, 2], 's3-3': ['numbers', {}, 0],
  's4-1': ['cases', { start: 1 }, 0], 's4-2': ['cases', { start: 2 }, 0], 's4-3': ['cases', { start: 3 }, 0], 's4-4': ['cases', { start: 4 }, 0], 's4-5': ['cases', { start: 5 }, 0], 's4-6': ['cases', { start: 6 }, 0], 's4-7': ['cases', { start: 7 }, 0], 's4-8': ['cases', { start: 8 }, 1],
  's5-5': ['time', {}, 0], 's5-6': ['time', {}, 0], 's6-1': ['join', {}, 2],
  't1-2': ['varga'], 't1-5': ['mouth'], 't2-1': ['numbers'], 't3-1': ['numbers'], 't3-4': ['time'], 't3-5': ['time'], 't3-6': ['time'], 't3-7': ['time'], 't3-8': ['time'], 't4-1': ['cases'], 't5-1': ['join'], 't6-7': ['rasas'],
};
