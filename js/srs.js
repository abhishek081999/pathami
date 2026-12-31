// Review timing. Each correct recall moves a word to a longer gap;
// a miss brings it back tomorrow and starts the climb again, part way up.
export const GAPS = [1, 3, 7, 16, 35, 80, 180];
export const DAY = 86400000;
export const dayStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addDays = (t, n) => { const d = new Date(dayStart(t)); d.setDate(d.getDate() + n); return d.getTime(); };

export const newCard = now => ({ step: 0, due: addDays(now, GAPS[0]) });
export function grade(card, ok, now) {
  const step = ok ? Math.min(card.step + 1, GAPS.length - 1) : Math.max(0, Math.floor(card.step / 2) - 1);
  return { step, due: addDays(now, ok ? GAPS[step] : 1) };
}
export const dueWords = (cards, now) =>
  Object.keys(cards).filter(k => cards[k].due <= now).sort((a, b) => cards[a].due - cards[b].due);
export const nextDue = cards => Object.values(cards).reduce((m, c) => Math.min(m, c.due), Infinity);
