// ps02 (przegląd 07/12/2026, pkt 7): scal(meta, lok, zd, baza, teraz) – rekord zmieniony po obu stronach od wspólnej wersji (baza)
// jest scalany po polach (scalPola); bez bazy wygrywa nowszy cały rekord jak wcześniej.
const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('../../moduly/narzedzia/narzedzia.js');
const S = require('../../moduly/synchronizacja/synchronizacja.js');
const w = v => ({ h: S.stabilny(v), t: 0, n: S.stabilny(v).length, w: v });

test('zmiana po obu stronach od wspólnej wersji: scalenie po polach, wynik nowszy od obu', () => {
  const b = { pole: 'stare', inne: 1 };
  const L = Object.assign(w({ pole: 'tutaj', inne: 1 }), { t: 100 });
  const R = Object.assign(w({ pole: 'tam', inne: 1 }), { t: 200 });
  const out = S.scal({ k: { h: L.h, t: L.t, n: L.n } }, { k: L.w }, { v: 1, r: { k: R }, p: {} }, { k: w(b) }, 300);
  assert.deepStrictEqual(out.doLokalnie.k, { pole: 'tam', inne: 1 });
});

test('różne pola: scalar bierze zmianę z każdej strony, czas nowszy od obu', () => {
  const L = Object.assign(w({ a: 'yes', b: '' }), { t: 100 });
  const R = Object.assign(w({ a: '', b: 'no' }), { t: 200 });
  const out = S.scal({ k: { h: L.h, t: L.t, n: L.n } }, { k: L.w }, { v: 1, r: { k: R }, p: {} }, { k: w({ a: '', b: '' }) }, 300);
  assert.deepStrictEqual(out.doLokalnie.k, { a: 'yes', b: 'no' });
  assert.strictEqual(out.zmienZdalny, true);
  assert.strictEqual(out.zdalny.r.k.t, 300);
});

test('bez czwartego argumentu wygrywa nowszy cały rekord jak wcześniej', () => {
  const L = Object.assign(w({ a: 'yes', b: '' }), { t: 100 });
  const R = Object.assign(w({ a: '', b: 'no' }), { t: 200 });
  const out = S.scal({ k: { h: L.h, t: L.t, n: L.n } }, { k: L.w }, { v: 1, r: { k: R }, p: {} });
  assert.deepStrictEqual(out.doLokalnie.k, { a: '', b: 'no' });
});
