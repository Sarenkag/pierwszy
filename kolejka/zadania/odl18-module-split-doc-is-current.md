# Task odl18 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): module split doc is current

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/podzial-modulow.md`
- `quality/required-tests.json`

## Change / create
- `docs/podzial-modulow.md`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, LOW: `docs/podzial-modulow.md:5,61-63,74-106`: the split plan still reads as pending work, while the split is done. Mark the done steps as done; keep the text in Polish.
- CONFIRMED, LOW: `docs/podzial-modulow.md:8,77`: the gate is recorded as 438/438 PASS while the suite reports far fewer tests. Remove the number, or write only what `quality/required-tests.json` lists. Never write a count you did not take from a file.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
