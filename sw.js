// Keeps a copy of the app so it works without internet.
// Online, the newest files are always used; the copy steps in when the network is
// missing or slow. If you add a file to the app, add it here too (npm test checks).
const CACHE = 'pathami-3';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/answers.js', 'js/art.js', 'js/figures.js', 'js/mindmap.js', 'js/views/maps.js', 'js/views/stotra.js', 'content/maps.js', 'content/names.js', 'content/stotra.js', 'js/app.js', 'js/config.js', 'js/dom.js', 'js/early.js',
  'js/exercises.js', 'js/gloss.js', 'js/i18n.js', 'js/metre.js', 'js/morph.js', 'js/player.js', 'js/progress.js', 'js/speech.js', 'js/srs.js', 'js/stotra.js',
  'js/store.js', 'js/tables.js', 'js/trace.js', 'js/translit.js', 'js/views/home.js', 'js/views/lesson.js', 'js/views/read.js',
  'js/views/reference.js', 'js/views/review.js', 'js/views/settings.js', 'js/views/syllabus.js', 'js/views/welcome.js', 'content/course.js',
  'content/guide.js', 'content/letters.js', 'content/stage1.js', 'content/stage2.js', 'content/stage3.js', 'content/stage4.js', 'content/stage5.js',
  'content/stage6.js', 'content/stories.js', 'content/syllabus.js', 'content/tables.js', 'content/verses.js', 'content/words.js',
  'content/topics/t1.js', 'content/topics/t2.js', 'content/topics/t3.js', 'content/topics/t4.js', 'content/topics/t5.js', 'content/topics/t6.js',
  'content/topics/t7.js', 'content/topics/t8.js', 'fonts/mukta-400-devanagari.woff2', 'fonts/mukta-400-latin-ext.woff2',
  'fonts/mukta-400-latin.woff2', 'fonts/mukta-600-devanagari.woff2', 'fonts/mukta-600-latin-ext.woff2', 'fonts/mukta-600-latin.woff2',
  'fonts/tiro-devanagari.woff2', 'fonts/tiro-latin-ext.woff2', 'fonts/tiro-latin.woff2', 'icons/apple-touch-icon.png', 'icons/icon-192.png',
  'icons/icon-512.png', 'icons/icon.svg', 'audio/index.json',
];
const SLOW = 2500; // milliseconds to wait for the network before using the copy

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  try { // recordings are optional, so a missing one must not stop the install
    const clips = Object.values(await (await cache.match('audio/index.json')).json());
    await Promise.allSettled(clips.map(c => cache.add('audio/' + encodeURIComponent(c))));
  } catch { /* no recordings */ }
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('pathami-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(answer(e.request));
});

async function answer(req) {
  const cache = await caches.open(CACHE);
  const copy = await cache.match(req, { ignoreSearch: true }) ?? (req.mode === 'navigate' ? await cache.match('./') : undefined);
  if (copy && /\.woff2$/.test(req.url)) return copy; // fonts never change
  const live = fetch(req).then(async res => {
    if (res.status === 200 && !req.headers.has('range')) await cache.put(req, res.clone()).catch(() => {});
    return res;
  });
  if (!copy) return live;
  live.catch(() => {});
  const late = new Promise(done => setTimeout(done, SLOW, null));
  const res = await Promise.race([live.catch(() => null), late]);
  return res && res.status < 500 ? res : part(copy, req.headers.get('range'));
}

// Audio players ask for pieces of a file; cut the piece out of the saved copy.
async function part(copy, range) {
  const m = /bytes=(\d+)-(\d*)/.exec(range ?? '');
  if (!m) return copy;
  const all = await copy.arrayBuffer(), from = +m[1], to = m[2] ? Math.min(+m[2], all.byteLength - 1) : all.byteLength - 1;
  return new Response(all.slice(from, to + 1), { status: 206, headers: { 'Content-Type': copy.headers.get('Content-Type') ?? 'audio/mpeg', 'Content-Range': `bytes ${from}-${to}/${all.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
}
