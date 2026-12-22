# Task pb05 (Grzegorz 22/12/2026: "Jak masz jeszcze jakąś większą paczkę, to włączaj"; review report docs/audyt/przeglad-0712): Vantify import and auto refresh take the language from OESTBledy (finding 1.17)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/vantify-auto.js`
- `app/www/vantify-import.js`
- `moduly/bledy/bledy.js`
- `quality/required-tests.json`

## Change / create
- `app/www/vantify-auto.js`
- `app/www/vantify-import.js`
- `app/tests/pb05.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
The app language has one owner: `OESTBledy.lang()` in `moduly/bledy/bledy.js` (loaded before both files in `app/www/index.html`). `vantify-auto.js` (line 11) and `vantify-import.js` (line 31) each have `function lang()` that reads `document.documentElement.lang` instead.

## What to do
- In `vantify-auto.js` and in `vantify-import.js` replace the body of `function lang()` so it reads: `function lang() { var l = window.OESTBledy ? window.OESTBledy.lang() : document.documentElement.lang; return String(l || "pl").slice(0, 2) === "en" ? "en" : "pl"; } // język z jednego miejsca: OESTBledy (przegląd 07/12/2026, 1.17)`. Callers of `lang()` stay as they are.
- Create `app/tests/pb05.test.cjs` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). It reads the changed source files as text and checks: in `vantify-auto.js` and in `vantify-import.js` the line with `function lang()` contains `OESTBledy.lang()`. The test fails on the code before this change.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.

- Do not change any other file. Do not change how anything looks.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pb05.test.cjs` passes.
