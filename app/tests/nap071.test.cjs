// nap071: poprawka z audytu w moduly/narzedzia/narzedzia.js – OESTNarzedzia.kb pokazuje jawną nieznana wartość zamiast „NaN MB”
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');

const N = require('../../moduly/narzedzia/narzedzia.js');

test('kb nie pokazuje „NaN MB”, gdy rozmiaru nie ma', () => {
  assert.equal(N.kb(undefined), '—');
  assert.equal(N.kb(NaN), '—');
  assert.equal(N.kb('abc'), '—');
});

test('kb pokazuje tak samo jak dotąd dla prawdziwych rozmiarów', () => {
  assert.equal(N.kb(0), '0 KB');
  assert.equal(N.kb(2048), '2 KB');
  assert.equal(N.kb(3 * 1048576), '3.0 MB');
});