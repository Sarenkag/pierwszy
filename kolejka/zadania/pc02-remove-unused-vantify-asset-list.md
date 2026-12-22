# Task pc02 (Grzegorz 22/12/2026: "Ekrany zostawić resztę usunąć"): remove the unused Vantify asset list `aktywa.js`

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/aktywa.js`
- `app/www/index.html`
- `quality/required-tests.json`

## Change / create
- `app/www/aktywa.js` (DELETE)
- `app/www/index.html`
- `app/tests/pc02.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
`app/www/aktywa.js` only sets `window.OEST_ASSETS`, and no file in the app reads it. `app/www/index.html` line 215 loads it at every start. Grzegorz decided to remove it. The Keys, Power trace and Handover screens and their scripts stay: do not touch them.

## What to do
- Delete the file `app/www/aktywa.js` with `git rm app/www/aktywa.js`.
- In `app/www/index.html` delete the one line `<script src="aktywa.js"></script>`. Change nothing else in that file.
- Create `app/tests/pc02.test.cjs` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). It checks that `app/www/aktywa.js` does not exist and that `app/www/index.html` does not contain `aktywa.js`. The test fails on the code before this change.
- Add `app/tests/pc02.test.cjs` to `quality/required-tests.json` in the same form as the other entries.
- Do not change any other file. Leave the old audit notes in `docs/audyt` and `kolejka/zadania` as they are.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pc02.test.cjs` passes.
