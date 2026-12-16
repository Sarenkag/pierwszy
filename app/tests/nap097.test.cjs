// nap097: moduly/raporty/raporty.js – spóźniona wysyłka ze starszym `at` podanym innym typem (ISO vs liczba) nie zastępuje nowszej wersji
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const R = require('../../moduly/raporty/raporty.js');

function setup() {
  const db = new Map();
  return R.createStore({
    db: { get: async id => db.get(id), put: async r => { db.set(r.id, r); }, del: async id => { db.delete(id); }, all: async () => [...db.values()] },
    owner: () => 'greg@example.com', now: () => Date.parse('2026-11-08T10:00:00Z')
  });
}
const docx = n => new Uint8Array([n]);

test('spóźniona wysyłka ze starszym at jako ISO nie zastępuje nowszej wersji (at jako liczba)', async () => {
  const store = setup();
  const nowsza = await store.save({ name: 'ATS TB 08112026', docx: docx(2), at: 2000 });
  const starsza = await store.save({ name: 'ATS TB 08112026', docx: docx(1), at: '1970-01-01T00:00:01.000Z' }); // 1000 ms
  assert.strictEqual(starsza.id, nowsza.id);
  assert.strictEqual(starsza.docx[0], 2, 'zostaje nowsza wersja');
  assert.strictEqual(starsza.at, 2000);
});

test('nowsza wysyłka zapisuje się bez zmian także przy innych typach at', async () => {
  const store = setup();
  await store.save({ name: 'ATS TB 08112026', docx: docx(1), at: '1970-01-01T00:00:01.000Z' });
  const rec = await store.save({ name: 'ATS TB 08112026', docx: docx(2), at: 2000 });
  assert.strictEqual(rec.docx[0], 2);
});
