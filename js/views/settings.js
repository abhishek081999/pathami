import { h, button, rich, toast, speakBtn } from '../dom.js';
import { t } from '../i18n.js';
import { get, save, backup, restore, erase, canSave, dayKey } from '../store.js';
import * as speech from '../speech.js';

let n = 0;
export default function settings({ refresh, applySettings }) {
  const set = change => { save(change); applySettings(); refresh(); };
  const group = (label, value, opts, change) => {
    const name = 'set' + ++n;
    return h('fieldset', { class: 'setting' }, h('legend', {}, label), h('div', { class: 'segs' }, opts.map(([v, text, lang]) => h('label', { class: 'seg' }, h('input', { type: 'radio', name, checked: v === value, onchange: () => set(s => change(s, v)) }), h('span', { lang }, text)))));
  };
  const s = get(), v = speech.voice(), kind = v && speech.langOf(v), list = speech.voices();
  const how = h('details', { class: 'fold', open: !v }, h('summary', {}, t('voice_how')), h('ul', {}, ['voice_ios', 'voice_android', 'voice_mac', 'voice_win'].map(k => h('li', {}, t(k)))));
  const voicePick = list.length > 1 ? h('select', { 'aria-label': t('set_voice'), onchange: e => set(x => { x.set.voice = e.target.value; }) }, h('option', { value: '' }, t('voice_auto')), list.map(x => h('option', { value: x.voiceURI, selected: x.voiceURI === s.set.voice }, `${x.name} (${x.lang})`))) : null;

  const file = h('input', { type: 'file', accept: 'application/json,.json', class: 'vh', id: 'restore', onchange: async e => {
    try { restore(await e.target.files[0].text()); applySettings(); refresh(); toast(t('restored')); } catch { toast(t('restore_bad')); }
    e.target.value = '';
  } });
  const saveFile = () => {
    const url = URL.createObjectURL(new Blob([backup()], { type: 'application/json' }));
    h('a', { href: url, download: `pathami-${dayKey()}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  const ask = h('div', { class: 'confirm', hidden: true, role: 'alertdialog', 'aria-label': t('erase') }, h('p', {}, t('erase_ask')), h('div', { class: 'stack row' }, button(t('erase_yes'), () => { erase(); applySettings(); location.hash = '#/'; refresh(); }, 'danger'), button(t('keep'), () => { ask.hidden = true; eraseBtn.hidden = false; eraseBtn.focus(); }, 'quiet')));
  const eraseBtn = button(t('erase'), () => { ask.hidden = false; eraseBtn.hidden = true; ask.querySelector('button:last-child').focus(); }, 'quiet');

  return { title: t('settings'), back: '#/', keepScroll: true, node: [h('h1', { tabindex: -1 }, t('settings')),
    canSave ? null : h('p', { class: 'note' }, t('cannot_save')),
    group(t('set_lang'), s.lang, [['en', 'English', 'en'], ['hi', 'हिन्दी', 'hi']], (x, y) => { x.lang = y; }),
    group(t('set_track'), s.track, [['knows', t('set_track_knows')], ['new', t('set_track_new')]], (x, y) => { x.track = y; }),
    group(t('set_roman'), s.set.roman, [[true, t('on')], [false, t('off')]], (x, y) => { x.set.roman = y; }),
    group(t('set_size'), s.set.size, [[1, t('size_1')], [1.125, t('size_2')], [1.25, t('size_3')], [1.5, t('size_4')]], (x, y) => { x.set.size = y; }),
    group(t('set_theme'), s.set.theme, [['auto', t('auto')], ['light', t('light')], ['dark', t('dark')]], (x, y) => { x.set.theme = y; }),
    h('section', { class: 'setting' }, h('h2', {}, t('set_voice')),
      v ? [h('p', {}, t('voice_now', { v: v.name }), ' ', rich(t(kind === 'sa' ? 'voice_sa' : kind === 'kn' || kind === 'te' ? 'voice_south' : 'voice_hi'))), voicePick, h('p', { class: 'ex' }, speakBtn('अहं संस्कृतं पठामि ।'), h('span', { class: 'sa', lang: 'sa' }, 'अहं संस्कृतं पठामि ।'))] : h('p', {}, t('voice_none')), how),
    v ? group(t('set_speed'), s.set.speed, [['slow', t('slow')], ['normal', t('normal')], ['fast', t('fast')]], (x, y) => { x.set.speed = y; }) : null,
    h('section', { class: 'setting' }, h('h2', {}, t('set_data')), h('p', { class: 'measure' }, t('data_p')), h('div', { class: 'stack row' }, button(t('save_file'), saveFile), file, h('label', { class: 'btn', for: 'restore' }, t('load_file')), eraseBtn), ask),
    h('section', { class: 'setting' }, h('h2', {}, t('about')), ['about_1', 'about_2', 'about_3'].map(k => h('p', { class: 'measure aside' }, t(k)))),
  ] };
}
