# Task g2d (Grzegorz 17/12/2026 17:26 "No a co, no poprawić trzeba."): finish fitting the two browser tests; if the app is at fault, only describe it

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/tests/raport-ui-check.cjs`
- `app/tests/formularz-ptaszek-ui-check.cjs`
- `app/tests/ionic-pomoc.cjs`
- the screen and sending code those steps use (find it by the selectors, texts and the error id `EFA-INS-018`, under `app/www`, `inspekcje`, `moduly`)

## Change / create
- `app/tests/raport-ui-check.cjs`
- `app/tests/formularz-ptaszek-ui-check.cjs`
- `app/tests/ionic-pomoc.cjs`

## Background
After task g2c the tests get further, but CI (GitHub Actions, Chrome) still fails them:
- `formularz-ptaszek-ui-check.cjs`: "10 OK, 1 błędów", `locator.click: Timeout 30000ms exceeded`, waiting for `locator('#sheetPhotos ion-button[aria-label]').first()`. The test cannot find that button in the form photos area.
- `raport-ui-check.cjs`: fails after 92.8 s with `EFA-INS-018: Wyślij nie dodało raportu (PDF + Word) do kolejki w 3500 ms`. After pressing Send, the report did not appear in the queue in time.

## What to do
- `app/tests/formularz-ptaszek-ui-check.cjs`: find in the code what the form photos area (`#sheetPhotos`) shows now and which control a person presses there; change the locator to it. Keep the step and its check.
- `app/tests/raport-ui-check.cjs`: follow in the code what pressing Send does now, up to the report being put in the queue (PDF + Word). Decide which of the two it is:
  - The test does it differently than a person on today's screen (another dialog to confirm, another button, a field the app now requires before Send, a different place the report is queued). Then change the test to do what a person does. Keep the check that the report (PDF + Word) is in the queue and keep 3500 ms.
  - The app itself does not queue the report although a person did everything right. Then do NOT change the app and do NOT change this check. Write exactly what in the app stops it (file, function, line, why).
- If both tests need the same helper, put it in `app/tests/ionic-pomoc.cjs`.
- Do not remove a step, skip a check, catch and ignore an error, raise a time limit, or change the pass lines (`raport-ui-check: `, `FORMULARZ-PTASZEK PASS`). Do not change the app, `quality/`, the workflow or any other test.
- You cannot run these two browser tests here; CI will run them. Check your edits by reading the code carefully.
- At the end write one line per test: what was wrong, test or app, and what you changed (or, for the app, what you found).

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --check app/tests/raport-ui-check.cjs && node --check app/tests/formularz-ptaszek-ui-check.cjs && node --check app/tests/ionic-pomoc.cjs` exits 0.
