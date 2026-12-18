# Task odl09 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): jni symbol step can fail

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `.github/workflows/pdf-z-worda-emulator.yml`

## Change / create
- `.github/workflows/pdf-z-worda-emulator.yml`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, MEDIUM: `.github/workflows/pdf-z-worda-emulator.yml:43-44`: the JNI symbol step ends with `| head -60 || true`, so it passes even when `llvm-nm` is missing or the `.so` exports no `JNI_OnLoad`. Drop `|| true` and make the step fail when `llvm-nm` is missing or when no `JNI_OnLoad` symbol is found. Keep the printed symbol list.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass). This file is not run on this computer (Gradle / GitHub Actions); keep its syntax valid, CI on the pull request runs it.
