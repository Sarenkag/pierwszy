# Task odl12 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): gradle dead config

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/android/app/build.gradle`
- `app/android/build.gradle`

## Change / create
- `app/android/app/build.gradle`
- `app/android/build.gradle`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, LOW: `app/android/app/build.gradle:42-43`: `minifyEnabled false` makes the `proguardFiles` line inert. Remove only the inert `proguardFiles` line; keep `minifyEnabled false`.
- PARTLY, LOW: `app/android/build.gradle:29-30`: the `clean` task uses `rootProject.buildDir`; the Gradle 8.14.3 wrapper prints no warning, so the build neither warns nor fails today. Replace `rootProject.buildDir` with `rootProject.layout.buildDirectory` so it keeps working on the next Gradle; change nothing else.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass). This file is not run on this computer (Gradle / GitHub Actions); keep its syntax valid, CI on the pull request runs it.
