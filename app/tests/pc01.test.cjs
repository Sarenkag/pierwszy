// pc01: Wstecz ze Zdjęć wraca tam, skąd się przyszło, a bez zapamiętanego ekranu – do Ustawień (Grzegorz 22/12/2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const mapa = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'moduly', 'ekrany', 'ekrany.json'), 'utf8'));
const main = fs.readFileSync(path.join(__dirname, '..', '..', 'moduly', 'szkielet', 'src', 'main.js'), 'utf8');

function cialoFunkcji(naglowek) {
  const start = main.indexOf(naglowek);
  assert.ok(start !== -1, 'main.js musi zawierać ' + naglowek);
  const koniec = main.indexOf('\n}', start);
  assert.ok(koniec !== -1, 'main.js: ' + naglowek + ' musi mieć ciało');
  return main.slice(start, koniec);
}

test('pc01: Zdjęcia w ekrany.json mają skad: true i rodzic: settings', () => {
  const zdjecia = mapa.ekrany.find((e) => e.id === 'zdjecia');
  assert.ok(zdjecia, 'ekrany.json musi zawierać ekran zdjecia');
  assert.equal(zdjecia.skad, true, 'zdjecia musi mieć skad: true');
  assert.equal(zdjecia.rodzic, 'settings', 'zdjecia musi mieć rodzic: settings');
});

test('pc01: routes map i rodzic(t) czytają skad z mapy', () => {
  assert.ok(main.includes('skad: !!e.skad'), 'main.js: meta w routes musi zawierać skad: !!e.skad');
  assert.ok(main.includes('const skadEkranu = {}'), 'main.js musi zawierać const skadEkranu = {}');
  assert.ok(cialoFunkcji('function rodzic(').includes('return skadEkranu['), 'rodzic(t) musi zwracać skadEkranu[czysta(t)]');
});

test('pc01: wykonaj zapamiętuje ekran, z którego przyszło, przed nadpisaniem stan.trasa', () => {
  const wykonaj = cialoFunkcji('function wykonaj(');
  const zapis = wykonaj.indexOf('skadEkranu[cel] = stan.trasa');
  assert.ok(zapis !== -1, 'wykonaj musi zapisywać skadEkranu[cel] = stan.trasa');
  const nowaTrasa = wykonaj.indexOf('stan.trasa = cel;');
  assert.ok(nowaTrasa !== -1, 'wykonaj musi ustawiać stan.trasa = cel;');
  assert.ok(zapis < nowaTrasa, 'zapis skad musi być przed stan.trasa = cel;');
});
