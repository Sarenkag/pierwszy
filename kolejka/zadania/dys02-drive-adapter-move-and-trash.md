# Task dys02 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 2 of 10): the Google adapter can move a folder and put an empty one in the trash

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `app/www/settings-google.js`
- `app/www/index.html`
- `inspekcje/index.html`
- `app/tests/dys01.test.cjs`

## Change / create
- `app/www/settings-google.js`
- `app/www/index.html`
- `inspekcje/index.html`
- `app/tests/dys01.test.cjs`

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `app/www/settings-google.js`, inside `createGoogle`:
  - New `przesun(id, fromId, toId, newName)`: check the three ids with `/^[\w-]+$/` like the other functions (`FILE_ID`, `FOLDER_ID`). PATCH `https://www.googleapis.com/drive/v3/files/<id>` with the query `addParents=<toId>&removeParents=<fromId>&fields=id,name,parents`, header `Content-Type: application/json`, body `{"name": newName}` when `newName` is given, otherwise `{}`.
  - New `doKosza(id)`: PATCH the same address with the body `{"trashed": true}`. It never uses DELETE.
  - `listFiles`: add `parents` to the requested fields of each file. Keep the rest.
  - `folder(id)`: add `trashed` to the requested fields. Keep the rest.
  - `ensureFolder`: add `orderBy: 'createdTime'` to the search, so two devices that made the same folder at the same moment both take the older one.
  - Export `przesun` and `doKosza` in the returned object. Do not connect the move to the app start; task dys09 does that.
- `app/www/index.html`: load `moduly/dysk/dysk.js` directly after `moduly/narzedzia/narzedzia.js`, with a short Polish comment like its neighbours.
- `inspekcje/index.html`: load `../moduly/dysk/dysk.js` directly after `../moduly/narzedzia/narzedzia.js`, with the same comment.
- `app/tests/dys01.test.cjs`: add tests with the real `createGoogle` and a fake `fetch` that records address, method and body (set it up with `account` and `login` as `connect('drive')` needs): `przesun` sends PATCH with both parents and the new name; `doKosza` sends PATCH with `trashed` true; `ensureFolder` asks with `orderBy=createdTime`; a bad id throws before any request.
- Do not change any other file or any existing test.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/dys01.test.cjs` passes.
