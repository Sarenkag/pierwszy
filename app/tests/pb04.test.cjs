// pb04: chips Wi-Fi, dysku i folderu zdjęć są przyciskami dla czytnika ekranu i klawiatury (przegląd 07/12/2026, 3.11).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const liniaStanu = fs.readFileSync(
  path.join(__dirname, '..', '..', 'moduly', 'szkielet', 'src', 'czesci', 'LiniaStanu.vue'),
  'utf8'
);

function countOf(needle) {
  let count = 0;
  let index = liniaStanu.indexOf(needle);
  while (index !== -1) {
    count++;
    index = liniaStanu.indexOf(needle, index + needle.length);
  }
  return count;
}

test('pb04: oba Lampka i chip folderu zdjęć mają role="button", tabindex="0" i klawisz Enter', () => {
  assert.equal(countOf('role="button"'), 3, 'role="button" musi pojawić się trzy razy');
  assert.equal(countOf('tabindex="0"'), 3, 'tabindex="0" musi pojawić się trzy razy');
  assert.equal(countOf('@keydown.enter'), 3, '@keydown.enter musi pojawić się trzy razy');
});
