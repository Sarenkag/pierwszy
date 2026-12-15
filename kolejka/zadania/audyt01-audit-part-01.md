# Task audyt01 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 1 of 12 and write docs/audyt/czesc-01.md

## Read (only these)
- `.github/workflows/android.yml`
- `.github/workflows/pdf-z-worda-emulator.yml`
- `.github/workflows/quality-gate.yml`
- `AGENTS.md`
- `CLAUDE.md`
- `app/.gitignore`
- `app/README.md`
- `app/android/.gitignore`
- `app/android/app/.gitignore`
- `app/android/app/build.gradle`
- `app/android/app/capacitor.build.gradle`
- `app/android/app/proguard-rules.pro`
- `app/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java`
- `app/android/app/src/main/AndroidManifest.xml`
- `app/android/app/src/main/java/com/oest/inspekcje/AppUpdatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/CalendarPlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/GoogleTokenPlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/HandoverPlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/KeysPlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/MainActivity.java`
- `app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/ModelService.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/Modele.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/PdfPodgladActivity.java`
- `app/android/app/src/main/java/com/oest/inspekcje/PhotoScale.java`
- `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/TranslatePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/UpdateStatusReceiver.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyActivity.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyApi.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyLogin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyPlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/VantifyWeb.java`
- `app/android/app/src/main/java/org/libreoffice/kit/DirectBufferAllocator.java`
- `app/android/app/src/main/java/org/libreoffice/kit/Document.java`
- `app/android/app/src/main/java/org/libreoffice/kit/LibreOfficeKit.java`
- `app/android/app/src/main/java/org/libreoffice/kit/Office.java`
- `app/android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml`
- `app/android/app/src/main/res/drawable/ic_launcher_background.xml`
- `app/android/app/src/main/res/layout/activity_main.xml`
- `app/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`
- `app/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml`
- `app/android/app/src/main/res/values/ic_launcher_background.xml`
- `app/android/app/src/main/res/values/strings.xml`
- `app/android/app/src/main/res/values/styles.xml`
- `app/android/app/src/main/res/xml/file_paths.xml`
- `app/android/app/src/test/java/com/getcapacitor/myapp/ExampleUnitTest.java`
- `app/android/build.gradle`
- `app/android/capacitor.settings.gradle`
- `app/android/gradle.properties`
- `app/android/gradle/wrapper/gradle-wrapper.properties`
- `app/android/gradlew`
- `app/android/gradlew.bat`
- `app/android/settings.gradle`
- `app/android/variables.gradle`
- `app/capacitor.config.json`
- `app/package.json`
- `app/scripts/check-lang.js`
- `app/scripts/copy-web.js`
- `app/scripts/flush-basic-wzory.py`
- `app/scripts/flush-tpl.py`
- `app/scripts/grupy-srodek.py`
- `app/scripts/libreoffice-silnik.py`
- `app/scripts/pdf-z-worda-emulator.cjs`
- `app/scripts/pdf-z-worda-emulator.sh`
- `app/scripts/reactive-srodek.py`
- `app/scripts/teksty.js`
- `app/scripts/vantify-plan.cjs`

## Change / create
- `docs/audyt/czesc-01.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-01.md`. Start it with the line '# Audit part 1 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-01.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
