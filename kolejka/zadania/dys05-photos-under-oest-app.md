# Task dys05 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 5 of 10): photos go to "OEST App/Zdjęcia"

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `moduly/zdjecia/zdjecia.js`
- `app/www/zdjecia-ui.js`
- `app/tests/zdjecia.test.cjs`
- `app/tests/nap010.test.cjs`
- `app/tests/dys01.test.cjs`

## Change / create
- `moduly/zdjecia/zdjecia.js`
- `app/www/zdjecia-ui.js`
- `app/tests/dys01.test.cjs`

## Background
The photo module keeps the id of its Drive folder in the saved settings (`rootId`). After the update that id can point to the old folder, so a saved id is valid only together with the path it was made for.

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `moduly/zdjecia/zdjecia.js`:
  - Read the module `OESTDysk` the same way the file reads `OESTNarzedzia` (global, in Node `require('../dysk/dysk.js')`).
  - Remove `rootName` from `DEFAULTS`. In `cleanSettings` delete `out.rootName`. Let `path` be `OESTDysk.sciezka('zdjecia').join('/')`: when `out.rootPath` is not equal to `path`, set `out.rootId = ''`; then set `out.rootPath = path`.
  - In `sync`, when `s.rootId` is empty, take the id from `OESTDysk.folder(drive, 'zdjecia')` and save it with `setSettings({ rootId: id, rootPath: s.rootPath })`. Keep `zapomnij` as it is.
  - In the function `synchronizacja`, add `'rootPath'` to the list `pomin` next to `'rootId'`, so it never travels to the other device.
  - The layout below the folder (month, day, category, file name) stays the same. Do not change the Drive limit here; the next task does that.
  - Update the comments that name the old folder.
- `app/www/zdjecia-ui.js`: in `dane()` the title uses `s.rootPath` instead of `s.rootName`. Nothing else.
- `app/tests/dys01.test.cjs`: add tests with `createStore` from `moduly/zdjecia/zdjecia.js`, with fake dependencies built like `fakeStore` and `fakeDrive` in `app/tests/nap010.test.cjs`: a synced photo lies under "Smart Managed Solutions", "OEST App", "Zdjęcia", month, day, category; saved settings with an old `rootId` and `rootName` and no `rootPath` do not use the old id; a second sync with the new saved id asks for no root folder again.
- `app/tests/zdjecia.test.cjs` stays as it is and green.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/dys01.test.cjs app/tests/zdjecia.test.cjs` passes.
