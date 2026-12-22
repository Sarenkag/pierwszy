const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const sciezka = path.join(__dirname, '..', '..', 'moduly', 'szkielet', 'src', 'czesci', 'PasekWysylki.vue');
const tresc = fs.readFileSync(sciezka, 'utf8');

function znacznikZawierajacy(wzorzec) {
  const i = tresc.indexOf(wzorzec);
  assert.ok(i !== -1, 'brak w pliku: ' + wzorzec);
  const start = tresc.lastIndexOf('<', i);
  const koniec = tresc.indexOf('>', i);
  assert.ok(start !== -1 && koniec !== -1 && start < i && koniec > i, 'nie znaleziono znacznika dla: ' + wzorzec);
  return tresc.slice(start, koniec + 1);
}

test('cały pasek #oest-pasek-wysylki nie ma role=status', () => {
  assert.ok(!/role="status"/.test(znacznikZawierajacy('id="oest-pasek-wysylki"')));
});

test('tekst stanu .oest-sbar-t ma role=status', () => {
  assert.ok(/role="status"/.test(znacznikZawierajacy('class="oest-sbar-t"')));
});

test('role="status" występuje dokładnie raz w pliku', () => {
  assert.equal((tresc.match(/role="status"/g) || []).length, 1);
});