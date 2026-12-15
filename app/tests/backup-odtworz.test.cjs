// Odzyskiwanie raportów z kopii (moduly/raporty/odtworz.js, zadanie bk05, Grzegorz 15/12/2026):
// wybór po okresie (od–do włącznie) i zaznaczonych rodzajach, raport bez daty osobno, paczki plików do 18 MB.
globalThis.OESTT = globalThis.OESTT || ((pl) => pl); // tłumaczenie apki (OESTT) – w teście tekst PL
const test = require('node:test');
const assert = require('node:assert');
const O = require('../../moduly/raporty/odtworz.js');
const MB = 1048576;

const rep = (name, extra = {}) => Object.assign({ name, folder: ['Tower B', 'Taps/Shower Flushing'] }, extra);
const at = (y, m, d) => new Date(y, m - 1, d, 12, 0, 0).getTime(); // południe lokalne: dzień niezależny od strefy

test('rodzaj: Reactive z meta i z folderu, wszystko inne to PPM', () => {
  assert.strictEqual(O.rodzaj(rep('A', { meta: { type: 'reactive' } })), 'reactive');
  assert.strictEqual(O.rodzaj(rep('R', { folder: ['Reactive'] })), 'reactive');
  assert.strictEqual(O.rodzaj(rep('P', { meta: { type: 'pm' } })), 'ppm');
  assert.strictEqual(O.rodzaj({}), 'ppm');
});

test('wybierz: pierwszy i ostatni dzień zakresu włącznie, dzień poza zakresem i odznaczony rodzaj pominięte', () => {
  const lista = [rep('1', { at: at(2026, 11, 1) }), rep('2', { at: at(2026, 11, 8) }), rep('3', { at: at(2026, 11, 9) }),
    rep('R1', { folder: ['Reactive'], at: at(2026, 11, 5) }), rep('R2', { meta: { type: 'reactive' }, at: at(2026, 11, 5) })];
  const zakres = { od: '2026-11-01', do: '2026-11-08' };
  assert.deepStrictEqual(O.wybierz(lista, Object.assign({ reactive: false, ppm: true }, zakres)).wybrane.map(r => r.name), ['1', '2']);
  assert.deepStrictEqual(O.wybierz(lista, Object.assign({ reactive: true, ppm: false }, zakres)).wybrane.map(r => r.name), ['R1', 'R2']);
});

test('wybierz: raport bez daty wraca w bezDaty (apka nazwie go wprost)', () => {
  const w = O.wybierz([rep('bez', {}), rep('z', { at: at(2026, 11, 3) })], { od: '2026-11-01', do: '2026-11-08', reactive: true, ppm: true });
  assert.deepStrictEqual(w.bezDaty.map(r => r.name), ['bez']);
  assert.deepStrictEqual(w.wybrane.map(r => r.name), ['z']);
});

test('paczki: dokładnie max w jednej paczce, jedno bajt więcej dzieli na dwie', () => {
  const a = { name: 'a.docx', bytes: 10 }, b = { name: 'b.pdf', bytes: 10 };
  assert.deepStrictEqual(O.paczki([a, b], 20).paczki, [[a, b]]);
  assert.deepStrictEqual(O.paczki([a, b], 20).zaDuze, []);
  assert.deepStrictEqual(O.paczki([a, b], 19).paczki, [[a], [b]]);
});

test('paczki: plik sam większy od max dostaje swoją paczkę i trafia na listę zaDuze', () => {
  const a = { name: 'a.docx', bytes: 5 }, duzy = { name: 'duzy.pdf', bytes: 100 }, b = { name: 'b.pdf', bytes: 5 };
  const r = O.paczki([a, duzy, b], 20);
  assert.deepStrictEqual(r.paczki, [[a], [duzy], [b]]);
  assert.deepStrictEqual(r.zaDuze, [duzy]);
});

test('paczki: domyślny limit 18 MB (Gmail 25 MB minus tercja base64)', () => {
  const a = { name: 'a.docx', bytes: 10 * MB }, b = { name: 'b.pdf', bytes: 8 * MB };
  assert.deepStrictEqual(O.paczki([a, b]).paczki, [[a, b]]);
  assert.deepStrictEqual(O.paczki([{ name: 'c.pdf', bytes: 18 * MB + 1 }]).zaDuze.map(f => f.name), ['c.pdf']);
});

// --- uruchom (zadanie bk06): przebieg odzysku z Dysku, cały świat z deps jako fake'i ---

const zakres = { od: '2026-11-01', do: '2026-11-30', ppm: true };
const json = (r) => new TextEncoder().encode(JSON.stringify(r)); // data i rodzaj raportu są w .json na Dysku

// fake okienka kroków: linie = tytuły kroków, koniec = ostatnia linia wyniku (gotowe / blad)
const kroki = () => {
  const k = { linie: [], koniec: null };
  return { k, api: {
    start: () => {},
    krok: async (t, fn) => { k.linie.push(t); return fn(); },
    gotowe: (t) => { k.koniec = { ok: true, tekst: t }; },
    blad: (t) => { k.koniec = { ok: false, tekst: t }; },
    uwaga: () => {}, odhacz: () => {}, otwarte: () => true, zamknij: () => {}, zakonczone: () => !!k.koniec
  } };
};

const depsFake = (o = {}) => {
  const d = {
    google: async () => true,
    listaDysku: async () => [],
    pobierz: async () => new Uint8Array([1]),
    zip: async (plik) => plik.map(f => f.name),
    adresy: async () => ({ me: 'firmowy@oest.pl', priv: 'prywatny@oest.pl' }),
    wyslane: [], telefon: []
  };
  d.wyslij = async (m) => { d.wyslane.push(m); };
  d.naTelefon = async (n) => { d.telefon.push(n); };
  return Object.assign(d, { kroki: kroki().api }, o);
};

const nazwaPaczki = (n) => `OEST-raporty-${zakres.od}-${zakres.do}-${n}.zip`;

test('uruchom: brak logowania do Google kończy przebieg błędem', async () => {
  const { k, api } = kroki();
  const w = await O.uruchom(zakres, depsFake({ kroki: () => api, google: async () => false }));
  assert.strictEqual(w.ok, false);
  assert.strictEqual(k.koniec.tekst, 'Nie zalogowano do Google');
});

test('uruchom: brak raportów w okresie kończy przebieg komunikatem', async () => {
  const { k, api } = kroki();
  const w = await O.uruchom(zakres, depsFake({ kroki: () => api, listaDysku: async () => [] }));
  assert.strictEqual(w.ok, false);
  assert.strictEqual(k.koniec.tekst, 'Nie znaleziono raportów z tego okresu');
});

test('uruchom: dwie paczki jadą mailem do obu adresów i na telefon', async () => {
  const { k, api } = kroki(), d = depsFake({
    kroki: () => api,
    listaDysku: async () => [{ name: 'PPM 01112026', json: 'j1', pdf: 'p1' }, { name: 'PPM 02112026', json: 'j2', pdf: 'p2' }],
    // po 12 MB na raport: limit 18 MB nie mieści obu, więc dwie paczki
    pobierz: async (id) => (id[0] === 'j' ? json({ at: at(2026, 11, +id[1]) }) : new Uint8Array(12 * MB))
  });
  const w = await O.uruchom(Object.assign({}, zakres, { pdf: true, firmowy: true, prywatny: true, telefon: true }), d);
  assert.strictEqual(w.ok, true);
  assert.strictEqual(k.koniec.ok, true);
  assert.deepStrictEqual(d.wyslane.map(m => m.toList[0]), ['firmowy@oest.pl', 'prywatny@oest.pl', 'firmowy@oest.pl', 'prywatny@oest.pl']);
  assert.deepStrictEqual(d.wyslane.map(m => m.files[0].name), [nazwaPaczki(1), nazwaPaczki(1), nazwaPaczki(2), nazwaPaczki(2)]);
  assert.deepStrictEqual(d.wyslane.map(m => m.files[0].dane), [['PPM 01112026.pdf'], ['PPM 01112026.pdf'], ['PPM 02112026.pdf'], ['PPM 02112026.pdf']]);
  assert.deepStrictEqual(d.telefon, [nazwaPaczki(1), nazwaPaczki(2)]);
});

test('uruchom: raport z błędem pobrania nie zatrzymuje przebiegu i jest na końcu z powodem', async () => {
  const { k, api } = kroki(), d = depsFake({
    kroki: () => api,
    listaDysku: async () => [{ name: 'PPM 01112026', json: 'j1', pdf: 'p1' }, { name: 'PPM 02112026', json: 'j2', pdf: 'p2' }],
    pobierz: async (id) => {
      if (id === 'p1') throw Error('DRIVE_404');
      return id[0] === 'j' ? json({ at: at(2026, 11, 2) }) : new Uint8Array([1, 2, 3]);
    }
  });
  const w = await O.uruchom(Object.assign({}, zakres, { pdf: true, firmowy: true }), d);
  assert.strictEqual(w.ok, false);
  assert.deepStrictEqual(w.nieudane.map(x => x.name), ['PPM 01112026']);
  assert.strictEqual(k.koniec.tekst, 'Nie zrobiono: PPM 01112026 – DRIVE_404');
  assert.deepStrictEqual(d.wyslane.map(m => m.files[0].name), [nazwaPaczki(1)]); // reszta dostarczona
});

test('uruchom: drugie wywołanie w trakcie przebiegu zwraca to samo promise', async () => {
  const { api } = kroki();
  let zalogowano, google = 0;
  const czekam = new Promise(r => { zalogowano = r; });
  const d = depsFake({ kroki: () => api, google: () => { google++; return czekam; } });
  const pierwszy = O.uruchom(zakres, d), drugi = O.uruchom(zakres, d);
  assert.strictEqual(pierwszy, drugi);
  zalogowano(true);
  await Promise.all([pierwszy, drugi]);
  assert.strictEqual(google, 1);
});
