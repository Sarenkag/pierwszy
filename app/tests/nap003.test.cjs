'use strict';
const test = require('node:test');
const assert = require('node:assert');
const Q = require('../www/questions-core.js');
const { createRepository } = require('../www/questions-store.js');

/* backend na pamięci: tak jak przeglądarkowy – zapis (put + zgłoszenie synchronizacji na Dysk) i odczyt bez zapisu */
function backendPamieci() {
  const wiersze = new Map(), licznik = { zapisy: 0, zgloszenia: 0 };
  return {
    wiersze, licznik,
    async read(owner) { return wiersze.has(owner) ? wiersze.get(owner) : null; },
    async update(owner, fn) {
      const dane = fn(wiersze.get(owner) || null);
      wiersze.set(owner, dane);
      licznik.zapisy++;
      licznik.zgloszenia++;
      return dane;
    }
  };
}

function repo(b, owner = 'konto-1') {
  return createRepository({ backend: b, owner: () => owner, ppm: {}, proposals: [] });
}

test('odczyt pytań niczego nie zapisuje i nie zgłasza synchronizacji (nic na Dysk)', async () => {
  const b = backendPamieci();
  b.wiersze.set('konto-1', Q.empty());
  await repo(b).read();
  assert.strictEqual(b.licznik.zapisy, 0);
  assert.strictEqual(b.licznik.zgloszenia, 0);
});

test('odczyt pytań zwraca zapisany stan i zostawia go w pamięci bez zmian', async () => {
  const b = backendPamieci();
  const stan = Q.empty();
  b.wiersze.set('konto-1', stan);
  const odczyt = await repo(b).read();
  assert.deepStrictEqual(odczyt, stan);
  assert.deepStrictEqual(b.wiersze.get('konto-1'), stan);
});