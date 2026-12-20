# Task dys04 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 4 of 10): phone and tablet sync data goes to "OEST App/Backup"

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `app/tests/synchronizacja.test.cjs`
- `app/tests/nap075.test.cjs`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `app/tests/synchronizacja.test.cjs`
- `app/tests/nap075.test.cjs`

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `moduly/synchronizacja/synchronizacja.js`:
  - Read the module `OESTDysk` the same way the file reads `OESTNarzedzia` (global, in Node `require('../dysk/dysk.js')`).
  - Remove the constant `FOLDER`. In `folderDanych(G)` the id comes from `OESTDysk.folder(G, 'backup')`; it no longer calls `G.folders()` or `G.createFolder()`. Keep the memory per account in `foldery` and the reset after a 404 exactly as they are.
  - The subfolder `pliki`, the file names of the stores, the merge of two files with the same name, the daily limit and the space guard stay unchanged.
  - Other files can now lie in the same folder (copies of the settings named `OEST-settings-...json`). The code takes only files named exactly like a store; keep it so.
  - Update the comments that name the old folder.
- `moduly/synchronizacja/README.md`: replace the old folder name with the new path and say that `moduly/dysk/dysk.js` owns the path.
- `app/tests/synchronizacja.test.cjs`: keep every existing test. Add one test with a fake Drive whose `ensureFolder` records name and parent: after a run the records are the path "Smart Managed Solutions", "OEST App", "Backup", one inside another; `createFolder` was never called; a file `OEST-settings-x.json` in the list is not downloaded.
- `app/tests/nap075.test.cjs`: only the old folder name in the fake `folders` changes to `'Backup'`. Every check stays.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/synchronizacja.test.cjs app/tests/nap075.test.cjs` passes.
