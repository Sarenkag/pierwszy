# Task nap019 (Grzegorz 15/12/2026: fix the checked audit findings, priorities first): fix 2 checked findings in ReportSharePlugin.java

Needs nap018.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java`

## Change / create
- `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java`
- `app/tests/nap019.test.cjs` (NEW, only when the fix is in a function node can load)

## What to do
- Fix these findings from `docs/audyt/WERYFIKACJA.md` in `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java`. They were checked against the code: CONFIRMED means the problem is real; for PARTLY fix only the part the reason says is real.
- CONFIRMED, MEDIUM: `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java:27` invalid recipients are skipped and the intent goes to the rest with no error.
- PARTLY, LOW: `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java:78` preview files deleted unconditionally: `:31` applies its 24 h rule to the parent folder, and an already-open `PdfPodgladActivity` keeps the images it decoded.
- First read the lines named and check the problem is still there: earlier tasks fixed some places (empty catch blocks now have a message or a `blad-ok` comment, a report without a PDF no longer stops the upload). A finding that is already fixed: change nothing for it and say so in the summary.
- Make the smallest change that removes the problem. Follow the safety rules at the end of `kolejka/PROJECT-RULES.md`: state is saved only after the work succeeded, a failure is shown to the person in Polish and English the way this file already shows errors, a counter is never left old or NaN, every wait has a time limit, a module is read through a guard.
- Do not change what the person sees when nothing goes wrong. Do not delete data, add a library, or touch any other file.
- `app/tests/nap019.test.cjs`: write it only when the fixed code is a function that node can load with `require` (as the files in `app/tests` do); the test shows the old problem is gone. If the code runs only in the browser or on Android, do not create the test.
- At the end write one line per finding: fixed, already fixed, or not changed and why.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
