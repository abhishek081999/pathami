import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { APP } from '../js/config.js';

const root = new URL('../', import.meta.url).pathname.replaceAll('%20', ' ');
const read = f => readFileSync(root + f, 'utf8');
const walk = d => readdirSync(root + d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const shipped = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'content', 'fonts', 'icons'].flatMap(walk)].filter(f => !/\.txt$|\/\./.test(f));

test('the offline worker lists every file of the app, and nothing that is missing', () => {
  const list = [...read('sw.js').match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  assert.deepEqual(shipped.filter(f => !list.includes(f)), [], 'add these to FILES in sw.js');
  assert.deepEqual(list.filter(f => f !== './' && !existsSync(root + f)), [], 'these are listed but do not exist');
});
test('every path is relative, so the app works in a subfolder', () => {
  for (const f of shipped.filter(f => /\.(html|css|js|webmanifest)$/.test(f))) {
    assert.doesNotMatch(read(f), /(?:href|src)="\/|url\(\/|from '\/|fetch\('\/|https?:\/\/(?!www\.w3\.org)/, f);
  }
});
test('every import points at a file and a name that exist', async () => {
  for (const f of shipped.filter(f => /^(js|content)\/.*\.js$/.test(f))) for (const m of read(f).matchAll(/(?:import|export)\s*([^;'"]*?)\s*from '(\.[^']+)'/g)) {
    const url = new URL(m[2], 'file://' + encodeURI(root + f)); assert.ok(existsSync(decodeURI(url.pathname)), `${f}: ${m[2]}`);
    const src = readFileSync(decodeURI(url.pathname), 'utf8');
    for (const name of (m[1].match(/\{([^}]*)\}/)?.[1] ?? '').split(',').map(x => x.trim().split(' as ')[0]).filter(Boolean)) assert.match(src, new RegExp(`export (?:async )?(?:const|let|function|class)\\*? ${name}\\b|export \\{[^}]*\\b${name}\\b`), `${f}: ${name} from ${m[2]}`);
  }
});
test('text keys used by the screens all exist', async () => {
  const { STRINGS } = await import('../js/i18n.js'), used = new Set();
  for (const f of shipped.filter(f => /^js\/.*\.js$/.test(f))) for (const m of read(f).matchAll(/\bt\('([a-z_0-9]+)'/g)) used.add(m[1]);
  assert.deepEqual([...used].filter(k => !STRINGS[k]), []);
});
test('the name and storage key agree everywhere', () => {
  assert.ok(read('index.html').includes(`<title>${APP.sa}</title>`)); assert.ok(read('manifest.webmanifest').includes(APP.sa)); assert.ok(read('js/early.js').includes(APP.key));
});
test('recordings named in audio/index.json exist', () => { for (const f of Object.values(JSON.parse(read('audio/index.json')))) assert.ok(existsSync(root + 'audio/' + f), f); });
test('the app stays light', () => { const kb = shipped.reduce((a, f) => a + statSync(root + f).size, 0) / 1024; assert.ok(kb < 1950, `${Math.round(kb)} KB`); });
