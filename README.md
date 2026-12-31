# पठामि (Paṭhāmi)

A calm app for learning Sanskrit from the first letter to the Gita, in English or Hindi. No login, no points, no ads. It works offline after the first visit.

हिन्दी या अंग्रेज़ी में संस्कृत सीखने का सरल ऐप: पहले अक्षर से गीता तक। न लॉगिन, न अंक, न विज्ञापन। पहली बार खुलने के बाद बिना इंटरनेट के भी चलता है।

## What is inside

- **Beginner course:** 6 stages, 44 lessons, about 350 words. People who already read Devanagari get 2 script lessons instead of 8.
- **Full syllabus:** 8 stages, 73 topics, from the vowels to Panini's sutras and the Vedic accents, with tables and quick checks.
- **Review:** words return after 1, 3, 7, 16, 35, 80 and 180 days.
- **Read:** 6 easy stories and conversations, 12 verses. Touch any word for its meaning.
- **Vishnu Sahasranama, complete:** the opening, nyasa, meditation verses, all 108 shlokas and the closing verses. All 1000 names are numbered, searchable and explained in English and Hindi. Learn it one shloka a day: hear a line and repeat it, cover the words step by step, then say it from memory when it comes back. A mala of 108 beads shows what you know by heart.
- **Maps:** 12 mind maps, from first words to the whole syllabus. Open and close branches, hear each word, cover the words to test yourself, or print one.
- **Diagrams:** where each sound is made in the mouth, the consonant grid, one-two-many, all the cases in one scene, times, a vowel joiner, and the nine rasas. They also appear inside the lessons and topics they explain.
- **Reference:** letters, noun and verb tables, a word list you can search in Sanskrit, roman, Hindi or English.

## Publish on GitHub Pages

1. Create a new repository on GitHub, for example `sanskrit`.
2. Upload everything **inside** this folder, so that `index.html` is at the top level of the repository.
3. In the repository open **Settings**, then **Pages**.
4. Under **Build and deployment** choose **Deploy from a branch**, then branch `main` and folder `/ (root)`. Save.
5. After a minute or two the app is at `https://YOUR-NAME.github.io/sanskrit/`.

There is nothing to build. Every path is relative, so any repository name works.

## Run it on your computer

Opening `index.html` directly does not work, because browsers block modules from local files. Start a small server in this folder and open http://localhost:8000:

```
python3 -m http.server
```

## Add your own recordings

The app speaks with a voice from the learner's device. A recording always wins over that voice.

1. Put the file in `audio/`, for example `audio/namaste.mp3`.
2. Name it in `audio/index.json`, with the Sanskrit exactly as the app shows it:

```json
{ "नमस्ते": "namaste.mp3", "अहं संस्कृतं पठामि": "aham-pathami.mp3" }
```

Full stops and question marks do not matter.

## Change things

| To change | Edit |
| --- | --- |
| The name | `js/config.js`, `index.html`, `manifest.webmanifest` |
| Lessons | `content/stage1.js` to `content/stage6.js` |
| Words | `content/words.js` |
| Syllabus topics | `content/topics/` |
| Stories and verses | `content/stories.js`, `content/verses.js` |
| The stotra: text, translations, other readings | `content/stotra.js` |
| The 1000 names and their meanings | `content/names.js` |
| Buttons and messages | `js/i18n.js` |
| Mind maps | `content/maps.js` |
| Pictures and paintings | `js/art.js` |
| Diagrams, and which page shows them | `js/figures.js` |
| Colours and type | `css/app.css` |

Write Sanskrit in Devanagari only; roman spelling is generated. In explanations put Sanskrit in braces: `{रामः} is a name.`

After any change run the tests. They need Node.js 22 or newer and nothing else:

```
npm test
```

They check that every lesson exists in both languages, that every question has one right answer, that every sentence uses only words already taught, that verses keep their metre, that the 1000 names rebuild the 108 shlokas exactly, and that `sw.js` lists every file.

`content/tables.js` is generated. To rebuild it, see the notes at the top of `tools/build_tables.py`.

## What has been checked, and what has not

- The noun and verb tables were compared with [Vidyut](https://github.com/ambuda-org/vidyut), an open-source Paninian grammar engine. The verb and case forms in the mind maps are tested against those tables. The few places where standard textbooks differ from it are listed with reasons in `tools/build_tables.py`.
- Sentences, translations and explanations have **not** been reviewed by a Sanskrit teacher. Please have one read them before you promote the app widely.
- The 108 shlokas of the Vishnu Sahasranama were compared by computer across three published texts: [Sanskrit Wikisource](https://sa.wikisource.org/), the [text on Swami Krishnananda's site](https://www.swami-krishnananda.org/vishnu/vishnu_1.html), and the Mahabharata chapter on Wikisource (Anushasana Parva 254). Names are numbered as Shankara counts them. Nine shlokas have a different reading in some books, and their pages show it. The opening, nyasa, meditation and closing verses were checked against **one** text only, the one on Wikisource. The meanings were written for this app and have **not** been reviewed by a teacher. The optional verses to Rama that some books add after the end are not included.
- Hindi device voices tend to drop the short a (पठति sounds like *paṭh-ti*), so the app prefers a Sanskrit, Kannada or Telugu voice when the device has one. Settings explains how to add one.

## Credits and licence

Pictures, maps and diagrams are drawn in code in this project; no outside images are used.

Fonts: [Tiro Devanagari Sanskrit](https://github.com/TiroTypeworks/Indigo) and [Mukta](https://github.com/EkType/Mukta), both under the SIL Open Font License; the licence texts are in `fonts/`.

No licence has been chosen for the code and lessons yet. Without one, others may read the repository but not reuse it. Add a `LICENSE` file if you want to allow reuse.
