# Task odl13 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): copy web build handles folders

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/scripts/copy-web.js`

## Change / create
- `app/scripts/copy-web.js`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, LOW: `app/scripts/copy-web.js:18-21`: `copyFileSync` on every entry breaks the build on a subdirectory. Copy a subdirectory with its content (`fs.cpSync` with `recursive: true`) and a file as now.
- CONFIRMED, LOW: `app/scripts/copy-web.js:24-32`: the rewrite loop re-tests its single literal entry, dead generality. Replace the loop with the one direct step it performs; the output files must stay byte for byte the same.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
