# Task dc04 (Grzegorz 23/12/2026 17:47 "Tak, poproszę": remove dead code): remove the unused function mailSame

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/i-kolejka.js` (lines 180-190)
- `quality/baselines/logika.json` (entry `LOGIKA|inspekcje/index.html`)

## Change / create
- `inspekcje/i-kolejka.js`
- `quality/baselines/logika.json`

## Background
- `function mailSame(st)` at `inspekcje/i-kolejka.js` line 183 is defined but never called anywhere.

## What to do
- First run `grep -rn "mailSame" inspekcje app/www moduly app/tests` (outside the built copy `app/www/inspekcje` and `lib`/`assets` files). If anything other than its own definition uses it, change nothing and say so.
- Otherwise delete only the function `mailSame` (lines 183-187). Keep `formSig`, `lastMailHint` and everything else.
- The baselines count places per file and their `maks` may only go down; a removed place must lower `maks` in the same change. After your change run `node quality/check-architecture.cjs` and, in `quality/baselines/logika.json`, lower `maks` (and the number in `detail`) of every entry for the file you changed to the count the check now reports for it. Never raise a number, never add or remove other entries. `i-kolejka.js` is part of the inspection page, so `LOGIKA|inspekcje/index.html` is expected to go down by one (one named function fewer).
- Do not change texts, logic or data of anything that stays. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself. Delete files as plain file deletes, no git.
- At the end write one line: what you removed and where, or that it was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
