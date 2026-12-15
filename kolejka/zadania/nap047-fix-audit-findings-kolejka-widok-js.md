# Task nap047 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 1 checked finding in kolejka-widok.js

Needs nap046.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/kolejka-widok.js`

## Change / create
- `inspekcje/kolejka-widok.js`
- `app/tests/nap047.test.cjs` (NEW, only when the fix is in a function node can load)

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `inspekcje/kolejka-widok.js`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- PARTLY, MEDIUM: `inspekcje/kolejka-widok.js:40–44` "potwierdz" updates memory before persisting: an item left "shared" is excluded from the auto-send queue (`i-kolejka.js:275`), so the effect is a UI/PPM-versus-database mismatch, not a duplicate send.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- `app/tests/nap047.test.cjs`: write it only when the fixed code is a function that node can load with `require` (as the files in `app/tests` do); the test shows the old problem is gone. If the code runs only in the browser or on Android, do not create the test.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
