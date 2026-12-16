// Test pustego catch (Grzegorz 15/12/2026, docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md pkt 4): błąd zawsze dociera do człowieka.
// Wyjątek jedyny: komentarz „blad-ok” w tej samej linii. Przyszła zmiana, która potrzebuje cichego catch, dopisuje
// w tej linii „// blad-ok: powód” (tak samo jak „i18n-ok” w app/scripts/check-lang.js).
'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const DIRS = ['app/www', 'moduly', 'inspekcje'];
// app/www/moduly i app/www/inspekcje to kopie generowane przez app/scripts/copy-web.js; lib i node_modules to biblioteki
const SKIP = /^app\/www\/(moduly|inspekcje)(\/|$)|(^|\/)(lib|node_modules)(\/|$)|\.min\.js$/;

function files() {
  const out = [];
  function walk(d) {
    if (!fs.existsSync(path.join(ROOT, d))) return;
    for (const f of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const p = d + '/' + f.name;
      if (SKIP.test(p)) continue;
      if (f.isDirectory()) walk(p); else if (/\.(js|vue|html)$/.test(f.name)) out.push(p);
    }
  }
  DIRS.forEach(walk);
  return out;
}

// pusty catch w jednej linii: catch {} / catch (e) {} / .catch(function () {}) / .catch(() => {}) / .catch(() => null|undefined|0)
const PUSTY = [
  /catch\s*(\([^()]*\)\s*)?\{\s*\}/,
  /\.catch\s*\(\s*function\s*\([^()]*\)\s*\{\s*\}\s*\)/,
  /\.catch\s*\(\s*\([^()]*\)\s*=>\s*\{\s*\}\s*\)/,
  /\.catch\s*\(\s*\(\s*\)\s*=>\s*(?:null|undefined|0)\s*\)/,
];

function pusteCatche(file) {
  const out = [];
  fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').forEach((linia, i) => {
    if (/blad-ok/.test(linia)) return;
    if (PUSTY.some(re => re.test(linia))) out.push(file + ':' + (i + 1));
  });
  return out;
}

test('pusty catch bez komentarza blad-ok', () => {
  const bad = [];
  files().forEach(f => pusteCatche(f).forEach(p => bad.push(p)));
  assert.deepEqual(bad, [], 'Pusty catch bez „blad-ok: powód” w tej samej linii: ' + bad.join(', '));
});