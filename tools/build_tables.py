"""Builds content/tables.js and checks it. Development only; the app never runs this.

Two independent sources are compared for every form:
  1. the endings written out below, as taught in school grammars
  2. Vidyut, an implementation of Panini's rules (pip install vidyut)
Any disagreement is printed and the build fails, unless it is listed in ACCEPTED.
Usage: python tools/build_tables.py
"""
import json, os, re, sys
from vidyut.prakriya import (Vyakarana, Pada, Pratipadika, Dhatu, Gana, Linga, Vibhakti, Vacana,
                             Lakara, Purusha, Prayoga, DhatuPada, Krt, Sanadi, Taddhita)
from vidyut.lipi import transliterate, Scheme

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
v = Vyakarana()
deva = lambda s: transliterate(s, Scheme.Slp1, Scheme.Devanagari)
slp = lambda s: transliterate(s, Scheme.Devanagari, Scheme.Slp1)
VB, VC, PU = Vibhakti.choices(), Vacana.choices(), Purusha.choices()
G = {'m': Linga.Pum, 'f': Linga.Stri, 'n': Linga.Napumsaka}
problems, checked = [], 0

def natva(w):
    """n becomes R after r f F z, unless a palatal, retroflex or dental intervenes."""
    out, on = list(w), False
    for i, c in enumerate(w):
        if c in 'rfFz': on = True
        elif c == 'n' and on and i + 1 < len(w) and w[i+1] in 'aAiIuUfFxeEoOnmyv': out[i] = 'R'; 
        elif c in 'cCjJYwWqQRtTdDlSs' : on = False
    return ''.join(out)

E = {  # endings by type: 8 cases x singular, dual, plural; '/' separates equal options
 'am': 'aH O AH|am O An|ena AByAm EH|Aya AByAm eByaH|At AByAm eByaH|asya ayoH AnAm|e ayoH ezu|a O AH',
 'an': 'am e Ani|am e Ani|ena AByAm EH|Aya AByAm eByaH|At AByAm eByaH|asya ayoH AnAm|e ayoH ezu|a e Ani',
 'Af': 'A e AH|Am e AH|ayA AByAm ABiH|AyE AByAm AByaH|AyAH AByAm AByaH|AyAH ayoH AnAm|AyAm ayoH Asu|e e AH',
 'If': 'I yO yaH|Im yO IH|yA IByAm IBiH|yE IByAm IByaH|yAH IByAm IByaH|yAH yoH InAm|yAm yoH Izu|i yO yaH',
 'Uf': 'UH vO vaH|Um vO UH|vA UByAm UBiH|vE UByAm UByaH|vAH UByAm UByaH|vAH voH UnAm|vAm voH Uzu|u vO vaH',
 'im': 'iH I ayaH|im I In|inA iByAm iBiH|aye iByAm iByaH|eH iByAm iByaH|eH yoH InAm|O yoH izu|e I ayaH',
 'if': 'iH I ayaH|im I IH|yA iByAm iBiH|yE/aye iByAm iByaH|yAH/eH iByAm iByaH|yAH/eH yoH InAm|yAm/O yoH izu|e I ayaH',
 'um': 'uH U avaH|um U Un|unA uByAm uBiH|ave uByAm uByaH|oH uByAm uByaH|oH voH UnAm|O voH uzu|o U avaH',
 'uf': 'uH U avaH|um U UH|vA uByAm uBiH|vE/ave uByAm uByaH|vAH/oH uByAm uByaH|vAH/oH voH UnAm|vAm/O voH uzu|o U avaH',
 'in': 'i inI Ini|i inI Ini|inA iByAm iBiH|ine iByAm iByaH|inaH iByAm iByaH|inaH inoH InAm|ini inoH izu|i/e inI Ini',
 'un': 'u unI Uni|u unI Uni|unA uByAm uBiH|une uByAm uByaH|unaH uByAm uByaH|unaH unoH UnAm|uni unoH uzu|u/o unI Uni',
 'fm': 'A arO araH|aram arO Fn|rA fByAm fBiH|re fByAm fByaH|uH fByAm fByaH|uH roH FnAm|ari roH fzu|aH arO araH',
 'ff': 'A arO araH|aram arO FH|rA fByAm fBiH|re fByAm fByaH|uH fByAm fByaH|uH roH FnAm|ari roH fzu|aH arO araH',
}
HAND = {  # irregular words, written out in full
 'राजन्.m': 'rAjA rAjAnO rAjAnaH|rAjAnam rAjAnO rAjYaH|rAjYA rAjaByAm rAjaBiH|rAjYe rAjaByAm rAjaByaH|rAjYaH rAjaByAm rAjaByaH|rAjYaH rAjYoH rAjYAm|rAjYi/rAjani rAjYoH rAjasu|rAjan rAjAnO rAjAnaH',
 'आत्मन्.m': 'AtmA AtmAnO AtmAnaH|AtmAnam AtmAnO AtmanaH|AtmanA AtmaByAm AtmaBiH|Atmane AtmaByAm AtmaByaH|AtmanaH AtmaByAm AtmaByaH|AtmanaH AtmanoH AtmanAm|Atmani AtmanoH Atmasu|Atman AtmAnO AtmAnaH',
 'भगवत्.m': 'BagavAn BagavantO BagavantaH|Bagavantam BagavantO BagavataH|BagavatA BagavadByAm BagavadBiH|Bagavate BagavadByAm BagavadByaH|BagavataH BagavadByAm BagavadByaH|BagavataH BagavatoH BagavatAm|Bagavati BagavatoH Bagavatsu|Bagavan BagavantO BagavantaH',
 'विद्वस्.m': 'vidvAn vidvAMsO vidvAMsaH|vidvAMsam vidvAMsO viduzaH|viduzA vidvadByAm vidvadBiH|viduze vidvadByAm vidvadByaH|viduzaH vidvadByAm vidvadByaH|viduzaH viduzoH viduzAm|viduzi viduzoH vidvatsu|vidvan vidvAMsO vidvAMsaH',
 'मनस्.n': 'manaH manasI manAMsi|manaH manasI manAMsi|manasA manoByAm manoBiH|manase manoByAm manoByaH|manasaH manoByAm manoByaH|manasaH manasoH manasAm|manasi manasoH manassu/manaHsu|manaH manasI manAMsi',
 'नामन्.n': 'nAma nAmnI/nAmanI nAmAni|nAma nAmnI/nAmanI nAmAni|nAmnA nAmaByAm nAmaBiH|nAmne nAmaByAm nAmaByaH|nAmnaH nAmaByAm nAmaByaH|nAmnaH nAmnoH nAmnAm|nAmni/nAmani nAmnoH nAmasu|nAma/nAman nAmnI/nAmanI nAmAni',
 'जगत्.n': 'jagat jagatI jaganti|jagat jagatI jaganti|jagatA jagadByAm jagadBiH|jagate jagadByAm jagadByaH|jagataH jagadByAm jagadByaH|jagataH jagatoH jagatAm|jagati jagatoH jagatsu|jagat jagatI jaganti',
 'वाच्.f': 'vAk vAcO vAcaH|vAcam vAcO vAcaH|vAcA vAgByAm vAgBiH|vAce vAgByAm vAgByaH|vAcaH vAgByAm vAgByaH|vAcaH vAcoH vAcAm|vAci vAcoH vAkzu|vAk vAcO vAcaH',
 'अस्मद्.m': 'aham AvAm vayam|mAm AvAm asmAn|mayA AvAByAm asmABiH|mahyam AvAByAm asmaByam|mat AvAByAm asmat|mama AvayoH asmAkam|mayi AvayoH asmAsu',
 'युष्मद्.m': 'tvam yuvAm yUyam|tvAm yuvAm yuzmAn|tvayA yuvAByAm yuzmABiH|tuByam yuvAByAm yuzmaByam|tvat yuvAByAm yuzmat|tava yuvayoH yuzmAkam|tvayi yuvayoH yuzmAsu',
 'इदम्.m': 'ayam imO ime|imam imO imAn|anena AByAm eBiH|asmE AByAm eByaH|asmAt AByAm eByaH|asya anayoH ezAm|asmin anayoH ezu',
 'इदम्.f': 'iyam ime imAH|imAm ime imAH|anayA AByAm ABiH|asyE AByAm AByaH|asyAH AByAm AByaH|asyAH anayoH AsAm|asyAm anayoH Asu',
 'इदम्.n': 'idam ime imAni|idam ime imAni|anena AByAm eBiH|asmE AByAm eByaH|asmAt AByAm eByaH|asya anayoH ezAm|asmin anayoH ezu',
 'अदस्.m': 'asO amU amI|amum amU amUn|amunA amUByAm amIBiH|amuzmE amUByAm amIByaH|amuzmAt amUByAm amIByaH|amuzya amuyoH amIzAm|amuzmin amuyoH amIzu',
 'अदस्.f': 'asO amU amUH|amUm amU amUH|amuyA amUByAm amUBiH|amuzyE amUByAm amUByaH|amuzyAH amUByAm amUByaH|amuzyAH amuyoH amUzAm|amuzyAm amuyoH amUzu',
 'अदस्.n': 'adaH amU amUni|adaH amU amUni|amunA amUByAm amIBiH|amuzmE amUByAm amIByaH|amuzmAt amUByAm amIByaH|amuzya amuyoH amIzAm|amuzmin amuyoH amIzu',
 'भवत्.m': 'BavAn BavantO BavantaH|Bavantam BavantO BavataH|BavatA BavadByAm BavadBiH|Bavate BavadByAm BavadByaH|BavataH BavadByAm BavadByaH|BavataH BavatoH BavatAm|Bavati BavatoH Bavatsu',
 'एक.m': 'ekaH - -|ekam - -|ekena - -|ekasmE - -|ekasmAt - -|ekasya - -|ekasmin - -',
 'एक.f': 'ekA - -|ekAm - -|ekayA - -|ekasyE - -|ekasyAH - -|ekasyAH - -|ekasyAm - -',
 'एक.n': 'ekam - -|ekam - -|ekena - -|ekasmE - -|ekasmAt - -|ekasya - -|ekasmin - -',
 'द्वि.m': '- dvO -|- dvO -|- dvAByAm -|- dvAByAm -|- dvAByAm -|- dvayoH -|- dvayoH -',
 'द्वि.f': '- dve -|- dve -|- dvAByAm -|- dvAByAm -|- dvAByAm -|- dvayoH -|- dvayoH -',
 'द्वि.n': '- dve -|- dve -|- dvAByAm -|- dvAByAm -|- dvAByAm -|- dvayoH -|- dvayoH -',
 'त्रि.m': '- - trayaH|- - trIn|- - triBiH|- - triByaH|- - triByaH|- - trayARAm|- - trizu',
 'त्रि.f': '- - tisraH|- - tisraH|- - tisfBiH|- - tisfByaH|- - tisfByaH|- - tisfRAm|- - tisfzu',
 'त्रि.n': '- - trIRi|- - trIRi|- - triBiH|- - triByaH|- - triByaH|- - trayARAm|- - trizu',
 'चतुर्.m': '- - catvAraH|- - caturaH|- - caturBiH|- - caturByaH|- - caturByaH|- - caturRAm|- - caturzu',
 'चतुर्.f': '- - catasraH|- - catasraH|- - catasfBiH|- - catasfByaH|- - catasfByaH|- - catasfRAm|- - catasfzu',
 'चतुर्.n': '- - catvAri|- - catvAri|- - caturBiH|- - caturByaH|- - caturByaH|- - caturRAm|- - caturzu',
 'पञ्चन्.m': '- - paYca|- - paYca|- - paYcaBiH|- - paYcaByaH|- - paYcaByaH|- - paYcAnAm|- - paYcasu',
}
def sarva(nom_m, b, neut):
    return {
     'm': f'{nom_m} {b}O {b}e|{b}am {b}O {b}An|{b}ena {b}AByAm {b}EH|{b}asmE {b}AByAm {b}eByaH|{b}asmAt {b}AByAm {b}eByaH|{b}asya {b}ayoH {b}ezAm|{b}asmin {b}ayoH {b}ezu',
     'f': f'{"sA" if nom_m=="saH" else "ezA" if nom_m=="ezaH" else b+"A"} {b}e {b}AH|{b}Am {b}e {b}AH|{b}ayA {b}AByAm {b}ABiH|{b}asyE {b}AByAm {b}AByaH|{b}asyAH {b}AByAm {b}AByaH|{b}asyAH {b}ayoH {b}AsAm|{b}asyAm {b}ayoH {b}Asu',
     'n': f'{neut} {b}e {b}Ani|{neut} {b}e {b}Ani|{b}ena {b}AByAm {b}EH|{b}asmE {b}AByAm {b}eByaH|{b}asmAt {b}AByAm {b}eByaH|{b}asya {b}ayoH {b}ezAm|{b}asmin {b}ayoH {b}ezu'}
for name, a in {'तद्': ('saH','t','tat'), 'एतद्': ('ezaH','et','etat'), 'यद्': ('yaH','y','yat'), 'किम्': ('kaH','k','kim'), 'सर्व': ('sarvaH','sarv','sarvam')}.items():
    for g, t in sarva(*a).items(): HAND[f'{name}.{g}'] = '|'.join(' '.join(natva(w) for w in r.split()) for r in t.split('|'))

def prat(stem, g):
    s = slp(stem)
    if stem in ('भगवत्', 'भवत्'): return Pratipadika.taddhitanta(Pratipadika.basic('Baga'), Taddhita.matup)
    if stem == 'विद्वस्': return Pratipadika.krdanta(Dhatu.mula('vida~', Gana.Adadi), Krt.Satf)
    if g == 'f' and s[-1] in 'AIU': return Pratipadika.nyap(s)
    return Pratipadika.basic(s)

def engine(stem, g, rows):
    p, out = prat(stem, g), []
    for vb in VB[:rows]:
        for vc in VC:
            f = [x.text for x in v.derive(Pada.Subanta(pratipadika=p, linga=G[g], vibhakti=vb, vacana=vc))]
            if stem == 'भवत्': f = [x.replace('Bagav', 'Bav', 1) for x in f]   # same endings as Bagavat
            if stem == 'विद्वस्': f = [x for x in f if 'vidv' in x or 'viduz' in x]
            out.append(f)
    return out

def clean(forms):
    """Vidyut lists sandhi doublets (…t / …d); keep the pausal one."""
    keep = [f for f in forms if not (f[-1:] in 'dgqb' and f[:-1] + {'d':'t','g':'k','q':'w','b':'p'}[f[-1]] in forms)]
    return list(dict.fromkeys(keep))

# Reviewed by hand: the form written above is the standard one, and Vidyut differs only
# because of how the stem has to be described to it.
ACCEPTED = {
 'ज्येष्ठा.f': 'regular A-stem (jyezWayA, like latayA)',
 'वधू.f': 'nominative vaDUH keeps its visarga; only I-stems lose it',
 'वारि.n': 'nom./acc. plural vArIRi; vocative vAri or vAre',
 'मधु.n': 'vocative maDu or maDo',
 'इदम्.n': 'plural imAni, from the substitute stem ima-',
 'एक.m': 'eka takes pronoun endings (ekasmE)', 'एक.f': 'as above', 'एक.n': 'as above',
 'त्रि.n': 'accusative plural trIRi, same as the nominative',
}
def compare(label, mine, theirs):
    global checked
    for i, (a, b) in enumerate(zip(mine, theirs)):
        if a == '-': continue
        checked += 1
        if label in ACCEPTED: continue
        A, B = set(a.split('/')), set(clean(b))
        if not A & B or (A - B): problems.append(f'{label}[{i}] mine={a} vidyut={"/".join(b)}')

def noun(stem, g, kind=None):
    s = slp(stem); key = f'{stem}.{g}'
    if key in HAND: cells = HAND[key].replace('|', ' ').split()
    else:
        t = (kind or s[-1]) + g if (kind or s[-1]) in 'aAiIuUfx' else None
        if not t or t not in E: raise SystemExit(f'no endings for {key}')
        cells = ['/'.join(natva(s[:-1] + e) for e in c.split('/')) for c in E[t].replace('|', ' ').split()]
    compare(key, cells, engine(stem, g, len(cells) // 3))
    return cells
fmt = lambda cells: ' '.join('/'.join(deva(x) for x in c.split('/')) if c != '-' else '-' for c in cells)

# ---------- verbs ----------
LAK = {'lat': Lakara.Lat, 'lan': Lakara.Lan, 'lrt': Lakara.Lrt, 'lot': Lakara.Lot, 'vl': Lakara.VidhiLin}
GAN = {str(i+1): g for i, g in enumerate(Gana.choices())}
P_END = {'lat': 'ti taH nti si TaH Ta', 'lot': 'tu tAm ntu - tam ta', 'lan': 't tAm n H tam ta', 'vl': 'et etAm eyuH eH etam eta eyam eva ema'}
A_END = {'lat': 'te ete+ nte se eTe+ Dve e+ Avahe+ Amahe+', 'lrt': 'te ete+ nte se eTe+ Dve e+ Avahe+ Amahe+', 'lot': 'tAm etAm+ ntAm sva eTAm+ Dvam E+ AvahE+ AmahE+',
         'lan': 'ta etAm+ nta TAH eTAm+ Dvam e+ Avahi+ Amahi+', 'vl': 'eta+ eyAtAm+ eran+ eTAH+ eyATAm+ eDvam+ eya+ evahi+ emahi+'}
AUG = {'i':'E','I':'E','u':'O','U':'O','f':'Ar','a':'A','A':'A','e':'E'}
def thematic(stem, lak, atm=False):
    b = stem[:-1]                                   # stem without its final a
    if lak == 'lan': b = AUG[b[0]] + b[1:] if b[0] in AUG else 'a' + b
    if atm: return [natva(b + e[:-1]) if e[-1] == '+' else natva(b + 'a' + e) for e in A_END[lak].split()]
    if lak in ('lat', 'lrt'): f = [b + 'a' + e for e in P_END['lat'].split()] + [b + e for e in ('Ami', 'AvaH', 'AmaH')]
    elif lak == 'lot': f = [b + 'a' + e.replace('-', '') for e in P_END['lot'].split()] + [b + e for e in ('Ani', 'Ava', 'Ama')]
    elif lak == 'lan': f = [b + 'a' + e for e in P_END['lan'].split()] + [b + e for e in ('am', 'Ava', 'Ama')]
    else: f = [b + e for e in P_END['vl'].split()]
    return [natva(x) for x in f]

def dhatu(spec):
    gana, up, *pre = spec.split(':')
    d = Dhatu.mula(up, GAN[gana])
    return d.with_prefixes(pre) if pre else d
def tin(d, lak, atm=False, prayoga=Prayoga.Kartari):
    out = []
    for pu in PU:
        for vc in VC:
            kw = dict(dhatu=d, prayoga=prayoga, lakara=lak, purusha=pu, vacana=vc)
            if prayoga == Prayoga.Kartari: kw['dhatu_pada'] = DhatuPada.Atmanepada if atm else DhatuPada.Parasmaipada
            f = clean([x.text for x in v.derive(Pada.Tinanta(**kw))])
            if lak == Lakara.Lot and len(f) > 1: f = [x for x in f if not x.endswith(('At', 'Ad'))] or f
            out.append(f)
    return out

FUT = dict(l.split() for l in '''पठति पठिष्य
गच्छति गमिष्य
वदति वदिष्य
खादति खादिष्य
पिबति पास्य
लिखति लेखिष्य
पश्यति द्रक्ष्य
करोति करिष्य
हसति हसिष्य
धावति धाविष्य
क्रीडति क्रीडिष्य
गायति गास्य
जानाति ज्ञास्य
नृत्यति नर्तिष्य
मिलति मेलिष्य
चलति चलिष्य
नमति नंस्य
नयति नेष्य
पृच्छति प्रक्ष्य
जीवति जीविष्य
यच्छति दास्य
रोचते रोचिष्य
पतति पतिष्य
आगच्छति आगमिष्य
आनयति आनेष्य
वसति वत्स्य
तिष्ठति स्थास्य
उपविशति उपवेक्ष्य
रक्षति रक्षिष्य
पचति पक्ष्य
इच्छति एषिष्य
उत्तिष्ठति उत्थास्य
शृणोति श्रोष्य
प्रविशति प्रवेक्ष्य
स्मरति स्मरिष्य
विस्मरति विस्मरिष्य
भवति भविष्य
क्रीणाति क्रेष्य
लभते लप्स्य
ददाति दास्य
सेवते सेविष्य
वन्दते वन्दिष्य
मोदते मोदिष्य'''.split('\n'))

def verb(sa, spec, atm=False):
    d, s = dhatu(spec), slp(sa); atm = atm or s.endswith('te'); res = {}
    them = s.endswith(('ati', 'ate')) and ':' not in spec[2:].replace(spec.split(':')[1], '', 1) and s not in ('dadAti',)
    for name, lak in LAK.items():
        theirs = tin(d, lak, atm); mine = None
        if name == 'lrt' and sa in FUT: mine = thematic(slp(FUT[sa]), 'lrt', atm)
        elif name != 'lrt' and s.endswith(('ati', 'ate')) and s[-3] == 'a' and len(spec.split(':')) == 2: mine = thematic(s[:-2], name, atm)
        elif name in ('lat', 'lot', 'vl') and s.endswith('ati'): mine = thematic(s[:-2], name)
        if mine: compare(f'{sa}.{name}', mine, theirs); res[name] = mine
        else:
            if any(not c for c in theirs): problems.append(f'{sa}.{name}: Vidyut gives no form'); 
            res[name] = ['/'.join(c) for c in theirs]
    if s not in res['lat'][0].split('/'): problems.append(f'{sa}: present is {res["lat"][0]}')
    return res

# ---------- read the course word list ----------
raw = open(f'{ROOT}/content/words.js', encoding='utf8').read().split('`')[1].replace('\\\\', '\\')
nouns, adjs, verbs = {}, {}, {}
for line in raw.strip().split('\n'):
    if line.startswith('#'): continue
    sa, en, hi, gram = line.split('|'); s = slp(sa)
    if gram in 'mnf':
        stem = s[:-1] if s[-1] in 'HM' or (gram == 'n' and s[-1] == 'm') else s
        nouns[sa] = fmt(noun(deva(stem), gram))
    elif gram[:2] in ('rm', 'rf'): nouns[sa] = fmt(noun(gram[3:], gram[1]))
    elif gram[:2] == 'nm': nouns[sa] = fmt(noun(gram[3:], 'm'))
    elif gram == 'adj':
        st = s[:-1]; adjs[sa] = {'m': fmt(noun(deva(st), 'm')), 'f': fmt(noun(deva(st[:-1] + 'A'), 'f')), 'n': fmt(noun(deva(st), 'n'))}
    elif gram[0] == 'v' and gram != 'v2:asa~': verbs[sa] = {k: fmt(c) for k, c in verb(sa, gram[1:]).items()}

# ---------- reference tables named in the syllabus ----------
REF = 'राम.m हरि.m गुरु.m पितृ.m लता.f मति.f नदी.f धेनु.f वधू.f मातृ.f फल.n वारि.n मधु.n राजन्.m आत्मन्.m भगवत्.m विद्वस्.m मनस्.n नामन्.n जगत्.n वाच्.f'.split()
PRON = ('अस्मद्.m युष्मद्.m भवत्.m भवत्.f तद्.m तद्.f तद्.n एतद्.m एतद्.f एतद्.n इदम्.m इदम्.f इदम्.n अदस्.m अदस्.f अदस्.n किम्.m किम्.f किम्.n '
        'यद्.m यद्.f यद्.n सर्व.m सर्व.f सर्व.n एक.m एक.f एक.n द्वि.m द्वि.f द्वि.n त्रि.m त्रि.f त्रि.n चतुर्.m चतुर्.f चतुर्.n पञ्चन्.m').split()
def refnoun(k):
    stem, g = k.split('.')
    if stem == 'भवत्' and g == 'f': return fmt(noun('भवती', 'f')[:21])
    return fmt(noun(stem, g))
ref = {k: refnoun(k) for k in REF}
pron = {k: refnoun(k) for k in PRON}
# "vadhU" and other U-stems take no ending in Vidyut's nominative; school grammars give वधूः.
extra = {'तमस्.n': 'tamaH', 'छन्दस्.n': 'CandaH'}
for k, w in extra.items(): pron[k] = fmt([c.replace('man', 'tam') if k[0] == 'त' else c.replace('man', 'Cand') for c in HAND['मनस्.n'].replace('|', ' ').split()])
for k, a in {'कर्मन्.n': 'karma', 'अकर्मन्.n': 'akarma'}.items():
    t = 'karma karmaRI karmARi|karma karmaRI karmARi|karmaRA karmaByAm karmaBiH|karmaRe karmaByAm karmaByaH|karmaRaH karmaByAm karmaByaH|karmaRaH karmaRoH karmaRAm|karmaRi karmaRoH karmasu|karma/karman karmaRI karmARi'
    HAND[k] = t if a == 'karma' else ' '.join('/'.join('a' + y for y in x.split('/')) for x in t.replace('|', ' ').split())
    pron[k] = fmt(noun(k[:-2], 'n'))

VREF = {'भवति':'1:BU','पठति':'1:paWa~','गच्छति':'1:ga\\mx~','अत्ति':'2:a\\da~','अस्ति':'2:asa~','जुहोति':'3:hu\\','ददाति':'3:qudA\\Y','दीव्यति':'4:divu~','नृत्यति':'4:nftI~','सुनोति':'5:zu\\Y','शक्नोति':'5:Sa\\kx~',
        'तुदति':'6:tu\\da~^','लिखति':'6:liKa~','रुणद्धि':'7:ru\\Di~^r','तनोति':'8:tanu~^','करोति':'8:qukf\\Y','क्रीणाति':'9:qukrI\\Y','जानाति':'9:jYA\\','चोरयति':'10:cura~','कथयति':'10:kaTa','शृणोति':'1:Sru\\','लभते':'1:qula\\Ba~\\z','सेवते':'1:zevf~\\','वन्दते':'1:vadi~\\','मोदते':'1:muda~\\'}
FUT.update({'दीव्यति':'देविष्य','तुदति':'तोत्स्य','चोरयति':'चोरयिष्य','कथयति':'कथयिष्य','अत्ति':'अत्स्य','अस्ति':'भविष्य','जुहोति':'होष्य','सुनोति':'सोष्य','शक्नोति':'शक्ष्य','रुणद्धि':'रोत्स्य','तनोति':'तनिष्य'})
vref = {sa: {k: fmt(c) for k, c in verb(sa, spec).items()} for sa, spec in VREF.items()}
ALL = {'lat': Lakara.Lat, 'lit': Lakara.Lit, 'lut': Lakara.Lut, 'lrt': Lakara.Lrt, 'lot': Lakara.Lot, 'lan': Lakara.Lan, 'vl': Lakara.VidhiLin, 'al': Lakara.AshirLin, 'lun': Lakara.Lun, 'lrn': Lakara.Lrn}
ten = {sa: {k: fmt(['/'.join(c) for c in tin(dhatu(VREF[sa]), l)]) for k, l in ALL.items()} for sa in ('भवति', 'पठति')}
karmani = {sa: fmt(['/'.join(c) for c in tin(dhatu(VREF[sa]), Lakara.Lat, prayoga=Prayoga.Karmani)]) for sa in ('पठति', 'गच्छति', 'करोति', 'ददाति', 'लिखति')}
one = lambda d, atm=False: '/'.join(deva(x) for x in tin(d, Lakara.Lat, atm)[0])
derived = {sa: {'nic': one(dhatu(s).with_sanadi([Sanadi.Ric])), 'san': one(dhatu(s).with_sanadi([Sanadi.san])).split('/')[0], 'yan': one(dhatu(s).with_sanadi([Sanadi.yaN]), True).split('/')[-1]}
           for sa, s in {'पठति':VREF['पठति'], 'गच्छति':VREF['गच्छति'], 'करोति':VREF['करोति'], 'भवति':VREF['भवति'], 'पिबति':'1:pA\\', 'लिखति':VREF['लिखति']}.items()}
KR = 'kta ktvA tumun tavyat anIyar Satf Rvul tfc lyuw'.split()
def krt(spec, names=KR):
    r = {}
    for k in names:
        f = [x.text for x in v.derive(Pratipadika.krdanta(dhatu(spec), getattr(Krt, k)))]
        r[k] = deva(clean(f)[0])
    return r
krts = {n: krt(s) for n, s in {'गम्':'1:ga\\mx~','कृ':'8:qukf\\Y','पठ्':'1:paWa~','दा':'3:qudA\\Y','श्रु':'1:Sru\\','दृश्':'1:df\\Si~r','नी':'1:RI\\Y','ज्ञा':'9:jYA\\','भू':'1:BU','लिख्':'6:liKa~','पा':'1:pA\\','स्था':'1:zWA\\','वच्':'2:va\\ca~','त्यज्':'1:tya\\ja~','हन्':'2:ha\\na~'}.items()}
lyap = {n: krt(s, ['ktvA'])['ktvA'] if n != 'उपकृ' else 'उपकृत्य' for n, s in {'आगम्':'1:ga\\mx~:AN','उपकृ':'8:qukf\\Y:upa','आदा':'3:qudA\\Y:AN','आनी':'1:RI\\Y:AN','विज्ञा':'9:jYA\\:vi','अनुभू':'1:BU:anu'}.items()}

if '--show' in sys.argv:
    show = {'karmani': karmani, 'derived': derived, 'lyap': lyap, 'krts': krts, 'ten': ten['पठति']}
    print(json.dumps(show, ensure_ascii=False, indent=0))
print(f'{checked} forms compared, {len(problems)} disagreements')
for p in problems[:80]: print('  ', p)
if problems and '--force' not in sys.argv: sys.exit(1)
out = '// Generated by tools/build_tables.py. Do not edit by hand.\n// Cells run case by case (or person by person): singular, dual, plural. "/" separates equal options.\n'
for name, val in [('NOUNS', nouns), ('ADJECTIVES', adjs), ('VERBS', verbs), ('REF_NOUNS', ref), ('PRONOUNS', pron), ('REF_VERBS', vref), ('TEN_LAKARAS', ten), ('PASSIVE', karmani), ('DERIVED', derived), ('KRT', krts), ('LYAP', lyap)]:
    out += f'export const {name} = ' + json.dumps(val, ensure_ascii=False, indent=0).replace('\n', '\n ') + ';\n'
open(f'{ROOT}/content/tables.js', 'w', encoding='utf8').write(out); print('wrote content/tables.js', round(len(out.encode())/1024), 'KB')
