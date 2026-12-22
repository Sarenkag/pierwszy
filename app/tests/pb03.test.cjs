const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const formUiPath = path.join(__dirname, '..', '..', 'inspekcje', 'form-ui.js');
const formularzPath = path.join(__dirname, '..', '..', 'moduly', 'szkielet', 'src', 'ekrany', 'inspekcja', 'Formularz.vue');
const formUi = fs.readFileSync(formUiPath, 'utf8');
const formularz = fs.readFileSync(formularzPath, 'utf8');

test('form-ui.js ma pokazMenu z aria-expanded na ⋮', () => {
  assert.ok(formUi.includes('function pokazMenu('), 'brak w form-ui.js: function pokazMenu(');
  assert.ok(formUi.includes('"aria-expanded"'), 'brak w form-ui.js: "aria-expanded"');
});

test('form-ui.js zapisuje menu.hidden tylko w pokazMenu', () => {
  const zapisy = formUi.split(/\r?\n/).filter((l) => /menu\.hidden\s*=/.test(l));
  assert.equal(zapisy.length, 1, 'oczekiwano jednego zapisu menu.hidden =, jest: ' + zapisy.length);
  assert.ok(zapisy[0].includes('function pokazMenu('), 'zapis menu.hidden = poza pokazMenu: ' + zapisy[0]);
});

test('form-ui.js przełącza checklistę i mówi stan czytnikowi', () => {
  assert.ok(formUi.includes('function ckPrzelacz()'), 'brak w form-ui.js: function ckPrzelacz()');
  assert.ok(/ckt\.addEventListener\("keydown"/.test(formUi), 'brak w form-ui.js: ckt.addEventListener("keydown"');
});

test('Formularz.vue daje tytuł checklisty rolą button i tabindex 0', () => {
  const i = formularz.indexOf('id="ckTitle"');
  assert.ok(i !== -1, 'brak w Formularz.vue: id="ckTitle"');
  const start = formularz.lastIndexOf('<', i);
  const koniec = formularz.indexOf('>', i);
  const znacznik = formularz.slice(start, koniec + 1);
  assert.ok(znacznik.includes('role="button"'), 'ckTitle nie ma role="button": ' + znacznik);
  assert.ok(znacznik.includes('tabindex="0"'), 'ckTitle nie ma tabindex="0": ' + znacznik);
});
