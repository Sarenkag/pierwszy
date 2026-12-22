# Task ps05 (Grzegorz 22/12/2026: "1 tak" (PR 289 points 1 and 7 split into small queue tasks; Claude reviews all before merge)): the store goes to Drive in 16 parts and only a changed part is sent

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/synchronizacja.test.cjs`
- `app/tests/sync-pomoc.cjs`
- `app/tests/nap075.test.cjs`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/synchronizacja.test.cjs`
- `app/tests/nap075.test.cjs`

## Background
Each store is one file `<store>.json` on Drive, so one changed record sends and downloads the whole store. Task ps04 added `CZESCI` and `czesc(k)`. Now `jeden` keeps the store in files `<store>.NN.json`, sends and downloads only changed parts, reads the old single file once, splits it into parts and removes it when nobody changed it meanwhile. The device state keeps per part: `st.zn` (part marks) and `st.zc` (last known part documents), instead of `st.znak` and `st.zd`.

## What to do
- In `synchronizacja.js`, function `jeden`:
  1. Replace the lines from `var folder = await folderDanych(G), nazwaPliku = nazwa + '.json';` up to and including the closing `}` of the download `for` loop (this includes the `var baza = st.b || {};` line from task ps03) with these lines (each line below is one line of code: copy the text between the backticks, keeping its spaces)

`        // magazyn na Dysku w CZESCI plikach „nazwa.NN.json” (przegląd 07/12/2026, pkt 1): zmiana wysyła tylko część, w której jest`
`        // zmieniony rekord, nie cały magazyn; pobierana też tylko część, która zmieniła się od ostatniego razu.`
`        // Dawny jeden plik „nazwa.json” (PR 286) jest wczytywany, rozkładany na części i usuwany, gdy części są już na Dysku.`
`        var folder = await folderDanych(G), czesci = {}, dawne = [];`
`        (lista || await listaFolderu(G)).forEach(function (f) {`
`          if (!f || f.mimeType === TYP) return;`
`          if (f.name === nazwa + '.json') { dawne.push(f); return; }`
`          var m = /^([\w-]+)\.(\d{2})\.json$/.exec(f.name || '');`
`          if (m && m[1] === nazwa) (czesci[m[2]] = czesci[m[2]] || []).push(f);`
`        });`
`        var zn = st.zn || {}, zc = st.zc || {}, zd = { v: 1, r: {}, p: {} }, glowne = {}, zbedne = [], znaki = {}, znane = {}, usun = [];`
`        var baza = st.b || {}; // pkt 7: wspólna wersja – tylko to, co to urządzenie faktycznie ma u siebie (przyjęte albo wysłane stąd)`
`        for (var c in czesci) {`
`          var lst = czesci[c].sort(function (x, y) { return x.id < y.id ? -1 : 1; }), znak = znakPlikow(lst), d = null;`
`          if (znak && znak === zn[c] && zc[c] && lst.length === 1) { d = zc[c]; glowne[c] = lst[0].id; } // część bez zmian: bez pobierania`
`          else for (var i = 0; i < lst.length; i++) {`
`            var x = await pobierzDokument(G, lst[i]);`
`            if (!x) continue;`
`            if (!glowne[c]) { glowne[c] = lst[i].id; d = x; } else { d = scalZdalne(d, x); zbedne.push(lst[i].id); }`
`          }`
`          if (!d) continue;`
`          znane[c] = d; znaki[c] = znak; zd = scalZdalne(zd, d);`
`        }`
`        for (var q = 0; q < dawne.length; q++) { var dd = await pobierzDokument(G, dawne[q]); if (dd) { zd = scalZdalne(zd, dd); usun.push(dawne[q].id); } }`
  2. Replace the lines from `var zmien = w.zmienZdalny || zbedne.length > 0;` up to and including the closing `}` of `if (zmien || !glowny) {` with these lines (each line below is one line of code: copy the text between the backticks, keeping its spaces)

`        if (moje) for (var id in moje) if (konto() === kto) await wyslijPlik(G, w.zdalny.p, id, moje[id]);`
`        if (a.pliki) await pliki_(G, a, w.zdalny.p, kto);`
`        if (konto() !== kto) return 'konto';`
`        // nowy dokument rozłożony na części; na Dysk idzie tylko część, której treść się zmieniła (albo której tam jeszcze nie ma)`
`        var nowe = {};`
`        function doCzesci(c) { return nowe[c] || (nowe[c] = { v: 1, r: {}, p: {} }); }`
`        Object.keys(w.zdalny.r).forEach(function (k) { doCzesci(czesc(k)).r[k] = w.zdalny.r[k]; });`
`        Object.keys(w.zdalny.p).forEach(function (id) { doCzesci(czesc(id)).p[id] = w.zdalny.p[id]; });`
`        var zapisane = {}, noweZnaki = {};`
`        Object.keys(znane).forEach(function (c) { if (!nowe[c] && !czesci[c].some(function (f) { return zbedne.indexOf(f.id) >= 0; })) { zapisane[c] = znane[c]; noweZnaki[c] = znaki[c]; } });`
`        for (var c2 in nowe) {`
`          var nd = nowe[c2];`
`          noweZnaki[c2] = znaki[c2] || '';`
`          if (glowne[c2] && znane[c2] && stabilny(nd) === stabilny(znane[c2]) && !czesci[c2].some(function (f) { return zbedne.indexOf(f.id) >= 0; })) { zapisane[c2] = nd; continue; }`
`          pilnuj();`
`          var tresc = new Blob([JSON.stringify(nd)], { type: 'application/json' });`
`          var wynik = glowne[c2] ? await G.updateFile(glowne[c2], tresc) : await G.uploadFile(folder, nazwa + '.' + c2 + '.json', tresc, { oestDane: nazwa });`
`          await policz(tresc.size);`
`          noweZnaki[c2] = znakPlikow([wynik]); zapisane[c2] = nd; // Dysk oddaje czas zmiany i sumę: następnym razem bez pobierania`
`        }`
`        for (var z = 0; z < zbedne.length; z++) await G.removeFile(zbedne[z]).catch(function () {});`
`        // dawny „nazwa.json” – treść jest już w częściach; usuwany tylko, gdy od odczytu nikt go nie zmienił (stara wersja apki na drugim`
`        // urządzeniu mogła w tym czasie dopisać dane – wtedy zostaje i następna synchronizacja wczyta go znowu)`
`        if (usun.length) {`
`          var teraz2 = await listaFolderu(G);`
`          for (var u = 0; u < usun.length; u++) {`
`            var by = dawne.filter(function (f) { return f.id === usun[u]; })[0], jest = teraz2.filter(function (f) { return f.id === usun[u]; })[0];`
`            if (jest && znakPlikow([jest]) && znakPlikow([jest]) === znakPlikow([by])) await G.removeFile(usun[u]).catch(function () {});`
`          }`
`        }`
  3. In the lines from step 2, append ` // blad-ok: best-effort cleanup, a failed removal retries next sync` to each of the two lines that end with `.catch(function () {});`.
  4. Replace `st.wyslij = 0; st.znak = nowyZnak; st.zd = nowyZnak ? w.zdalny : null;` with `st.wyslij = 0; st.zn = noweZnaki; st.zc = zapisane; delete st.znak; delete st.zd;`.
- In `synchronizacja.js`, function `szacuj(lista)`: replace the `for (var j = 0; ...)` line with `var zn = st.zn || {}; for (var j = 0; j < lista.length; j++) { var f = lista[j], m = /^([\w-]+)\.(\d{2})\.json$/.exec(f.name || ''); if (f.name === nazwaPliku || (m && m[1] === nazwy[i] && znakPlikow([f]) !== zn[m[2]])) pobrac += Number(f.size) || 0; }` and replace `JSON.stringify(st.zd || {})` with `JSON.stringify(st.zc || {})`.
- In `synchronizacja.js`, header comment: replace `w nim jeden plik JSON na magazyn i podfolder „pliki”;` with `w nim magazyn w 16 plikach JSON „nazwa.NN.json” i podfolder „pliki”;` and the next line `plik magazynu pobierany tylko, gdy zmienił się od ostatniego razu (czas zmiany i suma z listy folderu),` with `wysyłana i pobierana tylko część, która się zmieniła (czas zmiany i suma z listy folderu, przegląd 07/12/2026, pkt 1),`.
- `app/tests/synchronizacja.test.cjs`: in the test that makes `downloadFile` return cut JSON (the one that checks the name `'test.uszkodzony-' + DZIEN + '.json'`), replace the last assertion `assert.ok(disk.wyslane.indexOf('test.json') >= 0, ...)` with `assert.ok(disk.wyslane.indexOf('test.json') < 0, 'dawny plik magazynu nie jest nadpisywany');`. Change no other test in that file.
- At the end of `app/tests/synchronizacja.test.cjs` append these tests (the file already defines `test`, `assert` and `S`) (each line below is one line to append: copy the text between the backticks, keeping its spaces; an empty pair of backticks is an empty line)

`const { dysk, urzadzenie, plikiMagazynu } = require('./sync-pomoc.cjs');`
`// folder magazynu na Dysku = folder, w którym leżą jego części`
`const folderMagazynu = G => [...G.pliki.values()].find(f => /^test\.\d\d\.json$/.test(f.name)).rodzic;`
``
`test('pkt 1: magazyn w częściach na Dysku – zmiana jednego rekordu wysyła tylko jedną część', async () => {`
`  const G = dysk(), dane = {};`
`  for (let i = 0; i < 60; i++) dane['r' + i] = { nr: i, opis: 'x'.repeat(200) };`
`  const A = urzadzenie(G, dane);`
`  await A.sync();`
`  const czesci = plikiMagazynu(G);`
`  assert.ok(czesci.length > 1 && czesci.length <= 16, 'kilka części, najwyżej 16: ' + czesci.length);`
`  assert.ok(czesci.every(n => /^test\.\d\d\.json$/.test(n)));`
`  G.log.upload.length = 0; G.log.update.length = 0;`
`  A.dane.r7.opis = 'zmiana';`
`  await A.sync();`
`  assert.deepStrictEqual(G.log.upload, [], 'bez nowych plików');`
`  assert.strictEqual(G.log.update.length, 1, 'wysłana jedna część, nie cały magazyn');`
`});`
``
`test('pkt 1: drugie urządzenie dostaje rekordy z części; dawny jeden plik „test.json” wczytany i usunięty', async () => {`
`  const G = dysk(), A = urzadzenie(G, { a: { x: 1 }, b: { x: 2 } });`
`  await A.sync();`
`  const folder = folderMagazynu(G);`
`  const w = { y: 9 }, s = S.stabilny(w);`
`  G.dodaj(folder, 'test.json', JSON.stringify({ v: 1, r: { stary: { h: 'h', t: 5, n: s.length, w } }, p: {} }));`
`  const B = urzadzenie(G, {});`
`  await B.sync();`
`  assert.deepStrictEqual(B.dane, { a: { x: 1 }, b: { x: 2 }, stary: { y: 9 } });`
`  assert.ok(!plikiMagazynu(G).includes('test.json'), 'dawny plik usunięty po rozłożeniu na części');`
`  await A.sync();`
`  assert.deepStrictEqual(A.dane.stary, { y: 9 }, 'rekord z dawnego pliku dotarł też na pierwsze urządzenie');`
`});`
``
`test('pkt 8: uszkodzony plik części nie jest nadpisany – zostaje pod nazwą „uszkodzony”', async () => {`
`  const G = dysk(), A = urzadzenie(G, { a: { x: 1 } });`
`  await A.sync();`
`  const f = [...G.pliki.values()].find(x => /^test\.\d\d\.json$/.test(x.name));`
`  f.tresc = '{zepsute'; f.czas += 100;`
`  await A.sync();`
`  const zly = [...G.pliki.values()].find(x => /uszkodzony-\d{4}-\d\d-\d\d\.json$/.test(x.name));`
`  assert.ok(zly, 'plik odłożony pod inną nazwą');`
`  assert.strictEqual(zly.tresc, '{zepsute', 'treść uszkodzonego pliku bez zmian');`
`  const B = urzadzenie(G, {});`
`  await B.sync();`
`  assert.deepStrictEqual(B.dane, { a: { x: 1 } }, 'dane wróciły na Dysk w nowym pliku części');`
`});`
``
`test('pkt 1: dawny „test.json” zmieniony przez starą wersję w trakcie migracji nie jest usuwany', async () => {`
`  const G = dysk(), A = urzadzenie(G, { a: { x: 1 } });`
`  await A.sync();`
`  const folder = folderMagazynu(G), w = { y: 1 };`
`  const stary = G.dodaj(folder, 'test.json', JSON.stringify({ v: 1, r: { s1: { h: 'h1', t: 5, n: 7, w } }, p: {} }));`
`  const wyslij = G.uploadFile, zmien = G.updateFile;`
`  let raz = false;`
`  const wtracie = () => { if (!raz) { raz = true; stary.tresc = JSON.stringify({ v: 1, r: { s1: { h: 'h1', t: 5, n: 7, w }, s2: { h: 'h2', t: 6, n: 7, w: { y: 2 } } }, p: {} }); stary.czas += 1000; } };`
`  G.uploadFile = async (...x) => { wtracie(); return wyslij(...x); };`
`  G.updateFile = async (...x) => { wtracie(); return zmien(...x); };`
`  await A.sync();`
`  assert.ok(G.pliki.has(stary.id), 'plik zmieniony w trakcie zostaje');`
`  G.uploadFile = wyslij; G.updateFile = zmien;`
`  await A.sync();`
`  assert.deepStrictEqual(A.dane.s2, { y: 2 }, 'dopisany rekord wczytany przy następnej synchronizacji');`
`  assert.ok(!G.pliki.has(stary.id), 'potem usunięty');`
`});`
``
`test('pkt 7: zmiana z innego urządzenia, której tu jeszcze nie przyjęto (brak pliku), nie staje się bazą scalania', async () => {`
`  const G = dysk(), A = urzadzenie(G, { ins: { a: 0, b: 0 } }, { plikiOsobno: true });`
`  await A.sync();`
`  const B = urzadzenie(G, {}, { plikiOsobno: true });`
`  await B.sync();`
`  // A: b = 1 i zdjęcie; zapis części z indeksem pliku się nie udaje (sieć), część z rekordem – tak`
`  A.dane.ins.b = 1; A.dane.ins.foto = new Blob(['zdj'], { type: 'image/jpeg' }); A.czas(1000);`
`  const zmien = G.updateFile, wyslij = G.uploadFile, zly = async b => /"p":\{"f/.test(await b.text()) && !/\$oestPlik/.test(await b.text());`
`  G.updateFile = async (id, b, n) => { if (await zly(b)) throw Error('net'); return zmien(id, b, n); };`
`  G.uploadFile = async (r, n, b, p) => { if (/\.json$/.test(n) && await zly(b)) throw Error('net'); return wyslij(r, n, b, p); };`
`  await A.sync();`
`  G.updateFile = zmien; G.uploadFile = wyslij;`
`  await B.sync(); // rekord z odnośnikiem do pliku, którego indeksu jeszcze nie ma – nie przyjęty`
`  B.dane.ins.a = 1; B.czas(5000);`
`  await A.sync(); await B.sync(); await A.sync();`
`  const C = urzadzenie(G, {}, { plikiOsobno: true });`
`  await C.sync();`
`  assert.equal(C.dane.ins.a, 1, 'zmiana z tabletu');`
`  assert.equal(C.dane.ins.b, 1, 'zmiana z telefonu nie nadpisana');`
`  assert.ok(C.dane.ins.foto instanceof Blob, 'zdjęcie zostaje');`
`});`
- `app/tests/nap075.test.cjs`, only in the test `'pobranie i wysłanie danych nadal liczą się do dziennego limitu'`: the value stored under the key `ruch` is a running total for the day (`dolicz` in `synchronizacja.js`), so the old store file is now downloaded and then a part is uploaded, and there are two stored totals. Replace `s.licznik.reduce(function (a,b){ return a+b; },0)` with `s.licznik[s.licznik.length-1]` and keep the expected value `zd.length+s.wyslanie.bajty` and the message. Change nothing else in that file.
- Do not change any other file. Keep every other function as it is.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/synchronizacja.test.cjs app/tests/ps03.test.cjs app/tests/nap075.test.cjs` passes.
