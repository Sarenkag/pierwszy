// Odzyskiwanie raportów z kopii (moduly/raporty/odtworz.js, zadanie bk05, Grzegorz 15/12/2026):
// wybór po okresie (od–do włącznie) i zaznaczonych rodzajach, raport bez daty osobno, paczki plików do 18 MB.
const test = require('node:test');
const assert = require('node:assert');
const O = require('../../moduly/raporty/odtworz.js');
const MB = 1048576;

const rep = (name, extra = {}) => Object.assign({ name, folder: ['Tower B', 'Taps/Shower Flushing'] }, extra);
const at = (y, m, d) => new Date(y, m - 1, d, 12, 0, 0).getTime(); // południe lokalne: dzień niezależny od strefy

test('rodzaj: Reactive z meta i z folderu, wszystko inne to PPM', () => {
  assert.strictEqual(O.rodzaj(rep('A', { meta: { type: 'reactive' } })), 'reactive');
  assert.strictEqual(O.rodzaj(rep('R', { folder: ['Reactive'] })), 'reactive');
  assert.strictEqual(O.rodzaj(rep('P', { meta: { type: 'pm' } })), 'ppm');
  assert.strictEqual(O.rodzaj({}), 'ppm');
});

test('wybierz: pierwszy i ostatni dzień zakresu włącznie, dzień poza zakresem i odznaczony rodzaj pominięte', () => {
  const lista = [rep('1', { at: at(2026, 11, 1) }), rep('2', { at: at(2026, 11, 8) }), rep('3', { at: at(2026, 11, 9) }),
    rep('R1', { folder: ['Reactive'], at: at(2026, 11, 5) }), rep('R2', { meta: { type: 'reactive' }, at: at(2026, 11, 5) })];
  const zakres = { od: '2026-11-01', do: '2026-11-08' };
  assert.deepStrictEqual(O.wybierz(lista, Object.assign({ reactive: false, ppm: true }, zakres)).wybrane.map(r => r.name), ['1', '2']);
  assert.deepStrictEqual(O.wybierz(lista, Object.assign({ reactive: true, ppm: false }, zakres)).wybrane.map(r => r.name), ['R1', 'R2']);
});

test('wybierz: raport bez daty wraca w bezDaty (apka nazwie go wprost)', () => {
  const w = O.wybierz([rep('bez', {}), rep('z', { at: at(2026, 11, 3) })], { od: '2026-11-01', do: '2026-11-08', reactive: true, ppm: true });
  assert.deepStrictEqual(w.bezDaty.map(r => r.name), ['bez']);
  assert.deepStrictEqual(w.wybrane.map(r => r.name), ['z']);
});

test('paczki: dokładnie max w jednej paczce, jedno bajt więcej dzieli na dwie', () => {
  const a = { name: 'a.docx', bytes: 10 }, b = { name: 'b.pdf', bytes: 10 };
  assert.deepStrictEqual(O.paczki([a, b], 20).paczki, [[a, b]]);
  assert.deepStrictEqual(O.paczki([a, b], 20).zaDuze, []);
  assert.deepStrictEqual(O.paczki([a, b], 19).paczki, [[a], [b]]);
});

test('paczki: plik sam większy od max dostaje swoją paczkę i trafia na listę zaDuze', () => {
  const a = { name: 'a.docx', bytes: 5 }, duzy = { name: 'duzy.pdf', bytes: 100 }, b = { name: 'b.pdf', bytes: 5 };
  const r = O.paczki([a, duzy, b], 20);
  assert.deepStrictEqual(r.paczki, [[a], [duzy], [b]]);
  assert.deepStrictEqual(r.zaDuze, [duzy]);
});

test('paczki: domyślny limit 18 MB (Gmail 25 MB minus tercja base64)', () => {
  const a = { name: 'a.docx', bytes: 10 * MB }, b = { name: 'b.pdf', bytes: 8 * MB };
  assert.deepStrictEqual(O.paczki([a, b]).paczki, [[a, b]]);
  assert.deepStrictEqual(O.paczki([{ name: 'c.pdf', bytes: 18 * MB + 1 }]).zaDuze.map(f => f.name), ['c.pdf']);
});