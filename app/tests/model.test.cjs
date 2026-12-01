// Gemma na telefonie (moduly/model): kontrakt z wtyczką OESTModel na atrapie – bez prawdziwego modelu.
const test = require('node:test');
const assert = require('node:assert');

const calls = [];
global.window = {
  OESTT: (pl) => pl,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  Capacitor: { isNativePlatform: () => true, Plugins: { OESTModel: {
    generate(o) { calls.push(o); return Promise.resolve({ text: o.image ? '1. Item: Shower' : 'leaking shower' }); }
  } } }
};
require('../../moduly/model/model.js');
const M = window.OESTModel;

test('opis zdjęcia: najpierw tytuł po angielsku, potem zdjęcie z angielskim tytułem do agenta „zdjecie”', async () => {
  calls.length = 0;
  const out = await M.opiszZdjecie('cieknący prysznic', 'QUJD');
  assert.strictEqual(out, '1. Item: Shower');
  assert.strictEqual(calls.length, 2);
  assert.ok(!calls[0].image && /cieknący prysznic/.test(calls[0].prompt), 'pierwsze wywołanie tłumaczy tytuł, bez zdjęcia');
  assert.strictEqual(calls[1].image, 'QUJD');
  assert.strictEqual(calls[1].prompt, 'Job title: leaking shower');
  assert.ok(calls[1].system.indexOf(M.AGENTS.zdjecie.instrukcja) >= 0);
  assert.match(M.AGENTS.zdjecie.instrukcja, /only in English/);
});

test('notatka głosowa ma własnego agenta „glos”, agent() nie przyjmuje agenta zdjęcia', async () => {
  calls.length = 0;
  await M.agent('glos', 'eee szafka została zepsuta');
  assert.ok(calls[0].system.indexOf(M.AGENTS.glos.instrukcja) >= 0);
  await assert.rejects(M.agent('zdjecie', 'x'), /MODEL_AGENT/);
});
