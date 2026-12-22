# Task ps03 (Grzegorz 22/12/2026: "1 tak" (PR 289 points 1 and 7 split into small queue tasks; Claude reviews all before merge)): the sync keeps the changes made on both devices to the same record

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/ps02.test.cjs`
- `moduly/dysk/dysk.js`
- `quality/required-tests.json`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/sync-pomoc.cjs (NEW)`
- `app/tests/ps03.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
Tasks ps01 and ps02 added the field merge. Now `jeden(nazwa, powod, lista)` keeps a merge base per store in its state (`st.b`), passes it to `scal`, and does not overwrite a record that was changed here while the sync was running.

## What to do
- In `synchronizacja.js`, function `jeden`:
  1. Right after the line that starts `var znak = znakPlikow(naDysku), zd =` add: `var baza = st.b || {}; // pkt 7: wspólna wersja – tylko to, co to urządzenie faktycznie ma u siebie (przyjęte albo wysłane stąd)`
  2. Replace the lines from `var w = scal(st.r, lok, zd), doLok = {}, zmienione = [];` up to and including the closing `}` of the `for (var k in w.doLokalnie)` loop with these lines (each line below is one line of code: copy the text between the backticks, keeping its spaces)

`        var w = scal(st.r, lok, zd, baza, deps.teraz()), doLok = {}, zmienione = [], mapa = {};`
`        async function naLokalne(k, v) {`
`          var ref = odnosniki(v);`
`          for (var j = 0; j < ref.length; j++) if (!mapa[ref[j]]) mapa[ref[j]] = moje && moje[ref[j]] || (w.zdalny.p[ref[j]] ? await pobierzPlik(G, w.zdalny.p, ref[j]) : null);`
`          try { doLok[k] = dekoduj(v, mapa); } catch (e) { if (!/SYNC_FILE/.test(String(e && e.message))) throw e; delete doLok[k]; } // plik jeszcze nie dotarł na Dysk: rekord poczeka`
`        }`
`        for (var k in w.doLokalnie) { if (w.doLokalnie[k] === null) doLok[k] = null; else await naLokalne(k, w.doLokalnie[k]); }`
`        if (Object.keys(doLok).length) {`
`          // pkt 7: rekord zmieniony tutaj w trakcie tej synchronizacji nie jest nadpisywany – zmiana z innego urządzenia scalana z nim po polach`
`          var moje2 = a.plikiOsobno ? {} : null, teraz = await koduj((await a.odczyt()) || {}, moje2);`
`          // pliki dodane tutaj w trakcie synchronizacji idą na Dysk razem z resztą (scalony rekord może się do nich odnosić)`
`          if (moje2) Object.keys(moje2).forEach(function (id) { if (!mapa[id]) mapa[id] = moje2[id]; if (moje && !moje[id]) moje[id] = moje2[id]; });`
`          for (var k2 in doLok) {`
`            if (stabilny(teraz[k2]) === stabilny(lok[k2])) continue;`
`            if (teraz[k2] === undefined || doLok[k2] === null || lok[k2] === undefined) { delete doLok[k2]; continue; } // następna synchronizacja wyśle nowszą zmianę stąd`
`            var m2 = scalPola(lok[k2], teraz[k2], w.doLokalnie[k2], true), e2 = wpisZ(m2, Math.max(deps.teraz(), (w.zdalny.r[k2] || {}).t + 1 || 0));`
`            w.zdalny.r[k2] = e2;`
`            await naLokalne(k2, m2);`
`          }`
`        }`
  3. In the code you just inserted, after the line `w.zdalny.r[k2] = e2;` add `w.zmienZdalny = true;`.
  4. Directly before the line `st.wyslij = 0; st.znak = nowyZnak;` insert these lines (each line below is one line of code: copy the text between the backticks, keeping its spaces)

`        // baza scalania: rekord, który jest teraz tutaj w tej samej wersji co na Dysku (nieprzyjęte zapisy z innego urządzenia – bez zmian)`
`        var nb = Object.assign({}, baza);`
`        Object.keys(w.zdalny.r).forEach(function (k) {`
`          var e = w.zdalny.r[k], L = st.r[k];`
`          if (!L || L.h !== e.h || !!L.u !== !!e.u) return;`
`          if (e.u || e.w === undefined) delete nb[k]; else nb[k] = { h: e.h, w: e.w };`
`        });`
`        st.b = nb;`
- Create the test helper `app/tests/sync-pomoc.cjs` with exactly this content (each line below is one line of the file: copy the text between the backticks, keeping its spaces)

`// Dysk i baza w pamięci do testów synchronizacji: ten sam „Dysk” dla kilku urządzeń, każde z własną bazą stanu i danymi.`
`const S = require('../../moduly/synchronizacja/synchronizacja.js');`
`function dysk() {`
`  const pliki = new Map(); let nr = 0, czas = 0;`
`  const log = { upload: [], update: [], remove: [] };`
`  const meta = f => ({ id: f.id, name: f.name, mimeType: f.mimeType, modifiedTime: String(f.czas), md5Checksum: S.stabilny(f.tresc).length + ':' + f.czas, size: String(f.tresc.length) });`
`  const dodaj = (rodzic, name, tresc, mimeType, props) => { const f = { id: 'f' + (++nr), rodzic, name, tresc, mimeType: mimeType || 'application/json', props: props || {}, czas: ++czas }; pliki.set(f.id, f); return f; };`
`  return {`
`    pliki, log, dodaj, ready: async () => true, background: fn => fn(),`
`    ensureFolder: async (name, rodzic) => meta([...pliki.values()].find(f => f.rodzic === rodzic && f.name === name) || dodaj(rodzic, name, '', 'application/vnd.google-apps.folder')),`
`    listFiles: async rodzic => [...pliki.values()].filter(f => f.rodzic === rodzic).map(meta),`
`    downloadFile: async id => { const f = pliki.get(id); if (!f) throw Error('http404'); return new TextEncoder().encode(f.tresc); },`
`    uploadFile: async (rodzic, name, blob, props) => { const f = dodaj(rodzic, name, await blob.text(), undefined, props); log.upload.push(name); return meta(f); },`
`    updateFile: async (id, blob, name) => { const f = pliki.get(id); f.tresc = await blob.text(); if (name) f.name = name; f.czas = ++czas; log.update.push(f.name); return meta(f); },`
`    findFile: async (rodzic, name, props) => { const f = [...pliki.values()].find(x => (!rodzic || x.rodzic === rodzic) && Object.keys(props || {}).every(k => x.props[k] === props[k])); return f ? meta(f) : null; },`
`    removeFile: async id => { log.remove.push(pliki.get(id) && pliki.get(id).name); pliki.delete(id); }`
`  };`
`}`
`function bazaWPamieci() {`
`  const m = new Map();`
`  const db = { transaction() { const t = { objectStore: () => ({ get: k => ({ result: m.has(k) ? structuredClone(m.get(k)) : undefined }), put: (v, k) => { m.set(k, structuredClone(v)); } }) }; setImmediate(() => t.oncomplete && t.oncomplete()); return t; } };`
`  return () => Promise.resolve(db);`
`}`
`function urzadzenie(G, dane, opcje) {`
`  let teraz = Date.UTC(2026, 11, 7, 10, 0, 0);`
`  const api = S.create({ konto: () => 'konto@test', baza: bazaWPamieci(), teraz: () => teraz, pozniej: () => 0, przestan: () => {}, zmienione: () => {}, google: () => G, urzadzenie: async () => ({ wolne: null, calkowite: null, taryfowa: false }) });`
`  const ad = Object.assign({ odczyt: async () => structuredClone(dane), zapis: async z => { Object.keys(z).forEach(k => { if (z[k] === null) delete dane[k]; else dane[k] = z[k]; }); } }, opcje || {});`
`  api.zarejestruj('test', ad);`
`  return { dane, sync: async () => { teraz += 31000; await api.teraz(); }, czas: ms => { teraz += ms; } };`
`}`
`const plikiMagazynu = G => [...G.pliki.values()].filter(f => /^test\./.test(f.name)).map(f => f.name).sort();`
`module.exports = { S, dysk, urzadzenie, plikiMagazynu };`
- Create `app/tests/ps03.test.cjs`: first `require('../../moduly/narzedzia/narzedzia.js')`, then `const { dysk, urzadzenie } = require('./sync-pomoc.cjs')`. Tests:
  1. `A = urzadzenie(G, { ins: { a: '', b: '', notatki: [{ id: 1, t: 'x' }] } })`, sync A, `B = urzadzenie(G, {})`, sync B; then A sets `ins.a = 'yes'` and pushes `{ id: 2 }` to `notatki`, `A.czas(1000)`; B sets `ins.b = 'no'` and pushes `{ id: 3 }`, `B.czas(2000)`; sync A, B, A. On both devices `ins.a` is `'yes'`, `ins.b` is `'no'` and the sorted note ids are `[1, 2, 3]`.
  2. A change made here during the sync is kept: A and B with `{ ins: { a: '', b: '' } }` and `{ plikiOsobno: true }`, both synced; B sets `ins.b = 'no'`, `B.czas(1000)`, syncs. A third device C starts with `{ ins: { a: '', b: '' } }` and an `odczyt` that, on its second call, sets `ins.a = 'yes'` and `ins.foto = new Blob(['zdjecie'], { type: 'image/jpeg' })` before returning a copy. After C syncs: C has `ins.a === 'yes'` and `ins.b === 'no'`; a fourth device D (empty, `plikiOsobno: true`) after one sync has `ins.a === 'yes'` and a Blob `ins.foto` with text `'zdjecie'`.
  Test 1 fails before this change.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.
- Do not change any other file. Keep every other function as it is.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/ps03.test.cjs app/tests/synchronizacja.test.cjs` passes.
