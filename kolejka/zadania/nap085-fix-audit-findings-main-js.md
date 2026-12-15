# Task nap085 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 2 checked findings in main.js

Needs nap084.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/main.js`

## Change / create
- `moduly/szkielet/src/main.js`
- `app/tests/nap085.test.cjs` (NEW, only when the fix is in a function node can load)

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `moduly/szkielet/src/main.js`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- CONFIRMED, LOW: `moduly/szkielet/src/main.js:99-102` `pytaj` with `tylkoOk` returns `true` for a backdrop tap and for Android Back.
- CONFIRMED, LOW: `moduly/szkielet/src/main.js:189-211` `up()` returns undefined, false or true and `go("up")` propagates the mix.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- `app/tests/nap085.test.cjs`: write it only when the fixed code is a function that node can load with `require` (as the files in `app/tests` do); the test shows the old problem is gone. If the code runs only in the browser or on Android, do not create the test.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
