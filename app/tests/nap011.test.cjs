// nap011: test poprawki z audytu w app/www/reactive-vantify.js – dzwonek liczy ten sam zbiór, co kolejka sprawdzania w tle
'use strict';
const { test } = require('node:test'), assert = require('node:assert/strict');
const PLIK = require.resolve('../www/reactive-vantify.js');
const zaladuj = w => { delete require.cache[PLIK]; global.window = w; require(PLIK); return w.OESTReactiveVantify; };
/* telefon: zapis zlecenia i odczyt plików z Vantify; kolejka w tle zapisuje wynik przez setReactiveVantify */
function srodkowisko(stan, odczyt) {
  const rekord = id => [(stan.jobs || []).map(j => j.reactive?.vantify), ...Object.values(stan.reactiveDrafts || {}).map(d => d?.vantify)].flat().find(v => v && Number(v.id) === Number(id));
  return Object.assign({ addEventListener: () => {}, dispatchEvent: () => {}, OESTT: pl => pl,
    OESTVantifyAkcje: { run: async () => odczyt },
    OESTHandover: { repository: { get: async () => stan, setReactiveVantify: async lista => { (lista || []).forEach(z => Object.assign(rekord(z.id) || {}, z.patch || {})); return (lista || []).length; } } },
    Capacitor: { isNativePlatform: () => true, registerPlugin: () => ({ wzory: async () => ({}) }) } });
}
const czas = ms => new Date(Date.now() + ms).toISOString();
const poczekaj = async fn => { for (let i = 0; i < 100; i++) { if (fn()) return true; await new Promise(r => setTimeout(r, 10)); } return false; };

test('szkic zlecenia z jobId: po terminie wpis w dzwonku, tak jak kolejka sprawdzała to zlecenie', async () => {
  const stan = { jobs: [], reactiveDrafts: { '12': { draftId: '12', jobId: '12', vantify: { id: 12, status: 'approval_pending', photos: { hrefs: ['h1'], seen: [] }, czekaDo: czas(-60000) } } } };
  const V = zaladuj(srodkowisko(stan, { status: 'ok', jobs: [{ id: 12, status: 'approval_pending', seenHrefs: [] }] }));
  V.pilnujTeraz();
  assert.ok(await poczekaj(() => V.dzwonek().length), 'dzwonek pokazuje wpis po sprawdzeniu w tle');
  assert.deepEqual(V.dzwonek(), [{ ikona: 'rx', cel: 'reactive/job/12', tytul: '⚠ Vantify #12', opis: 'Nie dotarło – stuknij, żeby wysłać jeszcze raz' }]);
});
