# Task zj01 (Grzegorz 15/12/2026: fix the code first, then switch on the language check): Polish texts in the native code get an English pair

Needs zr01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`
- `app/scripts/check-lang.js`
- `app/android/app/src/main/java/com/oest/inspekcje/AppUpdatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/CalendarPlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/TranslatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/UpdateStatusReceiver.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyActivity.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyPlugin.java`

## Change / create
- `app/android/app/src/main/java/com/oest/inspekcje/AppUpdatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/CalendarPlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/TranslatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/UpdateStatusReceiver.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyActivity.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyPlugin.java`

## What to do
- Go through each listed file in turn: `app/android/app/src/main/java/com/oest/inspekcje/AppUpdatePlugin.java`, `app/android/app/src/main/java/com/oest/inspekcje/CalendarPlugin.java`, `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java`, `app/android/app/src/main/java/com/oest/inspekcje/TranslatePlugin.java`, `app/android/app/src/main/java/com/oest/inspekcje/UpdateStatusReceiver.java`, `app/android/app/src/main/java/com/oest/inspekcje/VantifyActivity.java`, `app/android/app/src/main/java/com/oest/inspekcje/VantifyPlugin.java`.
- This prepares item 10 of `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`. A later task makes `app/scripts/check-lang.js` also read `.java` and `.kt` files, so every Polish text in these files gets handled now.
- Find every string literal with Polish letters "ą ć ę ł ń ó ś ź ż" outside comments.
- A text the person sees (a notification, a toast, a dialog, an error shown on screen): show the Polish or the English text by the phone language, with `java.util.Locale.getDefault().getLanguage().equals("pl")`. If the file already picks a language some way, use that way. Write the English text yourself, short and plain.
- A text the person never sees (a log line, a pattern for matching, a file or folder name, a key): keep it and put `// i18n-ok` at the end of the same line, the same exception comment `app/scripts/check-lang.js` already accepts.
- Change nothing else. Do not add new files or resources.
- The queue cannot build Android, so be careful with Java syntax: balanced brackets, a semicolon after each statement, double quotes for strings.

## Done when
- Every Polish string literal in the listed files has an English pair or an `i18n-ok` comment.
- Run before finishing: `npm --prefix app test` (all app tests pass).
