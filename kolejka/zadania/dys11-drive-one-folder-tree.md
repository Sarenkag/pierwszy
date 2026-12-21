# Task dys11 (Grzegorz 20/12/2026, review of PR #296; part of the Drive folder series): parallel folder requests make one folder tree

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `app/www/settings-google.js`
- `app/tests/dys01.test.cjs`

## Change / create
- `moduly/dysk/dysk.js`
- `app/tests/dys01.test.cjs`

## Background
On an account with no folders yet, several modules ask `OESTDysk.folder` at the same moment (sync, photos, reports). Each call searches for "Smart Managed Solutions" and creates it when it finds nothing, so two folders with that name appear, each with its own "OEST App". Files in the second tree then drop out of view.
The move of the old folders (`przenies`) runs inside the first folder request of the app: `app/www/settings-google.js` makes `ensureFolder` with an empty parent wait for `przeniesStare`, which calls `OESTDysk.przenies`. So `przenies` must never wait for a folder request, or the app hangs. The file `app/www/settings-google.js` is only for reading here.

## What to do
- `moduly/dysk/dysk.js`:
  - Rename the present function `folder` to an inner function `folderTeraz` with the same body.
  - Add one module variable `kolejka = Promise.resolve()`. The public `folder(dysk, klucz)` hangs one call of `folderTeraz` on this chain, so folder requests run one after another. Store in `kolejka` the new promise with its error caught, so one failed request never blocks the next ones. The caller gets the result or the same error as today.
  - `przenies` and everything it calls use `folderTeraz`, never the public `folder`. `przenies` itself does not use `kolejka`.
  - `kopia` and `folderKopii` keep the public `folder`.
  - Export and every other behaviour stay the same. Update the header comment with one Polish line on the queue.
- `app/tests/dys01.test.cjs`: keep every existing test and assert unchanged. Add:
  - a fake Drive whose `listFiles` and `ensureFolder` answer after a `setTimeout` of a few milliseconds; `Promise.all` of `folder(G, 'apka')`, `folder(G, 'backup')` and `folder(G, 'zdjecia')` leaves exactly one folder "Smart Managed Solutions" with exactly one "OEST App" inside, and the three ids lie in that tree;
  - a failed first request (the fake `ensureFolder` throws once) rejects, and the next request still resolves;
  - with the real `createGoogle`, a fake `fetch` with the same delay over a Drive that holds the old root folders, and `przeniesStare` connected to the real `przenies`: `Promise.all` of three `folder` requests resolves (wrap it in a race with a 2 second timer that fails the test), the old folders are moved, and the Drive holds one "Smart Managed Solutions" with one "OEST App".

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/dys01.test.cjs` passes.
