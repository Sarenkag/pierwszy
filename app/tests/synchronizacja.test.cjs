// Synchronizacja telefon ↔ tablet (moduly/synchronizacja): bezpieczniki z decyzji Grzegorza 05/12/2026 –
// najmniej 30 s między synchronizacjami i najwyżej 50 MB ruchu (wysłane + pobrane) na dzień, licznik od zera o północy.
const test = require('node:test');
const assert = require('node:assert');
const S = require('../../moduly/synchronizacja/synchronizacja.js');

const MB = 1024 * 1024;

test('stałe bezpieczników: odstęp 30 s, limit 50 MB na dzień', () => {
  assert.strictEqual(S.ODSTEP, 30000);
  assert.strictEqual(S.LIMIT, 50 * MB);
});

test('odstęp 30 s: pierwsza synchronizacja od razu, następna dopiero po 30 s od startu poprzedniej', () => {
  assert.strictEqual(S.zaIle(0, 1000000), 0, 'jeszcze nie było synchronizacji – od razu');
  assert.strictEqual(S.zaIle(1000000, 1000000), 30000, 'tuż po starcie poprzedniej – pełne 30 s');
  assert.strictEqual(S.zaIle(1000000, 1010000), 20000, 'po 10 s – jeszcze 20 s');
  assert.strictEqual(S.zaIle(1000000, 1029999), 1, 'na 1 ms przed końcem odstępu – nadal czeka');
  assert.strictEqual(S.zaIle(1000000, 1030000), 0, 'dokładnie po 30 s – można');
  assert.strictEqual(S.zaIle(1000000, 1100000), 0, 'dawno po odstępie – można');
});

test('limit 50 MB: licznik sumuje wysłane i pobrane bajty tego dnia', () => {
  let r = null;
  r = S.dolicz(r, '2026-12-05', 20 * MB);
  r = S.dolicz(r, '2026-12-05', 29 * MB);
  assert.deepStrictEqual(r, { d: '2026-12-05', b: 49 * MB });
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), false, '49 MB – jeszcze wolno');
  r = S.dolicz(r, '2026-12-05', MB);
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), true, '50 MB – stop do następnego dnia');
  r = S.dolicz(r, '2026-12-05', 5 * MB);
  assert.strictEqual(S.ponadLimit(r, '2026-12-05'), true, 'ponad 50 MB – dalej stop');
});

test('limit 50 MB: nowy dzień (północ czasu telefonu) liczy od zera', () => {
  const wczoraj = S.dolicz(null, '2026-12-05', 80 * MB);
  assert.strictEqual(S.ponadLimit(wczoraj, '2026-12-05'), true);
  assert.strictEqual(S.ponadLimit(wczoraj, '2026-12-06'), false, 'wczorajszy licznik nie blokuje dziś');
  const dzis = S.dolicz(wczoraj, '2026-12-06', 3 * MB);
  assert.deepStrictEqual(dzis, { d: '2026-12-06', b: 3 * MB }, 'licznik od zera, wczorajsze bajty się nie dodają');
});

test('limit 50 MB: brak licznika i ujemne / puste wartości nie psują liczenia', () => {
  assert.strictEqual(S.ponadLimit(null, '2026-12-05'), false);
  assert.strictEqual(S.ponadLimit(undefined, '2026-12-05'), false);
  assert.deepStrictEqual(S.dolicz(null, '2026-12-05', -10), { d: '2026-12-05', b: 0 });
  assert.deepStrictEqual(S.dolicz({ d: '2026-12-05', b: 7 }, '2026-12-05', undefined), { d: '2026-12-05', b: 7 });
});

// ---------- przegląd kodu 07/12/2026 (pkt 1, 7, 8): części na Dysku, scalanie po polach, uszkodzony plik ----------
// Dysk i baza w pamięci: ten sam „Dysk” dla dwóch urządzeń (telefon, tablet), każde z własną bazą stanu i własnymi danymi.
function dysk() {
  const pliki = new Map(); let nr = 0, czas = 0;
  const log = { upload: [], update: [], remove: [] };
  const meta = f => ({ id: f.id, name: f.name, mimeType: f.mimeType, modifiedTime: String(f.czas), md5Checksum: S.stabilny(f.tresc).length + ':' + f.czas, size: String(f.tresc.length) });
  const dodaj = (rodzic, name, tresc, mimeType, props) => { const f = { id: 'f' + (++nr), rodzic, name, tresc, mimeType: mimeType || 'application/json', props: props || {}, czas: ++czas }; pliki.set(f.id, f); return f; };
  const G = {
    pliki, log, dodaj,
    ready: async () => true,
    background: fn => fn(),
    folders: async () => [...pliki.values()].filter(f => f.rodzic === 'root' && f.mimeType === 'application/vnd.google-apps.folder').map(meta),
    createFolder: async name => meta(dodaj('root', name, '', 'application/vnd.google-apps.folder')),
    ensureFolder: async (name, rodzic) => meta([...pliki.values()].find(f => f.rodzic === rodzic && f.name === name) || dodaj(rodzic, name, '', 'application/vnd.google-apps.folder')),
    listFiles: async rodzic => [...pliki.values()].filter(f => f.rodzic === rodzic).map(meta),
    downloadFile: async id => { const f = pliki.get(id); if (!f) throw Error('http404'); return new TextEncoder().encode(f.tresc); },
    uploadFile: async (rodzic, name, blob, props) => { const f = dodaj(rodzic, name, await blob.text(), undefined, props); log.upload.push(name); return meta(f); },
    updateFile: async (id, blob, name) => { const f = pliki.get(id); f.tresc = await blob.text(); if (name) f.name = name; f.czas = ++czas; log.update.push(f.name); return meta(f); },
    findFile: async (rodzic, name, props) => { const f = [...pliki.values()].find(x => x.rodzic === rodzic && Object.keys(props || {}).every(k => x.props[k] === props[k])); return f ? meta(f) : null; },
    removeFile: async id => { log.remove.push(pliki.get(id) && pliki.get(id).name); pliki.delete(id); }
  };
  return G;
}
function bazaWPamieci() {
  const m = new Map();
  const db = { transaction() {
    const t = { objectStore: () => ({ get: k => ({ result: m.has(k) ? structuredClone(m.get(k)) : undefined }), put: (v, k) => { m.set(k, structuredClone(v)); } }) };
    setImmediate(() => t.oncomplete && t.oncomplete());
    return t;
  } };
  return () => Promise.resolve(db);
}
function urzadzenie(G, dane, opcje) {
  let teraz = Date.UTC(2026, 11, 7, 10, 0, 0);
  const api = S.create({ konto: () => 'konto@test', baza: bazaWPamieci(), teraz: () => teraz, pozniej: () => 0, przestan: () => {}, zmienione: () => {}, google: () => G });
  const ad = Object.assign({ odczyt: async () => structuredClone(dane), zapis: async z => { Object.keys(z).forEach(k => { if (z[k] === null) delete dane[k]; else dane[k] = z[k]; }); } }, opcje || {});
  api.zarejestruj('test', ad);
  return { dane, sync: async () => { teraz += 31000; await api.teraz(); }, czas: ms => { teraz += ms; } };
}
const plikiMagazynu = G => [...G.pliki.values()].filter(f => /^test\./.test(f.name)).map(f => f.name).sort();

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
  const folder = [...G.pliki.values()].find(f => f.name === 'OEST – dane').id;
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

test('pkt 7: ten sam rekord zmieniony na dwóch urządzeniach – zmiany z obu zostają (scalanie po polach)', async () => {
  const G = dysk(), A = urzadzenie(G, { ins: { a: '', b: '', notatki: [{ id: 1, t: 'x' }] } });
  await A.sync();
  const B = urzadzenie(G, {});
  await B.sync();
  A.dane.ins.a = 'yes'; A.dane.ins.notatki.push({ id: 2, t: 'z telefonu' }); A.czas(1000);
  B.dane.ins.b = 'no'; B.dane.ins.notatki.push({ id: 3, t: 'z tabletu' }); B.czas(2000);
  await A.sync();
  await B.sync();
  await A.sync();
  for (const D of [A, B]) {
    assert.strictEqual(D.dane.ins.a, 'yes'); assert.strictEqual(D.dane.ins.b, 'no');
    assert.deepStrictEqual(D.dane.ins.notatki.map(n => n.id).sort(), [1, 2, 3]);
  }
});

test('pkt 7: to samo pole zmienione na obu urządzeniach – wygrywa nowsza zmiana', () => {
  const b = { pole: 'stare', inne: 1 }, w = v => ({ h: S.stabilny(v), t: 0, n: S.stabilny(v).length, w: v });
  const L = Object.assign(w({ pole: 'tutaj', inne: 1 }), { t: 100 }), R = Object.assign(w({ pole: 'tam', inne: 1 }), { t: 200 });
  const wynik = S.scal({ k: { h: L.h, t: L.t, n: L.n } }, { k: L.w }, { v: 1, r: { k: R }, p: {} }, { k: w(b) }, 300);
  assert.deepStrictEqual(wynik.doLokalnie.k, { pole: 'tam', inne: 1 });
});

test('pkt 7: zmiana zrobiona tutaj w trakcie synchronizacji nie jest nadpisana, a jej plik idzie na Dysk', async () => {
  const G = dysk(), A = urzadzenie(G, { ins: { a: '', b: '' } }, { plikiOsobno: true });
  await A.sync();
  const B = urzadzenie(G, {}, { plikiOsobno: true });
  await B.sync();
  B.dane.ins.b = 'no'; B.czas(1000);
  await B.sync();
  // trzecie urządzenie ze starszą wersją rekordu; w trakcie jego synchronizacji użytkownik wpisuje odpowiedź i dodaje zdjęcie
  const dane = { ins: { a: '', b: '' } };
  let odczyty = 0;
  const C = urzadzenie(G, dane, { plikiOsobno: true, odczyt: async () => {
    if (++odczyty === 2) { dane.ins.a = 'yes'; dane.ins.foto = new Blob(['zdjecie'], { type: 'image/jpeg' }); }
    return { ins: Object.assign({}, dane.ins) };
  } });
  await C.sync();
  assert.strictEqual(dane.ins.a, 'yes', 'zmiana zrobiona w trakcie została');
  assert.strictEqual(dane.ins.b, 'no', 'zmiana z drugiego urządzenia też');
  const D = urzadzenie(G, {}, { plikiOsobno: true });
  await D.sync();
  assert.strictEqual(D.dane.ins.a, 'yes');
  assert.ok(D.dane.ins.foto instanceof Blob, 'plik dodany w trakcie dotarł na inne urządzenie');
  assert.strictEqual(await D.dane.ins.foto.text(), 'zdjecie');
});

test('pkt 7: zdjęcia (zid) scalane po tożsamości, nie po pozycji – zdjęcie nie dostaje cudzego punktu', () => {
  const w = v => ({ h: S.stabilny(v), t: 0, n: S.stabilny(v).length, w: v });
  const a = { zid: 'a', tap: 1 }, b = { zid: 'b', tap: 2 }, c = { zid: 'c', tap: 3 };
  const B = { photos: [a, b] }, Lw = { photos: [b, c] }, Rw = { photos: [{ zid: 'a', tap: 5 }, b] };
  const L = Object.assign(w(Lw), { t: 100 }), R = Object.assign(w(Rw), { t: 200 });
  const wynik = S.scal({ k: { h: L.h, t: L.t, n: L.n } }, { k: Lw }, { v: 1, r: { k: R }, p: {} }, { k: w(B) }, 300);
  const zdj = wynik.doLokalnie.k.photos;
  assert.deepStrictEqual(zdj.find(x => x.zid === 'b'), b, 'zdjęcie b zostaje ze swoim punktem');
  assert.deepStrictEqual(zdj.find(x => x.zid === 'c'), c, 'nowe zdjęcie z telefonu zostaje');
  assert.ok(zdj.every(x => x.zid !== 'a' || x.tap === 5), 'a: usunięte tutaj albo z edycją z tabletu, nigdy z punktem innego zdjęcia');
});

test('pkt 7: pytania (questionId) po zmianie kolejności – ustawienie zostaje przy swoim pytaniu', () => {
  const w = v => ({ h: S.stabilny(v), t: 0, n: S.stabilny(v).length, w: v });
  const a = { questionId: 'a', default: 'pass' }, b = { questionId: 'b', default: 'pass' };
  const Lw = { items: [b, a] }, Rw = { items: [{ questionId: 'a', default: 'fail' }, b] };
  const L = Object.assign(w(Lw), { t: 100 }), R = Object.assign(w(Rw), { t: 200 });
  const wynik = S.scal({ k: { h: L.h, t: L.t, n: L.n } }, { k: Lw }, { v: 1, r: { k: R }, p: {} }, { k: w({ items: [a, b] }) }, 300);
  const it = wynik.doLokalnie.k.items;
  assert.equal(it.find(x => x.questionId === 'a').default, 'fail');
  assert.equal(it.find(x => x.questionId === 'b').default, 'pass');
  assert.deepStrictEqual(it.map(x => x.questionId), ['b', 'a'], 'kolejność zmieniona tylko tutaj zostaje');
});

test('pkt 1: dawny „test.json” zmieniony przez starą wersję w trakcie migracji nie jest usuwany', async () => {
  const G = dysk(), A = urzadzenie(G, { a: { x: 1 } });
  await A.sync();
  const folder = [...G.pliki.values()].find(f => f.name === 'OEST – dane').id, w = { y: 1 };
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

test('pkt 7: wspólne pole relacji (shiftId) nie jest tożsamością – wcześniejsze wpisy historii nie znikają', () => {
  const w = v => ({ h: S.stabilny(v), t: 0, n: S.stabilny(v).length, w: v });
  const h0 = { shiftId: 's', s: 'open' }, h1 = { shiftId: 's', s: 'hold' }, h2 = { shiftId: 's', s: 'done' };
  const Lw = { history: [h0, h1] }, Rw = { history: [h0, h2] };
  const L = Object.assign(w(Lw), { t: 100 }), R = Object.assign(w(Rw), { t: 200 });
  const wynik = S.scal({ k: { h: L.h, t: L.t, n: L.n } }, { k: Lw }, { v: 1, r: { k: R }, p: {} }, { k: w({ history: [h0] }) }, 300);
  assert.deepStrictEqual(wynik.doLokalnie.k.history[0], h0, 'h0 zostaje');
  assert.ok(wynik.doLokalnie.k.history.length >= 2);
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
