# Task zdj01 (Grzegorz 17/12/2026 10:15 "Tak, tylko się nie wpychaj, tylko dodaj jako do kolejki."; scope: points 2 and 3 only): tablet finds photos whose Drive number did not arrive, and downloads do not count toward the 50 MB daily limit

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `moduly/zdjecia/zdjecia.js`
- `app/www/settings-google.js`

## Change / create
- `app/www/settings-google.js`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/synchronizacja/README.md`
- `moduly/zdjecia/zdjecia.js`

## Background
A photo record syncs from the phone to the tablet. The tablet downloads the photo file only when the record carries `driveId` (the file id in the "OEST Zdjęcia" folder). When the phone sent the record before the photo was uploaded to Drive, the tablet gets the record without `driveId` and never downloads the photo, so the inspection on the tablet has no photos. Every photo file on Drive has the appProperty `oestPhoto` = the photo record id (see `moduly/zdjecia/zdjecia.js`, `var props = { oestPhoto: r.id }`), so the tablet can find it by that id.

## What to do
1. `app/www/settings-google.js`, function `findFile(parentId,name,props)`: when `parentId` is empty AND `props` has at least one key, search in all files the app can see: build the same query but without the `'<parentId>' in parents` part. In every other case keep the current behaviour exactly (a non-empty `parentId` must still match `/^[\w-]+$/`, an empty `parentId` without props must still throw `FOLDER_ID`). Update the comment above the function in one line.
2. `moduly/synchronizacja/synchronizacja.js`:
   - In the line `if (a.uzupelnij) await a.uzupelnij(function (id) { return pobierz(G, id); })...` pass a second argument: `function (props) { return G.findFile('', '', props); }`. Keep the `.catch` as it is.
   - In `async function pobierz(G, id)` remove `await policz(rozmiar(b));` so downloads no longer count toward the daily limit. Keep `pilnuj();` and keep `policz` everywhere it counts uploads.
   - Update the comments that say the limit counts sent + downloaded bytes (header list "bezpieczniki", the `var LIMIT` line, the comment above `wczytajRuch`/`policz`) so they say the limit counts only sent (uploaded) bytes, Grzegorz 17/12/2026. Do not change `LIMIT`, `ODSTEP`, `CISZA`, `dolicz` or `ponadLimit`.
   - In the header comment line that describes `uzupelnij: (pobierz) => Promise`, describe the new second argument `szukaj(props)`.
3. `moduly/synchronizacja/README.md`: in the description of the 50 MB limit write that it counts only sent bytes (downloads do not count, Grzegorz 17/12/2026), and describe the second argument of `uzupelnij`.
4. `moduly/zdjecia/zdjecia.js`, in `uzupelnij: async function (pobierz)` (function `synchronizacja`):
   - Take a second argument `szukaj`.
   - Select records with `r.zInnego && !r.blob && !r.driveDeleted` (no longer require `r.driveId`).
   - For a record without `driveId`: if `szukaj` exists, call `szukaj({ oestPhoto: r.id })` inside try/catch (on error or no result: `continue`, with a `// blad-ok:` comment like the existing one). Use the returned `id` as the file id.
   - Download with `pobierz(fileId)` as now. After a successful download, when the record had no `driveId`, also set `x.driveId = fileId` on the saved record (it is the same file; without it this device would upload the photo again).
   - Update the comment above `uzupelnij` in one line.
5. Do not change any other file, test or check.
6. At the end write one line: what you changed in each of the 4 files.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const s=require('fs').readFileSync('moduly/synchronizacja/synchronizacja.js','utf8');const m=s.match(/async function pobierz\(G, id\)[^\n]*/);if(!m||/policz/.test(m[0]))process.exit(1)"` exits 0.
- `node -e "const s=require('fs').readFileSync('moduly/zdjecia/zdjecia.js','utf8');const i=s.indexOf('uzupelnij: async');if(i<0||!/oestPhoto: r\.id \}\)/.test(s.slice(i,i+2500)))process.exit(1)"` exits 0.
