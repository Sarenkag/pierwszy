// ps03 (przegląd 07/12/2026, pkt 7): synchronizacja zachowuje zmiany zrobione na obu urządzeniach do tego samego rekordu
// (scalanie po polach od wspólnej wersji) i nie nadpisuje zmiany zrobionej tutaj w trakcie synchronizacji.
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../moduly/narzedzia/narzedzia.js');
const { dysk, urzadzenie } = require('./sync-pomoc.cjs');

test('zmiany z obu urządzeń do tego samego rekordu zostają obie', async () => {
  const G = dysk();
  const A = urzadzenie(G, { ins: { a: '', b: '', notatki: [{ id: 1, t: 'x' }] } });
  await A.sync();
  const B = urzadzenie(G, {});
  await B.sync();
  A.dane.ins.a = 'yes';
  A.dane.ins.notatki.push({ id: 2 });
  A.czas(1000);
  B.dane.ins.b = 'no';
  B.dane.ins.notatki.push({ id: 3 });
  B.czas(2000);
  await A.sync();
  await B.sync();
  await A.sync();
  assert.strictEqual(A.dane.ins.a, 'yes');
  assert.strictEqual(B.dane.ins.a, 'yes');
  assert.strictEqual(A.dane.ins.b, 'no');
  assert.strictEqual(B.dane.ins.b, 'no');
  assert.deepStrictEqual(A.dane.ins.notatki.map(n => n.id).sort(), [1, 2, 3]);
  assert.deepStrictEqual(B.dane.ins.notatki.map(n => n.id).sort(), [1, 2, 3]);
});

test('zmiana zrobiona tutaj w trakcie synchronizacji nie jest nadpisywana', async () => {
  const G = dysk();
  const A = urzadzenie(G, { ins: { a: '', b: '' } }, { plikiOsobno: true });
  const B = urzadzenie(G, { ins: { a: '', b: '' } }, { plikiOsobno: true });
  await A.sync();
  await B.sync();
  B.dane.ins.b = 'no';
  B.czas(1000);
  await B.sync();
  let odczyty = 0;
  const C = urzadzenie(G, { ins: { a: '', b: '' } }, {
    plikiOsobno: true,
    odczyt: async () => {
      odczyty++;
      if (odczyty === 2) {
        C.dane.ins.a = 'yes';
        C.dane.ins.foto = new Blob(['zdjecie'], { type: 'image/jpeg' });
      }
      return structuredClone(C.dane);
    }
  });
  await C.sync();
  assert.strictEqual(C.dane.ins.a, 'yes');
  assert.strictEqual(C.dane.ins.b, 'no');
  const D = urzadzenie(G, {}, { plikiOsobno: true });
  await D.sync();
  assert.strictEqual(D.dane.ins.a, 'yes');
  assert.ok(D.dane.ins.foto instanceof Blob);
  assert.strictEqual(await D.dane.ins.foto.text(), 'zdjecie');
});