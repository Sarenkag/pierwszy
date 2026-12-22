# Task pp04 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, point 8): a damaged store file on Drive is kept under a new name, not overwritten

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `app/tests/synchronizacja.test.cjs`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `app/tests/synchronizacja.test.cjs`

## Background
In `jeden(...)`, `pobierzDokument(G, id)` reads each store file (`<store>.json`) from Drive. When the file is not valid JSON, it returns an empty store `{ v: 1, r: {}, p: {} }`, and the sync then writes this device's data over that file. The data of the other device is then lost until it syncs again. The fix keeps the damaged file on Drive under a new name and goes on as if the file were missing.

## What to do
- `moduly/synchronizacja/synchronizacja.js`:
  - `pobierzDokument` takes the file object instead of its id: `async function pobierzDokument(G, f)`. New body:
    `var b, d; try { b = await pobierz(G, f.id); } catch (e) { if (/404/.test(String(e && e.message))) return null; throw e; } try { d = JSON.parse(tekst(b)); } catch (e) { if (!(e instanceof SyntaxError)) throw e; pilnuj(); var t = new Blob([b], { type: 'application/json' }); await G.updateFile(f.id, t, String(f.name || 'dane').replace(/\.json$/, '') + '.uszkodzony-' + dzis() + '.json'); await policz(t.size); return null; } return d && d.v === 1 && d.r && typeof d.r === 'object' ? { v: 1, r: d.r, p: d.p || {} } : { v: 1, r: {}, p: {} };`
  - Above it write this comment: `// null = pliku nie ma (404) albo jest uszkodzony (przegląd 07/12/2026, pkt 8): uszkodzonego nie nadpisujemy – zostaje na Dysku pod nazwą „….uszkodzony-rrrr-mm-dd.json”, magazyn idzie dalej z pozostałymi plikami`.
  - In `jeden(...)` change the call `pobierzDokument(G, naDysku[i].id)` to `pobierzDokument(G, naDysku[i])`. Do not change any other call, constant or logic.
- `moduly/synchronizacja/README.md`: add one sentence where the store file on Drive is described: a damaged store file (not valid JSON) is renamed to `<store>.uszkodzony-rrrr-mm-dd.json` and a new store file is written; nothing is deleted from Drive.
- `app/tests/synchronizacja.test.cjs`: add one test at the end that uses the existing `fakeDysk` and `sroda` helpers and the constant `DZIEN`: Drive lists one file `{ id: 'f1', name: 'test.json', mimeType: 'application/json', size: '10', modifiedTime: '2026-12-18T09:00:00Z', md5Checksum: 'c1' }`, `downloadFile` returns `'{"v":1,"r":'` (cut JSON), `updateFile` records its arguments. After `await s.api.teraz()`: `updateFile` was called once with `'f1'` and the name `'test.uszkodzony-' + DZIEN + '.json'`, and `disk.wyslane` contains `'test.json'` (a new store file). This test fails without the change. The other tests in this file stay as they are and green.
- Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/synchronizacja.test.cjs` passes.
