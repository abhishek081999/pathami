import { get } from './store.js';
import { toScript } from './translit.js';

// Reads Sanskrit aloud with a recording from audio/ if there is one, otherwise
// with a voice on the device. Hindi voices drop the short a (पठति comes out as
// paṭh-ti). Kannada and Telugu voices keep it, so they come before Hindi and are
// given the same text in their own script.
const ORDER = ['sa', 'kn', 'te', 'hi', 'mr', 'ne'];
const RATE = { slow: 0.6, normal: 0.8, fast: 1 };
const synth = globalThis.speechSynthesis;
let clips = {}, audio = null, turn = 0;
const listeners = new Set();
export const onVoices = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export let onFail = () => {};
export const setOnFail = fn => { onFail = fn; };

export const langOf = v => v.lang.replace('_', '-').split('-')[0].toLowerCase();
export function voices() {
  const good = v => (/premium|enhanced|natural/i.test(v.name) ? 0 : 1);
  return (synth?.getVoices() ?? []).filter(v => ORDER.includes(langOf(v)))
    .sort((a, b) => ORDER.indexOf(langOf(a)) - ORDER.indexOf(langOf(b)) || good(a) - good(b) || b.localService - a.localService);
}
export function voice() {
  const list = voices();
  return list.find(v => v.voiceURI === get().set.voice) ?? list[0] ?? null;
}
const key = text => text.replace(/[।॥?!,.;+=]/g, ' ').replace(/\s+/g, ' ').trim();
export const hasClip = text => key(text) in clips;
export const canSay = text => !!voice() || (text != null && hasClip(text));

// Hindi voices leave out the visarga's echo, so it is spelled out: रामः -> रामह.
const ECHO = { 'ि': 'हि', 'ी': 'हि', 'ु': 'हु', 'ू': 'हु', 'े': 'हे', 'ै': 'हि', 'ो': 'हो', 'ौ': 'हु', 'ा': 'हा' };
const echo = s => s.replace(/(.)ः(?=\s|$|[,.?!])/g, (m, c) => c + (ECHO[c] ?? 'ह'));
export function forVoice(text, lang) {
  const s = text.replace(/[।॥]/g, ',').replace(/[+=()“”]/g, ' ').replace(/ऽ/g, '').replace(/\s+/g, ' ').replace(/ ([,?!])/g, '$1').trim();
  if (lang === 'kn' || lang === 'te') return toScript(s, lang);
  return lang === 'sa' ? s : echo(s);
}

// Changes whenever something starts or stops speaking.
export const turnNow = () => turn;
export function stop() { turn++; synth?.cancel(); audio?.pause(); }

// Resolves true when finished, false if it was stopped or could not play.
export function say(text) {
  stop();
  const mine = turn;
  const clip = clips[key(text)];
  if (clip) {
    return new Promise(done => {
      audio = new Audio('audio/' + encodeURIComponent(clip));
      audio.playbackRate = { slow: 0.75, normal: 1, fast: 1.15 }[get().set.speed];
      audio.onended = () => done(mine === turn);
      audio.onpause = () => done(false);
      audio.onerror = () => { onFail(); done(false); };
      audio.play().catch(() => { if (mine === turn) onFail(); done(false); });
    });
  }
  const v = voice();
  if (!v) return Promise.resolve(false);
  return new Promise(done => {
    const u = new SpeechSynthesisUtterance(forVoice(text, langOf(v)));
    u.voice = v; u.lang = v.lang; u.rate = RATE[get().set.speed];
    u.onend = () => done(mine === turn);
    u.onerror = e => { if (!['interrupted', 'canceled', 'not-allowed'].includes(e.error)) onFail(); done(false); };
    say.last = u;                       // Chrome may drop an utterance nothing refers to.
    synth.speak(u);
  });
}

export async function init() {
  const tell = () => { document.documentElement.classList.toggle('no-voice', !voice()); listeners.forEach(f => f()); };
  tell();
  synth?.addEventListener?.('voiceschanged', tell);
  try {
    const raw = await (await fetch('audio/index.json')).json();
    clips = Object.fromEntries(Object.entries(raw).map(([k, v]) => [key(k), v]));
  } catch { clips = {}; }
  if (Object.keys(clips).length) tell();
}
