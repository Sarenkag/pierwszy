// nap070: poprawki z audytu w moduly/model/model.js – rozmiar nieznany bez „NaN GB”, obcięty prompt z markerem
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');

const WOLANIA = [];
global.window = {
  OESTT: (pl) => pl,
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  Capacitor: { isNativePlatform: () => true, Plugins: { OESTModel: {
    status: () => Promise.resolve({ ready: true, shared: true }),
    generate: (o) => { WOLANIA.push(o); return Promise.resolve({ text: 'ok' }); }
  } } }
};
require('../../moduly/model/model.js');
const M = window.OESTModel;

test('panel nie pokazuje „NaN GB”, gdy wtyczka nie poda rozmiaru pliku', async () => {
  const p = await M.panel();
  assert.ok(!/NaN/.test(p.linia), p.linia);
  assert.match(p.linia, /rozmiar nieznany/);
});

test('dłuższy prompt jest obcinany z jawnym markerem i mieści się w limicie', async () => {
  M.configure({ glossary: () => Array.from({ length: 400 }, (_, i) => ({ pl: 'termin ' + i, en: 'term ' + i + ' with a longer english meaning' })) });
  WOLANIA.length = 0;
  await M.agent('summary', 'cieknący prysznic');
  const s = WOLANIA[0].system;
  assert.ok(s.length <= 7900, 'długość ' + s.length);
  assert.ok(s.indexOf('Glossary of site terms') >= 0);
  assert.match(s, /cut off here/);
});
