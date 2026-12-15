# Task nap029 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 4 checked findings in i-formularz.js

Needs nap028.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/i-formularz.js`

## Change / create
- `inspekcje/i-formularz.js`
- `app/tests/nap029.test.cjs` (NEW, only when the fix is in a function node can load)

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `inspekcje/i-formularz.js`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- CONFIRMED, MEDIUM: `inspekcje/i-formularz.js:87` `applyNeeds` forces `fl.on` from the stored need and undoes the user"s checkbox.
- CONFIRMED, MEDIUM: `inspekcje/i-formularz.js:108` `hasWord` returns true for every type, so `syncSendHint` always advertises Word.
- PARTLY, MEDIUM: `inspekcje/i-formularz.js:155` `resetForm` unguarded `checks`: the "inspection never opens" effect needs a TYPES entry without `checks`, which the read files do not show.
- PARTLY, MEDIUM: `inspekcje/i-formularz.js:81,93–98,153` `qSaved` not reset: the cross-type paste at `:96` fires only when all current states are `"na"`, so the leak needs an all-`"na"` default form.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- `app/tests/nap029.test.cjs`: write it only when the fixed code is a function that node can load with `require` (as the files in `app/tests` do); the test shows the old problem is gone. If the code runs only in the browser or on Android, do not create the test.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
