import { h, sa, saOnly, iast, rich, speakBtn, button } from './dom.js';
import { t, pick } from './i18n.js';
import { get } from './store.js';
import { glossSheet } from './gloss.js';
import { hasPic, pic } from './art.js';
import * as speech from './speech.js';

// A mind map in which every branch is the headline of the word that hangs from it.
// The words are ordinary lists and buttons; the threads between them are measured and
// drawn behind, so the map follows any text size, language or screen width.
// Wide screens: branches to both sides of the centre. Narrow: a bundle of threads
// runs down the edge and one thread peels off for each branch.

export const INKS = ['neel', 'hingula', 'harita', 'geru', 'laksha', 'indigo', 'vana', 'olive'];
const NS = 'http://www.w3.org/2000/svg';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;

// A stroke that narrows along its way, like one made with a reed pen.
function ribbon([p0, c1, c2, p1], w0, w1, upTo) {
  const left = [], right = [], N = 20;
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * upTo, v = 1 - u;
    const x = v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p1[0], y = v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p1[1];
    let dx = 3 * v * v * (c1[0] - p0[0]) + 6 * v * u * (c2[0] - c1[0]) + 3 * u * u * (p1[0] - c2[0]), dy = 3 * v * v * (c1[1] - p0[1]) + 6 * v * u * (c2[1] - c1[1]) + 3 * u * u * (p1[1] - c2[1]);
    const len = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * u) / 2; dx /= len; dy /= len;
    left.push(`${(x - dy * w).toFixed(1)} ${(y + dx * w).toFixed(1)}`); right.unshift(`${(x + dy * w).toFixed(1)} ${(y - dx * w).toFixed(1)}`);
  }
  return `M${left.join('L')}L${right.join('L')}Z`;
}
// Where to split the branches so that the taller side is as short as possible.
export function halves(map) {
  const w = map.kids.map(([, , , more]) => (map.folded ? 1 : 0.8 + (more?.kids?.length ?? 1))), sum = a => a.reduce((x, y) => x + y, 0);
  const tall = i => Math.max(sum(w.slice(0, i)), sum(w.slice(i)));
  return w.map((_, i) => i).slice(1).reduce((best, i) => (tall(i) < tall(best) ? i : best), Math.ceil(w.length / 2));
}

export function mindMap(map) {
  const sheet = glossSheet(), lines = document.createElementNS(NS, 'svg');
  lines.setAttribute('class', 'mm-lines'); lines.setAttribute('aria-hidden', 'true');
  const links = []; // { from, to, ink, depth, i, n }

  const about = ([s, en, hi, more = {}]) => [
    h('div', { class: 'mm-about' }, hasPic(s) ? pic(s) : null, h('div', {}, h('p', { class: 'headword' }, sa(s), speakBtn(s)), h('p', {}, pick([en, hi])))),
    more.ex ? h('div', { class: 'mm-ex' }, h('p', { class: 'ex' }, sa(more.ex[0]), speech.canSay(more.ex[0]) && !more.ex[0].includes('+') ? speakBtn(more.ex[0]) : null), h('p', { class: 'aside' }, pick([more.ex[1], more.ex[2]]))) : null,
    more.note ? h('p', { class: 'aside' }, rich(pick(more.note))) : null,
    more.to ? h('a', { class: 'textbtn', href: more.to }, t(more.to.startsWith('#/lesson') ? 'open_lesson' : 'open_topic')) : null,
  ];
  function node(n, ink, depth, from, i, count) {
    const [s, en, hi, more = {}] = n, kids = more.kids, line = h('i', { class: 'mm-line', 'aria-hidden': 'true' });
    const seen = more.topic && get().topics[more.topic];
    const word = h('button', { type: 'button', class: 'mm-word' + (kids ? '' : ' leaf') + (seen ? ' studied' : ''), 'aria-expanded': kids ? 'true' : null, onclick: () => {
      if (kids && (box.dataset.mode === 'narrow' || map.folded || li.classList.contains('shut'))) { li.classList.toggle('shut'); word.setAttribute('aria-expanded', String(!li.classList.contains('shut'))); draw(1); if (li.classList.contains('shut')) return; }
      word.classList.add('seen'); speech.say(s.replace(/ /g, kids || !/^[अ-ह]( |$)/.test(s) ? ' ' : ', ')); sheet.show(word, about(n));
      const hidden = word.getBoundingClientRect().bottom - sheet.el.getBoundingClientRect().top; // keep the word above the sheet
      if (hidden > 0) scrollBy({ top: hidden + 16, behavior: still() ? 'auto' : 'smooth' }); } },
    hasPic(s) ? pic(s) : null,
    h('span', { class: 'mm-text' }, h('span', { class: 'mm-sa' }, saOnly(s), line), get().set.roman ? iast(s) : null, h('span', { class: 'mm-gl' }, pick([en, hi]), seen ? h('span', { class: 'vh' }, ', ', t('studied')) : null)),
    kids ? h('span', { class: 'mm-n', 'aria-hidden': 'true' }, String(kids.length)) : null);
    const li = h('li', { class: `d${depth}`, style: { '--c': `var(--i-${ink})` } }, word, kids ? h('ul', {}, kids.map((k, j) => node(k, ink, depth + 1, line, j, kids.length))) : null);
    links.push({ from, to: line, li, ink, depth, i, n: count });
    return li;
  }
  // Balance the two halves by the number of words, keeping the reading order.
  const cut = halves(map);
  const heart = h('i', { class: 'mm-line', 'aria-hidden': 'true' });
  const centre = h('div', { class: 'mm-centre' }, h('span', { class: 'mm-sa' }, saOnly(map.sa), heart), get().set.roman ? iast(map.sa) : null, h('span', { class: 'mm-gl' }, pick(map)));
  const branch = (k, i) => node(k, INKS[i % INKS.length], 1, heart, i, map.kids.length);
  const box = h('div', { class: 'mm', style: { '--n': String(map.kids.length) } }, lines, centre,
    h('ul', { class: 'mm-side right' }, map.kids.slice(0, cut).map(branch)), h('ul', { class: 'mm-side left' }, map.kids.slice(cut).map((k, i) => branch(k, i + cut))));
  const frame = h('div', { class: 'mmframe' }, box);

  const paths = links.map(l => { const p = document.createElementNS(NS, 'path'); p.style.setProperty('fill', `var(--i-${l.ink})`); lines.append(p); return p; });
  let grown = false;
  function draw(time) {
    if (!box.isConnected) return;
    const o = box.getBoundingClientRect(), wide = getComputedStyle(box).getPropertyValue('--wide').trim() === '1', unit = parseFloat(getComputedStyle(box).fontSize) / 16;
    if (box.dataset.mode !== (wide ? 'wide' : 'narrow')) box.dataset.mode = wide ? 'wide' : 'narrow';
    lines.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
    const pos = el => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, y: (r.top + r.bottom) / 2 - o.top }; };
    const hub = centre.getBoundingClientRect(), c = { l: hub.left - o.left, r: hub.right - o.left, b: hub.bottom - o.top };
    links.forEach((l, k) => {
      const b = l.to.getClientRects().length ? pos(l.to) : null;
      if (!b) return paths[k].setAttribute('d', '');
      const a = l.depth === 1 ? { ...pos(heart), l: c.l, r: c.r } : pos(l.from), part = l.depth === 1 ? Math.min(1, time / 0.6) : Math.max(0, (time - 0.35) / 0.65);
      if (part <= 0) return paths[k].setAttribute('d', '');
      let pts, w0 = l.depth === 1 ? 7 : 3.2;
      if (wide) {
        const right = b.l > a.l, x0 = right ? a.r - 1 : a.l + 1, x1 = right ? b.l + 1 : b.r - 1, dx = (x1 - x0) * 0.55;
        pts = [[x0, a.y], [x0 + dx, a.y], [x1 - dx, b.y], [x1, b.y]];
      } else {
        const x0 = l.depth === 1 ? c.l + (3 + (l.n - 1 - l.i) * 4.5) * unit : a.l + 1.5, y0 = l.depth === 1 ? c.b - 1 : a.y;
        const bend = Math.min(14 * unit, (b.y - y0) * 0.5);
        w0 = l.depth === 1 ? 3 : 2.4;
        // Straight down, then a turn: two pieces joined in one path.
        const down = [[x0, y0], [x0, y0 + 1], [x0, b.y - bend - 1], [x0, b.y - bend]], round = [[x0, b.y - bend], [x0, b.y], [x0 + 2, b.y], [b.l + 2, b.y]];
        const d1 = Math.min(1, part / 0.8), d2 = (part - 0.8) / 0.2;
        return paths[k].setAttribute('d', ribbon(down, w0, w0, d1) + (d2 > 0 ? ribbon(round, w0, 2.4, d2) : ''));
      }
      paths[k].setAttribute('d', ribbon(pts, w0, 2.4, part));
    });
  }
  function grow() {
    if (grown) return draw(1);
    grown = true;
    if (still()) return draw(1);
    const t0 = performance.now(), step = now => { const p = Math.min(1, (now - t0) / 900); draw(1 - (1 - p) ** 3); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); setTimeout(() => draw(1), 1100);
  }
  const fold = shut => { box.querySelectorAll('li.d1').forEach(li => { li.classList.toggle('shut', shut); li.firstChild.setAttribute('aria-expanded', String(!shut)); }); draw(1); };
  if (map.folded) box.classList.add('folded');
  // A hidden page paints no frames, so do not wait for one there.
  const later = f => (document.hidden ? setTimeout(f) : requestAnimationFrame(f));
  let first = true, width = 0;
  new ResizeObserver(() => later(() => {
    // Too little room for both sides, for example with large text: use the narrow form.
    if (box.isConnected && frame.clientWidth !== width) { width = frame.clientWidth; box.classList.remove('tight'); if (box.scrollWidth > width + 1) box.classList.add('tight'); }
    if (first && box.isConnected) { // a narrow screen starts with the first branch open
      first = false; draw(0);
      if (box.dataset.mode === 'narrow' || map.folded) { box.querySelectorAll('li.d1').forEach((li, i) => { if (i || map.folded) { li.classList.add('shut'); li.firstChild.setAttribute('aria-expanded', 'false'); } }); }
      sync(); return grow();
    }
    draw(1);
  })).observe(box);
  document.fonts?.ready.then(() => draw(1));

  // For paper: every branch open, a fixed width, and a size that fits one page, upright or on its side.
  const toPaper = () => {
    if (!box.isConnected) return removeEventListener('beforeprint', toPaper);
    first = false; grown = true; fold(false); sync(); document.body.classList.add('printing');
    const w = frame.offsetWidth, tall = box.offsetHeight, upright = Math.min(700 / w, 880 / tall), side = Math.min(980 / w, 590 / tall);
    draw(1); document.body.classList.toggle('sideways', side > upright); frame.style.setProperty('zoom', String(Math.min(1, Math.max(upright, side))));
    addEventListener('afterprint', () => { document.body.classList.remove('printing', 'sideways'); frame.style.removeProperty('zoom'); draw(1); }, { once: true });
  };
  addEventListener('beforeprint', toPaper);

  const openAll = button('', () => { const any = box.querySelector('li.d1.shut'); fold(!any); sync(); }, 'quiet mm-open');
  const sync = () => { openAll.textContent = t(box.querySelector('li.d1.shut') ? 'open_all' : 'close_all'); };
  box.addEventListener('click', () => sync());
  const cover = h('label', { class: 'seg' }, h('input', { type: 'checkbox', onchange: e => { box.classList.toggle('covered', e.target.checked); box.querySelectorAll('.seen').forEach(x => x.classList.remove('seen')); if (e.target.checked) { fold(false); sync(); } } }), h('span', {}, t('cover')));
  return { tools: h('div', { class: 'segs mm-tools' }, cover, openAll, button(t('print'), () => print(), 'quiet mm-print')), node: frame, sheet: sheet.el };
}

// A small picture of a map: its centre, its branches, and a mark for each word.
export function mapThumb(map) {
  const cut = halves(map), out = [];
  const half = (list, dir, base) => list.forEach((k, i) => {
    const y = 60 + (i - (list.length - 1) / 2) * (96 / Math.max(list.length, 3)), x0 = 120 + dir * 34, x1 = 120 + dir * 66, end = x1 + dir * 34, c = `var(--i-${INKS[(base + i) % INKS.length]})`;
    out.push(`<path d="${ribbon([[x0, 60], [x0 + dir * 16, 60], [x1 - dir * 16, y], [x1, y]], 4.5, 2, 1)}" fill="${c}"/><path d="M${x1} ${y}H${end}" stroke="${c}" stroke-width="2"/>`);
    const m = Math.min(k[3]?.kids?.length ?? 1, 8);
    for (let j = 0; j < m; j++) out.push(`<path d="M${(x1 + dir * (4 + j * 4)).toFixed(1)} ${y}v${[6, 4.5, 7, 5][j % 4]}" stroke="${c}" stroke-width="1.8"/>`);
  });
  half(map.kids.slice(0, cut), 1, 0); half(map.kids.slice(cut), -1, cut);
  const tpl = document.createElement('template');
  tpl.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 240 120" class="thumb" aria-hidden="true">${out.join('')}<rect x="80" y="42" width="80" height="36" rx="3" fill="var(--i-neel)"/><text x="120" y="67" text-anchor="middle" font-family="Tiro Sanskrit" font-size="${map.sa.length > 8 ? 15 : 20}" fill="var(--on-heart)">${map.sa}</text></svg>`;
  return tpl.content.firstChild;
}
