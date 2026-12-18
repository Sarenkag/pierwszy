// nap008: nieudany odczyt na ekranie głównym – kafelki MB i liczniki (zdjęcia, otwarte zadania) nie zostawiają starej liczby.
const test = require('node:test');
const assert = require('node:assert');

let onZdjeciaZmiana = null, bladZdjec = false, bladRx = false, czekajace = 3;
global.window = {
  document: { hidden: false, addEventListener() {} },
  navigator: { connection: null },
  addEventListener() {},
  dispatchEvent() {},
  OESTT: (pl) => pl,
  OESTNarzedzia: { esc: String, dzienIso: (x) => x.toISOString().slice(0, 10), dzis: () => new Date('2026-12-15T10:00:00Z'), online: () => true, wifi: () => false },
  OESTPogoda: { cache: () => null, load: () => Promise.resolve(null), ikona: () => '' },
  OESTZdjecia: {
    onChange: (cb) => { onZdjeciaZmiana = cb; },
    list: () => (bladZdjec ? Promise.reject(Error('DISK_READ')) : Promise.resolve([])),
    stats: () => ({ pending: czekajace, pendingBytes: czekajace * 1048576, phoneBytes: 10 * 1048576 }),
    settings: () => ({ phoneLimitMB: 200, warnMB: 100 })
  },
  OESTHandover: { repository: { get: () => (bladRx ? Promise.reject(Error('RX_READ')) : Promise.resolve({ jobs: [{ status: 'open' }] })) } }
};
require('../www/home.js');
const H = window.OESTHome;
const NieznanyLicznik = 'brak odczytu, liczba nieznana';
const ticks = () => new Promise((r) => setTimeout(r, 10));
const wpis = (cel) => H.powiadomienia().lista.find((x) => x.cel === cel);

test('udany odczyt pokazuje liczbę: kafelek MB i wpis ze zdjęciami w kolejce', async () => {
  bladZdjec = false; onZdjeciaZmiana(); await ticks();
  assert.strictEqual(H.dane().zdjecia.tekst, '10/200MB');
  assert.strictEqual(wpis('drive').opis, 'czeka-na-wyslanie');
});

test('nieudany odczyt zdjęć: kafelek MB i licznik zdjęć mówią wprost, że liczba jest nieznana', async () => {
  bladZdjec = true; onZdjeciaZmiana(); await ticks();
  assert.strictEqual(H.dane().zdjecia.tekst, NieznanyLicznik, 'kafelek MB nie zostawia starych MB');
  assert.strictEqual(wpis('drive').opis, NieznanyLicznik, 'wpis ze zdjęciami nie zostawia starej liczby');
  bladZdjec = false; onZdjeciaZmiana(); await ticks();
  assert.strictEqual(H.dane().zdjecia.tekst, '10/200MB', 'po powrocie odczytu kafelki wracają do liczby');
});

test('nieudany odczyt zadań: licznik otwartych zadań nie zostaje stary', async () => {
  await H.rxCount();
  assert.strictEqual(wpis('reactive').opis, 'otwarte-zadania');
  bladRx = true; await H.rxCount();
  assert.strictEqual(wpis('reactive').opis, NieznanyLicznik);
});