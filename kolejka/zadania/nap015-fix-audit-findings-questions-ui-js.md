# Task nap015 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 4 checked findings in questions-ui.js

Needs nap014.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/questions-ui.js`

## Change / create
- `app/www/questions-ui.js`
- `app/tests/nap015.test.cjs` (NEW, only when the fix is in a function node can load)

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `app/www/questions-ui.js`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- PARTLY, HIGH: `app/www/questions-ui.js:86` `ruch` without a selection guard: the only caller renders the move buttons exclusively inside `v-if="r.wybrany"` (`moduly/szkielet/src/ekrany/pytania/Inspekcje.vue:53,79-82`), so an unselected row can never be moved from the screen.
- CONFIRMED, LOW: `app/www/questions-ui.js:44` every manual question is hard-coded to `source:"Grzegorz"`.
- PARTLY, LOW: `app/www/questions-ui.js:50` `dzialZapisz` order mixing: a collision needs a prior delete without renumbering (`dzialUsun :52`) or imported data.
- PARTLY, LOW: `app/www/questions-ui.js:71` `inspekcje` empty-list guard: `app/www/ppm.js:141` statically defines 78 tasks and nothing reassigns `window.OEST_PPM`, so the failure is unreachable.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- `app/tests/nap015.test.cjs`: write it only when the fixed code is a function that node can load with `require` (as the files in `app/tests` do); the test shows the old problem is gone. If the code runs only in the browser or on Android, do not create the test.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
