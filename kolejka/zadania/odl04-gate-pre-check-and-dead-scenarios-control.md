# Task odl04 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): gate pre-check and dead scenarios control

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/run-gate.cjs`
- `quality/check-ratchet.cjs`

## Change / create
- `quality/run-gate.cjs`
- `quality/check-ratchet.cjs`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, LOW: `quality/run-gate.cjs:84-89`: the Playwright pre-check runs even with an empty test list and prints a red error. Skip the pre-check when the test list is empty; the empty part is still reported NOT RUN, never PASS.
- CONFIRMED, LOW: `quality/check-ratchet.cjs:52` with `quality/run-gate.cjs:99,109`: the `scenarios` control is dead. Remove the dead control from both files, with every call and comment that points to it.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
