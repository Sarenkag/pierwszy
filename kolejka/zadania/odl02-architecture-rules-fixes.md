# Task odl02 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): architecture rules fixes

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `quality/zasady.cjs`

## Change / create
- `quality/zasady.cjs`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, HIGH: `quality/zasady.cjs:234`: `wolno` never reads `x.plik`, so the scoped `canvas` and radio-group exceptions apply to every file. An exception that names a file must apply only to that file.
- CONFIRMED, MEDIUM: `quality/zasady.cjs:285-289`: the CSS rule regex has no notion of at-rules, so `@keyframes` steps match as rules.
- CONFIRMED, LOW: `quality/zasady.cjs:247`: the skeleton walker has no `node_modules` guard.
- PARTLY, MEDIUM: `quality/zasady.cjs:124`: screen registry resolved without the sample-layout fallback; in the single-directory sample used by `quality/tests/gate.test.cjs:22` the only box is a `<section>`, so the empty `naVue` only affects that sample.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
