// Pobieranie z Vantify przy otwarciu apki (app/www/vantify-auto.js) – przegląd kodu 07/12/2026, pkt 6: nieudana próba (brak sieci,
// błąd) nie blokuje następnej na 4 h; udana i „logowanie” zostawiają 4 h przerwy.
const test = require('node:test'), assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const KOD = fs.readFileSync(path.join(__dirname, '../www/vantify-auto.js'), 'utf8');

function apka(wynik) {
  let st = {}, proby = 0;
  const w = {
    Capacitor: { isNativePlatform: () => true, Plugins: { Vantify: { sync() {} } } },
    OESTT: pl => pl,
    OESTPrzycisk: { ask: () => Promise.resolve(false) },
    OESTVantifyImport: {
      state: v => { if (v !== undefined) st = JSON.parse(JSON.stringify(v)); return JSON.parse(JSON.stringify(st)); },
      // jak vantify-import.js sync(): czas każdej odpowiedzi zapisany w stanie
      sync: () => { proby++; const r = wynik(); if (r instanceof Error) return Promise.reject(r); st.at = Date.now(); st.last = r.status; return Promise.resolve(r); },
      zapiszPlan() {}, apiPreview: r => r, go() {}
    }
  };
  vm.runInNewContext(KOD, { window: w, document: { documentElement: { lang: 'pl' }, addEventListener() {}, visibilityState: 'hidden' }, setTimeout: () => 0, Date });
  return { check: () => w.OESTVantifyAuto.check() || Promise.resolve(), proby: () => proby };
}

test('brak sieci / błąd: następne otwarcie apki pyta Vantify znowu', async () => {
  for (const wynik of [() => ({ status: 'error', code: 0 }), () => ({ status: 'timeout' }), () => new Error('VANTIFY_NATIVE')]) {
    const a = apka(wynik);
    await a.check(); await a.check();
    assert.equal(a.proby(), 2, 'druga próba bez czekania 4 h');
  }
});

test('udane pobranie i wygasłe logowanie: kolejna próba dopiero po 4 h', async () => {
  for (const wynik of [() => ({ status: 'ok', jobs: [] }), () => ({ status: 'login' })]) {
    const a = apka(wynik);
    await a.check(); await a.check();
    assert.equal(a.proby(), 1);
  }
});
