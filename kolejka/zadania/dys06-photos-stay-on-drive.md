# Task dys06 (Grzegorz 20/12/2026 19:54, photos stay on Drive with no time limit: "co do zdjęć to póki co tak"; part 6 of 10): the app never removes the oldest photos from Drive by itself

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `moduly/zdjecia/zdjecia.js`
- `app/www/zdjecia-ui.js`
- `app/tests/zdjecia.test.cjs`
- `app/tests/nap034.test.cjs`

## Change / create
- `moduly/zdjecia/zdjecia.js`
- `app/www/zdjecia-ui.js`
- `app/tests/zdjecia.test.cjs`
- `app/tests/nap034.test.cjs`

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `moduly/zdjecia/zdjecia.js`:
  - Remove the Drive limit completely: `driveLimitMB` from `DEFAULTS` and its check in `cleanSettings` (there delete `out.driveLimitMB`, so the old saved value goes away).
  - `plan` no longer computes or returns `driveRemove`. `enforce` no longer removes anything from Drive and takes no `drive` argument; change its callers.
  - Keep the phone limit exactly as it is. Keep every check of `driveDeleted`: older records carry this mark and the phone then holds the only copy.
  - Keep the removal of an orphaned file (a photo the person deleted during its upload) and its retry.
  - Update the comments that describe the Drive limit.
- `app/www/zdjecia-ui.js`: remove `driveLimitMB` from `dane()` and from `zapisz`. The Drive entry keeps its title; `procent` is 0 and `pelny` is false; its text is the used MB, the number of photos and the last sync, without a limit.
- `app/tests/zdjecia.test.cjs`: change only the parts about removal from Drive after the limit:
  - test of the limits: the expectation for `driveRemove` becomes a check that the plan has no `driveRemove`;
  - test of the Drive limit: with the old setting `driveLimitMB: 100` and two photos of 60 MB both files stay on the fake Drive, `driveDeleted` is not true, the phone copy is still there; the Wi-Fi checks stay;
  - test of the full Drive: the error of the third upload still rejects, and photos A and B both stay on Drive;
  - test `pkt 1`: set `driveDeleted: true` on the old record by hand instead of through the limit; all its checks on the phone copy stay.
  - Adjust the titles of these tests. Do not remove a test and do not lower the number of asserts. Every other test stays as it is.
- `app/tests/nap034.test.cjs`: remove `driveLimitMB` from the fake settings. Every check stays.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/zdjecia.test.cjs app/tests/nap034.test.cjs` passes.
