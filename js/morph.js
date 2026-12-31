import { WORDS } from '../content/words.js';
import { NOUNS, ADJECTIVES, VERBS, PRONOUNS, REF_NOUNS, REF_VERBS } from '../content/tables.js';
import { canon } from './translit.js';

// Finds the dictionary word behind any form: रामाय -> रामः, "to, for", singular.

export const CASES = [
  ['प्रथमा', 'subject', 'कर्ता: ने'], ['द्वितीया', 'object', 'कर्म: को'], ['तृतीया', 'by, with', 'करण: से, के द्वारा'], ['चतुर्थी', 'to, for', 'सम्प्रदान: के लिए'],
  ['पञ्चमी', 'from', 'अपादान: से (अलग)'], ['षष्ठी', 'of', 'सम्बन्ध: का, के, की'], ['सप्तमी', 'in, on', 'अधिकरण: में, पर'], ['सम्बोधनम्', 'calling', 'पुकारना: हे'],
];
export const NUMBERS = [['एकवचनम्', 'one', 'एक'], ['द्विवचनम्', 'two', 'दो'], ['बहुवचनम्', 'three or more', 'बहुत']];
export const PERSONS = [['प्रथमपुरुषः', 'he, she, it, they', 'वह, वे'], ['मध्यमपुरुषः', 'you', 'तुम'], ['उत्तमपुरुषः', 'I, we', 'मैं, हम']];
export const LAKARAS = {
  lat: ['लट्', 'present', 'वर्तमान'], lan: ['लङ्', 'past', 'भूतकाल'], lrt: ['लृट्', 'future', 'भविष्य'], lot: ['लोट्', 'command, request', 'आज्ञा, प्रार्थना'],
  vl: ['विधिलिङ्', 'should, may', 'चाहिए'], lit: ['लिट्', 'distant past', 'परोक्ष भूत'], lut: ['लुट्', 'future, not today', 'अनद्यतन भविष्य'],
  al: ['आशीर्लिङ्', 'blessing', 'आशीर्वाद'], lun: ['लुङ्', 'past, general', 'सामान्य भूत'], lrn: ['लृङ्', 'would have', 'हेतुहेतुमद् भूत'],
};
export const cells = s => s.split(' ').map(c => (c === '-' ? [] : c.split('/')));

// The noun-style table for a word, or null.
export function nounTable(sa) {
  const g = WORDS[sa]?.gram ?? '';
  if (NOUNS[sa]) return NOUNS[sa];
  if (g.startsWith('p:')) { const k = g.slice(2); return PRONOUNS[k] ?? PRONOUNS[k + '.m'] ?? REF_NOUNS[k] ?? null; }
  if (g.startsWith('rm:') || g.startsWith('nm:')) return REF_NOUNS[g.slice(3) + '.m'];
  if (g.startsWith('rf:')) return REF_NOUNS[g.slice(3) + '.f'];
  return null;
}
// अस्मि, सन्ति and the other forms of अस्ति share its table.
export const verbTable = sa => VERBS[sa] ?? REF_VERBS[sa] ?? (WORDS[sa]?.gram === 'v2:asa~' ? REF_VERBS['अस्ति'] : null);

const INDEX = new Map();
const add = (form, entry) => {
  const k = canon(form);
  const list = INDEX.get(k) ?? INDEX.set(k, []).get(k);
  if (!list.some(e => e.sa === entry.sa && String(e.tag) === String(entry.tag))) list.push(entry);
};
const COUNT = { en: ['singular', 'dual', 'plural'], hi: ['एकवचन', 'द्विवचन', 'बहुवचन'] };
const WHO = { en: ['he, she, it', 'the two of them', 'they', 'you', 'you two', 'you all', 'I', 'we two', 'we'], hi: ['वह', 'वे दोनों', 'वे सब', 'तुम', 'तुम दोनों', 'तुम सब', 'मैं', 'हम दोनों', 'हम सब'] };
const caseTag = i => ({ en: `${CASES[Math.floor(i / 3)][1]} (${COUNT.en[i % 3]})`, hi: `${CASES[Math.floor(i / 3)][2]} (${COUNT.hi[i % 3]})` });

// Whole words first, so a taught word always wins over a chance match.
for (const w of Object.values(WORDS)) add(w.sa, { sa: w.sa, en: w.en, hi: w.hi, own: true });
for (const w of Object.values(WORDS)) {
  const tables = w.gram === 'adj' ? Object.values(ADJECTIVES[w.sa] ?? {}) : [nounTable(w.sa)].filter(Boolean);
  for (const t of tables) cells(t).forEach((c, i) => c.forEach(f => add(f, { sa: w.sa, en: w.en, hi: w.hi, tag: caseTag(i) })));
  if (VERBS[w.sa] ?? REF_VERBS[w.sa]) {
    for (const [lak, forms] of Object.entries(verbTable(w.sa) ?? {})) {
      cells(forms).forEach((c, i) => c.forEach(f => add(f, { sa: w.sa, en: w.en, hi: w.hi,
        tag: { en: `${LAKARAS[lak][1]}: ${WHO.en[i]}`, hi: `${LAKARAS[lak][2]}: ${WHO.hi[i]}` } })));
    }
  }
}
// gloss: { word: [English, Hindi] } for words a page explains itself.
export function lookup(token, gloss) {
  if (gloss) for (const k in gloss) if (canon(k) === canon(token)) return [{ sa: token, en: gloss[k][0], hi: gloss[k][1], own: true }];
  return INDEX.get(canon(token)) ?? [];
}
