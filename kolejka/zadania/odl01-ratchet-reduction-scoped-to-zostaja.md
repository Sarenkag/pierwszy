# Task odl01 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): ratchet reduction scoped to zostaja

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/check-ratchet.cjs`
- `quality/required-tests.json`

## Change / create
- `quality/check-ratchet.cjs`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, HIGH: `quality/check-ratchet.cjs:49` with `quality/required-tests.json:34-47`: the committed `redukcjaZaZgoda` block downgrades the removal of any mandatory test to a warning without checking `redukcja.zostaja`, while the branch for deleted files near line 95 does check it.
- Scope the warning at line 49 to tests listed in `redukcja.zostaja`, the same way line 95 does; every other removal of a mandatory test stays an error. Do not change `required-tests.json`.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
