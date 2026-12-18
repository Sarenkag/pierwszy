// nap098: moduly/odczyt/odczyt.js – tekst() bez wtyczki OESTKeys odrzuca przyjazny komunikat PL/EN, nie surowy TypeError
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const PLIK = require('node:path').join(__dirname, '../../moduly/odczyt/odczyt.js');

function zaladuj(w) { delete require.cache[PLIK]; global.window = w; require(PLIK); return w.OESTOdczyt; }
const canvas = { toDataURL: () => 'data:image/jpeg;base64,QUJD' };

test('tekst() bez wtyczki odrzuca przyjazny błąd PL/EN zamiast TypeError', async () => {
  const o = zaladuj({ OESTT: (pl, en) => pl + ' ' + en });
  await assert.rejects(o.tekst(canvas), e => {
    assert.ok(e instanceof Error);
    assert.match(e.message, /Odczyt tekstu działa w apce na telefonie/);
    assert.match(e.message, /Text reading works in the phone app/);
    return true;
  });
});

test('tekst() z wtyczką działa jak dotąd: base64 z canvas do recognize, text z wyniku', async () => {
  let base64 = null;
  const w = {
    OESTT: (pl, en) => pl + ' ' + en,
    Capacitor: { isNativePlatform: () => true, Plugins: { OESTKeys: { recognize: async p => { base64 = p.base64; return { text: 'PH 7,4' }; } } } }
  };
  const o = zaladuj(w);
  assert.strictEqual(await o.tekst(canvas), 'PH 7,4');
  assert.strictEqual(base64, 'QUJD');
});
