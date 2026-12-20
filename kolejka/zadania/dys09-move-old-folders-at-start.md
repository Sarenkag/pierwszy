# Task dys09 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 9 of 10): the app moves the old Drive folders by itself, once, before it writes to the new place

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `app/www/settings-google.js`
- `app/tests/dys01.test.cjs`
- `app/tests/synchronizacja.test.cjs`

## Change / create
- `app/www/settings-google.js`
- `app/tests/dys01.test.cjs`

## Background
All modules ask for their folder through `OESTDysk.folder`, which always starts with `ensureFolder(name, '')` in the Drive root. The sync between phone and tablet does this at every app start. So the move belongs in front of that one call: nothing can write to the new place before the old folders are moved.

## What to do
- Step 0: if `moduly/raporty/raporty.js`, `moduly/synchronizacja/synchronizacja.js`, `moduly/zdjecia/zdjecia.js` or `app/www/reactive-vantify.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `app/www/settings-google.js`:
  - In `createGoogle`, add an optional dependency `opts.przeniesStare(dysk)`. Without it nothing changes, so the existing tests keep their behaviour.
  - Split `ensureFolder`: the present body becomes an inner function `zalozFolder(name, parentId)`. The public `ensureFolder`, when `parentId` is empty, first waits for the move and then calls `zalozFolder`. With a `parentId` it calls `zalozFolder` at once.
  - The move runs once per account and app session: keep one Promise per account e-mail, shared by all callers. When it fails, forget the Promise and throw the error, so the caller fails visibly and the next attempt moves the rest.
  - The object given to `opts.przeniesStare` has `listFiles`, `ensureFolder: zalozFolder`, `przesun` and `doKosza`. It must be `zalozFolder`, because the public function would wait for itself.
  - When the app creates `root.OESTGoogle`, pass `przeniesStare: function (dysk) { return root.OESTDysk.przenies(dysk); }`.
  - Remove `createFolder`: nothing in the app uses it any more.
- `app/tests/dys01.test.cjs`: add tests with the real `createGoogle`, a fake `fetch` over a small Drive in memory and `przeniesStare` connected to the real `przenies`: two calls of `ensureFolder` at the same time start one move; the folder is returned after the move; a device that comes second finds everything moved and sends no PATCH; a failed move rejects and the next call tries again. Add one more test: read the `.js` and `.vue` files of `app/www` (without its subfolders `moduly` and `inspekcje`), `moduly` (without `moduly/szkielet/lib`) and `inspekcje`; the old names "OEST Raporty", "OEST Zdjęcia", "OEST – dane" and "OEST Backup" appear only in `moduly/dysk/dysk.js`.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/dys01.test.cjs` passes.
