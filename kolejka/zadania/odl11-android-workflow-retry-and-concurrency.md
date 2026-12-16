# Task odl11 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): android workflow retry and concurrency

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `.github/workflows/android.yml`
- `.github/workflows/quality-gate.yml`

## Change / create
- `.github/workflows/android.yml`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, LOW: `.github/workflows/android.yml:103`: `gw()` retries every failure, including a compile error, and the workflow has no `concurrency` group.
- Add a `concurrency` block to `android.yml` built the same way as `quality-gate.yml:22-25` (group by workflow and pull request number or ref, `cancel-in-progress: true`).
- Make `gw()` retry only when the first run failed while downloading dependencies (the comment above it names Maven Central): run the retry only when the first log contains `Could not resolve` or `Could not GET` or `Read timed out`. Any other failure, such as a compile error, fails at once. Read `quality-gate.yml` only as the example; do not change it.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass). This file is not run on this computer (Gradle / GitHub Actions); keep its syntax valid, CI on the pull request runs it.
