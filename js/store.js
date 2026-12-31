import { APP } from './config.js';

// Everything the learner has done, kept in this browser only.
const blank = () => ({
  v: 1, lang: null, track: null,
  done: {}, topics: {}, resume: {}, cards: {}, stotra: {}, today: { day: '', done: {} },
  set: { roman: true, size: 1, speed: 'normal', theme: 'auto', voice: '' },
});
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);

// Accepts saved data from disk or a backup file; keeps only what the app understands.
export function clean(raw) {
  const s = blank();
  if (!isObj(raw)) return s;
  if (raw.lang === 'en' || raw.lang === 'hi') s.lang = raw.lang;
  if (raw.track === 'new' || raw.track === 'knows') s.track = raw.track;
  for (const k of ['done', 'topics']) if (isObj(raw[k])) for (const [id, at] of Object.entries(raw[k])) if (Number.isFinite(at)) s[k][id] = at;
  const isCard = c => isObj(c) && Number.isInteger(c.step) && c.step >= 0 && c.step < 7 && Number.isFinite(c.due);
  if (isObj(raw.cards)) for (const [w, c] of Object.entries(raw.cards)) if (isCard(c)) s.cards[w] = { step: c.step, due: c.due };
  if (isObj(raw.stotra)) for (const [id, c] of Object.entries(raw.stotra)) if (/^[odc]?[1-9]\d{0,2}$/.test(id) && isCard(c)) s.stotra[id] = { step: c.step, due: c.due };
  if (isObj(raw.resume)) for (const [id, r] of Object.entries(raw.resume)) if (isObj(r) && Number.isInteger(r.pos) && r.pos >= 0 && Array.isArray(r.order) && r.order.every(Number.isInteger)) {
    s.resume[id] = { seed: r.seed, pos: r.pos, order: r.order, wrong: Array.isArray(r.wrong) ? r.wrong.filter(x => typeof x === 'string') : [], track: r.track };
  }
  if (isObj(raw.today) && typeof raw.today.day === 'string' && isObj(raw.today.done)) s.today = { day: raw.today.day, done: { ...raw.today.done } };
  if (isObj(raw.set)) {
    const x = raw.set;
    if (typeof x.roman === 'boolean') s.set.roman = x.roman;
    if ([1, 1.125, 1.25, 1.5].includes(x.size)) s.set.size = x.size;
    if (['slow', 'normal', 'fast'].includes(x.speed)) s.set.speed = x.speed;
    if (['auto', 'light', 'dark'].includes(x.theme)) s.set.theme = x.theme;
    if (typeof x.voice === 'string') s.set.voice = x.voice;
  }
  return s;
}

let state = blank();
export let canSave = true;
export function load() {
  try { state = clean(JSON.parse(localStorage.getItem(APP.key))); } catch { state = blank(); }
  return state;
}
export const get = () => state;
export function save(change) {
  change?.(state);
  try { localStorage.setItem(APP.key, JSON.stringify(state)); canSave = true; } catch { canSave = false; }
  return state;
}
export const backup = () => JSON.stringify({ app: APP.key, saved: new Date().toISOString(), ...state }, null, 1);
export function restore(text) {
  const raw = JSON.parse(text);
  if (!isObj(raw) || raw.app !== APP.key) throw new Error('not a backup');
  state = clean(raw); save();
}
export function erase() { state = blank(); try { localStorage.removeItem(APP.key); } catch { /* nothing stored */ } }

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const today = () => (state.today.day === dayKey() ? state.today.done : {});
export const markToday = id => save(s => { if (s.today.day !== dayKey()) s.today = { day: dayKey(), done: {} }; s.today.done[id] = true; });
