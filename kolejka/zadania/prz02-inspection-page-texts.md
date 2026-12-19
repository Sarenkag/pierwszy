# Task prz02 (Grzegorz 19/12/2026: "dla qwena do kolejki"; code review 07/12/2026, report 1 point 10): load the screen texts on the inspection page

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/index.html`
- `quality/required-tests.json`

## Change / create
- `inspekcje/index.html`
- `app/tests/prz02.test.cjs` (NEW)
- `quality/required-tests.json`

## Background
`app/www/home.js` reads its texts through `window.OESTTx`, which `app/www/teksty.js` defines. The page `app/www/index.html` loads `teksty.js` right after `moduly/bledy/bledy.js`. The page `inspekcje/index.html` loads `../home.js` but never loads `teksty.js`, so `home.js` returns the raw text id there.

## What to do
- In `inspekcje/index.html` add one line directly after the line `<script src="../moduly/bledy/bledy.js"></script>`: `<script src="../teksty.js"></script>`. Change nothing else in this file.
- Create `app/tests/prz02.test.cjs` with `node:test` and `node:assert/strict`. It reads `inspekcje/index.html` as text and checks that `<script src="../teksty.js">` is present exactly once, after `<script src="../moduly/bledy/bledy.js">` and before `<script src="../home.js">`. This test fails without the new line.
- Add `app/tests/prz02.test.cjs` to `quality/required-tests.json` in the same form as the other entries.
- Do not edit `app/www/teksty.js`: the build generates it. Do not change any existing test.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/prz02.test.cjs` passes.
