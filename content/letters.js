// The sounds of Sanskrit, grouped by where the mouth makes them.
// [letter, hint for English speakers, hint for Hindi speakers]
export const VOWEL_ROWS = [
  ['अ','a in about','अब का अ'], ['आ','a in father','आम का आ'],
  ['इ','i in bit','इस का इ'], ['ई','ee in see','ईख का ई'],
  ['उ','u in put','उस का उ'], ['ऊ','oo in food','ऊन का ऊ'],
  ['ऋ','a rolled r used as a vowel; most people say ri or ru','जीभ मोड़कर बोला स्वर; आजकल प्रायः रि या रु'],
  ['ॠ','the same sound, held longer (rare)','वही स्वर, लम्बा (बहुत कम)'],
  ['ऌ','an l used as a vowel (very rare)','ल् जैसा स्वर (बहुत ही कम)'],
  ['ए','ay in day, always long','एक का ए, सदा दीर्घ'], ['ऐ','ai in aisle','अ + इ मिलाकर, अइ जैसा'],
  ['ओ','o in go, always long','ओस का ओ, सदा दीर्घ'], ['औ','ow in cow','अ + उ मिलाकर, अउ जैसा'],
];
export const SIGNS = [
  ['अं','ṃ (anusvara): a hum through the nose','अनुस्वार: नाक से निकली गूँज'],
  ['अः','ḥ (visarga): a soft h with an echo of the vowel before it','विसर्ग: हल्का ह, पिछले स्वर की गूँज के साथ'],
];
export const CONSONANT_ROWS = [
  { en: 'Throat', hi: 'कण्ठ्य (गला)', letters: [
    ['क','k in skip, no puff of air','कमल का क'], ['ख','k + h, with a puff of air','खग का ख'], ['ग','g in go','गज का ग'], ['घ','g + h together','घट का घ'], ['ङ','ng in sing','अङ्ग का ङ']] },
  { en: 'Palate', hi: 'तालव्य (तालु)', letters: [
    ['च','ch in chat, no puff of air','चन्द्र का च'], ['छ','ch + h, with a puff of air','छात्र का छ'], ['ज','j in jug','जल का ज'], ['झ','j + h together','झर का झ'], ['ञ','ny in canyon','पञ्च का ञ']] },
  { en: 'Roof of the mouth', hi: 'मूर्धन्य (मूर्धा)', letters: [
    ['ट','t with the tongue curled back','घट का ट'], ['ठ','the same, with a puff of air','पाठ का ठ'], ['ड','d with the tongue curled back','दण्ड का ड'], ['ढ','the same, with a puff of air','मूढ का ढ'], ['ण','n with the tongue curled back','गण का ण']] },
  { en: 'Teeth', hi: 'दन्त्य (दाँत)', letters: [
    ['त','t with the tongue on the teeth','तडाग का त'], ['थ','the same, with a puff of air','रथ का थ'], ['द','d with the tongue on the teeth','देव का द'], ['ध','the same, with a puff of air','धन का ध'], ['न','n in net','नदी का न']] },
  { en: 'Lips', hi: 'ओष्ठ्य (होंठ)', letters: [
    ['प','p in spin, no puff of air','पुत्र का प'], ['फ','p + h, never f','फल का फ (फ़ नहीं)'], ['ब','b in bed','बालक का ब'], ['भ','b + h together','भारत का भ'], ['म','m in man','माला का म']] },
  { en: 'Half vowels', hi: 'अन्तःस्थ', letters: [
    ['य','y in yes','यान का य'], ['र','r, lightly tapped','रथ का र'], ['ल','l in light','लता का ल'], ['व','between v and w','वन का व']] },
  { en: 'Hisses and h', hi: 'ऊष्म', letters: [
    ['श','sh in ship','शश का श'], ['ष','sh with the tongue curled back','वृक्ष, षट् का ष'], ['स','s in sun','सूर्य का स'], ['ह','h in hat','हंस का ह']] },
];
export const HINT = {};
for (const [l, en, hi] of [...VOWEL_ROWS, ...SIGNS, ...CONSONANT_ROWS.flatMap(r => r.letters)]) HINT[l] = { en, hi };
// Letters that sound alike on a phone speaker; never offered together in listening questions.
export const SOUND_ALIKE = ['अआ','इई','उऊ','ऋॠ','ऌल','एऐ','ओऔ','कखगघ','चछजझ','टठडढतथदध','पफबभ','शषस','ङञणनम','यव'].map(s => new Set(s));
