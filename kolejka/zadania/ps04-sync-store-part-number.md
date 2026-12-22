# Task ps04 (Grzegorz 22/12/2026: "1 tak" (PR 289 points 1 and 7 split into small queue tasks; Claude reviews all before merge)): part number of a record for splitting the Drive store (no caller yet)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/synchronizacja/synchronizacja.js`
- `quality/required-tests.json`

## Change / create
- `moduly/synchronizacja/synchronizacja.js`
- `app/tests/ps04.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
Each store goes to Drive as one JSON file, so one changed record sends the whole store. Task ps05 splits it into 16 files. This task adds only the part number: the same key gets the same part on every device.

## What to do
- In `synchronizacja.js`, below the line `var LIMIT = ...`, add: `var CZESCI = 16; // magazyn na Dysku w tylu plikach (przegląd 07/12/2026, pkt 1); rekord zawsze w tej samej części na każdym urządzeniu`
- Below `function odcisk(tekst) {...}` add: `function czesc(k) { var n = parseInt(N().skrot(String(k)), 36) % CZESCI; return (n < 10 ? '0' : '') + n; }`
- Add `czesc: czesc, CZESCI: CZESCI` to the object returned at the end of the file.
- Create `app/tests/ps04.test.cjs` (require `../../moduly/narzedzia/narzedzia.js` first, then the sync module as `S`): `S.CZESCI === 16`; for 200 keys `'r' + i` every `S.czesc(k)` matches `/^\d\d$/` and is below `'16'` as a number; the same key always gives the same part; the 200 keys use more than 8 different parts.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.
- Do not change any other file. Keep every other function as it is.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/ps04.test.cjs` passes.
