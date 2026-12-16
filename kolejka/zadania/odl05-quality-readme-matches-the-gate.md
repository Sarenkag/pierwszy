# Task odl05 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): quality readme matches the gate

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/README.md`
- `quality/required-tests.json`
- `quality/wplyw.json`

## Change / create
- `quality/README.md`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, MEDIUM: `quality/README.md:11` with `quality/wplyw.json`: the README documents a G2 layer of browser tests that does not exist: `quality/required-tests.json` has `"browser": []`, so `run-gate.cjs` finds no test.
- Correct the README so it says what the gate really runs today: G2 has no browser tests and is reported NOT RUN. Remove the claims about test files and counts that do not exist. Do not change `wplyw.json` or `required-tests.json`. The README stays in Polish, like the rest of the file.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
