import { h, sa, saOnly, iast, rich, icon, button, speakBtn } from '../dom.js';
import { t, pick } from '../i18n.js';
import { get, save, markToday } from '../store.js';
import { newCard, grade } from '../srs.js';
import { dueVerses, knownCount, dateText } from '../progress.js';
import { PARTS, ALL, UNIT, VERSES108, namesOf, alsoAt, shlokaOf, nameAt, firstSyllable, covered, nameQuiz, findNames } from '../stotra.js';
import { SPEAKERS } from '../../content/stotra.js';
import { NAMES } from '../../content/names.js';
import { runSession } from '../player.js';
import { playRows, metreLine } from '../tables.js';
import { pattern } from '../metre.js';
import { painting } from '../art.js';
import * as speech from '../speech.js';

const FULL = 'श्रीविष्णुसहस्रनामस्तोत्रम्';
const devaNumber = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
const titleOf = u => t({ s: 'vn_n', o: 'vn_o', d: 'vn_d', c: 'vn_c' }[u.kind], { n: u.n });
const by = u => u.who && h('p', { class: 'who' }, saOnly(SPEAKERS[u.who][0]), h('span', { class: 'aside' }, ' ', pick(SPEAKERS[u.who].slice(1))));
const ending = (u, i) => h('span', { class: 'danda sa', lang: 'sa' }, i === u.lines.length - 1 ? `\u00a0॥ ${devaNumber(u.n)} ॥`.replace(/ /g, '\u00a0') : u.lines.length === 2 || i % 2 ? '\u00a0।' : '');
const nextToLearn = () => VERSES108.find(u => !get().stotra[u.id]);

// ---- The text of one verse. Words can be covered; touching a covered word shows it.
function verseBox(u) {
  const box = h('div', { class: 'shl' + (pattern(u.lines[0]).length > 16 ? ' long' : '') });
  const word = (w, cover, head) => {
    const cut = cover && head ? firstSyllable(w).length : 0;
    const btn = h('button', { type: 'button', class: 'sw' + (cover ? ' off' : ''), 'aria-label': cover ? (cut ? `${w.slice(0, cut)}… ${t('covered')}` : t('covered')) : null, onclick: () => {
      if (!btn.classList.contains('off')) return speech.say(w);
      btn.classList.remove('off'); btn.removeAttribute('aria-label');
    } }, saOnly('', ''), get().set.roman ? iast(w) : null);
    btn.firstChild.append(...(cut ? [w.slice(0, cut), h('span', { class: 'rest' }, w.slice(cut))] : [h('span', { class: 'rest' }, w)]));
    return btn;
  };
  const cover = (level, keepFirst) => {
    let k = 0;
    box.replaceChildren(...u.lines.map((line, i) => h('div', { class: 'shl-line' }, speakBtn(line), h('p', {}, line.split(' ').map((w, j, all) => {
      const el = word(w, covered(level, k) && !(keepFirst && k === 0), level === 2);
      k++;
      return [j ? ' ' : null, j === all.length - 1 ? h('span', { class: w.length < 15 ? 'keep' : null }, el, ending(u, i)) : el];
    })))));
  };
  cover(0);
  return { box, cover, showAll: () => box.querySelectorAll('.off').forEach(b => { b.classList.remove('off'); b.removeAttribute('aria-label'); }) };
}

// Hear a line, then a silence of the same length to say it back. Every line twice.
function echoBtn(rows, lines, note) {
  let on = false, wake = null;
  const wait = ms => new Promise(done => { const id = setTimeout(done, ms); wake = () => { clearTimeout(id); done(); }; });
  const btn = button(t('echo'), async () => {
    if (on) { on = false; speech.stop(); wake?.(); return; }
    on = true; btn.textContent = t('stop');
    const live = () => on && btn.isConnected;
    for (let i = 0; i < lines.length * 2 && live(); i++) {
      const el = rows()[i >> 1], from = performance.now();
      el.classList.add('saying'); note.textContent = t('echo_listen');
      const ok = await speech.say(lines[i >> 1]);
      el.classList.remove('saying');
      if (!ok || !live()) break;
      const turn = speech.turnNow();
      el.classList.add('yours'); note.textContent = t('echo_say');
      await wait(Math.max(1800, (performance.now() - from) * 1.2));
      el.classList.remove('yours');
      if (speech.turnNow() !== turn) break; // something else is speaking now
    }
    on = false; btn.textContent = t('echo'); note.textContent = '';
  }, 'needs-voice');
  return btn;
}

const nameRow = (x, link) => h('li', {}, speakBtn(x.sa), h('div', {}, h('p', { class: 'nm' }, sa(x.sa)), h('p', { class: 'gl' }, pick([x.en, x.hi])),
  link ? h('p', { class: 'aside' }, h('a', { href: '#/shloka/' + shlokaOf(x.n).id }, t('vn_n', { n: shlokaOf(x.n).n }))) : alsoAt(x).length ? h('p', { class: 'aside' }, t('vn_also'), ' ', alsoAt(x).map((n, i) => [i ? ', ' : null, h('a', { href: '#/shloka/' + shlokaOf(n).id, 'aria-label': `${n}: ${pick([nameAt(n).en, nameAt(n).hi])}` }, String(n))])) : null), h('span', { class: 'num' }, String(x.n)));

// ---- Overview: a mala of 108 beads, one for each shloka.
export default function stotra() {
  const known = get().stotra, next = nextToLearn(), n = knownCount(), due = dueVerses().length;
  const beads = list => h('ol', { class: 'mala' }, list.map(u => h('li', {}, h('a', { class: 'bead' + (known[u.id] ? ' on' : '') + (u === next ? ' upnext' : ''), href: '#/shloka/' + u.id, 'aria-label': titleOf(u) + (known[u.id] ? ', ' + t('by_heart') : '') }, String(u.n)))));
  const part = p => h('details', { class: 'fold' }, h('summary', {}, t(p.title), h('small', {}, p.list ? t('vn_verses', { n: p.list.length }) : null)), h('p', { class: 'measure' }, t(p.about)), p.list ? beads(p.list) : h('p', { class: 'links' }, h('a', { href: '#/nyasa' }, t('vn_open_nyasa'))));
  const get1 = k => PARTS.find(p => p.key === k);
  return { title: t('vn'), back: '#/read', node: [painting('stotra'), h('h1', { tabindex: -1, class: 'hanghead' }, h('span', { class: 'hang' }, saOnly(FULL)), h('span', {}, t('vn'))),
    h('p', { class: 'measure' }, t('vn_p')),
    h('div', { class: 'stack row' }, next ? h('a', { class: 'btn main', href: '#/shloka/' + next.id }, t(n ? 'vn_next' : 'vn_start', { n: next.n })) : null, h('a', { class: 'btn', href: '#/recite' }, t('vn_recite')), h('a', { class: 'btn', href: '#/names' }, t('vn_all'))),
    due ? h('p', { class: 'duebox' }, t(due === 1 ? 'vn_due1' : 'vn_due', { n: due }), ' ', h('a', { href: '#/recall' }, t('vn_recall'))) : null,
    h('section', {}, h('h2', {}, t('vn_mala')), h('p', { class: 'aside' }, n ? t('vn_known', { n, m: VERSES108.length }) : t('vn_mala_p')), beads(VERSES108)),
    h('section', {}, h('h2', {}, t('vn_how')), h('ol', { class: 'howto' }, ['vn_how1', 'vn_how2', 'vn_how3', 'vn_how4'].map(k => h('li', {}, t(k))))),
    h('section', {}, h('h2', {}, t('vn_rest')), h('p', { class: 'aside' }, t('vn_rest_p')), ['o', 'n', 'd', 'c'].map(k => part(get1(k)))),
    h('section', {}, h('h2', {}, t('vn_text')), h('p', { class: 'measure' }, t('vn_text_p')))] };
}

// ---- One verse, to understand and to learn by heart.
const LEVELS = ['cover0', 'cover1', 'cover2', 'cover3'];
export function shloka({ args: [id] }) {
  const u = UNIT[id];
  if (!u) return null;
  const v = verseBox(u), names = namesOf(u), at = ALL.indexOf(u), near = [ALL[at - 1], ALL[at + 1]];
  const note = h('p', { class: 'aside turn', role: 'status' });
  const seg = (key, i) => h('label', { class: 'seg' }, h('input', { type: 'radio', name: 'cover', checked: !i, onchange: () => v.cover(i) }), h('span', {}, t(key)));
  const mine = h('div', { class: 'mine' });
  const drawMine = focus => {
    const card = get().stotra[u.id];
    mine.replaceChildren(...(card ? [h('p', { tabindex: -1 }, h('b', {}, t('vn_have')), ' ', t('vn_back', { d: dateText(card.due) })), h('div', { class: 'stack row' }, near[1] ? h('a', { class: 'btn main', href: '#/shloka/' + near[1].id }, t('vn_go', { x: titleOf(near[1]) })) : null, button(t('vn_forget'), () => { save(s => { delete s.stotra[u.id]; }); drawMine(true); }, 'quiet'))]
      : [button(t('vn_know'), () => { save(s => { s.stotra[u.id] = newCard(Date.now()); }); markToday('listen'); drawMine(true); }, 'main'), h('p', { class: 'aside' }, t('vn_know_p'))]));
    if (focus) mine.querySelector('p[tabindex], button').focus();
  };
  drawMine();
  return { title: `${titleOf(u)}, ${t('vn')}`, back: '#/stotra', node: [h('h1', { tabindex: -1 }, titleOf(u)),
    names.length ? h('p', { class: 'aside' }, t('vn_span', { a: u.from, b: u.to })) : null, by(u), v.box,
    u.after ? h('p', { class: 'refrain' }, sa(u.after)) : null,
    h('div', { class: 'stack row' }, echoBtn(() => v.box.children, u.lines, note), playRows(() => v.box.children, u.lines, t('listen'))), note,
    h('fieldset', { class: 'coverset' }, h('legend', {}, t('cover_h')), h('div', { class: 'segs' }, LEVELS.map(seg)), h('p', { class: 'aside' }, t('cover_p2'))),
    mine,
    names.length ? h('section', {}, h('h2', {}, t('vn_mean')), h('ol', { class: 'names' }, names.map(x => nameRow(x))), h('div', { class: 'stack row' }, h('a', { class: 'btn', href: '#/namequiz/' + u.id }, t('vn_quiz'))))
      : h('section', {}, h('h2', {}, t('meaning')), h('p', { class: 'measure lead' }, pick(u))),
    u.reading ? h('p', { class: 'aside reading' }, rich(t('vn_reading', { a: `{${u.reading[1]}}`, b: `{${u.reading[0]}}` }))) : null,
    h('details', { class: 'fold' }, h('summary', {}, t('rhythm')), h('p', { class: 'aside' }, t('rhythm_p')), u.lines.map(metreLine)),
    h('nav', { class: 'pager', 'aria-label': t('vn') }, near.map((x, i) => (x ? h('a', { href: '#/shloka/' + x.id, class: i ? 'fwd' : null }, h('small', {}, t(i ? 'vn_after' : 'vn_before')), titleOf(x)) : h('span', {}))))] };
}

// ---- Say the shlokas that are due.
export function recall() {
  const list = dueVerses().filter(id => UNIT[id]), m = list.length;
  const home = h('a', { class: 'btn main', href: '#/stotra' }, t('vn_to'));
  if (!m) return { title: t('vn_recall_h'), back: '#/stotra', node: [h('h1', { tabindex: -1 }, t('vn_none')), h('p', { class: 'measure' }, Object.keys(get().stotra).length ? t('vn_none_p', { d: dateText(Math.min(...Object.values(get().stotra).map(c => c.due))) }) : t('vn_none_yet')), h('div', { class: 'stack row' }, home)] };
  const stage = h('div', { class: 'recall' }), missed = [];
  let i = 0;
  const show = () => {
    const u = UNIT[list[i]];
    if (!u) {
      markToday('listen');
      stage.replaceChildren(h('h1', { tabindex: -1 }, t('vn_done')), h('p', { class: 'measure' }, missed.length ? t('vn_done_p', { n: m - missed.length, m }) : t('vn_done_all')), missed.length ? h('p', { class: 'links' }, missed.map(x => h('a', { href: '#/shloka/' + x.id }, titleOf(x)))) : '', h('div', { class: 'stack row' }, home));
    } else {
      const v = verseBox(u), acts = h('div', { class: 'stack row' }), hint = h('p', { class: 'aside' }, t('vn_say_p'));
      const mark = ok => { save(s => { s.stotra[u.id] = grade(s.stotra[u.id], ok, Date.now()); }); if (!ok) missed.push(u); i++; speech.stop(); show(); };
      v.cover(3, true);
      acts.append(button(t('vn_show'), () => { v.showAll(); hint.textContent = t('vn_check'); acts.replaceChildren(button(t('vn_right'), () => mark(true), 'main'), button(t('vn_not'), () => mark(false))); acts.firstChild.focus({ preventScroll: true }); }, 'main'));
      stage.replaceChildren(h('p', { class: 'aside' }, t('n_of_m', { n: i + 1, m })), h('h1', { tabindex: -1 }, t('vn_say', { x: titleOf(u) })), hint, v.box, acts);
    }
    if (stage.isConnected) { stage.querySelector('h1').focus({ preventScroll: true }); window.scrollTo(0, 0); }
  };
  show();
  return { title: t('vn_recall_h'), back: '#/stotra', node: stage };
}

// ---- The whole stotra on one page, to read or to follow while it is spoken.
const PLAY = 'M7 4.500v15L19.500 12z';
export function recite() {
  const lines = []; // { el, text, u }
  const name = h('span', {}), bar = h('div', { class: 'playbar', hidden: true }, name, button(t('stop'), () => { run++; speech.stop(); bar.hidden = true; }, 'main'));
  let run = 0;
  const from = async k => {
    const mine = ++run, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    bar.hidden = false;
    for (let i = k; i < lines.length && mine === run && bar.isConnected; i++) {
      const { el, text, u } = lines[i];
      name.textContent = titleOf(u);
      el.classList.add('saying'); el.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      const ok = await speech.say(text);
      el.classList.remove('saying');
      if (!ok) break;
    }
    if (mine === run) bar.hidden = true;
  };
  const verse = (u, prev) => {
    const k = lines.length;
    const rows = u.lines.map((text, i) => { const el = h('p', { class: 'rl' }, saOnly(text), ending(u, i), get().set.roman ? iast(text) : null); lines.push({ el, text, u }); return el; });
    if (u.after) { const el = h('p', { class: 'rl refrain' }, saOnly(u.after), get().set.roman ? iast(u.after) : null); rows.push(el); lines.push({ el, text: u.after, u }); }
    return [u.who && u.who !== prev?.who ? by(u) : null, h('div', { class: 'rv' }, h('button', { type: 'button', class: 'spk', 'aria-label': t('vn_from', { x: titleOf(u) }), onclick: () => from(k) }, icon(PLAY)), h('div', { class: 'rtext' }, rows), h('a', { class: 'num', href: '#/shloka/' + u.id, 'aria-label': titleOf(u) }, String(u.n)))];
  };
  const jump = k => button(t(PARTS.find(p => p.key === k).title), () => { const el = document.getElementById('part-' + k); el.scrollIntoView(); el.focus({ preventScroll: true }); }, 'quiet');
  const parts = PARTS.map(p => h('section', {}, h('h2', { id: 'part-' + p.key, tabindex: -1 }, t(p.title)), p.nyasa ? [h('p', { class: 'aside' }, t(p.about)), h('p', {}, h('a', { href: '#/nyasa' }, t('vn_open_nyasa')))] : p.list.map((u, i) => verse(u, p.list[i - 1]))));
  return { title: t('vn_recite'), back: '#/stotra', node: [h('h1', { tabindex: -1, class: 'hanghead' }, h('span', { class: 'hang' }, saOnly(FULL)), h('span', {}, t('vn_recite'))), h('p', { class: 'aside needs-voice' }, t('vn_recite_p')),
    h('div', { class: 'jumps' }, PARTS.map(p => jump(p.key))), parts, h('p', { class: 'colophon sa', lang: 'sa' }, 'इति श्रीविष्णोर्दिव्यसहस्रनामस्तोत्रं सम्पूर्णम्'), bar] };
}

export function nyasa() {
  return { title: t('vn_nyasa'), back: '#/stotra', node: [h('h1', { tabindex: -1 }, t('vn_nyasa')), h('p', { class: 'measure' }, t('vn_nyasa_p')),
    PARTS.find(p => p.nyasa).nyasa.map(x => { const rows = x.rows.map(([s, en, hi]) => h('li', {}, speakBtn(s), h('div', {}, h('p', { class: 'ex' }, sa(s)), h('p', { class: 'gl' }, pick([en, hi]))))); return h('section', {}, h('h2', {}, pick(x.t)), h('ol', { class: 'examples' }, rows), h('div', { class: 'stack row' }, playRows(() => rows, x.rows.map(r => r[0]), t('listen_all')))); })] };
}

// ---- All the names, with search.
export function names() {
  const found = h('ol', { class: 'names' }), count = h('p', { class: 'aside', role: 'status' });
  const hundreds = h('div', {}, Array.from({ length: 10 }, (_, k) => {
    const body = h('ol', { class: 'names' }), fill = () => { if (!body.children.length) body.append(...NAMES.slice(k * 100, k * 100 + 100).map((_, i) => nameRow(nameAt(k * 100 + i + 1), true))); };
    return h('details', { class: 'fold', ontoggle: e => { if (e.currentTarget.open) fill(); } }, h('summary', {}, t('vn_range', { a: k * 100 + 1, b: k * 100 + 100 }), h('small', {}, saOnly(NAMES[k * 100][0]))), body);
  }));
  const draw = q => {
    const list = findNames(q), on = !!q.trim();
    hundreds.hidden = on; found.hidden = !on;
    found.replaceChildren(...list.slice(0, 100).map(x => nameRow(x, true)));
    count.textContent = !on ? '' : list.length > 100 ? t('vn_many', { n: list.length }) : list.length === 1 ? t('vn_found1') : list.length ? t('vn_found', { n: list.length }) : t('vn_nomatch', { q: q.trim() });
  };
  draw('');
  return { title: t('vn_all'), back: '#/stotra', node: [h('h1', { tabindex: -1 }, t('vn_all')), h('p', { class: 'measure' }, t('vn_all_p')),
    h('div', { class: 'field' }, h('label', { for: 'nq' }, t('vn_search')), h('input', { id: 'nq', type: 'search', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', oninput: e => draw(e.target.value) })), count, found, hundreds] };
}

export function namequiz({ args: [id] }) {
  const u = UNIT[id];
  if (!u || !namesOf(u).length) return null;
  const back = '#/shloka/' + u.id;
  const end = ({ right, asked }) => [h('h1', { tabindex: -1 }, t('vn_quiz_done')), h('p', { class: 'lead' }, t('vn_quiz_done_p', { n: Math.min(right, asked), m: asked })), h('div', { class: 'stack row' }, h('a', { class: 'btn main', href: back }, t('vn_quiz_back', { n: u.n })))];
  return { bare: true, title: t('vn_quiz'), node: runSession({ title: 'नामानि', steps: nameQuiz(u, Date.now()), closeHref: back, end }) };
}
