# Task dys03 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 3 of 10): reports go to "OEST App/Inspekcje" and "OEST App/Reactive"

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `moduly/raporty/raporty.js`
- `moduly/wysylka/wysylka.js`
- `app/tests/raporty.test.cjs`
- `app/tests/raporty-wysylka.test.cjs`

## Change / create
- `moduly/raporty/raporty.js`
- `moduly/wysylka/wysylka.js`
- `app/tests/raporty.test.cjs`
- `app/tests/raporty-wysylka.test.cjs`

## Background
Grzegorz allowed on 20/12/2026 to change the expected folder path in the two protected report tests, only the path and only this once ("Tak, tylko ścieżkę, ten raz"). Every other check in them stays.

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `moduly/raporty/raporty.js`:
  - Read the module `OESTDysk` the same way the file reads `OESTNarzedzia` (global, in Node `require('../dysk/dysk.js')`).
  - Remove `rootName` from `LIMITS`. `root(drive)` returns the id of "OEST App" from `OESTDysk.folder(drive, 'apka')` and keeps it in `rootId` as today.
  - In `sync`, ask for the parent with `folderId(OESTDysk.raport(r.folder))`. The stored field `r.folder`, the JSON file and the local archive stay unchanged.
  - In `driveList`, walk two folders instead of the old root: the folder `inspekcje` with the start path `[]` and the folder `reactive` with the start path `['Reactive']`, both from `OESTDysk.folder`. Never walk "OEST App" itself, because it also holds photos and backup. The returned `folder` values stay as today, so `fromDrive` still accepts them.
  - There is no automatic deletion of reports on Drive today. Add none.
  - Update the comments that name "OEST Raporty" to the new path.
- `moduly/wysylka/wysylka.js`: only the comment that names "OEST Raporty" gets the new path. No code change.
- `app/tests/raporty.test.cjs`: in the test of the sent report the expected folder list becomes `['root/Smart Managed Solutions', 'f1/OEST App', 'f2/Inspekcje', 'f3/Tower B', 'f4/Taps Shower Flushing']` and the parent key becomes `'f4/Taps Shower Flushing'`. Change the old path in titles and comments. Nothing else.
- `app/tests/raporty-wysylka.test.cjs`: the same expected list for Tower B, and `['root/Smart Managed Solutions', 'f1/OEST App', 'f2/Reactive']` for Reactive. Change the old path in titles and comments. Nothing else.
- Keep the same number of asserts in both tests.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/raporty.test.cjs app/tests/raporty-wysylka.test.cjs` passes.
