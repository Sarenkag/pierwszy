# Task dys01 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 1 of 10): one module owns all Google Drive folder paths and the move of the old folders

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/narzedzia/narzedzia.js`
- `app/tests/nap023.test.cjs`
- `quality/required-tests.json`

## Change / create
- `moduly/dysk/dysk.js` (NEW)
- `app/tests/dys01.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
Today the app makes "OEST Raporty", "OEST Zdjęcia", "OEST – dane" and "OEST Backup" in the root of the user's Drive. Everything moves under "Smart Managed Solutions/OEST App" with the subfolders "Inspekcje", "Reactive", "Zdjęcia", "Backup". The app sees only its own files (scope drive.file). Later tasks connect this module; this task only creates it.

## What to do
- Create `moduly/dysk/dysk.js`, global `OESTDysk`, plain JS in the same wrapper style as `moduly/narzedzia/narzedzia.js` (also `module.exports`). Comments in Polish. Lines with Polish folder names in strings end with the comment `// i18n-ok: nazwa folderu na Dysku`. Read `folderyDysku` from `OESTNarzedzia`, with `require('../narzedzia/narzedzia.js')` in Node.
- `sciezka(klucz)` returns a new array: `apka` = `['Smart Managed Solutions', 'OEST App']`; `inspekcje`, `reactive`, `zdjecia`, `backup` = the same two names plus `'Inspekcje'`, `'Reactive'`, `'Zdjęcia'`, `'Backup'`. An unknown key throws `Error('FOLDER_NAME')`.
- `folder(dysk, klucz)` returns Promise of the folder id. The first name is made with `dysk.ensureFolder(name, '')`, the others one inside another through `OESTNarzedzia.folderyDysku`.
- `raport(folder)` returns the path of a report inside "OEST App": an array whose first element is `'Reactive'` stays the same; every other array gets `'Inspekcje'` in front.
- `folderKopii(dysk, id)` returns Promise of `{ id, name }`, the folder for the settings backup. With an `id`, ask `dysk.folder(id)`; when it answers and its `trashed` is not true, return its id and name. With no `id`, a trashed folder or an error containing `404`, return `{ id: await folder(dysk, 'backup'), name: 'Backup' }`. Any other error is thrown on.
- `przenies(dysk)` moves the old root folders. `dysk` has: `listFiles(parentId)` giving `[{ id, name, mimeType, parents }]` (`'root'` = Drive root), `ensureFolder(name, parentId)`, `przesun(id, fromId, toId, newName)`, `doKosza(id)`. The old names live only here, in one list `STARE`. Steps:
  1. List `'root'`. Keep only folders (mimeType `application/vnd.google-apps.folder`) whose name is in `STARE`. None: return without creating anything.
  2. Make the "OEST App" folder with `folder(dysk, 'apka')`.
  3. For every "OEST Raporty" folder first take out its child folder "Reactive" to the target "Reactive", and its files whose name starts with `BOT STOP ` into that target folder.
  4. Then put each old folder at its target: "OEST Raporty" to "Inspekcje", "OEST Zdjęcia" to "Zdjęcia", "OEST – dane" and "OEST Backup" to "Backup".
  - Putting a folder at a target: list the children of "OEST App" (or of the target's parent). No folder with the target name: one `przesun` call moves and renames the whole folder, so its id and contents stay. A folder with the target name exists: move the children one by one; for a child folder whose name exists in the target do the same one level down; two files with the same name both stay. Then list the old folder again and call `doKosza` only when the list is empty.
  - `fromId` is `parents[0]` of the item, or the id of the folder that was listed when `parents` is missing.
  - Never copy, upload or delete a file. A repeated run finds nothing to do. An error stops the run and is thrown, so the next run continues.
- Create `app/tests/dys01.test.cjs` (`node:test`, `node:assert/strict`) with a small fake Drive in memory (folders and files with id, name, parent, trashed). Tests: the five paths; `raport` for Tower A and Reactive; `przenies` run twice: every file id still exists exactly once, sits at the right new place, root holds only "Smart Managed Solutions", the second run makes no call to `przesun` or `doKosza`; a target that already exists is merged without a second folder of the same name; an error in the middle and a new run lose nothing; `folderKopii` for an empty id, a trashed folder and a good folder.
- Add `app/tests/dys01.test.cjs` to `quality/required-tests.json` in the form of the other entries.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/dys01.test.cjs` passes.
