# Task nap094 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 1 checked finding in handover-core.js

Needs nap093.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/handover-core.js`

## Change / create
- `app/www/handover-core.js`
- `app/tests/nap094.test.cjs` (NEW, only when the fix is in a function node can load)

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `app/www/handover-core.js`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- PARTLY, LOW: `app/www/handover-core.js:7` unknown job status counted as NaN: every status write path offers only the four known statuses, so a stray status would have to originate outside them.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- `app/tests/nap094.test.cjs`: write it only when the fixed code is a function that node can load with `require` (as the files in `app/tests` do); the test shows the old problem is gone. If the code runs only in the browser or on Android, do not create the test.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
