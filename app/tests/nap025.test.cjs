// nap025: test poprawek z audytu w app/www/reactive-vantify.js – nazwa bez pola nie rwie zamykania, brak listy id zdjęć to „nie wiadomo”, moduł narzędzi czytany przy użyciu
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const PLIK = require.resolve('../www/reactive-vantify.js');
const zaladuj = w => { delete require.cache[PLIK]; global.window = w; require(PLIK); return w.OESTReactiveVantify; };
const ekran = () => ({ addEventListener: () => {}, dispatchEvent: () => {} });
/* telefon Vantify: wzory i jedna kolejka zapytań; akcje dobiera się po op */
function srodkowisko(akcje) {
  return Object.assign(ekran(), { OESTNarzedzia: { esc: t => String(t) }, Capacitor: { isNativePlatform: () => true, registerPlugin: () => ({ wzory: async () => ({}) }) },
    OESTVantifyAkcje: { run: async o => akcje(o) }, OESTPrzycisk: { ask: async () => true }, OESTVoice: { base64: async () => 'AAA' } });
}
const karta = (w, draft, napisy) => ({ draft, L: pl => pl, message: t => napisy.push(t), persist: async () => {}, render: () => {} });

test('moduł wczytuje się bez modułu narzędzi: przyciski i stan zostają', () => {
  const w = ekran();
  const V = zaladuj(w);
  assert.ok(V && typeof V.przyciski === 'function');
  assert.equal(V.state({}), 'none');
});

test('zlecenie bez nazwy w Vantify nie rwie zamykania: karta mówi o innej nazwie, jak fresh()', async () => {
  const w = srodkowisko(() => ({ status: 'ok', jobs: [{ id: 5, status: 'commenced' }] })), V = zaladuj(w), napisy = [];
  await V.close(karta(w, { vantify: { id: 5, status: 'commenced', summary: 'Kitchen leak' }, afterMediaIds: ['m1'], endNote: 'gotowe' }, napisy));
  assert.match(napisy.join(' | '), /zlecenie ma inną nazwę/);
});

test('ta sama nazwa w Vantify: zamykanie idzie dalej po Job Sheet', async () => {
  const w = srodkowisko(() => ({ status: 'ok', jobs: [{ id: 5, status: 'commenced', summary: 'Kitchen leak' }] })), V = zaladuj(w), napisy = [];
  await V.close(Object.assign(karta(w, { vantify: { id: 5, status: 'commenced', summary: 'Kitchen leak' }, afterMediaIds: ['m1'], endNote: 'gotowe' }, napisy),
    { jobSheet: async () => ({ date: new Date('2026-12-15'), start: new Date('2026-12-14'), pdf: new Uint8Array(), name: 'job-sheet.pdf', title: 'Job Sheet' }) }));
  assert.doesNotMatch(napisy.join(' | '), /zlecenie ma inną nazwę/);
  assert.match(napisy.join(' | '), /Job Sheet/);
});

test('brak listy id zdjęć na karcie to nie wiadomo, nie „zdjęcia już ich nie ma”', async () => {
  const w = srodkowisko(() => ({ status: 'ok', jobs: [{ id: 7, status: 'commenced', seenHrefs: [] }] })), V = zaladuj(w), napisy = [];
  await V.check(Object.assign(karta(w, { vantify: { id: 7, photos: { hrefs: ['h1', 'h2'], seen: [] } } }, napisy), { photos: async () => [{ id: 'p1' }] }));
  assert.match(napisy.join(' | '), /nie mam listy zdjęć/i);
  assert.doesNotMatch(napisy.join(' | '), /nie ma już na karcie/);
});

test('lista id zdjęć jest: dosyłanie idzie bez zmian', async () => {
  const w = srodkowisko(o => o.op === 'attach' ? { status: 'ok', sent: ['h1', 'h2'], seenHrefs: ['h1', 'h2'] } : { status: 'ok', jobs: [{ id: 7, status: 'commenced', seenHrefs: [] }] }), V = zaladuj(w), napisy = [];
  await V.check(Object.assign(karta(w, { vantify: { id: 7, photos: { hrefs: ['h1', 'h2'], seen: [], ids: ['p1', 'p2'] } } }, napisy), { photos: async () => [{ id: 'p1' }, { id: 'p2' }] }));
  assert.match(napisy.join(' | '), /Wszystkie zdjęcia przed i po są przy zleceniu/);
});