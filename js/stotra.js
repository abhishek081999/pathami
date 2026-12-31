import { OPENING, NYASA, DHYANA, SHLOKAS, CLOSING, LAST, AFTER_NAMES, READINGS } from '../content/stotra.js';
import { NAMES } from '../content/names.js';
import { rng, shuffle } from './exercises.js';
import { fold, canon, hasDeva } from './translit.js';

// The stotra as one list of verses. Ids: o1… opening, d1… meditation, 1…108 the names, c1… closing.
const plain = (kind, list) => list.map((v, i) => ({ ...v, id: kind + (i + 1), kind, n: i + 1 }));
let count = 0;
const named = SHLOKAS.map(([a, b, x, y], i) => {
  const from = count + 1; count += x + y;
  return { id: String(i + 1), kind: 's', n: i + 1, lines: [a, b], from, to: count, reading: READINGS[i + 1], ...(i === 106 ? { after: AFTER_NAMES } : i === 107 ? LAST : {}) };
});
export const PARTS = [
  { key: 'o', title: 'vn_opening', about: 'vn_opening_p', list: plain('o', OPENING) },
  { key: 'n', title: 'vn_nyasa', about: 'vn_nyasa_p', nyasa: NYASA },
  { key: 'd', title: 'vn_dhyana', about: 'vn_dhyana_p', list: plain('d', DHYANA) },
  { key: 's', title: 'vn_names', about: 'vn_names_p', list: named },
  { key: 'c', title: 'vn_closing', about: 'vn_closing_p', list: plain('c', CLOSING) },
];
export const VERSES108 = named;
export const ALL = PARTS.flatMap(p => p.list ?? []);
export const UNIT = Object.fromEntries(ALL.map(u => [u.id, u]));

export const nameAt = n => { const [sa, en, hi] = NAMES[n - 1]; return { n, sa, en, hi }; };
export const namesOf = u => (u.from ? Array.from({ length: Math.max(0, u.to - u.from + 1) }, (_, i) => nameAt(u.from + i)) : []);
export const shlokaOf = n => named.find(u => n >= u.from && n <= u.to);
const where = new Map();
NAMES.forEach(([sa], i) => where.set(sa, [...(where.get(sa) ?? []), i + 1]));
export const alsoAt = x => where.get(x.sa).filter(n => n !== x.n);

// The first written syllable of a word: विश्वं → वि, स्थाणुः → स्था.
export const firstSyllable = w => w.match(/^(?:[क-ह]्)*[अ-औक-ह][ा-ौॢंःँ]*/)?.[0] ?? w[0];
// Which words to cover. 0 none, 1 every other word, 2 all but the first syllables, 3 all.
export const covered = (level, i) => level >= 2 || (level === 1 && i % 2 === 1);

const common = (a, b) => { const w = s => new Set(s.toLowerCase().match(/[a-z]{4,}/g)?.filter(x => !['whose', 'with', 'from', 'that', 'this', 'they', 'them', 'every', 'itself'].includes(x))); const A = w(a); return [...w(b)].some(x => A.has(x)); };
// Questions on the names of one shloka: name to meaning, then meaning to name, in turn.
export function nameQuiz(u, seed) {
  const r = rng(seed), all = namesOf(u);
  return shuffle(all, r).map((x, k) => {
    const others = shuffle(all.filter(y => y.sa !== x.sa && y.en !== x.en && y.hi !== x.hi), r).sort((a, b) => common(x.en, a.en) - common(x.en, b.en));
    const list = shuffle([x, ...others.filter((y, i) => others.findIndex(z => z.sa === y.sa) === i).slice(0, 3)], r), answer = list.indexOf(x);
    return k % 2 ? { t: 'name', m: [x.en, x.hi], options: list.map(y => y.sa), answer, text: x.sa } : { t: 'read', head: 'q_mean', text: x.sa, options: list.map(y => [y.en, y.hi]), answer };
  });
}

// Finds names by number, Sanskrit, roman with or without marks, English or Hindi.
let index = null;
export function findNames(q) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  if (/^\d+$/.test(s)) return NAMES[s - 1] ? [nameAt(+s)] : [];
  index ??= NAMES.map(([sa], i) => ({ ...nameAt(i + 1), f: fold(sa), c: canon(sa) }));
  const deva = hasDeva(s), f = fold(s), c = canon(s);
  const starts = new RegExp('(^|[ ,(])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const score = x => {
    if (deva ? x.c.startsWith(c) || x.sa.startsWith(s) : x.f.startsWith(f)) return 3;
    if (starts.test(deva ? x.hi : x.en.toLowerCase())) return 2;
    return (deva ? x.sa.includes(s) : f.length > 2 && x.f.includes(f)) ? 1 : 0;
  };
  return index.map(x => [score(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1].n - b[1].n).map(x => x[1]);
}
