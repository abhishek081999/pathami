import { WORDS, BY_LESSON } from '../content/words.js';
import { lessonsFor, LESSON } from '../content/course.js';
import { SOUND_ALIKE } from '../content/letters.js';
import { canon, fold } from './translit.js';
import { tokens } from './answers.js';

// Builds the questions for a lesson. Pure and repeatable: the same seed always
// gives the same questions, so a half-finished lesson can be picked up later.
// Text for the learner is always a pair, [English, Hindi].

export function rng(seed) {
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const shuffle = (list, r) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const SYNONYMS = [['पृथिवी', 'वसुधा'], ['ददाति', 'यच्छति'], ['परिवारः', 'कुटुम्बकम्'], ['आनन्दः', 'सुखम्'], ['विद्या', 'ज्ञानम्'], ['गुरुः', 'शिक्षकः', 'शिक्षिका']];
// Words a learner may type for each other. Stricter than sameMeaning, which only keeps look-alikes apart.
const SWAPS = [['पृथिवी', 'वसुधा'], ['ददाति', 'यच्छति'], ['परिवारः', 'कुटुम्बकम्'], ['आनन्दः', 'सुखम्'], ['विद्या', 'ज्ञानम्'], ['गुरुः', 'शिक्षकः'], ['देवः', 'ईश्वरः'], ['सदा', 'सदैव'], ['घटः', 'पात्रम्']];
export const swaps = sa => {
  const w = WORDS[sa];
  return [sa, ...Object.values(WORDS).filter(x => x.sa !== sa && (x.en === w.en || x.hi === w.hi || SWAPS.some(g => g.includes(sa) && g.includes(x.sa)))).map(x => x.sa)];
};
const senses = s => s.toLowerCase().replace(/\([^)]*\)/g, '').split(/[,;:]/).map(x => x.trim()).filter(Boolean);
export function sameMeaning(a, b) {
  if (a === b || SYNONYMS.some(g => g.includes(a) && g.includes(b))) return true;
  const A = WORDS[a], B = WORDS[b];
  return ['en', 'hi'].some(k => { const x = senses(A[k]); return senses(B[k]).some(s => x.includes(s)); });
}
export const alike = (a, b) => fold(a) === fold(b) || SOUND_ALIKE.some(s => s.has(a) && s.has(b));
const kind = sa => { const g = WORDS[sa].gram; return g[0] === 'v' ? 'v' : g === 'x' || g[0] === 'p' ? 'x' : 'n'; };
const meaning = sa => [WORDS[sa].en, WORDS[sa].hi];

// Up to n wrong options: same kind of word first, none that could also be right.
function others(sa, pool, n, r, ok = () => true) {
  const list = shuffle(pool.filter(w => w !== sa), r).sort((a, b) => (kind(b) === kind(sa)) - (kind(a) === kind(sa)));
  const out = [];
  for (const w of list) {
    if (out.length === n) break;
    if ([sa, ...out].some(x => sameMeaning(x, w) || canon(x) === canon(w)) || !ok(w, [sa, ...out])) continue;
    out.push(w);
  }
  return out;
}
const mix = (right, wrong, r) => { const options = shuffle([right, ...wrong], r); return { options, answer: options.indexOf(right) }; };

export const Q = {
  // Sanskrit word -> meaning
  mean(sa, pool, r) {
    const w = others(sa, pool, 3, r);
    const { options, answer } = mix(sa, w, r);
    return { t: 'mean', word: sa, options: options.map(meaning), answer };
  },
  // meaning -> Sanskrit word
  pick(sa, pool, r) {
    const w = others(sa, pool, 3, r);
    return { t: 'pick', word: sa, ...mix(sa, w, r) };
  },
  hear(sa, pool, r) {
    const w = others(sa, pool, 3, r, (x, chosen) => chosen.every(c => !alike(c, x)));
    return { t: 'hear', word: sa, say: sa, ...mix(sa, w, r) };
  },
  type(sa) {
    return { t: 'type', word: sa, accept: swaps(sa) };
  },
  match(list) { return { t: 'match', words: list }; },
  // Which is the naming form? Hindi and English both drop the ending that shows gender.
  gender(sa, r) {
    const stem = sa.replace(/(म्|ः|ा)$/, '');
    return { t: 'gender', word: sa, ...mix(sa, [stem + 'म्', stem + 'ः', stem + 'ा'].filter(x => x !== sa), r) };
  },
  // Letters
  sound(l, letters, r) { // letter -> roman
    const w = shuffle(letters.filter(x => x !== l), r).slice(0, 3);
    return { t: 'sound', letter: l, ...mix(l, w, r) };
  },
  letter(l, letters, r) { // hear (or read roman) -> letter
    const w = [];
    for (const x of shuffle(letters, r)) if (w.length < 3 && [l, ...w].every(c => c !== x && !alike(c, x))) w.push(x);
    return { t: 'letter', letter: l, say: l, ...mix(l, w, r) };
  },
  trace(l) { return { t: 'trace', letter: l }; },
  matchLetters(list) { return { t: 'match', letters: list }; },
  // Sentences
  fill([text, ans, wrong, en, hi, whyEn, whyHi], r) {
    return { t: 'fill', text, m: [en, hi], why: [whyEn, whyHi], ...mix(ans, wrong, r) };
  },
  read(s, all, r) { // sentence -> translation
    const w = [];
    for (const x of shuffle(all, r)) if (w.length < 2 && [s, ...w].every(c => c[1] !== x[1] && c[2] !== x[2] && canon(c[0]) !== canon(x[0]))) w.push(x);
    const { options, answer } = mix(s, w, r);
    return { t: 'read', text: s[0], options: options.map(o => [o[1], o[2]]), answer };
  },
  build(s, all, r) {
    const target = tokens(s[0]);
    const have = new Set(target.map(canon));
    const spare = [];
    for (const w of shuffle(all.flatMap(x => tokens(x[0])), r)) {
      if (spare.length < 2 && !have.has(canon(w))) { spare.push(w); have.add(canon(w)); }
    }
    return { t: 'build', text: s[0], m: [s[1], s[2]], target, tiles: shuffle([...target, ...spare], r) };
  },
};

// Not used for the gender question: names, and nouns whose other endings are also real words.
const SKIP_GENDER = new Set(('दिनम् कमलम् पुस्तकम् ओदनः देहः मासः शाकम् वर्षम् मोदकः लवणम् दण्डः शरीरम् औषधम् धर्मः वृक्षः आलयः आकाशः अश्वः वर्णः संस्कृतम् अमृतम् गीतम् चित्रम् सत्यम् कुशलम् कार्यम् आम्रम् वत्सः भक्तः ' +
  'रामः सीता शिवः गणेशः दशरथः इन्द्रः जगन्नाथः भारतम् हिमालयः धन्यवादः देवः नाथः मृगः जनः').split(' '));
export const genderOk = sa => {
  const g = WORDS[sa]?.gram;
  if (!(g === 'm' && /[क-ह]ः$/.test(sa)) && !(g === 'n' && /[क-ह]म्$/.test(sa)) && !(g === 'f' && /ा$/.test(sa))) return false;
  if (SKIP_GENDER.has(sa)) return false;
  const stem = sa.replace(/(म्|ः|ा)$/, '');
  return [stem + 'म्', stem + 'ः', stem + 'ा'].every(x => x === sa || !WORDS[x]);
};

export function buildLesson(id, track, seed) {
  const L = LESSON[id], r = rng(id + ':' + seed);
  const course = lessonsFor(track), at = course.findIndex(l => l.id === id);
  const before = course.slice(0, Math.max(at, 0)).flatMap(l => BY_LESSON[l.id] ?? []);
  const own = BY_LESSON[id] ?? [];
  const known = [...new Set([...before, ...own])];           // Sanskrit options come only from here
  const everyone = known.length >= 12 ? known : [...new Set([...known, ...['e3','e4','e5','e6','e7','e8'].flatMap(l => BY_LESSON[l])])];
  const sents = L.sents ?? [], fills = L.fills ?? [], letters = L.letters ?? [];
  const words = shuffle(own, r);
  const warm = [], main = [], hard = [];

  if (letters.length) {
    const seen = course.slice(0, at + 1).flatMap(l => l.letters ?? []);
    const pool = letters.length >= 6 ? letters : [...new Set([...letters, ...seen.slice(-10)])];
    const ls = shuffle(letters, r);
    ls.slice(0, 3).forEach(l => warm.push(Q.sound(l, pool, r)));
    ls.slice(0, letters.length > 5 ? 2 : 1).forEach(l => warm.push(Q.trace(l)));
    warm.push(Q.matchLetters(ls.slice(-5)));
    [...ls.slice(3), ...ls].slice(0, 3).forEach(l => main.push(Q.letter(l, pool, r)));
  }
  const rounds = Math.min(3, Math.floor(words.length / 4));
  for (let i = 0; i < rounds; i++) {
    const set = [];
    for (const w of words.slice(i * 5)) if (set.length < 5 && !set.some(x => sameMeaning(x, w))) set.push(w);
    if (set.length >= 4) (i ? main : warm).push(Q.match(set));
  }
  const few = letters.length > 0;                             // letter lessons already have plenty
  words.slice(0, 2).forEach(w => warm.push(Q.mean(w, everyone, r)));
  const hears = words.slice(2).concat(words).filter((w, i, a) => a.indexOf(w) === i);
  hears.slice(0, 1).map(w => Q.hear(w, known, r)).filter(q => q.options.length >= 3).forEach(q => main.push(q));
  const g = words.find(genderOk);
  if (g && (!few || track === 'knows')) main.push(Q.gender(g, r));
  words.slice(-1).map(w => Q.pick(w, known, r)).filter(q => q.options.length >= 3).forEach(q => main.push(q));

  fills.forEach(f => main.push(Q.fill(f, r)));
  const ss = shuffle(sents, r);
  const reads = ss.slice(0, 1).map(s => Q.read(s, sents, r)).filter(q => q.options.length >= 3);
  main.push(...reads);
  shuffle(sents.filter(s => tokens(s[0]).length >= 2 && tokens(s[0]).length <= 8), r).slice(0, 2).forEach(s => hard.push(Q.build(s, sents, r)));
  const typable = words.filter(w => tokens(w).length === 1 && fold(w).length >= 3);
  if (!letters.length) typable.slice(0, 1).forEach(w => hard.push(Q.type(w)));

  // One word from an earlier lesson keeps older ones alive.
  shuffle(before, r).slice(0, 1).forEach(w => main.push(Q.mean(w, before, r)));
  return [...warm, ...shuffle(main.filter(q => !q.options || q.options.length >= 2), r), ...hard];
}

// One question per word due for review; it gets harder as the word settles in.
export function buildReview(due, cards, seed) {
  const r = rng('review:' + seed), pool = Object.keys(cards).filter(w => WORDS[w]);
  const wide = pool.length >= 8 ? pool : [...new Set([...pool, ...['e3','e6','e7','s2-3','s2-4'].flatMap(l => BY_LESSON[l])])];
  return due.filter(w => WORDS[w]).map((w, i) => {
    const step = cards[w].step;
    if (step === 0) return Q.mean(w, wide, r);
    if (step === 1 || tokens(w).length > 1) return i % 2 ? Q.pick(w, wide, r) : Q.hear(w, wide, r);
    return Q.type(w);
  });
}

// Five sentences to read and build, from the lessons already finished.
export function buildSentences(done, track, seed) {
  const r = rng('sents:' + seed);
  const ls = lessonsFor(track).filter(l => l.sents);
  let from = ls.filter(l => done[l.id]);
  if (!from.length) from = ls.slice(0, 1);
  const list = shuffle(from.slice(-8).flatMap(l => l.sents.map(s => [s, l.sents])), r);
  const used = new Set(), out = [];
  for (const [s, all] of list) {
    if (out.length === 5 || used.has(s[0])) continue;
    used.add(s[0]);
    const n = tokens(s[0]).length;
    out.push(n >= 3 ? Q.build(s, all, r) : Q.read(s, all, r));
  }
  return out.filter(q => q.t === 'build' || q.options.length >= 2);
}
