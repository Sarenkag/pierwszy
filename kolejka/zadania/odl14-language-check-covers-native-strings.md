# Task odl14 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): language check covers native strings

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/scripts/check-lang.js`
- `app/android/app/src/main/java/com/oest/inspekcje/AppUpdatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/TranslatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java`

## Change / create
- `app/scripts/check-lang.js`
- `app/android/app/src/main/java/com/oest/inspekcje/AppUpdatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/TranslatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java`

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md`. They were checked against the code.
- CONFIRMED, LOW: `app/scripts/check-lang.js:31`: the language check (Polish first, English second) walks only `.js` and `.html`, so person-visible strings in native code are never checked, for example `AppUpdatePlugin.java:106`, `TranslatePlugin.java:27-28` and `LibreOfficePlugin.java:57,66`.
- Extend the walk in `check-lang.js` to `.java` and `.kt` files under `app/android/app/src/main/java`, with the same rule it applies to `.js`. Then run `node app/scripts/check-lang.js` and fix every string it reports in the three Java files, giving each the Polish and the English text the way the plugins already do it elsewhere. If it reports a string in any other file, stop and say which, without changing that file.
- First read the lines named and check the problem is still there. Earlier tasks changed some files. A finding that is already fixed: change nothing for it and say so in the summary.
- CONFIRMED means the problem is real. For PARTLY fix only the part the reason says is real; when the reason says there is no real effect, change nothing for it and say so.
- Make the smallest change that removes the cause. No special case, no one-off if, no copy of a function.
- A check, gate or CI step is fixed only to make it stricter or more correct. Never turn an error into a warning, never remove or skip a test, never empty a list, never add an exception or a consent id, never change an expected value to make a check pass.
- Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
