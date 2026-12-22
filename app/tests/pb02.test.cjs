const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const mainPath = path.join(__dirname, '..', '..', 'moduly', 'szkielet', 'src', 'main.js');
const oknoPath = path.join(__dirname, '..', '..', 'moduly', 'szkielet', 'src', 'czesci', 'Okno.vue');
const main = fs.readFileSync(mainPath, 'utf8');
const okno = fs.readFileSync(oknoPath, 'utf8');

test('main.js ustawia aria-labelledby na id tytułu okienka', () => {
  assert.ok(main.includes("'aria-labelledby': idTytulu"), 'brak w main.js: \'aria-labelledby\': idTytulu');
  assert.ok(main.includes('++nrOkna'), 'brak w main.js: ++nrOkna');
});

test('Okno.vue przyjmuje idTytulu i nadaje je tytułom', () => {
  assert.ok(okno.includes('idTytulu: String'), 'brak w Okno.vue: idTytulu: String');
  assert.equal((okno.match(/:id="idTytulu"/g) || []).length, 3);
});

test(':id="idTytulu" jest na elemencie oest-okno-tytul', () => {
  const i = okno.indexOf('class="oest-okno-tytul"');
  assert.ok(i !== -1, 'brak w Okno.vue: oest-okno-tytul');
  const start = okno.lastIndexOf('<', i);
  const koniec = okno.indexOf('>', i);
  const znacznik = okno.slice(start, koniec + 1);
  assert.ok(znacznik.includes(':id="idTytulu"'), 'oest-okno-tytul nie ma :id="idTytulu": ' + znacznik);
});