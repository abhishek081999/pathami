// Script conversion. Sanskrit is stored once, in Devanagari; every roman
// spelling shown in the app is generated here, so the two cannot disagree.
// Internally each sound is one character (the SLP1 scheme).

const V = { 'अ':'a','आ':'A','इ':'i','ई':'I','उ':'u','ऊ':'U','ऋ':'f','ॠ':'F','ऌ':'x','ॡ':'X','ए':'e','ऐ':'E','ओ':'o','औ':'O' };
const M = { 'ा':'A','ि':'i','ी':'I','ु':'u','ू':'U','ृ':'f','ॄ':'F','ॢ':'x','ॣ':'X','े':'e','ै':'E','ो':'o','ौ':'O' };
const C = { 'क':'k','ख':'K','ग':'g','घ':'G','ङ':'N','च':'c','छ':'C','ज':'j','झ':'J','ञ':'Y','ट':'w','ठ':'W','ड':'q','ढ':'Q','ण':'R','त':'t','थ':'T','द':'d','ध':'D','न':'n','प':'p','फ':'P','ब':'b','भ':'B','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'S','ष':'z','स':'s','ह':'h','ळ':'L' };
const S = { 'ं':'M','ः':'H','ँ':'~','ऽ':"'" };
const IAST = { a:'a',A:'ā',i:'i',I:'ī',u:'u',U:'ū',f:'ṛ',F:'ṝ',x:'ḷ',X:'ḹ',e:'e',E:'ai',o:'o',O:'au',M:'ṃ',H:'ḥ','~':'m̐',"'":"'",
  k:'k',K:'kh',g:'g',G:'gh',N:'ṅ',c:'c',C:'ch',j:'j',J:'jh',Y:'ñ',w:'ṭ',W:'ṭh',q:'ḍ',Q:'ḍh',R:'ṇ',t:'t',T:'th',d:'d',D:'dh',n:'n',p:'p',P:'ph',b:'b',B:'bh',m:'m',y:'y',r:'r',l:'l',v:'v',S:'ś',z:'ṣ',s:'s',h:'h',L:'ḻ' };
const invert = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k]));
const V_ = invert(V), M_ = invert(M), C_ = invert(C), S_ = invert(S);
const HALANT = '्';

export const VOWELS = new Set('aAiIuUfFxXeEoO');
export const isConsonant = c => c in C_;
export const hasDeva = s => /[\u0900-\u097F]/.test(s);

export function devaToSlp(text) {
  let out = '';
  const t = text.normalize('NFC');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (C[c]) {
      out += C[c];
      const n = t[i + 1];
      if (n === HALANT) i++;
      else if (M[n]) { out += M[n]; i++; }
      else out += 'a';
    } else out += V[c] ?? S[c] ?? (c === '।' ? '.' : c === '॥' ? '..' : c === 'ॐ' ? 'oM' : c);
  }
  return out;
}

export function slpToDeva(s) {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (C_[c]) {
      out += C_[c];
      const n = s[i + 1];
      if (n === 'a') i++;
      else if (M_[n]) { out += M_[n]; i++; }
      else out += HALANT;
    } else out += V_[c] ?? S_[c] ?? c;
  }
  return out;
}

export function devaToIast(text) {
  return [...devaToSlp(text)].map(c => IAST[c] ?? c).join('').replace(/ \.+/g, m => (m.length > 2 ? ' ||' : ' |'));
}

// Roman input, forgiving: IAST, or plain typing such as aa, ii, uu, sh.
const ROMAN = [['ai','E'],['au','O'],['aa','A'],['ā','A'],['ii','I'],['ee','I'],['ī','I'],['uu','U'],['oo','U'],['ū','U'],['ṛ','f'],['ṝ','F'],['ḷ','x'],
  ['kh','K'],['gh','G'],['ch','C'],['jh','J'],['ṭh','W'],['ḍh','Q'],['th','T'],['dh','D'],['ph','P'],['bh','B'],['ś','S'],['ṣ','z'],['sh','S'],
  ['ṅ','N'],['ñ','Y'],['ṭ','w'],['ḍ','q'],['ṇ','R'],['ṃ','M'],['ṁ','M'],['ḥ','H'],['w','v'],
  ...'aiueokgcjtdnpbmyrlvsh'.split('').map(c => [c, c])];
export function romanToSlp(text) {
  const t = text.normalize('NFC').toLowerCase();
  let out = '', i = 0;
  while (i < t.length) {
    const hit = ROMAN.find(([r]) => t.startsWith(r, i));
    if (hit) { out += hit[1]; i += hit[0].length; } else { out += t[i] === '’' ? "'" : t[i]; i++; }
  }
  return out;
}
export const toSlp = s => (hasDeva(s) ? devaToSlp(s) : romanToSlp(s));

// Anusvara before a consonant and final म् are the same sound written two ways.
const CLASS_NASAL = [[/M(?=[kKgG])/g,'N'],[/M(?=[cCjJ])/g,'Y'],[/M(?=[wWqQ])/g,'R'],[/M(?=[tTdD])/g,'n'],[/M(?=[pPbB])/g,'m'],[/M(?=\s|$|[.?!,])/g,'m']];
export function canon(s) {
  let r = toSlp(s).replace(/[.?!,|;:"“”\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [re, x] of CLASS_NASAL) r = r.replace(re, x);
  return r.replace(/m(?= [^aAiIuUfFxXeEoO])/g, 'm');
}

// A spelling with all fine distinctions removed, used to spot near misses.
export function fold(s) {
  const src = hasDeva(s) ? devaToIast(s) : s.normalize('NFC').toLowerCase();
  return src.normalize('NFD').replace(/m\u0310/g, 'm').replace(/[\u0300-\u036f]/g, '')
    .replace(/[|.?!,;:'’"“”\-–—]/g, ' ')
    .replace(/sh/g, 's').replace(/chh/g, 'c').replace(/ch/g, 'c').replace(/w/g, 'v')
    .replace(/aa/g, 'a').replace(/ii|ee/g, 'i').replace(/uu|oo/g, 'u').replace(/ri/g, 'r')
    .replace(/([kgjtdpb])h/g, '$1').replace(/n(?=[kgcjtdpb])|m(?=[kgcjtdpb])/g, 'n')
    .replace(/([aiu])h\1(?=\s|$)/g, '$1h').replace(/\s+/g, ' ').trim();
}

// Kannada and Telugu Unicode blocks run parallel to Devanagari.
const OFFSET = { kn: 0x380, te: 0x300 };
export function toScript(text, lang) {
  const off = OFFSET[lang];
  if (!off) return text;
  return [...text.replace(/ॐ/g, 'ओम्').replace(/ँ/g, 'ं')].map(ch => {
    const c = ch.codePointAt(0);
    return c >= 0x0901 && c <= 0x0963 ? String.fromCodePoint(c + off) : ch;
  }).join('');
}
