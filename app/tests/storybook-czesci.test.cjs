// Każda wspólna część (moduly/szkielet/src/czesci/*.vue) ma swoją stronę w Storybooku (<Nazwa>.stories.js obok),
// a każda strona pokazuje istniejącą część. Decyzja Grzegorza 23/11/2026 (wariant A): nowa część = nowa strona.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', '..', 'moduly', 'szkielet', 'src', 'czesci');
const pliki = fs.readdirSync(dir);
const czesci = pliki.filter(f => f.endsWith('.vue')).map(f => f.slice(0, -4));
const strony = pliki.filter(f => f.endsWith('.stories.js')).map(f => f.slice(0, -'.stories.js'.length));

test('każda część ma stronę w Storybooku', () => {
  const brak = czesci.filter(c => !strony.includes(c));
  assert.deepStrictEqual(brak, [], 'brak strony <Nazwa>.stories.js dla: ' + brak.join(', '));
});

test('każda strona Storybooka pokazuje swoją część', () => {
  for (const s of strony) {
    assert.ok(czesci.includes(s), s + '.stories.js bez części ' + s + '.vue');
    const txt = fs.readFileSync(path.join(dir, s + '.stories.js'), 'utf8');
    assert.match(txt, new RegExp("import \\w+ from '\\./" + s + "\\.vue'"), s + '.stories.js nie importuje ' + s + '.vue');
    assert.match(txt, /export default \{[^]*component:/, s + '.stories.js bez „component” w export default');
  }
});
