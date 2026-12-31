// Every picture in the app, drawn here in the pigments of Indian miniature painting
// and set on flat grounds as those painters did. The pigments stay the same in light and dark.
export const PIG = {
  neel: '#274B7A', night: '#17294A', sky: '#7FA3C7', harita: '#3F7A56', vana: '#234B38', shuka: '#6FA65B', hingula: '#B23A26', haritala: '#E3B431',
  geru: '#A9643B', laksha: '#87304F', kamala: '#D97C8E', shankha: '#F6F1E2', patra: '#DDBE82', kajjala: '#1C2230', megha: '#8DA0B5',
};
const { neel, night, sky, harita, vana, shuka, hingula, haritala, geru, laksha, kamala, shankha, patra, kajjala, megha } = PIG;

const at = (x, y, s, body, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${body}</g>`;
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, colour, w, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const box = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const ring = (n, fn, from = 0, to = 360) => Array.from({ length: n }, (_, i) => fn(from + ((to - from) * i) / (to - from === 360 ? n : n - 1), i)).join('');
const turn = (a, body, x = 0, y = 0) => `<g transform="translate(${x} ${y}) rotate(${a.toFixed(1)})">${body}</g>`;
const r1 = n => Math.round(n * 10) / 10;

// ---- Things. Each stands on y = 0 and is about 100 high unless noted.
const PETAL = 'M0 0C-17 -20 -15 -46 0 -64C15 -46 17 -20 0 0Z';
const LEAF = 'M0 0C7 -9 24 -11 38 0C24 7 8 7 0 0Z';

export const lotus = (outer = kamala, inner = shankha) => ring(7, a => turn(a, path(PETAL, outer)), -78, 78) + ring(5, a => turn(a, path(PETAL, inner, `transform="scale(.8)" stroke="${outer}" stroke-width="2"`)), -46, 46) + path('M-14 -4C-8 -16 8 -16 14 -4C8 2 -8 2 -14 -4Z', haritala);
const flower = () => ring(8, (a, i) => turn(a, path('M0 0C-13 -10 -12 -34 0 -40C12 -34 13 -10 0 0Z', i % 2 ? kamala : shankha), 0, -58)).replace(/^/, line('M0 -40C-3 -20 -2 -8 0 4', harita, 5) + turn(-20, path(LEAF, harita, 'transform="scale(.8)"'), 0, -8)) + dot(0, -58, 11, haritala);
const tree = ({ fruit = null, trunk = geru, base = vana, tip = shuka } = {}) => {
  const crown = [[34, 20], [24, 15], [13, 9], [3, 5]].map(([r, n], k) => ring(n, (a, i) => {
    const x = Math.cos((a * Math.PI) / 180) * r * 1.22, y = Math.sin((a * Math.PI) / 180) * r;
    return turn(a + (i % 2 ? 9 : -9), path(LEAF, (i + k) % 3 ? tip : harita, `transform="scale(${r1(0.52 - k * 0.04)})"`), r1(x), r1(y - 72));
  }, k * 11, 360 + k * 11)).join('');
  const fruits = fruit ? [[-30, -58], [-8, -46], [22, -54], [36, -74], [-40, -82], [6, -84]].map(([x, y]) => at(x, y, 0.2, fruit)).join('') : '';
  return path('M-7 0C-4 -14 -6 -28 -16 -40L-9 -43C-5 -36 -2 -34 0 -34C3 -36 8 -40 12 -46L18 -42C9 -30 6 -14 9 0Z', trunk) + oval(0, -72, 50, 42, base) + crown + fruits;
};
const leaf = () => turn(-38, path(LEAF, harita, 'transform="scale(3)"') + line('M0 0L108 0M26 0L40 -14M48 0L64 -14M26 0L40 12M48 0L64 12M72 0L84 -10M72 0L84 9', shuka, 3), -44, -14);
const mango = () => path('M4 -46C26 -50 40 -30 32 -10C24 8 -8 10 -22 -4C-34 -18 -20 -44 4 -46Z', haritala) + path('M22 -44C38 -38 40 -22 32 -10C26 2 10 6 -2 4C18 -4 28 -22 22 -44Z', '#D9812F') + line('M4 -46C4 -54 8 -58 12 -60', geru, 4) + turn(-28, path(LEAF, harita, 'transform="scale(.95)"'), 9, -58);
const parrot = ({ body = '#4C8A4A', wing = vana, beak = hingula, throat = hingula } = {}) =>
  path('M-8 -92C12 -98 27 -84 25 -66C24 -42 14 -16 -8 -2L-32 50C-36 56 -43 53 -41 46L-27 -14C-33 -44 -28 -82 -8 -92Z', body) + path('M-13 -56C5 -54 9 -28 -10 0C-26 -8 -30 -36 -13 -56Z', wing) + line('M-8 -44C-2 -34 -4 -20 -11 -8', body, 2.5)
  + path('M22 -82C37 -83 41 -67 31 -59C31 -68 26 -71 21 -70Z', beak) + line('M-22 -66C-8 -56 10 -56 25 -64', throat, 4) + dot(12, -80, 5.5, shankha) + dot(13, -80, 2.6, kajjala) + line('M-10 -2L-10 6M-2 -6L-1 5', geru, 4);
const crow = () => parrot({ body: '#262C3A', wing: kajjala, beak: '#4A5264', throat: '#6B7486' });
const elephant = () => line('M-82 -78C-94 -66 -92 -50 -96 -38', megha, 6) + path('M-101 -40L-91 -40L-95 -24Z', kajjala)
  + `<g fill="#76889E">${box(-52, -44, 25, 44, '#76889E', 7)}${box(30, -44, 24, 44, '#76889E', 7)}</g>`
  + path('M-88 -62C-90 -104 -52 -122 -10 -118C14 -116 26 -120 40 -126C70 -138 98 -116 98 -86C98 -70 102 -60 104 -46C105 -34 107 -24 118 -22C124 -21 126 -28 125 -33C133 -30 134 -9 117 -8C99 -8 93 -22 91 -38C90 -48 84 -56 78 -58C64 -50 58 -44 54 -36L54 -2C54 2 26 2 26 -2L22 -36C2 -28 -26 -28 -46 -34L-50 -2C-50 2 -80 2 -80 -2C-78 -22 -87 -40 -88 -62Z', megha)
  + path('M44 -118C18 -120 10 -88 26 -68C40 -58 56 -76 56 -98Z', '#A9B8C8') + path('M84 -58C94 -48 108 -50 116 -62C112 -42 94 -36 80 -46Z', shankha) + dot(76, -94, 4, kajjala) + line('M69 -101C74 -104 80 -104 84 -100', '#6B7E95', 2)
  + path('M-52 -124L4 -124L10 -62C-12 -52 -38 -52 -58 -62Z', hingula) + path('M-58 -62C-38 -52 -12 -52 10 -62L9 -71C-12 -62 -38 -62 -57 -71Z', haritala) + [-40, -24, -8].map(x => dot(x, -92, 5, haritala) + dot(x + 8, -108, 2.5, shankha) + dot(x + 8, -78, 2.5, shankha)).join('')
  + path('M58 -128L84 -124L74 -104Z', haritala) + dot(73, -118, 4, hingula) + [-74, -66, -58, 32, 40, 48].map(x => path(`M${x - 3} 0a3 4 0 0 1 6 0Z`, shankha)).join('');
const peacock = () => ring(13, a => turn(a, line('M0 0L0 -86', harita, 3) + oval(0, -90, 11, 15, shuka) + oval(0, -92, 7, 10, haritala) + dot(0, -90, 4.5, neel), 0, -20), -84, 84) + ring(9, a => turn(a, oval(0, -56, 9, 13, harita) + dot(0, -58, 4, haritala), 0, -20), -74, 74)
  + path('M-24 -8C-30 -34 -10 -46 -6 -64C-6 -76 14 -78 14 -64C14 -44 30 -34 24 -8C14 6 -14 6 -24 -8Z', neel) + path('M13 -68L27 -63L13 -60Z', haritala) + dot(5, -66, 3.4, shankha) + dot(6, -66, 1.7, kajjala) + ring(3, a => turn(a, line('M0 0L0 -13', neel, 2) + dot(0, -15, 3, haritala), 3, -74), -24, 24) + line('M-8 2L-8 12M8 2L8 12', geru, 4);
const swan = () => path('M-58 -30C-64 -44 -72 -48 -78 -48C-66 -8 -40 2 0 2C36 2 48 -20 40 -44C32 -62 30 -76 42 -82C50 -86 58 -78 60 -70C66 -92 46 -104 32 -98C10 -88 14 -62 18 -46C-4 -60 -38 -52 -58 -30Z', shankha) + path('M58 -84L80 -74L58 -72Z', '#D9812F') + dot(49, -86, 3, kajjala) + line('M-44 -26C-24 -40 2 -36 14 -20M-34 -16C-16 -26 0 -24 8 -12', megha, 3);
const fish = () => path('M-52 -34C-30 -62 24 -64 50 -36C24 -8 -30 -8 -52 -34Z', '#D9812F') + path('M-44 -34L-78 -56C-72 -42 -72 -28 -78 -12Z', hingula) + path('M-8 -56C0 -72 16 -72 22 -60Z', hingula) + dot(32, -40, 5, shankha) + dot(33, -40, 2.4, kajjala) + [-30, -14, 2].map(x => line(`M${x} -50C${x + 9} -40 ${x + 9} -28 ${x} -18`, haritala, 3)).join('');
const lion = () => line('M-66 -20C-96 -24 -92 -60 -76 -62', haritala, 7) + dot(-76, -64, 8, geru) + path('M-70 0C-84 -40 -46 -66 0 -58L22 0Z', haritala) + ring(18, a => turn(a, path('M0 0C-12 -12 -10 -40 0 -50C10 -40 12 -12 0 0Z', geru), 26, -60)) + oval(26, -58, 27, 29, haritala)
  + path('M18 -54L34 -54L26 -44Z', kajjala) + line('M26 -44L26 -38M26 -38C22 -33 17 -34 15 -37M26 -38C30 -33 35 -34 37 -37', kajjala, 2.5) + dot(15, -64, 3.6, kajjala) + dot(37, -64, 3.6, kajjala) + dot(4, -82, 7, haritala) + dot(48, -82, 7, haritala) + box(4, -12, 24, 12, haritala, 6) + box(32, -12, 24, 12, haritala, 6) + line('M12 -5L12 -1M20 -5L20 -1M40 -5L40 -1M48 -5L48 -1', geru, 2);
const mouse = () => line('M-44 -8C-70 -4 -72 -26 -90 -20', kamala, 4) + path('M-48 0C-56 -38 -14 -54 14 -40C30 -34 44 -18 50 -8C46 0 30 0 -48 0Z', '#7E7468') + dot(6, -42, 14, '#7E7468') + dot(6, -42, 8, kamala) + dot(30, -20, 3.2, kajjala) + dot(50, -9, 3.6, kamala);
const hare = () => path('M4 -58C-8 -86 -8 -112 4 -114C14 -110 16 -84 14 -58ZM18 -58C18 -84 30 -108 40 -106C46 -98 38 -72 28 -54Z', shankha) + path('M8 -64C2 -84 2 -100 6 -104C10 -98 11 -82 11 -64Z', kamala) + path('M-52 0C-66 -40 -30 -58 -4 -44C-2 -62 12 -68 24 -64C44 -58 48 -38 32 -30C26 -26 26 -16 30 0Z', shankha) + dot(26, -48, 3.4, kajjala) + dot(41, -44, 3, kamala) + dot(-52, -14, 9, '#fff') + line('M-24 -2C-34 -20 -16 -32 -4 -22', megha, 2.5);
const tortoise = () => [-34, 22].map(x => box(x, -14, 18, 14, shuka, 6)).join('') + path('M44 -24C58 -44 80 -38 78 -24C76 -14 58 -12 44 -14Z', shuka) + dot(68, -29, 2.8, kajjala) + path('M-56 -12C-54 -58 46 -58 50 -12Z', harita) + path('M-22 -44L16 -44L26 -26L-32 -26Z', haritala, 'opacity=".55"') + line('M-32 -26L-46 -14M26 -26L40 -14M-3 -26L-3 -12M-22 -44L-32 -26L26 -26L16 -44', vana, 3);
const monkey = () => line('M-24 -10C-62 -4 -66 -52 -42 -58C-30 -60 -28 -46 -38 -44', geru, 7) + path('M-28 0C-34 -40 -18 -56 0 -56C18 -56 34 -40 28 0Z', geru) + oval(0, -22, 15, 20, patra) + dot(-25, -78, 9, geru) + dot(25, -78, 9, geru) + dot(0, -76, 25, geru) + path('M0 -84C-8 -94 -20 -86 -17 -74C-14 -58 14 -58 17 -74C20 -86 8 -94 0 -84Z', patra) + dot(-7, -78, 3, kajjala) + dot(7, -78, 3, kajjala) + line('M-6 -66C-2 -62 2 -62 6 -66', kajjala, 2.5) + line('M-22 -40C-34 -26 -22 -14 -12 -18M22 -40C34 -26 22 -14 12 -18', geru, 9);
const crocodile = () => path('M-120 -6C-90 -8 -70 -34 -20 -36C20 -38 40 -32 62 -34C92 -36 118 -26 128 -14L62 -10L126 -6C110 6 70 4 30 2C-30 4 -80 4 -120 -6Z', shuka) + ring(9, (a, i) => path(`M${-72 + i * 14} ${-26 - Math.min(i, 5) * 2}l7 -11l7 11Z`, vana)) + dot(58, -38, 7, shuka) + dot(59, -39, 3.4, haritala) + dot(60, -39, 1.7, kajjala) + ring(5, (a, i) => path(`M${74 + i * 10} ${-12.5 + i * 0.3}l4 7l4 -7Z`, shankha));
const boat = () => path('M-84 -30C-70 -2 -40 6 0 6C44 6 70 -4 90 -44C70 -26 40 -18 0 -18C-34 -18 -62 -20 -84 -30Z', geru) + line('M-74 -20C-46 -8 46 -4 80 -30', haritala, 4) + path('M-36 -18L-36 -52C-30 -72 30 -72 36 -52L36 -18Z', hingula) + path('M-36 -52C-30 -72 30 -72 36 -52L36 -44L-36 -44Z', haritala) + box(-24, -44, 48, 26, night) + line('M52 -58L74 14', patra, 5);
const house = () => box(-58, -66, 116, 66, shankha) + box(-66, -74, 132, 9, hingula) + box(-40, -100, 80, 27, shankha) + box(-46, -106, 92, 7, hingula) + path('M-22 -106C-20 -124 20 -124 22 -106Z', haritala) + line('M0 -122L0 -132', haritala, 4)
  + path('M-15 0L-15 -32C-15 -40 -8 -44 0 -52C8 -44 15 -40 15 -32L15 0Z', neel) + [-42, 42].map(x => path(`M${x - 8} -24L${x - 8} -40C${x - 8} -46 ${x - 3} -47 ${x} -52C${x + 3} -47 ${x + 8} -46 ${x + 8} -40L${x + 8} -24Z`, laksha)).join('') + [-24, 0, 24].map(x => path(`M${x - 6} -80L${x - 6} -90a6 6 0 0 1 12 0L${x + 6} -80Z`, neel)).join('') + line('M-58 -3L58 -3', haritala, 5);
const flameShape = 'M0 0C-20 -14 -15 -36 0 -62C15 -36 20 -14 0 0Z';
const lamp = (glow = true) => (glow ? [74, 52, 34].map((r, i) => `<circle cx="0" cy="-70" r="${r}" fill="${haritala}" opacity="${[0.13, 0.17, 0.25][i]}"/>`).join('') : '') + at(0, -36, 0.95, path(flameShape, '#E98A2B') + at(0, -3, 0.58, path(flameShape, '#FBE7A1'))) + path('M-46 -34C-44 -4 44 -4 50 -34L64 -42C58 -30 54 -24 48 -20C36 -2 20 0 14 2L22 12L-22 12L-14 2C-32 -2 -46 -14 -46 -34Z', geru) + line('M-44 -30C-20 -24 24 -24 50 -32', haritala, 4);
const pot = () => path('M-22 -78C-22 -84 22 -84 22 -78L15 -68C54 -58 58 0 0 0C-58 0 -54 -58 -15 -68Z', geru) + line('M-44 -40C-20 -32 20 -32 44 -40', shankha, 4) + [-28, -14, 0, 14, 28].map(x => dot(x, -25 + Math.abs(x) * -0.1, 3.4, haritala)).join('') + line('M-20 -78C-10 -75 10 -75 20 -78', patra, 3);
const sun = () => ring(16, (a, i) => turn(a, path(i % 2 ? 'M-6 -30L0 -46L6 -30Z' : 'M-7 -30C-7 -40 5 -44 0 -54C10 -46 8 -38 7 -30Z', i % 2 ? hingula : '#D9812F'), 0, -50)) + dot(0, -50, 31, haritala) + `<circle cx="0" cy="-50" r="25" fill="none" stroke="${hingula}" stroke-width="2"/>`;
const moon = () => path('M14 -92A44 44 0 1 0 38 -26A36 36 0 1 1 14 -92Z', shankha);
const cloud = (c = shankha) => path('M-56 -20C-76 -22 -72 -52 -50 -48C-48 -72 -14 -78 -2 -58C14 -74 44 -64 42 -44C66 -46 70 -20 50 -20Z', c) + line('M-44 -34C-40 -44 -24 -44 -22 -32M-6 -40C0 -50 18 -48 18 -36', sky, 3);
const mountain = () => path('M-90 0L-34 -78L-8 -40L24 -100L90 0Z', neel) + path('M-34 -78L-52 -53L-40 -56L-32 -48L-24 -56L-17 -53ZM24 -100L2 -58L14 -62L24 -52L34 -62L48 -64Z', shankha) + path('M-90 0C-50 -20 -10 -4 20 -14C50 -22 70 -8 90 0Z', harita);
const waves = (w = 160, rows = 4, c = shankha, gap = 15) => Array.from({ length: rows }, (_, k) => line(`M${-w / 2 + (k % 2) * 11} ${-gap * (rows - 1 - k) - 5}` + 'q5.500 -9 11 0t11 0'.repeat(Math.floor(w / 22) - (k % 2)), c, 2.6)).join('');
const river = () => path('M-34 -100C10 -78 -46 -52 4 -34C40 -22 60 -12 70 0L-70 0C-60 -24 -4 -26 -26 -50C-44 -68 -56 -88 -34 -100Z', sky) + line('M-30 -84C-22 -74 -34 -62 -26 -52M-6 -26C10 -18 24 -12 34 -4M-34 -10C-26 -16 -18 -18 -10 -16', shankha, 3) + at(-62, -26, 0.42, tree()) + at(56, -42, 0.5, tree());
const book = () => path('M0 -14C-20 -28 -56 -28 -76 -18L-76 -78C-56 -88 -20 -88 0 -74C20 -88 56 -88 76 -78L76 -18C56 -28 20 -28 0 -14Z', shankha) + path('M0 -14C-20 -28 -56 -28 -76 -18L-76 -10C-50 -20 -20 -18 0 -4C20 -18 50 -20 76 -10L76 -18C56 -28 20 -28 0 -14Z', hingula) + script(-64, -66, 52) + script(-64, -50, 52) + script(12, -66, 52) + script(12, -50, 52) + line('M0 -74L0 -14', patra, 3);
// A line of writing, seen from far away: strokes hanging from the headline.
function script(x, y, w, colour = kajjala) { let d = `M${x} ${y}h${w}`; for (let i = 0; i * 7 < w - 4; i++) d += `M${x + 4 + i * 7} ${y}v${[8, 6, 9, 5, 8, 7][i % 6]}`; return line(d, colour, 1.8); }
const pothi = (n = 4) => Array.from({ length: n }, (_, i) => at((i % 2) * 4 - 2, -i * 7, 1, box(-120, -26, 240, 26, i === n - 1 ? patra : ['#C9A566', '#D3B174'][i % 2], 3))).join('') + at(((n - 1) % 2) * 4 - 2, -(n - 1) * 7, 1, script(-108, -20, 84) + script(-108, -9, 84) + script(24, -20, 84) + script(24, -9, 84) + dot(0, -13, 4, kajjala));
const pen = () => turn(-42, box(-6, -100, 12, 92, geru, 5) + path('M-6 -10L6 -10L1 8L-1 8Z', kajjala) + box(-6, -84, 12, 7, haritala) + line('M0 -30L0 -14', patra, 2), -30, -4);
const inkpot = () => path('M-22 -36L22 -36L30 0L-30 0Z', neel) + oval(0, -36, 22, 6, kajjala) + line('M-26 -12L26 -12', haritala, 3);
const hand = () => path('M-22 0C-30 -24 -40 -40 -52 -52C-58 -62 -46 -68 -38 -60L-26 -46L-30 -88C-30 -98 -17 -98 -16 -88L-11 -56L-8 -98C-7 -108 6 -108 6 -98L7 -56L14 -92C16 -101 28 -99 27 -89L22 -52L32 -72C37 -80 47 -75 44 -66C38 -44 32 -20 24 0Z', '#C98E5E') + line('M-18 -34C-6 -28 10 -30 20 -38M-12 -20C-2 -16 8 -18 16 -24', geru, 2.5) + dot(1, -40, 6, hingula) + box(-26, -8, 52, 10, haritala, 4);
const eye = () => path('M-70 -50C-40 -88 30 -90 74 -54C40 -26 -36 -22 -70 -50Z', shankha, `stroke="${kajjala}" stroke-width="5"`) + dot(2, -56, 20, geru) + dot(2, -56, 10, kajjala) + dot(8, -62, 4, shankha) + line('M-62 -84C-30 -112 40 -110 78 -80', kajjala, 6);
const fire = () => at(0, -8, 1.45, path(flameShape, hingula)) + at(-22, -6, 0.95, path(flameShape, hingula)) + at(22, -6, 1, path(flameShape, hingula)) + at(0, -8, 1.02, path(flameShape, '#E98A2B')) + at(0, -8, 0.6, path(flameShape, '#FBE7A1')) + line('M-36 0L36 -10M-36 -10L36 0', geru, 9);
const garland = () => ring(15, (a, i) => { const p = (a * Math.PI) / 180; return turn(a, dot(0, 0, 9, i % 2 ? haritala : '#D9812F') + dot(0, 0, 3.5, hingula), r1(Math.cos(p) * 36), r1(-52 + Math.sin(p) * 40)); }) + at(0, 18, 0.32, lotus());
const wheel = () => `<circle cx="0" cy="-50" r="42" fill="none" stroke="${geru}" stroke-width="10"/><circle cx="0" cy="-50" r="35" fill="none" stroke="${haritala}" stroke-width="3"/>` + ring(12, a => turn(a, line('M0 -10L0 -34', geru, 5), 0, -50)) + dot(0, -50, 12, haritala) + dot(0, -50, 5, hingula);
const modaka = () => path('M0 -88C10 -66 46 -48 44 -20C42 0 -42 0 -44 -20C-46 -48 -10 -66 0 -88Z', shankha) + line('M0 -82C-6 -56 -30 -44 -30 -10M0 -82C-2 -54 -10 -40 -10 -6M0 -82C2 -54 10 -40 10 -6M0 -82C6 -56 30 -44 30 -10', patra, 3);
const door = () => box(-44, -104, 88, 104, hingula) + path('M-30 0L-30 -56C-30 -70 -14 -76 0 -92C14 -76 30 -70 30 -56L30 0Z', haritala) + path('M-24 0L-24 -54C-24 -66 -10 -72 0 -84C10 -72 24 -66 24 -54L24 0Z', vana) + line('M0 -82L0 0', haritala, 3) + dot(-7, -36, 3, haritala) + dot(7, -36, 3, haritala);
const cloth = () => path('M-60 -84C-30 -72 30 -96 62 -84L62 -10C30 -22 -30 2 -60 -10Z', laksha) + line('M-60 -22C-30 -10 30 -34 62 -22M-60 -76C-30 -64 30 -88 62 -76', haritala, 5) + [-36, -10, 16, 42].map((x, i) => at(x, -40 + (i % 2) * -8, 0.18, lotus(haritala, haritala))).join('');
const shop = () => box(-70, -84, 8, 84, geru) + box(62, -84, 8, 84, geru) + box(-70, -28, 140, 28, geru) + Array.from({ length: 6 }, (_, i) => path(`M${-81 + i * 27} -104h27v22a13.500 13.500 0 0 1 -27 0Z`, i % 2 ? shankha : hingula)).join('') + [-44, 0, 44].map((x, k) => path(`M${x - 19} -30C${x - 17} -14 ${x + 17} -14 ${x + 19} -30Z`, patra) + [-10, 0, 10].map(d => dot(x + d, -33, 6.5, [haritala, hingula, shuka][k])).join('') + dot(x - 5, -41, 6, [haritala, hingula, shuka][k]) + dot(x + 5, -41, 6, [haritala, hingula, shuka][k])).join('');
const basket = () => path('M-46 -36C-42 2 42 2 46 -36Z', geru) + line('M-40 -24C-14 -16 14 -16 40 -24M-34 -11C-12 -4 12 -4 34 -11', patra, 3) + dot(-24, -46, 17, hingula) + dot(24, -46, 17, shuka) + at(0, -34, 0.78, mango()) + line('M-50 -36L50 -36', patra, 6);
const conch = () => path('M-52 -44C-60 -84 -14 -108 22 -92C56 -78 58 -34 26 -12C10 -2 -8 6 -30 14C-20 0 -16 -10 -20 -20C-38 -20 -50 -30 -52 -44Z', shankha) + path('M-20 -20C-6 -18 8 -26 10 -40C-2 -30 -14 -28 -26 -30C-26 -26 -24 -22 -20 -20Z', kamala) + line('M-36 -78C-44 -62 -36 -46 -20 -42M-14 -92C-28 -74 -18 -52 0 -48M12 -94C0 -78 6 -56 20 -50M34 -86C24 -74 28 -58 36 -52', patra, 4) + line('M-52 -44C-60 -84 -14 -108 22 -92', haritala, 4);
const tulsi = () => path('M-22 0L-18 -40L-26 -40L-26 -48L26 -48L26 -40L18 -40L22 0Z', shankha) + path('M-8 -10L-8 -24C-8 -30 8 -30 8 -24L8 -10Z', hingula) + at(0, -46, 0.62, ring(7, a => turn(a, line('M0 0L0 -46', harita, 3) + [16, 28, 40].map(d => turn(-90, path(LEAF, shuka, 'transform="scale(.4) rotate(38)"'), 0, -d) + turn(-90, path(LEAF, harita, 'transform="scale(.4) rotate(-38)"'), 0, -d)).join('')), -54, 54));
// People: head and shoulders in profile, palms together. Drawn plain, like figures in a border.
const person = ({ skin = '#B97F52', robe = haritala, hair = kajjala, woman = false, arms = true } = {}) => (woman ? path('M-22 -86C-40 -80 -46 -40 -44 0L-6 0C-20 -34 -14 -60 0 -70Z', hingula) : '')
  + path('M-34 0C-36 -36 -22 -54 0 -56C22 -54 28 -34 30 0Z', robe) + box(-8, -68, 15, 18, skin, 5) + path('M-20 -84C-22 -106 14 -110 18 -92L25 -80L18 -77C18 -66 6 -62 -4 -64C-14 -66 -20 -74 -20 -84Z', skin) + path('M17 -94C10 -114 -30 -112 -24 -80C-22 -72 -16 -68 -12 -68C-14 -82 -6 -92 17 -94Z', hair) + (woman ? dot(-24, -76, 9, hair) + dot(12, -92, 2.2, hingula) + dot(-6, -72, 3, haritala) : dot(-14, -110, 8, hair)) + dot(10, -86, 2, kajjala)
  + (arms ? path('M-6 -34C6 -28 20 -34 34 -46L40 -40C32 -22 10 -12 -10 -20Z', skin) + path('M32 -46L42 -66C45 -70 49 -67 47 -63L42 -40Z', skin) : '') + line('M-22 -46C-10 -36 10 -36 22 -46', hingula, 3);

// The discus Sudarshana: a rim of flames around an open lotus.
const discus = () => ring(16, a => turn(a, path('M-9 -40C-7 -50 3 -54 1 -68C11 -58 11 -48 9 -40Z', hingula), 0, -50)) + dot(0, -50, 44, haritala) + dot(0, -50, 36, laksha) + ring(12, a => turn(a, path('M0 -9C-8 -17 -6 -28 0 -33C6 -28 8 -17 0 -9Z', haritala), 0, -50)) + dot(0, -50, 9, shankha) + dot(0, -50, 4, hingula);
// The mace Kaumodaki, standing on its handle.
const mace = () => line('M0 0L0 -76', geru, 11) + line('M-3 -4L-3 -72', '#C98A5C', 3) + [-6, -34, -70].map(y => box(-11, y - 4, 22, 8, haritala, 4)).join('') + dot(0, 4, 8, haritala) + path('M0 -72C-34 -74 -44 -100 -34 -118C-26 -136 26 -136 34 -118C44 -100 34 -74 0 -72Z', haritala) + line('M-18 -78C-26 -96 -24 -112 -14 -128M18 -78C26 -96 24 -112 14 -128M0 -74L0 -130', geru, 3.5) + oval(0, -130, 20, 6, hingula) + path('M-7 -134C-6 -146 6 -146 7 -134Z', haritala);

export const THINGS = { discus, mace, lotus, flower, leaf, tree, mango, parrot, crow, elephant, peacock, swan, fish, lion, mouse, hare, tortoise, monkey, crocodile, boat, house, lamp, pot, sun, moon, cloud, mountain, waves, river, book, pothi, pen, inkpot, hand, eye, fire, garland, wheel, modaka, door, cloth, shop, tulsi, basket, conch, person };
export const kit = { at, path, line, dot, oval, box, ring, turn, script };

export function svg(viewBox, body, { cls = '', label } = {}) {
  const box = document.createElement('template');
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="art ${cls}" ${label ? 'role="img"' : 'aria-hidden="true"'}>${body}</svg>`;
  const el = box.content.firstChild;
  if (label) el.setAttribute('aria-label', label);
  return el;
}

// ---- Paintings, 720 by 280, one for each stage of the course and each story.
const word = (x, y, text, size, fill = kajjala, more = '') => `<text x="${x}" y="${y}" font-family="Tiro Sanskrit" font-size="${size}" fill="${fill}" text-anchor="middle" ${more}>${text}</text>`;
const ground = (colour, body, key = haritala) => box(0, 0, 720, 280, colour) + body + `<rect x="9" y="9" width="702" height="262" fill="none" stroke="${key}" stroke-width="2.5"/>`;
const earth = (colour, y = 238) => path(`M0 ${y}C120 ${y - 14} 240 ${y + 8} 360 ${y - 4}C500 ${y - 16} 620 ${y + 6} 720 ${y - 8}L720 280L0 280Z`, colour);
const tufts = (list, c = shuka) => list.map(([x, y]) => line(`M${x} ${y}C${x - 2} ${y - 8} ${x - 6} ${y - 12} ${x - 9} ${y - 14}M${x} ${y}L${x} ${y - 18}M${x} ${y}C${x + 2} ${y - 8} ${x + 6} ${y - 12} ${x + 9} ${y - 14}`, c, 3)).join('');
const stars = list => list.map(([x, y, r = 2.4]) => dot(x, y, r, haritala)).join('');
const branch = leaves => leaves.map(([x, y, a, s, c]) => turn(a, path(LEAF, c ? harita : shuka, `transform="scale(${s})"`), x, y)).join('');

export const PAINTINGS = {
  s1: () => ground(haritala, at(108, 232, 1.25, lotus()) + at(612, 226, 0.95, lotus(laksha, kamala)) + path('M0 228C90 220 160 236 240 230C400 222 560 238 720 226L720 280L0 280Z', neel) + water(180, 276, sky) + water(480, 276, sky) + water(700, 276, sky)
    + `<g transform="rotate(-3 360 130)">${box(160, 84, 400, 98, '#C9A566', 5)}${box(150, 72, 420, 98, patra, 5)}${box(176, 91, 368, 5, hingula)}${[['अ', 206], ['आ', 282], ['इ', 362], ['उ', 432], ['ऋ', 508]].map(([l, x]) => word(x, 142, l, 62)).join('')}${dot(163, 121, 5, kajjala)}${dot(557, 121, 5, kajjala)}</g>` + at(640, 150, 1.05, pen()), hingula),
  s2: () => ground(hingula, line('M-10 92C120 128 220 196 360 200C500 204 600 150 730 134', geru, 15) + line('M120 124C150 90 190 70 236 62M560 170C590 200 630 214 676 214', geru, 8)
    + branch([[60, 104, -60, 1.5], [96, 122, 50, 1.7, 1], [176, 84, -80, 1.4], [206, 70, 20, 1.6, 1], [234, 62, -25, 1.6], [240, 64, 40, 1.4], [500, 186, 62, 1.5, 1], [600, 164, -70, 1.6], [650, 148, -20, 1.6, 1], [676, 214, -30, 1.6], [676, 214, 25, 1.5, 1], [566, 178, 100, 1.4], [150, 100, 130, 1.4], [30, 96, 95, 1.4, 1]])
    + at(132, 198, 0.72, mango()) + at(618, 256, 0.62, mango()) + at(286, 196, 1.42, parrot()) + at(434, 200, 1.42, parrot({ throat: laksha }), true)),
  s3: () => ground(harita, at(612, 128, 0.95, sun()) + at(78, 236, 1.65, tree({ base: '#1C3E2F' })) + at(668, 240, 1.2, tree({ base: '#1C3E2F' })) + earth(vana, 232) + tufts([[180, 262], [232, 254], [508, 258], [560, 266], [452, 266]]) + at(348, 240, 1.28, elephant()) + line('M500 66q12 -14 24 0q12 -14 24 0M548 44q9 -10 18 0q9 -10 18 0', shankha, 3.5)),
  s4: () => ground(neel, at(86, 48, 0.62, cloud()) + at(420, 66, 0.72, cloud()) + path('M0 208C60 196 150 196 206 214L214 280L0 280Z', harita) + path('M520 216C580 198 660 196 720 204L720 280L512 280Z', harita) + box(204, 214, 318, 66, sky) + water(362, 280) + at(118, 212, 1.18, house()) + at(596, 214, 1.32, tree({ fruit: mango(), base: vana })) + at(676, 212, 0.95, tree({ base: vana })) + at(362, 236, 1.16, boat()) + at(268, 278, 0.42, fish())),
  s5: () => ground(laksha, at(622, 118, 0.88, sun()) + earth(geru, 236) + at(330, 244, 1.62, house()) + at(182, 250, 1.35, tulsi()) + at(92, 246, 1.5, tree({ fruit: mango() })) + at(560, 256, 1, peacock())),
  s6: () => ground(night, stars([[60, 60], [120, 112, 1.8], [168, 44], [226, 86, 1.6], [470, 50], [520, 108, 1.8], [566, 42, 1.6], [90, 170, 1.6], [420, 32, 1.8], [668, 140, 2]]) + at(634, 122, 0.72, moon()) + at(238, 232, 1.34, lamp()) + at(476, 238, 1.42, pothi(5)) + path('M0 240L720 240L720 280L0 280Z', '#0F1D36') + ringRow(252)),
  // Discus, lotus, mace and conch over the ocean of milk.
  stotra: () => ground(neel, stars([[48, 44, 2], [112, 30, 1.6], [250, 40, 2], [300, 74, 1.6], [470, 36, 1.8], [676, 40, 2], [612, 26, 1.6]]) + dot(360, 142, 112, '#33598B') + dot(360, 142, 90, haritala) + ring(28, a => turn(a, path('M-5 -92L0 -108L5 -92Z', haritala), 360, 142))
    + path('M0 214C70 198 130 226 210 214C290 202 330 224 400 214C480 202 560 226 720 208L720 280L0 280Z', shankha) + water(170, 268, sky) + water(550, 268, sky) + water(360, 278, sky)
    + at(360, 226, 2.35, lotus()) + at(140, 206, 1.32, discus()) + at(528, 214, 1.12, mace()) + at(630, 206, 0.98, conch()) + path('M0 238C90 228 180 246 300 238C420 230 560 246 720 234L720 280L0 280Z', shankha) + water(180, 276, sky) + water(420, 276, sky) + water(640, 276, sky)),
  parichaya: () => ground(harita, at(92, 238, 1.5, tree({ base: '#1C3E2F' })) + at(636, 238, 1.5, tree({ base: '#1C3E2F' })) + earth(vana, 236) + at(272, 262, 1.85, person({ robe: haritala })) + at(454, 262, 1.8, person({ robe: kamala, woman: true, skin: '#C98E5E' }), true)),
  kaka: () => ground(haritala, at(604, 122, 0.92, sun()) + earth(geru, 234) + [[270, 250, 9], [292, 256, 7], [468, 254, 10], [496, 258, 7], [512, 250, 6]].map(([x, y, r]) => oval(x, y, r * 1.3, r, megha)).join('') + at(368, 256, 1.72, pot()) + at(330, 122, 1.02, crow()) + at(100, 238, 1.4, tree()), hingula),
  simha: () => ground(shuka, at(94, 240, 1.75, tree({ base: vana, tip: harita })) + at(660, 240, 1.35, tree({ base: vana, tip: harita })) + earth(harita, 238) + tufts([[210, 262], [560, 262], [600, 256]], vana) + at(318, 254, 1.62, lion()) + at(520, 256, 0.78, mouse(), true), hingula),
  shasha: () => ground(sky, at(96, 60, 0.7, cloud()) + at(410, 58, 0.62, cloud()) + earth(harita, 220) + path('M0 262C180 236 420 262 720 232L720 252C420 282 180 258 0 280Z', patra) + at(132, 224, 1.5, tree()) + at(206, 252, 1.0, hare()) + at(528, 252, 1.15, tortoise()) + line('M650 236L650 140', geru, 6) + path('M650 142L690 156L650 172Z', hingula), hingula),
  apana: () => ground(laksha, earth(geru, 240) + at(420, 252, 1.75, shop()) + at(170, 266, 1.78, person({ robe: harita, woman: true })) + at(638, 252, 0.72, pot())),
  vanara: () => ground(night, at(600, 128, 0.78, moon()) + path('M0 196C70 188 150 194 196 222L206 280L0 280Z', harita) + box(192, 226, 528, 54, neel) + water(430, 280, sky) + water(610, 280, sky) + at(96, 206, 1.62, tree({ fruit: mango() })) + at(430, 262, 1.36, crocodile()) + at(400, 216, 0.92, monkey())),
};
export function water(x, y, c = shankha) { return at(x, y, 1, waves(300, 4, c, 14)); }
function ringRow(y) { return Array.from({ length: 24 }, (_, i) => at(15 + i * 30, y + 16, 0.24, lotus(haritala, '#0F1D36'))).join(''); }
export const painting = (id, label) => svg('0 0 720 280', PAINTINGS[id](), { cls: 'painting', label });

// The first screen: one root, and the words that grow from it.
export function rootTree(label) {
  const tag = (x, y, top, text, w = 150) => line(`M${x} ${top}L${x} ${y}`, hingula, 2.5) + box(x - w / 2, y, w, 64, shankha, 4) + `<rect x="${x - w / 2 + 5}" y="${y + 5}" width="${w - 10}" height="54" fill="none" stroke="${patra}" stroke-width="2"/>` + word(x, y + 45, text, 34);
  const leaves = [[70, 150], [118, 104], [176, 78], [238, 58], [300, 40], [360, 32], [420, 40], [482, 56], [544, 78], [602, 106], [650, 150], [150, 142], [214, 116], [284, 92], [360, 84], [436, 92], [506, 116], [570, 142], [104, 188], [616, 188], [250, 150], [470, 150], [330, 128], [392, 130]];
  return svg('0 0 720 600', box(0, 0, 720, 600, haritala) + path('M0 520C160 500 260 532 360 524C480 514 600 538 720 512L720 600L0 600Z', harita)
    + path('M318 540C338 460 332 380 300 320C262 262 180 224 92 208L96 196C196 206 276 236 326 292C326 230 330 180 344 120L364 120C360 190 362 240 372 296C426 236 520 208 624 196L628 208C532 226 456 262 416 322C390 380 386 460 408 540C440 552 470 556 500 556L220 556C260 554 296 552 318 540Z', geru)
    + leaves.map(([x, y], i) => ring(9, (a, k) => turn(a + i * 7, path(LEAF, [vana, harita, shuka][(k + i) % 3], 'transform="scale(1.5)"'), x, y))).join('')
    + tag(104, 262, 204, 'पठति') + tag(236, 316, 262, 'पाठः', 118) + tag(486, 316, 262, 'पठनम्', 142) + tag(620, 262, 204, 'पाठकः')
    + at(360, 548, 1, box(-78, -52, 156, 76, hingula, 5) + `<rect x="-72" y="-46" width="144" height="64" fill="none" stroke="${haritala}" stroke-width="2"/>` + word(0, 6, 'पठ्', 50, shankha))
    + at(206, 172, 0.72, parrot()) + `<rect x="10" y="10" width="700" height="580" fill="none" stroke="${hingula}" stroke-width="3"/>`, { cls: 'roottree', label });
}

// ---- Words that have a picture.
const ON = { h: hingula, y: haritala, g: harita, b: neel, p: patra, l: laksha, n: night, s: sky };
const PICS = {
  'गजः': ['elephant', 'y', 0.62], 'खगः': ['parrot', 'h'], 'हंसः': ['swan', 'g', 0.8], 'शशः': ['hare', 'y'], 'कमलम्': ['lotus', 'b', 1.15], 'पुष्पम्': ['flower', 'g', 1.05], 'फलम्': ['basket', 'l', 1.2], 'आम्रम्': ['mango', 'h', 1.5], 'वृक्षः': ['tree', 'p', 1.05],
  'नदी': ['river', 'g', 0.95], 'नौका': ['boat', 'b', 0.82], 'गृहम्': ['house', 'l', 0.8], 'सूर्यः': ['sun', 'b', 1.05], 'चन्द्रः': ['moon', 'n'], 'पुस्तकम्': ['book', 'h', 0.9], 'पर्वतः': ['mountain', 'y', 0.78], 'हिमालयः': ['mountain', 's', 0.78], 'मयूरः': ['peacock', 'h', 0.86], 'मत्स्यः': ['fish', 'b'], 'सिंहः': ['lion', 'g', 0.85],
  'मूषकः': ['mouse', 'p'], 'काकः': ['crow', 'y'], 'घटः': ['pot', 'g', 1.15], 'हस्तः': ['hand', 'b'], 'नेत्रम्': ['eye', 'h', 0.85], 'वानरः': ['monkey', 'g'], 'मेघः': ['cloud', 'b'], 'माला': ['garland', 'g', 0.95], 'अग्निः': ['fire', 'n'], 'लेखनी': ['pen', 'g', 1.15], 'आपणः': ['shop', 'l', 0.8],
  'रथः': ['wheel', 'g', 1.1], 'मोदकः': ['modaka', 'l', 1.1], 'द्वारम्': ['door', 'p'], 'वस्त्रम्': ['cloth', 'g', 1], 'जनः': ['person', 'g'], 'पर्णम्': ['leaf', 'y'], 'समुद्रः': ['waves', 'b', 1.15],
};
const LOW = { cloud: 24, fish: 14, eye: 14, waves: -14, boat: 4, lotus: 6, mango: 4, pen: 0 };
export const hasPic = w => !!PICS[w];
export function pic(w) {
  const [name, on, s = 1] = PICS[w], body = name === 'waves' ? waves(150, 7) : THINGS[name]();
  return svg('0 0 160 160', box(0, 0, 160, 160, ON[on]) + at(name === 'pen' ? 146 : 80, 132 - (LOW[name] ?? 0), s, body) + `<rect x="5" y="5" width="150" height="150" fill="none" stroke="${on === 'y' || on === 'p' ? hingula : haritala}" stroke-width="2"/>`, { cls: 'pic' });
}
export const thumb = (name, on, s = 1, y = 132) => svg('0 0 160 160', box(0, 0, 160, 160, ON[on]) + at(name === 'pen' ? 146 : 80, y, s, THINGS[name]()) + `<rect x="5" y="5" width="150" height="150" fill="none" stroke="${on === 'y' || on === 'p' ? hingula : haritala}" stroke-width="2"/>`, { cls: 'pic' });
export const PICTURED = Object.keys(PICS);
