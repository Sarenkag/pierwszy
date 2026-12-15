# Task nap034 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 4 checked findings in zdjecia-ui.js

Needs nap033.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/zdjecia-ui.js`

## Change / create
- `app/www/zdjecia-ui.js`
- `app/tests/nap034.test.cjs` (NEW, only when the fix is in a function node can load)

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `app/www/zdjecia-ui.js`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- CONFIRMED, MEDIUM: `app/www/zdjecia-ui.js:30` `errText` maps any `TypeError` to "No internet or weak signal".
- CONFIRMED, MEDIUM: `app/www/zdjecia-ui.js:109–110` `delPhoto` polls `Z.busy()` for up to five minutes with no progress or cancel.
- CONFIRMED, LOW: `app/www/zdjecia-ui.js:7,85` a missing module empties the screen silently and NaN limits reach `pasek()`.
- CONFIRMED, LOW: `app/www/zdjecia-ui.js:112–116` the Drive file is removed before the local record, leaving a stale `driveId`.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- `app/tests/nap034.test.cjs`: write it only when the fixed code is a function that node can load with `require` (as the files in `app/tests` do); the test shows the old problem is gone. If the code runs only in the browser or on Android, do not create the test.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
