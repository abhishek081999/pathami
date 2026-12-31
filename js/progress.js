import { get, save } from './store.js';
import { lessonsFor } from '../content/course.js';
import { BY_LESSON } from '../content/words.js';
import { dueWords, newCard, DAY, dayStart } from './srs.js';
import { t, lang } from './i18n.js';
import { WORDS } from '../content/words.js';

export const track = () => get().track ?? 'new';
export const lessons = () => lessonsFor(track());
export const share = l => (get().done[l.id] ? 1 : get().resume[l.id] ? Math.min(0.95, get().resume[l.id].pos / get().resume[l.id].order.length) : 0);
// A lesson left half way comes first, then the first one not yet finished.
export function current() {
  const all = lessons(), s = get();
  return all.find(l => s.resume[l.id]?.pos > 0 && !s.done[l.id]) ?? all.find(l => !s.done[l.id]) ?? null;
}
export const due = () => dueWords(get().cards, Date.now()).filter(w => WORDS[w]);
// Verses of the stotra known by heart: those to say again today, and how many of the 108.
export const dueVerses = () => dueWords(get().stotra, Date.now());
export const knownCount = () => Object.keys(get().stotra).filter(id => /^\d/.test(id)).length;
// "tomorrow" or "on 3 January"
export function dateText(at) {
  const days = Math.round((dayStart(at) - dayStart(Date.now())) / DAY);
  return days <= 0 ? t('today_') : days === 1 ? t('tomorrow') : t('on_date', { d: new Intl.DateTimeFormat(lang() === 'hi' ? 'hi-IN-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }).format(at) });
}
export function finishLesson(id) {
  let added = 0;
  save(s => {
    s.done[id] = Date.now(); delete s.resume[id];
    for (const w of BY_LESSON[id] ?? []) if (!s.cards[w]) { s.cards[w] = newCard(Date.now()); added++; }
  });
  return added;
}
