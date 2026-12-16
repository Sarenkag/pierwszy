# Task odl10 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): instrumented test app id and ci run

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java`
- `app/android/app/build.gradle`
- `.github/workflows/pdf-z-worda-emulator.yml`

## Change / create
- `app/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java`
- `.github/workflows/pdf-z-worda-emulator.yml`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, MEDIUM: `ExampleInstrumentedTest.java:24` asserts `com.getcapacitor.app` while the app id in `app/android/app/build.gradle` is `com.oest.inspekcje`, and no workflow runs `connectedAndroidTest`.
- In `ExampleInstrumentedTest.java` assert the real app id from `build.gradle`. In `pdf-z-worda-emulator.yml`, which already starts an emulator, add one step that runs `./gradlew connectedAndroidTest` in `app/android` on that emulator, after the existing steps, so a failing instrumented test fails the job.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass). This file is not run on this computer (Gradle / GitHub Actions); keep its syntax valid, CI on the pull request runs it.
