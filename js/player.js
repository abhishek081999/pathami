import { h, sa, saOnly, iast, rich, hang, speakBtn, button, add } from './dom.js';
import { t, pick } from './i18n.js';
import { get } from './store.js';
import * as speech from './speech.js';
import { WORDS } from '../content/words.js';
import { checkTyped, checkOrder, sameWord } from './answers.js';
import { hasDeva, slpToDeva, romanToSlp } from './translit.js';
import { lookup } from './morph.js';
import { tracePad } from './trace.js';
import { hasPic, pic } from './art.js';

const romanOn = () => get().set.roman;
const shown = w => h('div', { class: 'askpic' }, hasPic(w) ? pic(w) : null, h('p', { class: 'ask' }, mean(w)));
const mean = w => pick([WORDS[w].en, WORDS[w].hi]);
const saBlock = (text, opts) => h('p', { class: 'ask-sa' }, sa(text, opts), speakBtn(text));

// ---- One function per kind of question. Each returns:
//   head   what is asked        body   what is shown
//   check  () => { ok, say, text: [nodes] }      ready  called with true when there is an answer
let uid = 0;
function choices(q, draw, ready) {
  const name = 'q' + ++uid;
  const inputs = [];
  const box = h('div', { class: 'choices', role: 'radiogroup' }, q.options.map((o, i) => {
    const input = h('input', { type: 'radio', name, value: String(i), onchange: () => ready(true) });
    inputs.push(input);
    return h('label', { class: 'choice' }, input, h('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'what' }, draw(o)));
  }));
  return {
    box, inputs, chosen: () => inputs.findIndex(x => x.checked),
    mark(picked) {
      inputs.forEach((x, i) => { x.disabled = true; x.parentNode.classList.toggle('good', i === q.answer); x.parentNode.classList.toggle('bad', i === picked && i !== q.answer); });
    },
  };
}
const chooser = (q, draw, ready, tell, after) => {
  const c = choices(q, draw, ready);
  return { box: c.box, inputs: c.inputs, check() { const i = c.chosen(); c.mark(i); const ok = i === q.answer; return { ok, text: ok ? after?.(true, i) : tell(i) }; } };
};
const wordLine = w => [sa(w), ' ', h('span', { class: 'gl' }, mean(w))];

const KINDS = {
  mean(q, ready) {
    const c = chooser(q, o => pick(o), ready, () => h('p', {}, wordLine(q.word)));
    return { head: t('q_mean'), body: [saBlock(q.word), c.box], ...c };
  },
  pick(q, ready) {
    const c = chooser(q, o => sa(o), ready, i => [h('p', {}, wordLine(q.word)), h('p', { class: 'aside' }, t('you_chose'), ': ', wordLine(q.options[i]))]);
    return { head: t('q_pick'), body: [shown(q.word), c.box], ...c, say: q.word };
  },
  hear(q, ready) {
    if (!speech.canSay(q.say)) return KINDS.pick(q, ready);
    const c = chooser(q, o => sa(o, { roman: false }), ready, i => [h('p', {}, wordLine(q.word)), h('p', { class: 'aside' }, t('you_chose'), ': ', wordLine(q.options[i]))], () => h('p', {}, wordLine(q.word)));
    return { head: t('q_hear'), body: [h('p', { class: 'ask' }, speakBtn(q.say, { cls: 'large', label: t('listen') })), c.box], ...c, auto: q.say };
  },
  read(q, ready) {
    const c = chooser(q, o => pick(o), ready, () => h('p', {}, pick(q.options[q.answer])));
    return { head: t(q.head ?? 'q_read'), body: [saBlock(q.text), c.box], ...c };
  },
  name(q, ready) {
    const c = chooser(q, o => sa(o), ready, () => h('p', { class: 'ex' }, sa(q.options[q.answer])));
    return { head: t('q_name'), body: [h('p', { class: 'ask' }, pick(q.m)), c.box], ...c, say: q.options[q.answer] };
  },
  gender(q, ready) {
    const g = WORDS[q.word].gram, why = () => h('p', {}, rich(t(g === 'm' ? 'is_masc' : g === 'n' ? 'is_neut' : 'is_fem', { w: `{${q.word}}` })));
    const c = chooser(q, o => sa(o), ready, why, why);
    return { head: t('q_gender'), body: [shown(q.word), c.box], ...c, say: q.word };
  },
  fill(q, ready) {
    const [a, b] = q.text.split('___');
    const slot = h('span', { class: 'slot' }, h('span', { class: 'vh' }, t('gap')));
    const c = chooser(q, o => sa(o), ready, () => [h('p', {}, sa(q.text.replace('___', q.options[q.answer]))), h('p', {}, rich(pick(q.why)))], () => h('p', {}, rich(pick(q.why))));
    c.inputs.forEach((x, i) => x.addEventListener('change', () => { slot.replaceChildren(saOnly(q.options[i])); slot.classList.add('full'); }));
    const check = () => { const res = c.check(); slot.replaceChildren(saOnly(q.options[q.answer])); slot.classList.add('full'); return res; };
    const line = h('p', { class: 'ask-sa' }, h('span', { class: 'duo' }, h('span', { class: 'sa', lang: 'sa' }, a, slot, b), romanOn() ? iast(q.text.replace('___', '…')) : null));
    return { head: t('q_fill'), body: [line, h('p', { class: 'ask small' }, pick(q.m)), c.box], ...c, check, say: q.text.replace('___', q.options[q.answer]) };
  },
  sound(q, ready) {
    const c = chooser(q, o => iast(o), ready, () => h('p', {}, saOnly(q.letter), ' ', iast(q.letter)));
    return { head: t('q_sound'), body: [h('p', { class: 'ask-sa letterq' }, saOnly(q.letter)), c.box], ...c, say: q.letter };
  },
  letter(q, ready) {
    const loud = speech.canSay(q.say);
    const c = chooser(q, o => saOnly(o), ready, i => [h('p', {}, saOnly(q.letter), ' ', iast(q.letter)), h('p', { class: 'aside' }, t('you_chose'), ': ', saOnly(q.options[i]), ' ', iast(q.options[i]))]);
    return { head: t(loud ? 'q_letter' : 'q_letter_read'), body: [h('p', { class: 'ask' }, loud ? speakBtn(q.say, { cls: 'large', label: t('listen') }) : iast(q.letter)), c.box], ...c, auto: loud ? q.say : null };
  },
  trace(q, ready) {
    const pad = tracePad(q.letter, ready);
    let tries = 0;
    return { head: t('q_trace'), body: [h('p', { class: 'hint' }, t('trace_p')), pad.node], skip: true, auto: q.letter,
      check() { const why = pad.judge(); return why && ++tries < 3 ? { retry: true, text: h('p', {}, t(why)) } : { ok: true, text: null }; } };
  },
  match(q, ready, done) {
    const list = q.letters ?? q.words, isL = !!q.letters;
    const order = (q.seedOrder ?? list.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % 11) - ((b * 7 + 3) % 11)));
    const note = h('p', { class: 'hint', role: 'status' }, '');
    let left = null, right = null, paired = 0, slips = 0;
    const press = (side, i, el) => {
      const now = side === 'l' ? left : right;
      now?.el.setAttribute('aria-pressed', 'false');
      const mine = now?.i === i ? null : { i, el };
      if (mine) el.setAttribute('aria-pressed', 'true');
      if (side === 'l') { left = mine; if (mine) speech.say(list[i]); } else right = mine;
      if (!left || !right) return;
      const L = left, Rt = right; left = right = null;
      [L.el, Rt.el].forEach(x => x.setAttribute('aria-pressed', 'false'));
      const word = saOnly(list[L.i]), what = isL ? iast(list[L.i]) : mean(list[L.i]);
      if (L.i === Rt.i) {
        [L.el, Rt.el].forEach(x => { x.disabled = true; x.classList.add('good'); });
        note.replaceChildren(word, ' ', what);
        if (++paired === list.length) done({ ok: slips < 2 });
      } else {
        slips++;
        [L.el, Rt.el].forEach(x => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 900); });
        note.replaceChildren(...add(document.createDocumentFragment(), rich(t('match_wrong', { a: `{${list[L.i]}}`, b: isL ? iast(list[L.i]).textContent : mean(list[L.i]) }))).childNodes);
      }
    };
    const col = (side, idx, draw) => h('div', { class: 'col' }, idx.map(i => { const el = h('button', { type: 'button', class: 'pair', 'aria-pressed': 'false', onclick: () => press(side, i, el) }, draw(list[i])); return el; }));
    return { head: t('q_match'), body: [h('div', { class: 'match' }, col('l', list.map((_, i) => i), w => (isL ? saOnly(w) : sa(w))), col('r', order, w => (isL ? iast(w) : mean(w)))), note], own: true, check: () => ({ ok: true }) };
  },
  build(q, ready) {
    const line = h('div', { class: 'line-out', role: 'group', 'aria-label': t('sentence') }), box = h('div', { class: 'tiles', role: 'group', 'aria-label': t('word_box') });
    const empty = h('span', { class: 'hint' }, t('build_empty'));
    let used = [];
    const draw = focus => {
      const mk = (i, on) => h('button', { type: 'button', class: 'tile', 'data-i': String(i), onclick: () => { used = on ? used.filter(x => x !== i) : [...used, i]; draw(i); ready(used.length > 0); } }, sa(q.tiles[i]));
      line.replaceChildren(...(used.length ? used.map(i => mk(i, true)) : [empty]));
      box.replaceChildren(...q.tiles.map((_, i) => (used.includes(i) ? h('span', { class: 'tile gone', 'aria-hidden': 'true' }, sa(q.tiles[i])) : mk(i, false))));
      if (focus != null) (box.querySelector('button') ?? line.querySelector('button'))?.focus({ preventScroll: true });
    };
    draw();
    return { head: t('q_build'), body: [h('p', { class: 'ask' }, pick(q.m)), line, box], say: q.text,
      check() {
        const r = checkOrder(used.map(i => q.tiles[i]), q.target);
        [...line.children, ...box.children].forEach(x => { if (x.tagName === 'BUTTON') x.disabled = true; });
        const full = h('p', {}, sa(q.text));
        if (r === 'exact') return { ok: true };
        if (r === 'flexible') return { ok: true, title: t('flexible'), text: full };
        return { ok: false, title: r === 'order' ? t('order') : undefined, text: full };
      } };
  },
  type(q, ready) {
    const id = 'type' + ++uid;
    const seen = h('p', { class: 'reads', 'aria-live': 'polite' });
    const input = h('input', { id, type: 'text', class: 'typed', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done',
      oninput: () => { const v = input.value.trim(); ready(!!v); seen.replaceChildren(...(v && !hasDeva(v) ? [t('reads_as'), ' ', saOnly(slpToDeva(romanToSlp(v)))] : [])); } });
    const put = c => { const a = input.selectionStart ?? input.value.length; input.setRangeText(c, a, input.selectionEnd ?? a, 'end'); input.dispatchEvent(new Event('input')); input.focus(); };
    return { head: t('q_type'), focus: input, say: q.word,
      body: [shown(q.word), h('label', { class: 'vh', for: id }, t('your_answer')), input, seen, h('div', { class: 'keys' }, [...'āīūṛṅñṭḍṇśṣṃḥ'].map(c => h('button', { type: 'button', class: 'key', onclick: () => put(c) }, c))), h('p', { class: 'hint' }, t('type_hint'))],
      check() {
        const r = checkTyped(input.value, q.accept); input.disabled = true;
        const same = r !== 'wrong' && q.accept.find(a => checkTyped(input.value, a) !== 'wrong');
        if (r === 'exact') return { ok: true, text: sameWord(same, q.word) ? null : h('p', {}, t('also_right'), ' ', wordLine(q.word)) };
        if (r === 'near') return { ok: true, title: t('near'), text: h('p', {}, sa(same)) };
        const said = lookup(input.value).find(e => e.own);
        return { ok: false, text: [h('p', {}, wordLine(q.word)), said ? h('p', { class: 'aside' }, sa(input.value.trim(), { roman: false }), ': ', pick([said.en, said.hi])) : null] };
      } };
  },
};

// ---- Runs a list of steps from start to finish.
// steps: { page: () => nodes, title } or a question from exercises.js
// saved: { pos, order, wrong }        end(result) returns the closing page
export function runSession({ title, steps, saved, onSave, end, closeHref, closeLabel = t('close'), requeue = true }) {
  const state = saved ?? { pos: 0, order: steps.map((_, i) => i), wrong: [] };
  let right = 0, asked = 0;
  const bar = hang(title, 0, 'progress');
  const place = h('span', { class: 'vh', role: 'status' });
  const main = h('div', { class: 'stage' });
  const root = h('div', { class: 'session' }, h('header', { class: 'sessionbar' }, bar, h('a', { class: 'closer', href: closeHref }, closeLabel), place), main);
  let onKey = null;

  const setBar = () => {
    bar.querySelector('.rule').style.setProperty('--p', String(state.pos / state.order.length));
    place.textContent = t('step_of', { n: Math.min(state.pos + 1, state.order.length), m: state.order.length });
  };
  const next = () => { speech.stop(); state.pos++; onSave?.(state); show(); };

  function show() {
    setBar(); onKey = null;
    if (state.pos >= state.order.length) {
      root.querySelector('.closer').hidden = true;
      const nodes = end({ wrong: state.wrong, right, asked });
      main.replaceChildren(h('div', { class: 'step last' }, nodes));
      main.querySelector('h1')?.focus();
      window.scrollTo(0, 0);
      return;
    }
    const idx = state.order[state.pos], step = steps[idx], isBack = state.order.indexOf(idx) < state.pos;
    const go = h('button', { type: 'submit', class: 'btn main' }, t(step.page ? 'cont' : 'check'));
    const say = h('div', { class: 'feedback', role: 'status' });
    const foot = h('div', { class: 'foot' }, say, h('div', { class: 'acts' }, go));
    const form = h('form', { class: 'step', novalidate: true, onsubmit: e => { e.preventDefault(); act(); } });
    let phase = 'ask', act, ui;

    if (step.page) {
      add(form, [step.page(), foot]);
      act = next;
      if (state.pos > 0 && steps[state.order[state.pos - 1]].page) foot.querySelector('.acts').prepend(button(t('back'), () => { speech.stop(); state.pos--; show(); }, 'quiet'));
    } else {
      go.disabled = true;
      const settle = res => {
        phase = 'told';
        const word = step.word;
        const comesBack = requeue && state.order.filter(x => x === idx).length < 3; // at most twice more
        asked++; if (res.ok) right++;
        if (!res.ok) { if (word && !state.wrong.includes(word)) state.wrong.push(word); if (comesBack) state.order.push(idx); setBar(); }
        const voice = ui.say ?? (step.word || step.text || step.letter);
        say.className = 'feedback ' + (res.ok ? 'good' : 'bad');
        say.replaceChildren();
        add(say, [h('p', { class: 'verdict' }, res.title ?? t(res.ok ? 'right' : 'not_quite'), voice && !step.words && !step.letters ? speakBtn(voice) : null), res.text ?? null, !res.ok && comesBack ? h('p', { class: 'aside' }, t('again_later')) : null]);
        go.hidden = false; go.disabled = false; go.textContent = t('cont'); go.focus({ preventScroll: true });
        foot.querySelector('.skipper')?.remove();
        say.scrollIntoView({ block: 'nearest' });
        step.onResult?.(res.ok, isBack);
      };
      ui = KINDS[step.t](step, ok => { go.disabled = !ok; say.replaceChildren(); }, settle);
      add(form, [h('h1', { tabindex: -1, class: 'qhead' }, isBack ? [t('again'), ': '] : null, ui.head), ui.body, foot]);
      go.hidden = !!ui.own;
      if (ui.skip) foot.querySelector('.acts').prepend(button(t('skip_this'), next, 'quiet skipper'));
      act = () => {
        if (phase === 'told') return next();
        if (go.disabled) return;
        const res = ui.check();
        if (res.retry) { say.className = 'feedback bad'; say.replaceChildren(); add(say, [res.text]); return; }
        settle(res);
      };
      onKey = e => { const i = '1234'.indexOf(e.key); if (phase === 'ask' && i >= 0 && ui.inputs?.[i] && !e.metaKey && !e.ctrlKey && !e.altKey) { ui.inputs[i].checked = true; ui.inputs[i].focus(); ui.inputs[i].dispatchEvent(new Event('change')); } };
    }
    main.replaceChildren(form);
    window.scrollTo(0, 0);
    (ui?.focus ?? form.querySelector('h1'))?.focus({ preventScroll: true });
    if (ui?.auto && speech.canSay(ui.auto)) speech.say(ui.auto);
  }
  const keys = e => { if (!root.isConnected) return document.removeEventListener('keydown', keys); if (e.target.type !== 'text') onKey?.(e); };
  document.addEventListener('keydown', keys);
  show();
  return root;
}

// A single question on an ordinary page (syllabus topics). Answered with one touch.
export function quickCheck([en, hi, answer, wrong], n) {
  const all = [answer, ...wrong].map((o, i) => ({ o, i })).sort((a, b) => ((a.i * 5 + n * 3 + 2) % 7) - ((b.i * 5 + n * 3 + 2) % 7));
  const out = h('p', { class: 'verdict small', role: 'status' });
  const btns = all.map(({ o, i }) => h('button', { type: 'button', class: 'choice', onclick: () => {
    btns.forEach((b, k) => { b.disabled = true; b.classList.toggle('good', all[k].i === 0); });
    if (i) btns[all.findIndex(x => x.i === i)].classList.add('bad');
    out.className = 'verdict small ' + (i ? 'bad' : 'good');
    out.textContent = t(i ? 'not_quite' : 'right');
  } }, h('span', { class: 'what' }, Array.isArray(o) ? rich(pick(o)) : sa(o))));
  return h('fieldset', { class: 'quick' }, h('legend', {}, rich(pick([en, hi]))), h('div', { class: 'choices' }, btns), out);
}
