// ps01 (przegląd 07/12/2026, pkt 7): scalanie po polach – ten sam rekord zmieniony na dwóch urządzeniach
// (czysta funkcja scalPola; woła ją dopiero ps02).
const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('../../moduly/narzedzia/narzedzia.js');
const S = require('../../moduly/synchronizacja/synchronizacja.js');

test('pole zmienione tylko po jednej stronie bierze tę zmianę', () => {
  const out = S.scalPola({ a: '', b: '' }, { a: 'yes', b: '' }, { a: '', b: 'no' }, false);
  assert.deepStrictEqual(out, { a: 'yes', b: 'no' });
});

test('to samo pole zmienione po obu stronach – nowsza zmiana (lWygrywa)', () => {
  assert.deepStrictEqual(S.scalPola({ p: 'old' }, { p: 'here' }, { p: 'there' }, false), { p: 'there' });
  assert.deepStrictEqual(S.scalPola({ p: 'old' }, { p: 'here' }, { p: 'there' }, true), { p: 'here' });
});

test('zdjęcia po zid – zmianę z każdej strony zachowuje', () => {
  const out = S.scalPola(
    { photos: [{ zid: 'a', tap: 1 }, { zid: 'b', tap: 2 }] },
    { photos: [{ zid: 'b', tap: 2 }, { zid: 'c', tap: 3 }] },
    { photos: [{ zid: 'a', tap: 5 }, { zid: 'b', tap: 2 }] },
    false
  );
  const photos = out.photos;
  assert.strictEqual(photos.filter(function (x) { return x.zid === 'b'; })[0].tap, 2, 'zdjęcie b bez zmian po obu stronach');
  assert.ok(photos.some(function (x) { return x.zid === 'c'; }), 'nowe zdjęcie c po stronie l jest');
  photos.filter(function (x) { return x.zid === 'a'; }).forEach(function (x) { assert.strictEqual(x.tap, 5, 'zmiana a po stronie r wygrywa'); });
});

test('pytania po questionId – kolejność przestawiona tylko po l i pole zmienione po r', () => {
  const A = { questionId: 'a', default: 'pass' }, B = { questionId: 'b', default: 'pass' };
  const out = S.scalPola(
    { items: [A, B] },
    { items: [B, A] },
    { items: [{ questionId: 'a', default: 'fail' }, B] },
    false
  );
  assert.deepStrictEqual(out.items.map(function (x) { return x.questionId; }), ['b', 'a'], 'kolejność po stronie l (przestawiona tylko u niej)');
  assert.strictEqual(out.items.filter(function (x) { return x.questionId === 'a'; })[0].default, 'fail', 'zmiana pola a po stronie r');
});

test('wspólne pole shiftId nie jest tożsamością', () => {
  const h0 = { shiftId: 's', tekst: 'razem' }, h1 = { shiftId: 's', tekst: 'tutaj' }, h2 = { shiftId: 's', tekst: 'tam' };
  const out = S.scalPola({ history: [h0] }, { history: [h0, h1] }, { history: [h0, h2] }, false);
  assert.deepStrictEqual(out.history[0], h0);
});