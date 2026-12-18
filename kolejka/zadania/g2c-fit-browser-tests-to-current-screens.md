# Task g2c (Grzegorz 17/12/2026 15:38 "Tak"): fit the two browser tests to the current screens, without making their checks weaker

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/tests/raport-ui-check.cjs`
- `app/tests/formularz-ptaszek-ui-check.cjs`
- `app/tests/ionic-pomoc.cjs`
- `app/tests/przegladarka.cjs`
- the screen files the two tests open (find them by the selectors and texts the tests use, under `app/www`, `inspekcje` and `moduly/szkielet/src`)

## Change / create
- `app/tests/raport-ui-check.cjs`
- `app/tests/formularz-ptaszek-ui-check.cjs`
- `app/tests/ionic-pomoc.cjs`

## Background
These tests were written on 25/11/2026 and restored on 17/12/2026 (tasks g2a, g2b). The screens changed since then, so both fail in CI (GitHub Actions, Chrome, `node quality/run-gate.cjs --part browser`):
- `raport-ui-check.cjs` fails after 55 s with a Playwright TimeoutError: a click keeps retrying because `<ion-backdrop>` of an open `<ion-alert>` (id `ion-overlay-9`, class `sc-ion-alert-md`) "intercepts pointer events". A dialog the app now shows stays open and covers the button the test wants to press.
- `formularz-ptaszek-ui-check.cjs` stops at once: `page.evaluate: TypeError: Cannot read properties of null (reading 'querySelector')`. An element the test looks for is no longer on the screen under that selector.

## What to do
- For each failing step, find in the screen code what the app shows now (which dialog opens and which button closes or confirms it as a person would; the current selector of the element), and change the test so it does what a person does on today's screen: answer the dialog with the button the app offers, and use the current selector.
- `app/tests/raport-ui-check.cjs`: answer the dialog that now stays open over the button (step from the TimeoutError above).
- `app/tests/formularz-ptaszek-ui-check.cjs`: use the current selector of the element that is now null (step from the TypeError above).
- If both tests need the same new helper (for example answering an `ion-alert`), put it in `app/tests/ionic-pomoc.cjs`.
- Keep every check, assertion, expected text, expected file (Word, PDF) and number of the tests. Do not remove a step, skip a check, catch and ignore an error, raise a time limit, or change the pass line (`raport-ui-check: `, `FORMULARZ-PTASZEK PASS`).
- Do not change the app (screens, `app/www`, `inspekcje`, `moduly`), `quality/`, the workflow or any other test.
- You cannot run these two browser tests here; CI will run them. Check your edits by reading the screen code carefully.
- At the end write one line per test: which step failed, what the screen does now, what you changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --check app/tests/raport-ui-check.cjs && node --check app/tests/formularz-ptaszek-ui-check.cjs && node --check app/tests/ionic-pomoc.cjs` exits 0.
