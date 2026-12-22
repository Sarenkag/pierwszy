// ps04 (przegląd 07/12/2026, pkt 1): numer części magazynu na Dysku – ten sam klucz zawsze w tej samej części,
// tak na każdym urządzeniu (magazyn dzielony na 16 plików w ps05).
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../moduly/narzedzia/narzedzia.js');
const S = require('../../moduly/synchronizacja/synchronizacja.js');

const klucze = [];
for (let i = 0; i < 200; i++) klucze.push('r' + i);

test('magazyn na Dysku ma 16 części', () => {
  assert.strictEqual(S.CZESCI, 16);
});

test('każdy klucz dostaje numer części: dwie cyfry, zawsze poniżej 16', () => {
  klucze.forEach(k => {
    const c = S.czesc(k);
    assert.match(c, /^\d\d$/, k + ' → ' + c);
    assert.ok(Number(c) < S.CZESCI, k + ' → ' + c);
  });
});

test('ten sam klucz zawsze daje tę samą część', () => {
  const raz = {};
  klucze.forEach(k => { raz[k] = S.czesc(k); });
  klucze.forEach(k => assert.strictEqual(S.czesc(k), raz[k], k));
});

test('200 kluczy rozłożonych jest po więcej niż 8 częściach', () => {
  const czesci = {};
  klucze.forEach(k => { czesci[S.czesc(k)] = 1; });
  assert.ok(Object.keys(czesci).length > 8, 'tylko ' + Object.keys(czesci).length + ' części');
});
