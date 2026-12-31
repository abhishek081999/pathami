import { h, saOnly, rich } from '../dom.js';
import { t, pick } from '../i18n.js';
import { MAPS, MAP } from '../../content/maps.js';
import { FIGURES, figure } from '../figures.js';
import { mindMap, mapThumb } from '../mindmap.js';

export const mapCard = (m, small = false) => h('a', { class: small ? 'mapcard small' : 'mapcard', href: '#/map/' + m.id }, mapThumb(m), h('span', { class: 'rowtitle' }, pick(m)));

export default function maps() {
  return { title: t('maps'), wide: true, node: [h('h1', { tabindex: -1 }, t('maps')), h('p', { class: 'measure' }, t('maps_p')),
    h('ul', { class: 'cards' }, MAPS.map(m => h('li', {}, mapCard(m)))),
    h('section', {}, h('h2', {}, t('figures')), h('p', { class: 'aside' }, t('figures_p')),
      h('ul', { class: 'figlist' }, FIGURES.map(f => h('li', {}, h('a', { href: '#/figure/' + f.id }, h('span', { class: 'figicon' }, f.icon()), h('span', {}, saOnly(f.sa), h('span', { class: 'rowtitle' }, pick(f)))))))) ] };
}
export function map({ args: [id] }) {
  const m = MAP[id];
  if (!m) return null;
  const { node, tools, sheet } = mindMap(m);
  return { title: pick(m), wide: true, back: '#/maps', node: [h('h1', { tabindex: -1 }, pick(m)), h('p', { class: 'measure' }, rich(pick(m.about))), tools, h('p', { class: 'aside coverhint' }, t('cover_p')), node, sheet] };
}
export function figurePage({ args: [id] }) {
  const f = FIGURES.find(x => x.id === id);
  if (!f) return null;
  return { title: pick(f), back: '#/maps', node: [h('h1', { tabindex: -1, class: 'figtitle' }, pick(f)), figure(id)] };
}
