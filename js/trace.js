import { h, button, iast } from './dom.js';
import { t } from './i18n.js';

// Tracing a letter: compares what is drawn with the letter's own shape.
// It checks that the shape is covered, not the order of strokes.
const SIZE = 300;
export function tracePad(letter, onDrawn) {
  const canvas = h('canvas', { class: 'pad', width: SIZE * 2, height: SIZE * 2, role: 'img', 'aria-label': letter });
  const g = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const ghost = css.getPropertyValue('--ghost').trim(), ink = css.getPropertyValue('--neel').trim();
  let strokes = [], drawing = null;

  const paintLetter = (ctx, colour) => {
    let px = 228;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = colour;
    ctx.font = `${px}px "Tiro Sanskrit"`;
    const w = ctx.measureText(letter).width;
    if (w > SIZE * 0.86) { px *= (SIZE * 0.86) / w; ctx.font = `${px}px "Tiro Sanskrit"`; }
    ctx.fillText(letter, SIZE / 2, SIZE * 0.75);
  };
  const paintStrokes = (ctx, width, colour) => {
    ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = ctx.lineJoin = 'round';
    for (const s of strokes) {
      ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]);
      for (const p of s) ctx.lineTo(p[0], p[1]);
      if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1]); // a tap leaves a dot
      ctx.stroke();
    }
  };
  const draw = () => {
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, SIZE, SIZE);
    paintLetter(g, ghost); paintStrokes(g, 11, ink);
  };
  const at = e => { const b = canvas.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * SIZE, ((e.clientY - b.top) / b.height) * SIZE]; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); drawing = [at(e)]; strokes.push(drawing); draw(); e.preventDefault(); });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const between = e.getCoalescedEvents?.() ?? []; // some browsers have none, or an empty list
    for (const x of between.length ? between : [e]) drawing.push(at(x));
    draw();
  });
  const end = () => { if (drawing) { drawing = null; onDrawn(true); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  (document.fonts?.load(`190px "Tiro Sanskrit"`, letter) ?? Promise.resolve()).then(draw, draw);

  const mask = paint => {
    const c = document.createElement('canvas'); c.width = c.height = SIZE;
    const x = c.getContext('2d', { willReadFrequently: true }); paint(x);
    const d = x.getImageData(0, 0, SIZE, SIZE).data, out = new Uint8Array(SIZE * SIZE);
    for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] > 100 ? 1 : 0;
    return out;
  };
  const share = (part, whole) => { let a = 0, b = 0; for (let i = 0; i < whole.length; i++) if (whole[i]) { b++; if (part[i]) a++; } return b ? a / b : 0; };
  return {
    node: h('div', { class: 'trace' }, canvas, h('div', { class: 'traceside' }, iast(letter), button(t('clear'), () => { strokes = []; draw(); onDrawn(false); }, 'quiet'))),
    // null when good, otherwise the reason
    judge() {
      const shape = mask(c => paintLetter(c, '#000'));
      const covered = share(mask(c => paintStrokes(c, 26, '#000')), shape);
      const near = mask(c => { paintLetter(c, '#000'); c.lineWidth = 20; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.strokeText(letter, SIZE / 2, SIZE * 0.75); });
      const inside = share(near, mask(c => paintStrokes(c, 6, '#000')));
      return covered < 0.8 ? 'trace_more' : inside < 0.75 ? 'trace_out' : null;
    },
  };
}
