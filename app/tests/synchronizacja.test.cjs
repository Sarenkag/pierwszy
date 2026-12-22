// Synchronizacja telefon ↔ tablet (moduly/synchronizacja): bezpieczniki z decyzji Grzegorza 05/12/2026 –
// najmniej 30 s między synchronizacjami i najwyżej 200 MB ruchu (wysłane + pobrane) na dzień na sieci taryfowej
// (Grzegorz 18/12/2026), licznik od zera o północy; pauza przy 5% wolnego miejsca na urządzeniu.
const test = require('node:test');
const assert = require('node:assert');
const S = require('../../moduly/synchronizacja/synchronizacja.js');
const N = require('../../moduly/narzedzia/narzedzia.js');

const MB = 1024 * 1024;

test('stałe bezpieczników: odstęp 30 s, limit 200 MB na dzień', () => {
  assert.strictEqual(S.ODSTEP, 30000);
  assert.strictEqual(S.LIMIT, 200 * MB);
});

test('odstęp 30 s: pierwsza synchronizacja od razu, następna dopiero po 30 s od startu poprzedniej', () => {
  assert.strictEqual(S.zaIle(0, 1000000), 0, 'jeszcze nie było synchronizacji – od razu');
  assert.strictEqual(S.zaIle(1000000, 1000000), 30000, 'tuż po starcie poprzedniej – pełne 30 s');
  assert.strictEqual(S.zaIle(1000000, 1010000), 20000, 'po 10 s – jeszcze 20 s');
  assert.strictEqual(S.zaIle(1000000, 1029999), 1, 'na 1 ms przed końcem odstępu – nadal czeka');
  assert.strictEqual(S.zaIle(1000000, 1030000), 0, 'dokładnie po 30 s – można');
  assert.strictEqual(S.zaIle(1000000, 1100000), 0, 'dawno po odstępie – można');
});

test('limit 200 MB: licznik sumuje wysłane i pobrane bajty tego dnia', () => {
  let r = null;
  r = S.dolicz(r, '2026-12-05', 80 * MB);
  r = S.dolicz(r, '2026-12-05', 119 * MB);
  assert.deepStrictEqual(r, { d: '2026-12-05', b: 199 * MB });
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), false, '199 MB – jeszcze wolno');
  r = S.dolicz(r, '2026-12-05', MB);
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), true, '200 MB – stop do następnego dnia');
  r = S.dolicz(r, '2026-12-05', 5 * MB);
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), true, 'ponad 200 MB – dalej stop');
});

test('limit 200 MB: nowy dzień (północ czasu telefonu) liczy od zera', () => {
  const wczoraj = S.dolicz(null, '2026-12-05', 250 * MB);
  assert.strictEqual(S.ponadLimit(wczoraj, '2026-12-05'), true);
  assert.strictEqual(S.ponadLimit(wczoraj, '2026-12-06'), false, 'wczorajszy licznik nie blokuje dziś');
  const dzis = S.dolicz(wczoraj, '2026-12-06', 3 * MB);
  assert.deepStrictEqual(dzis, { d: '2026-12-06', b: 3 * MB }, 'licznik od zera, wczorajsze bajty się nie dodają');
});

test('limit 200 MB: brak licznika i ujemne / puste wartości nie psują liczenia', () => {
  assert.strictEqual(S.ponadLimit(null, '2026-12-05'), false);
  assert.strictEqual(S.ponadLimit(undefined, '2026-12-05'), false);
  assert.deepStrictEqual(S.dolicz(null, '2026-12-05', -10), { d: '2026-12-05', b: 0 });
  assert.deepStrictEqual(S.dolicz({ d: '2026-12-05', b: 7 }, '2026-12-05', undefined), { d: '2026-12-05', b: 7 });
});

// --- przebieg synchronizacji z wstrzykniętymi zależnościami (create): limit 200 MB tylko na sieci taryfowej,
// pauza przy 5% wolnego miejsca i szacunek MB przed synchronizacją (Grzegorz 18/12/2026) ---
const DZIEN = N.dzienIso(new Date(1000000)); // dzień z domyślnego zegara sroda()

function fakeDysk(lista) {
  var disk = {
    lista: lista.slice(), wyslane: [],
    ready: function () { return Promise.resolve(true); },
    background: function (fn) { return fn(); },
    folders: function () { return Promise.resolve([]); },
    createFolder: function () { return Promise.resolve({ id: 'fold' }); },
    listFiles: function () { return Promise.resolve(disk.lista.slice()); },
    downloadFile: function () { return Promise.resolve('{"v":1,"r":{},"p":{}}'); },
    uploadFile: function (folder, nazwa) { disk.wyslane.push(nazwa); return Promise.resolve({ id: 'w-' + disk.wyslane.length, modifiedTime: '2026-12-18T10:00:00Z', md5Checksum: 'm' + disk.wyslane.length }); },
    findFile: function () { return Promise.resolve(null); },
    ensureFolder: function () { return Promise.resolve({ id: 'pliki' }); },
    updateFile: function () { return Promise.resolve({ id: 'w', modifiedTime: '2026-12-18T11:00:00Z', md5Checksum: 'm9' }); },
    removeFile: function () { return Promise.resolve(); }
  };
  return disk;
}
function sroda(o) {
  o = o || {};
  var dane = {}, czas = 1000000, odczyty = 0, stanUrza = o.urzadzenie;
  function transaction() {
    var t = {};
    t.objectStore = function () {
      return {
        get: function (k) { return { result: dane[k] }; },
        put: function (v, k) { dane[k] = v; return {}; }
      };
    };
    Promise.resolve().then(function () { if (t.oncomplete) t.oncomplete(); });
    return t;
  }
  var api = S.create({
    konto: function () { return 'telefon@test'; },
    baza: function () { return Promise.resolve({ transaction: transaction }); },
    teraz: function () { return czas; },
    pozniej: function (fn) { return setTimeout(fn, 0); },
    przestan: function (t) { clearTimeout(t); },
    zmienione: function () {},
    google: function () { return o.dysk || null; },
    urzadzenie: function () { return Promise.resolve(stanUrza); }
  });
  api.zarejestruj('test', {
    odczyt: function () { odczyty++; return Promise.resolve({ a: 1 }); },
    zapis: function () { return Promise.resolve(); }
  });
  return {
    api: api, dane: dane,
    skok: function (ms) { czas += ms; },
    odczyty: function () { return odczyty; },
    urzad: function (v) { stanUrza = v; }
  };
}

test('limit 200 MB tylko na sieci taryfowej: taryfowa – stop, zwykła sieć – sync dalej wysyła', async () => {
  var disk = fakeDysk([]);
  var s = sroda({ dysk: disk, urzadzenie: { wolne: null, calkowite: null, taryfowa: true } });
  s.dane.ruch = { d: DZIEN, b: 200 * MB }; // limit tego dnia przekroczony już przed pierwszą synchronizacją
  await s.api.teraz();
  assert.strictEqual(s.api.lampka(), 'limit', 'sieć taryfowa i limit osiągnięty – stop do jutra');
  assert.strictEqual(disk.wyslane.length, 0, 'przy limicie nic nie wychodzi na Dysk');
  var disk2 = fakeDysk([]);
  var s2 = sroda({ dysk: disk2, urzadzenie: { wolne: null, calkowite: null, taryfowa: false } });
  s2.dane.ruch = { d: DZIEN, b: 200 * MB };
  await s2.api.teraz();
  assert.notStrictEqual(s2.api.lampka(), 'limit', 'sieć nietaryfowa – limit nie obowiązuje');
  assert.strictEqual(disk2.wyslane.length, 1, 'sieć nietaryfowa – sync dalej wysyła mimo licznika');
});

test('pauza przy 5% wolnego miejsca: lampka „miejsce", sama wznowia gdy miejsca wróci', async () => {
  var disk = fakeDysk([]);
  var s = sroda({ dysk: disk, urzadzenie: { wolne: 40, calkowite: 1000, taryfowa: false } });
  await s.api.teraz();
  assert.strictEqual(s.api.lampka(), 'miejsce', 'wolne miejsce poniżej 5% – pauza');
  assert.strictEqual(s.odczyty(), 0, 'w pauzie żaden magazyn nie startuje');
  assert.strictEqual(disk.wyslane.length, 0, 'w pauzie nic nie idzie na Dysk');
  s.urzad({ wolne: 500, calkowite: 1000, taryfowa: false });
  s.skok(31000);
  await s.api.teraz();
  assert.notStrictEqual(s.api.lampka(), 'miejsce', 'miejsce wróciło – lampka puszcza „miejsce"');
  assert.strictEqual(s.odczyty(), 1, 'po powrocie miejsca magazyn działa');
  assert.strictEqual(disk.wyslane.length, 1, 'po powrocie miejsca sync wysyła');
});

test('szacunek przed synchronizacją: plik magazynu zmieniony na Dysku (2048 B) liczy się do pobrac', async () => {
  var disk = fakeDysk([]);
  var s = sroda({ dysk: disk, urzadzenie: { wolne: null, calkowite: null, taryfowa: false } });
  await s.api.teraz();
  assert.strictEqual(s.api.szacunek().pobrac, 0, 'nic do pobrania, gdy plików magazynów na Dysku nie ma');
  disk.lista = [{ id: 'f1', name: 'test.json', mimeType: 'application/json', size: '2048', modifiedTime: '2026-12-18T09:00:00Z', md5Checksum: 'c1' }];
  s.skok(31000);
  await s.api.teraz();
  assert.strictEqual(s.api.szacunek().pobrac, 2048, 'plik zmieniony od ostatniego razu liczy się do szacunku pobrania');
});

test('folder danych z OESTDysk: „Smart Managed Solutions/OEST App/Backup” jeden w drugim, createFolder nieużyty, plik OEST-settings-x.json pominięty', async () => {
  var disk = fakeDysk([
    { id: 'ustawienia', name: 'OEST-settings-x.json', mimeType: 'application/json', size: '10', modifiedTime: '2026-12-18T09:00:00Z', md5Checksum: 'c1' },
    { id: 't1', name: 'test.json', mimeType: 'application/json', size: '10', modifiedTime: '2026-12-18T09:00:00Z', md5Checksum: 'c2' }
  ]);
  var rekordy = [], pobrane = [], tworzone = 0;
  disk.ensureFolder = function (nazwa, rodzic) { rekordy.push({ nazwa: nazwa, rodzic: rodzic }); return Promise.resolve({ id: 'f-' + nazwa }); };
  disk.downloadFile = function (id) { pobrane.push(id); return Promise.resolve('{"v":1,"r":{},"p":{}}'); };
  disk.createFolder = function () { tworzone++; return Promise.resolve({ id: 'fold' }); };
  var s = sroda({ dysk: disk, urzadzenie: { wolne: null, calkowite: null, taryfowa: false } });
  await s.api.teraz();
  assert.deepStrictEqual(rekordy.map(function (r) { return r.nazwa; }), ['Smart Managed Solutions', 'OEST App', 'Backup'], 'ścieżka folderu danych z OESTDysk');
  assert.strictEqual(rekordy[0].rodzic, '', 'Smart Managed Solutions w katalogu głównym');
  assert.strictEqual(rekordy[1].rodzic, 'f-Smart Managed Solutions', 'OEST App wewnątrz Smart Managed Solutions');
  assert.strictEqual(rekordy[2].rodzic, 'f-OEST App', 'Backup wewnątrz OEST App');
  assert.strictEqual(tworzone, 0, 'createFolder nigdy nie wywołane');
  assert.deepStrictEqual(pobrane, ['t1'], 'plik OEST-settings-x.json nie jest pobierany, tylko plik magazynu');
});

test('uszkodzony plik magazynu na Dysku: nie jest nadpisany – treść zostaje pod nazwą „test.uszkodzony-rrrr-mm-dd.json”, nowy plik magazynu idzie na Dysk', async () => {
  var disk = fakeDysk([{ id: 'f1', name: 'test.json', mimeType: 'application/json', size: '10', modifiedTime: '2026-12-18T09:00:00Z', md5Checksum: 'c1' }]);
  disk.downloadFile = function () { return Promise.resolve('{"v":1,"r":'); };
  var aktualizowane = [];
  disk.updateFile = function (id, blob, nazwa) { aktualizowane.push({ id: id, nazwa: nazwa }); return Promise.resolve({ id: 'w', modifiedTime: '2026-12-18T11:00:00Z', md5Checksum: 'm9' }); };
  var s = sroda({ dysk: disk, urzadzenie: { wolne: null, calkowite: null, taryfowa: false } });
  await s.api.teraz();
  assert.strictEqual(aktualizowane.length, 1, 'uszkodzony plik trafia na Dysk raz, pod nową nazwą');
  assert.strictEqual(aktualizowane[0].id, 'f1');
  assert.strictEqual(aktualizowane[0].nazwa, 'test.uszkodzony-' + DZIEN + '.json');
  assert.ok(disk.wyslane.indexOf('test.json') < 0, 'dawny plik magazynu nie jest nadpisany');
});
const { dysk, urzadzenie, plikiMagazynu } = require('./sync-pomoc.cjs');
// folder magazynu na Dysku = folder, w którym leżą jego części
const folderMagazynu = G => [...G.pliki.values()].find(f => /^test\.\d\d\.json$/.test(f.name)).rodzic;

test('pkt 1: magazyn w częściach na Dysku – zmiana jednego rekordu wysyła tylko jedną część', async () => {
  const G = dysk(), dane = {};
  for (let i = 0; i < 60; i++) dane['r' + i] = { nr: i, opis: 'x'.repeat(200) };
  const A = urzadzenie(G, dane);
  await A.sync();
  const czesci = plikiMagazynu(G);
  assert.ok(czesci.length > 1 && czesci.length <= 16, 'kilka części, najwyżej 16: ' + czesci.length);
  assert.ok(czesci.every(n => /^test\.\d\d\.json$/.test(n)));
  G.log.upload.length = 0; G.log.update.length = 0;
  A.dane.r7.opis = 'zmiana';
  await A.sync();
  assert.deepStrictEqual(G.log.upload, [], 'bez nowych plików');
  assert.strictEqual(G.log.update.length, 1, 'wysłana jedna część, nie cały magazyn');
});

test('pkt 1: drugie urządzenie dostaje rekordy z części; dawny jeden plik „test.json” wczytany i usunięty', async () => {
  const G = dysk(), A = urzadzenie(G, { a: { x: 1 }, b: { x: 2 } });
  await A.sync();
  const folder = folderMagazynu(G);
  const w = { y: 9 }, s = S.stabilny(w);
  G.dodaj(folder, 'test.json', JSON.stringify({ v: 1, r: { stary: { h: 'h', t: 5, n: s.length, w } }, p: {} }));
  const B = urzadzenie(G, {});
  await B.sync();
  assert.deepStrictEqual(B.dane, { a: { x: 1 }, b: { x: 2 }, stary: { y: 9 } });
  assert.ok(!plikiMagazynu(G).includes('test.json'), 'dawny plik usunięty po rozłożeniu na części');
  await A.sync();
  assert.deepStrictEqual(A.dane.stary, { y: 9 }, 'rekord z dawnego pliku dotarł też na pierwsze urządzenie');
});

test('pkt 8: uszkodzony plik części nie jest nadpisany – zostaje pod nazwą „uszkodzony”', async () => {
  const G = dysk(), A = urzadzenie(G, { a: { x: 1 } });
  await A.sync();
  const f = [...G.pliki.values()].find(x => /^test\.\d\d\.json$/.test(x.name));
  f.tresc = '{zepsute'; f.czas += 100;
  await A.sync();
  const zly = [...G.pliki.values()].find(x => /uszkodzony-\d{4}-\d\d-\d\d\.json$/.test(x.name));
  assert.ok(zly, 'plik odłożony pod inną nazwą');
  assert.strictEqual(zly.tresc, '{zepsute', 'treść uszkodzonego pliku bez zmian');
  const B = urzadzenie(G, {});
  await B.sync();
  assert.deepStrictEqual(B.dane, { a: { x: 1 } }, 'dane wróciły na Dysk w nowym pliku części');
});

test('pkt 1: dawny „test.json” zmieniony przez starą wersję w trakcie migracji nie jest usuwany', async () => {
  const G = dysk(), A = urzadzenie(G, { a: { x: 1 } });
  await A.sync();
  const folder = folderMagazynu(G), w = { y: 1 };
  const stary = G.dodaj(folder, 'test.json', JSON.stringify({ v: 1, r: { s1: { h: 'h1', t: 5, n: 7, w } }, p: {} }));
  const wyslij = G.uploadFile, zmien = G.updateFile;
  let raz = false;
  const wtracie = () => { if (!raz) { raz = true; stary.tresc = JSON.stringify({ v: 1, r: { s1: { h: 'h1', t: 5, n: 7, w }, s2: { h: 'h2', t: 6, n: 7, w: { y: 2 } } }, p: {} }); stary.czas += 1000; } };
  G.uploadFile = async (...x) => { wtracie(); return wyslij(...x); };
  G.updateFile = async (...x) => { wtracie(); return zmien(...x); };
  await A.sync();
  assert.ok(G.pliki.has(stary.id), 'plik zmieniony w trakcie zostaje');
  G.uploadFile = wyslij; G.updateFile = zmien;
  await A.sync();
  assert.deepStrictEqual(A.dane.s2, { y: 2 }, 'dopisany rekord wczytany przy następnej synchronizacji');
  assert.ok(!G.pliki.has(stary.id), 'potem usunięty');
});

test('pkt 7: zmiana z innego urządzenia, której tu jeszcze nie przyjęto (brak pliku), nie staje się bazą scalania', async () => {
  const G = dysk(), A = urzadzenie(G, { ins: { a: 0, b: 0 } }, { plikiOsobno: true });
  await A.sync();
  const B = urzadzenie(G, {}, { plikiOsobno: true });
  await B.sync();
  // A: b = 1 i zdjęcie; zapis części z indeksem pliku się nie udaje (sieć), część z rekordem – tak
  A.dane.ins.b = 1; A.dane.ins.foto = new Blob(['zdj'], { type: 'image/jpeg' }); A.czas(1000);
  const zmien = G.updateFile, wyslij = G.uploadFile, zly = async b => /"p":\{"f/.test(await b.text()) && !/\$oestPlik/.test(await b.text());
  G.updateFile = async (id, b, n) => { if (await zly(b)) throw Error('net'); return zmien(id, b, n); };
  G.uploadFile = async (r, n, b, p) => { if (/\.json$/.test(n) && await zly(b)) throw Error('net'); return wyslij(r, n, b, p); };
  await A.sync();
  G.updateFile = zmien; G.uploadFile = wyslij;
  await B.sync(); // rekord z odnośnikiem do pliku, którego indeksu jeszcze nie ma – nie przyjęty
  B.dane.ins.a = 1; B.czas(5000);
  await A.sync(); await B.sync(); await A.sync();
  const C = urzadzenie(G, {}, { plikiOsobno: true });
  await C.sync();
  assert.equal(C.dane.ins.a, 1, 'zmiana z tabletu');
  assert.equal(C.dane.ins.b, 1, 'zmiana z telefonu nie nadpisana');
  assert.ok(C.dane.ins.foto instanceof Blob, 'zdjęcie zostaje');
});
