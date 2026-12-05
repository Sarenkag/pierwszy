// Synchronizacja telefon ↔ tablet (moduly/synchronizacja): bezpieczniki z decyzji Grzegorza 05/12/2026 –
// najmniej 30 s między synchronizacjami i najwyżej 50 MB ruchu (wysłane + pobrane) na dzień, licznik od zera o północy.
const test = require('node:test');
const assert = require('node:assert');
const S = require('../../moduly/synchronizacja/synchronizacja.js');

const MB = 1024 * 1024;

test('stałe bezpieczników: odstęp 30 s, limit 50 MB na dzień', () => {
  assert.strictEqual(S.ODSTEP, 30000);
  assert.strictEqual(S.LIMIT, 50 * MB);
});

test('odstęp 30 s: pierwsza synchronizacja od razu, następna dopiero po 30 s od startu poprzedniej', () => {
  assert.strictEqual(S.zaIle(0, 1000000), 0, 'jeszcze nie było synchronizacji – od razu');
  assert.strictEqual(S.zaIle(1000000, 1000000), 30000, 'tuż po starcie poprzedniej – pełne 30 s');
  assert.strictEqual(S.zaIle(1000000, 1010000), 20000, 'po 10 s – jeszcze 20 s');
  assert.strictEqual(S.zaIle(1000000, 1029999), 1, 'na 1 ms przed końcem odstępu – nadal czeka');
  assert.strictEqual(S.zaIle(1000000, 1030000), 0, 'dokładnie po 30 s – można');
  assert.strictEqual(S.zaIle(1000000, 1100000), 0, 'dawno po odstępie – można');
});

test('limit 50 MB: licznik sumuje wysłane i pobrane bajty tego dnia', () => {
  let r = null;
  r = S.dolicz(r, '2026-12-05', 20 * MB);
  r = S.dolicz(r, '2026-12-05', 29 * MB);
  assert.deepStrictEqual(r, { d: '2026-12-05', b: 49 * MB });
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), false, '49 MB – jeszcze wolno');
  r = S.dolicz(r, '2026-12-05', MB);
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), true, '50 MB – stop do następnego dnia');
  r = S.dolicz(r, '2026-12-05', 5 * MB);
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), true, 'ponad 50 MB – dalej stop');
});

test('limit 50 MB: nowy dzień (północ czasu telefonu) liczy od zera', () => {
  const wczoraj = S.dolicz(null, '2026-12-05', 80 * MB);
  assert.strictEqual(S.ponadLimit(wczoraj, '2026-12-05'), true);
  assert.strictEqual(S.ponadLimit(wczoraj, '2026-12-06'), false, 'wczorajszy licznik nie blokuje dziś');
  const dzis = S.dolicz(wczoraj, '2026-12-06', 3 * MB);
  assert.deepStrictEqual(dzis, { d: '2026-12-06', b: 3 * MB }, 'licznik od zera, wczorajsze bajty się nie dodają');
});

test('limit 50 MB: brak licznika i ujemne / puste wartości nie psują liczenia', () => {
  assert.strictEqual(S.ponadLimit(null, '2026-12-05'), false);
  assert.strictEqual(S.ponadLimit(undefined, '2026-12-05'), false);
  assert.deepStrictEqual(S.dolicz(null, '2026-12-05', -10), { d: '2026-12-05', b: 0 });
  assert.deepStrictEqual(S.dolicz({ d: '2026-12-05', b: 7 }, '2026-12-05', undefined), { d: '2026-12-05', b: 7 });
});
