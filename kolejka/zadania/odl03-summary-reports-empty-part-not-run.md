# Task odl03 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): summary reports empty part not run

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/summarize.cjs`
- `quality/run-gate.cjs`

## Change / create
- `quality/summarize.cjs`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, MEDIUM: `quality/summarize.cjs:3,17-26`: the NOT RUN fallback iterates `manifest[kind]`, so a part whose mandatory list is empty contributes zero rows and can never be reported as NOT RUN; with `"browser": []` the summary prints PASS with no G2 row while `quality/run-gate.cjs` reports FAIL for the same state.
- Emit one explicit NOT RUN row for a part whose mandatory list is empty or whose result file is missing, so the summary and `run-gate.cjs` agree. Read `run-gate.cjs` only to match its result; do not change it.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
