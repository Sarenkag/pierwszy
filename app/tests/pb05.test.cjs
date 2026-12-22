// pb05: import Vantify i automatyczne odświeżanie biorą język z jednego miejsca: OESTBledy (przegląd 07/12/2026, 1.17).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function liniaLang(plik) {
  const tekst = fs.readFileSync(path.join(__dirname, '..', '..', 'app', 'www', plik), 'utf8');
  const linia = tekst.split('\n').find((wiersz) => wiersz.includes('function lang()'));
  assert.ok(linia, plik + ': musi zawierać function lang()');
  return linia;
}

test('pb05: lang() w vantify-auto.js czyta język z OESTBledy', () => {
  assert.ok(liniaLang('vantify-auto.js').includes('OESTBledy.lang()'), 'vantify-auto.js: lang() musi czytać OESTBledy.lang()');
});

test('pb05: lang() w vantify-import.js czyta język z OESTBledy', () => {
  assert.ok(liniaLang('vantify-import.js').includes('OESTBledy.lang()'), 'vantify-import.js: lang() musi czytać OESTBledy.lang()');
});