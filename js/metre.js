import { devaToSlp, VOWELS, isConsonant } from './translit.js';

// Splits a line into syllables and marks each light (l) or heavy (g).
// Heavy: a long vowel, or a short one before ṃ, ḥ or two consonants.
const LONG = new Set('AIUFXeEoO');
export function scan(line) {
  const s = [...devaToSlp(line)].filter(c => VOWELS.has(c) || isConsonant(c) || c === 'M' || c === 'H' || c === '~').join('');
  const out = [];
  let onset = '';
  for (let i = 0; i < s.length; i++) {
    if (!VOWELS.has(s[i])) { onset += s[i]; continue; }
    let j = i + 1, cluster = '';
    while (j < s.length && !VOWELS.has(s[j])) cluster += s[j++];
    const mark = /^[MH]/.test(cluster) ? cluster[0] : '';
    const cons = cluster.replace(/[MH~]/g, '');
    const last = j >= s.length;
    const heavy = LONG.has(s[i]) || mark || cons.length >= 2 || (last && cons.length >= 1);
    // One consonant starts the next syllable; the rest of a cluster closes this one.
    let coda = cluster;
    if (!last) coda = cluster.slice(0, Math.max(mark ? 1 : 0, cluster.length - 1));
    out.push({ slp: onset + s[i] + coda, weight: heavy ? 'g' : 'l' });
    onset = last ? '' : cluster.slice(coda.length);
    i = j - 1;
  }
  return out;
}
export const pattern = line => scan(line).map(x => x.weight).join('');
