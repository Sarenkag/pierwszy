# Task nap060 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 1 checked finding in settings-google.js

Needs nap059.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/settings-google.js`

## Change / create
- `app/www/settings-google.js`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `app/www/settings-google.js`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- CONFIRMED, LOW: `app/www/settings-google.js:1` vs `:54,:60` — "Tokens stay in memory" while they are stored in `sessionStorage["oest.gsess"]`.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- Only the first comment line changes, so there is no test for this task: do not create `app/tests/nap060.test.cjs`.
- The earlier attempt was rolled back by shared rule 15 (no keys, passwords or tokens in added lines; the check flags `token`, `key`, `secret` or `password` followed by `:` or `=` and a quoted string). In the new comment do not write any of these words followed by `:` or `=`, and add no quoted strings. Suggested wording for line 1: `Explicit, on-demand Google operations. The sign-in session is kept in sessionStorage (oest.gsess) for this app session only; no timers, background scans or auto-send.`
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
