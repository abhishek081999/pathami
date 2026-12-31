import { canon, fold } from './translit.js';

// 'exact': right. 'near': right word, small spelling slip (length, dots).
// 'wrong': a different word.
export function checkTyped(input, accepted) {
  const list = [].concat(accepted);
  if (!input.trim()) return 'wrong';
  if (list.some(a => canon(a) === canon(input))) return 'exact';
  if (list.some(a => fold(a) === fold(input))) return 'near';
  return 'wrong';
}

export const tokens = s => s.replace(/[।॥?!,;“”"‘’–—]/g, ' ').split(/\s+/).filter(Boolean);
export const sameWord = (a, b) => canon(a) === canon(b);

// Sanskrit word order is flexible, but these words have a fixed place.
const FIXED = new Set(['च','अपि','एव','न','मा','वा','किम्','सह','विना','हे','उपरि','अधः','किन्तु','यतः','यदि','तर्हि','यदा','तदा','इति','यत्र'].map(canon));
export function checkOrder(given, target) {
  const g = given.map(canon), t = target.map(canon);
  if (g.join(' ') === t.join(' ')) return 'exact';
  if ([...g].sort().join(' ') !== [...t].sort().join(' ')) return 'wrong';
  return t.some(w => FIXED.has(w)) ? 'order' : 'flexible';
}
