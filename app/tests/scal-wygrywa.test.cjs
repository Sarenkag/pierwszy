// Synchronizacja (moduly/synchronizacja): serce scalania – kto wygrywa konflikt i co wraca do urządzenia (zadanie zab02, Grzegorz 15/12/2026).
// WPIS = { h: odcisk, t: czas zmiany w ms (1 = sprzed pierwszej synchronizacji), n: długość, u: 1 = usunięty }; zdalny wpis może mieć też w (zakodowana wartość).
const test = require('node:test');
const assert = require('node:assert');
const S = require('../../moduly/synchronizacja/synchronizacja.js');

const wp = (h, t, n, u) => Object.assign({ h: h, t: t, n: n }, u ? { u: 1 } : {});
const zd = (r, p) => ({ v: 1, r: r || {}, p: p || {} });

test('wygrywa: brak b to wygrana, brak a to przegrana', () => {
  const a = wp('h1', 5, 2);
  assert.strictEqual(S.wygrywa(a, null), true, 'nic z Dysku – wygrywa');
  assert.strictEqual(S.wygrywa(a, undefined), true);
  assert.strictEqual(S.wygrywa(null, a), false, 'nic tego urządzenia – przegrywa');
  assert.strictEqual(S.wygrywa(undefined, a), false);
});

test('wygrywa: rożne t – nowsze wygrywa', () => {
  const stare = wp('h1', 1, 2), nowe = wp('h2', 9, 2);
  assert.strictEqual(S.wygrywa(nowe, stare), true);
  assert.strictEqual(S.wygrywa(stare, nowe), false);
});

test('wygrywa: równe t – dłuższe wygrywa, usunięcie jest krótsze niż każde zachowane', () => {
  const krotki = wp('h1', 1, 2), dlug = wp('h2', 1, 5), usuniety = wp('', 1, 0, true);
  assert.strictEqual(S.wygrywa(dlug, krotki), true, 'pełniejsza wersja');
  assert.strictEqual(S.wygrywa(krotki, dlug), false);
  assert.strictEqual(S.wygrywa(krotki, usuniety), true, 'zachowany bije znacznik usunięcia');
  assert.strictEqual(S.wygrywa(usuniety, krotki), false);
});

test('wygrywa: równe t i długość – wyższe h wygrywa, zamiana odwraca wynik', () => {
  const nizsze = wp('aaa', 1, 3), wyzsze = wp('bbb', 1, 3);
  assert.strictEqual(S.wygrywa(wyzsze, nizsze), true, 'oba urządzenia wybiorą ten sam wygranego');
  assert.strictEqual(S.wygrywa(nizsze, wyzsze), false);
});

test('scal: klucz tylko na Dysku idzie do doLokalnie ze swoim w', () => {
  const wynik = S.scal({}, {}, zd({ a: { h: 'h1', t: 5, n: 3, w: 'W1' } }));
  assert.deepStrictEqual(wynik.doLokalnie, { a: 'W1' });
  assert.deepStrictEqual(wynik.przyjmij, {});
  assert.deepStrictEqual(wynik.zdalny.r, { a: { h: 'h1', t: 5, n: 3, w: 'W1' } });
  assert.strictEqual(wynik.zmienZdalny, false);
});

test('scal: klucz tylko na tym urządzeniu leci w zdalnym dokumencie z w z lok', () => {
  const wynik = S.scal({ a: wp('h1', 7, 2) }, { a: 'L1' }, zd({}));
  assert.deepStrictEqual(wynik.zdalny.r, { a: { h: 'h1', t: 7, n: 2, w: 'L1' } });
  assert.deepStrictEqual(wynik.doLokalnie, {});
  assert.strictEqual(wynik.zmienZdalny, true);
});

test('scal: nowsza zmiana zdalna wygrywa w doLokalnie', () => {
  const wynik = S.scal({ a: wp('h1', 5, 2) }, { a: 'L1' }, zd({ a: { h: 'h2', t: 9, n: 2, w: 'R1' } }));
  assert.deepStrictEqual(wynik.doLokalnie, { a: 'R1' });
  assert.deepStrictEqual(wynik.zdalny.r, { a: { h: 'h2', t: 9, n: 2, w: 'R1' } });
  assert.strictEqual(wynik.zmienZdalny, false);
});

test('scal: nowsza zmiana lokalna leci do zdalnego dokumentu', () => {
  const wynik = S.scal({ a: wp('h1', 9, 2) }, { a: 'L1' }, zd({ a: { h: 'h2', t: 5, n: 2, w: 'R1' } }));
  assert.deepStrictEqual(wynik.zdalny.r, { a: { h: 'h1', t: 9, n: 2, w: 'L1' } });
  assert.deepStrictEqual(wynik.doLokalnie, {});
  assert.strictEqual(wynik.zmienZdalny, true);
});

test('scal: nowsze zdalne usunięcie zachowanego rekordu daje null w doLokalnie', () => {
  const wynik = S.scal({ a: wp('h1', 5, 2) }, { a: 'L1' }, zd({ a: { h: '', t: 9, n: 0, u: 1 } }));
  assert.deepStrictEqual(wynik.doLokalnie, { a: null });
  assert.deepStrictEqual(wynik.zdalny.r, { a: { h: '', t: 9, n: 0, u: 1 } });
  assert.strictEqual(wynik.zmienZdalny, false);
});

test('scal: starsze zdalne usunięcie nie kasuje nowszego rekordu lokalnego', () => {
  const wynik = S.scal({ a: wp('h1', 9, 2) }, { a: 'L1' }, zd({ a: { h: '', t: 5, n: 0, u: 1 } }));
  assert.strictEqual(wynik.doLokalnie.a, undefined, 'usunięcie nie dociera do tego urządzenia');
  assert.deepStrictEqual(wynik.zdalny.r, { a: { h: 'h1', t: 9, n: 2, w: 'L1' } });
  assert.strictEqual(wynik.zmienZdalny, true);
});

test('scal: ta sama treść w różnym czasie – obie strony biorą późniejszy czas', () => {
  const lokalneNowsze = S.scal({ a: wp('h1', 9, 2) }, { a: 'L1' }, zd({ a: wp('h1', 5, 2) }));
  assert.deepStrictEqual(lokalneNowsze.zdalny.r, { a: { h: 'h1', t: 9, n: 2 } }, 'czas lokalny pisze się w zdalnym wpisie');
  assert.deepStrictEqual(lokalneNowsze.przyjmij, {});
  assert.strictEqual(lokalneNowsze.zmienZdalny, true);

  const zdalneNowsze = S.scal({ a: wp('h1', 5, 2) }, { a: 'L1' }, zd({ a: wp('h1', 9, 2) }));
  assert.deepStrictEqual(zdalneNowsze.przyjmij, { a: { h: 'h1', t: 9, n: 2 } }, 'przyjmij dostaje późniejszy czas');
  assert.deepStrictEqual(zdalneNowsze.zdalny.r, { a: { h: 'h1', t: 9, n: 2 } });
  assert.strictEqual(zdalneNowsze.zmienZdalny, false, 'zdalny wpis już ma ten czas');
});

test('scal: część p zdalnego dokumentu zostaje w zdalny.p', () => {
  const wynik = S.scal({}, {}, zd({}, { pole: { stan: 1 } }));
  assert.deepStrictEqual(wynik.zdalny.p, { pole: { stan: 1 } });
  assert.deepStrictEqual(wynik.zdalny.r, {});
  assert.strictEqual(wynik.zdalny.v, 1);
});