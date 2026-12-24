# Task dc03 (Grzegorz 23/12/2026 17:47 "Tak, poproszę": remove dead code): remove the unused part NaglowekInspekcji

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/czesci/NaglowekInspekcji.vue`
- `moduly/szkielet/src/czesci/NaglowekInspekcji.stories.js`

## Change / create
- `moduly/szkielet/src/czesci/NaglowekInspekcji.vue`
- `moduly/szkielet/src/czesci/NaglowekInspekcji.stories.js`

## Background
- No screen, part or script imports `NaglowekInspekcji.vue`; only its own stories file does.

## What to do
- First run `grep -rn "NaglowekInspekcji" moduly app/www inspekcje quality app/tests` (outside built `lib`/`assets` files). If anything other than the two files above uses it, change nothing and say so.
- Otherwise delete `NaglowekInspekcji.vue` and `NaglowekInspekcji.stories.js` (plain file deletes, no git).
- Do not change texts, logic or data of anything that stays. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself. Delete files as plain file deletes, no git.
- At the end write one line: what you removed and where, or that it was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
