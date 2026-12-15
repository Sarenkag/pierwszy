# Audit part 1 of 12

Files read in this part:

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

## Findings

- **HIGH** — `app/android/app/src/main/java/com/oest/inspekcje/HandoverPlugin.java:77` (`handleOnPause`): it only sets `recording=false` and calls `recorder.stop()`; it never `release()`s the recorder, never nulls `recorder`, and never resolves the waiting `stopAudio` call. The captured bytes stay in `pcm` and the microphone stays held. Any later `startAudio` is then rejected with `AUDIO_BUSY` (`:38`, `:44`) and the recording is lost until the user happens to press stop. This is direct DATA-002 data loss on a normal user action (backgrounding the app mid-dictation). Fix: in `handleOnPause` run the same finish path as `stopAudio` (join the thread, build the WAV, `cleanupAudio()`) or `cleanupAudio()` plus reject the pending call.

- **MEDIUM** — `app/android/app/src/main/res/xml/file_paths.xml:4-5`: `<external-path name="my_images" path="." />` exposes the whole shared external storage, and `<cache-path name="my_cache_images" path="." />` exposes the entire cache directory (including `update/*.apk` staged by `AppUpdatePlugin` and `keys-exports/*.json` staged by `KeysPlugin`). No code in this part asks for those two roots — the camera path uses `:3` (`external-files-path`) and the rest use cache paths of their own. Fix: delete both roots, or narrow them to the single subfolder each feature actually shares.

- **MEDIUM** — `app/android/app/src/main/AndroidManifest.xml:9`: `android:allowBackup="true"` with no `android:fullBackupContent` / `android:dataExtractionRules`, so the WebView profile and the SharedPreferences holding the Keystore-encrypted Vantify credential (`VantifyLogin.java:40-41`) are copied to backup transport. After a restore the ciphertext comes back without the Keystore key, which `VantifyLogin.java:45` documents as an expected dead state — i.e. a backup that silently produces an unusable login. Fix: set `allowBackup="false"` (or a `dataExtractionRules` that excludes the credential and WebView data).

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/ModelService.kt:43`: `startForeground(...)` is called unwrapped, while the matching `startForegroundService` at `:27` is wrapped in `try/catch`. On Android 12+ a background start is allowed to reach the service and then throw `ForegroundServiceStartNotAllowedException` from `onStartCommand`, which crashes the process. Fix: wrap `:43` the same way as `:27` and go to `zakoncz()` on failure.

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt:158,196,229`: model calls use `runBlocking { ... }` with no timeout on the plugin worker. A stalled native inference blocks that single worker thread forever, so every later plugin call queues behind it and `ModelService.zakoncz()` never runs (the foreground notification stays). Fix: bound the call (`withTimeoutOrNull` inside `runBlocking`, or run on a dispatcher) and reject with a timeout code.

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt:99-100`: the model download requests `NETWORK_WIFI` and `setAllowedOverMetered(false)`. On a phone with no Wi-Fi the transfer never starts, yet `modelStatus` keeps reporting the request as in progress and the user gets no reason. Fix: allow metered networks and surface the "waiting for Wi-Fi" state to the UI.

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/VantifyPlugin.java:184`: a `result(json)` longer than 4,000,000 characters that is not `__parts__` is silently dropped — no `finish`, no reject. The page keeps waiting and the user sees a 60 s / 600 s timeout instead of an error, with the oversized payload lost. Fix: reject (or hand over the parts mechanism) when `json.length() >= 4000000` instead of returning without resolving.

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java:55`: `doc.destroy()` runs on the success path only; any exception between opening the document and `:55` leaks a native LibreOffice document (and the `:49-50` temp files are only partly cleaned). Repeated conversions that fail exhaust native memory. Fix: move `destroy()` (and temp-file deletion) into a `finally`.

- **MEDIUM** — no input size limit before base64 decoding in `LibreOfficePlugin.java:50`, `VantifyPlugin.java:52`, `ReportSharePlugin.java:93` and `VantifyApi.java:114`: the string arrives from JS and is decoded straight into a byte array. A few hundred MB of base64 turns into an `OutOfMemoryError` (uncaught in three of the four) instead of a reject. Other entry points in this same package do cap it (`KeysPlugin.java:50` at 4,000,000, `HandoverPlugin.java:70` at 15 MB per photo), so the missing checks are an inconsistency, not a policy. Fix: add the same `encoded.length()` guard before every `Base64.decode`.

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java:27`: recipient addresses that fail the regex are quietly skipped and the intent is still sent with the remaining ones (`:41`), so a report can be emailed to fewer people than the user picked with no error. `HandoverPlugin.java:65` in the same package throws on a bad address. Fix: reject with a code when any entry does not match, and only then build the intent.

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/PdfPodgladActivity.java:52-53`: the page bitmap height is `round(1400 * pageH / pageW)` with no cap, so a tall scan (A3, long receipt, one-page report) produces a bitmap of hundreds of megabytes in `ARGB_8888` and kills the activity with OOM. `PhotoScale` exists precisely to avoid this kind of allocation. Fix: clamp `h` to a maximum (for example `2 * SZER`) and letterbox the render, or scale `SZER` down for tall pages.

- **MEDIUM** — `app/scripts/libreoffice-silnik.py:26`: asset entries are extracted with `os.path.join(ass, it.filename[len("assets/"):])`, so a zip entry named `assets/../x` or `assets/../../sh` writes outside the output directory. The sha256 pin at `:11-14` makes exploitation hard (the archive must be the expected one), but the libs branch at `:22` already uses `os.path.basename`, so the two branches disagree. Fix: `basename` the entry, or reject names containing `/`, `\` or `..` before joining.

- **MEDIUM** — `.github/workflows/pdf-z-worda-emulator.yml:43-44`: the "Silnik PDF z Worda — symbole JNI" step ends with `| head -60 || true`, so it passes even when `llvm-nm` is missing (`NM` empty) or the `.so` exports no `Java_*`/`JNI_OnLoad` at all. A CI gate that cannot fail hides a broken native engine (QG-002). Fix: drop `|| true` and assert the grep found at least one `JNI_OnLoad`.

- **MEDIUM** — `app/android/app/src/androidTest/java/com/getcapacitor/myapp/ExampleInstrumentedTest.java:24`: the test asserts `"com.getcapacitor.app"` while the app id is `com.oest.inspekcje` (`app/android/app/build.gradle`), so the only instrumented test in the repo would fail if run; no workflow runs `connectedAndroidTest`, which is why none of the native plugin code (Vantify, model, LibreOffice, handover audio) has any automated test. Fix: fix the expected package and add `connectedAndroidTest` to an emulator job, or delete the dead sample and state in the docs that native code is untested.

- **MEDIUM** — `app/android/app/src/main/java/com/oest/inspekcje/PhotoScale.java:5` claims the class is checked by `app/tests/aparat-java.test.cjs`, and `app/scripts/teksty.js:6` claims `app/tests/teksty.test.cjs` checks the text build. Neither file exists in `app/tests/` (which holds only `bot-vantify`, `raporty`, `raporty-wysylka`, `report-template`, `synchronizacja`, `model`, `zdjecia`, `notatki-glos`, `wysylka-kolejka`, `flush`), and `app/package.json` runs `node --test tests/*.test.cjs`, so the claimed coverage simply never runs. The comments read as evidence of tests that are not there. Fix: add the two test files or correct the comments to say the logic is untested.

- **LOW** — `app/scripts/copy-web.js:18-21`: the copy loop iterates `fs.readdirSync(src)` and calls `fs.copyFileSync` on every entry, so a single subdirectory appearing in `inspekcje/` breaks the build with `EISDIR` and the message gives no clue. Fix: skip non-files (`f.isFile()`) or recurse with `cpSync(..., { recursive: true })`.

- **LOW** — `app/scripts/copy-web.js:24-32`: the rewrite loop is written over an array literal `["index.html"]` and still carries a per-file `if (f === "index.html" && ...)` guard inside it — dead generality that makes it look like more files are processed than are. Fix: drop the array and the guard, operate on `index.html` directly.

- **LOW** — `app/scripts/check-lang.js:31`: the i18n gate walks only `.js` and `.html` files, so user-visible Polish strings that live in native code are never checked — for example `AppUpdatePlugin.java:106`, `TranslatePlugin.java:27-28` and `LibreOfficePlugin.java:57,66`. The "PL first, EN second" rule therefore has no coverage exactly where the native plugins speak. Fix: either move those messages into the native string resources checked by a test, or extend the gate to `.java`/`.kt`.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/VantifyActivity.java:67`: the `events.json` restore is dead code, because `VantifyPlugin.java:47` deletes `events.json` before every handover window is opened, so the file only ever exists after that deletion and the restored array is always empty. Fix: delete the restore (or the `delete` at `VantifyPlugin.java:47`, whichever matches the intent stated at `:63-64`).

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/VantifyActivity.java:62`: `pl = !"en".equals(lang)` treats every locale other than exactly `en` as Polish, so a device set to German or French gets Polish UI text. Fix: `pl = lang == null || lang.startsWith("pl")`.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/VantifyActivity.java:100-101`: failures to read the injected `public/vantify-rejestr.js` and `public/vantify-akcje.js` assets are swallowed and replaced by empty strings, so a packaging mistake produces a login window that silently does nothing instead of an error the operator can act on. Fix: reject the flow (or show the message at `:127`-style) when an asset is missing.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/VantifyPlugin.java:180`: the parts buffer accepts up to 32,000,000 characters into a `StringBuilder` (~64 MB of `char[]` on heap) before flagging `too-big`, which on a mid-range phone is an OOM rather than the intended error. Fix: lower the cap to the largest result the page actually needs.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/ReportSharePlugin.java:78`: preview generation deletes every previous file in the share cache directory, including images an already-open `PdfPodgladActivity` (started from `:82`) may still be rendering, so an old preview window can go blank. `:31` uses an age check for the same directory; `:78` does not. Fix: apply the same 24 h age rule at `:78`.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt:32`: the WAV check only requires `size >= 44` and `R`/`W` at offsets 0 and 8 — no `WAVE`, `fmt `, `data` chunk check and no confirmation that the format is PCM 16-bit mono at the declared rate — and the reader then assumes a fixed 44-byte header. A valid-header-but-different-format file is handed to the transcriber as garbage audio. Fix: parse the RIFF chunks (or at least verify `WAVE`/`fmt `/`data` and the sample format) before decoding.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/CalendarPlugin.java:81`: the RRULE whitelist `FREQ=WEEKLY;BYDAY=(MO,TU,WE,TH,FR|SA,SU)` rejects any other weekday combination (for example `MO,WE,FR` or `TU,TH`), so a legitimate shift pattern is turned into `CALENDAR_SHIFT_INVALID` with no hint which part failed. Fix: validate `BYDAY` as a comma list of day tokens and check the set separately from `FREQ`.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt:141`: the image limit is 40,000,000 base64 characters (~30 MB of image), while `:238-241` immediately downsamples to `MAX_IMAGE` on the longest side. The limit only guards against allocation failures, and the oversized bytes are still decoded once. Fix: cap by the size the downsampled image can come from, and reject earlier.

- **LOW** — `app/android/app/src/main/java/com/oest/inspekcje/LibreOfficePlugin.java:76`: the unpacked-engine marker file is named after `lastUpdateTime`, so every app update leaves the previous `lok-unpacked-<version>` tree and marker behind with no cleanup path — the engine payload is duplicated on disk after each update. Fix: delete markers/trees whose suffix does not match the current `ver`.

- **LOW** — `app/android/app/src/main/AndroidManifest.xml:74`: `UPDATE_PACKAGES_WITHOUT_USER_ACTION` is a signature/privileged permission; a normal app holding it gains nothing, so the declaration is dead configuration that widens the apparent permission set. `:77` (`MANAGE_EXTERNAL_STORAGE`, with `tools:ignore="ScopedStorage"`) grants access to all user files, while the native code read here works only in app-private, cache and its own external-files directory. Fix: remove `:74`; for `:77` record why full file access is required or drop it.

- **LOW** — `app/android/app/build.gradle:42-43` with `app/android/app/proguard-rules.pro`: `minifyEnabled false` means the `proguardFiles` line has no effect, and `proguard-rules.pro` contains only comments. Both read as if shrinking/obfuscation were configured. Fix: either enable R8 with real keep rules or delete the inert line and file.

- **LOW** — `app/android/build.gradle:29-30`: the `clean` task deletes `rootProject.buildDir`, which is deprecated in current Gradle and warns (or fails) on newer versions; `settings.gradle`/`variables.gradle` pin the toolchain. Fix: use the layout-project API (`layout.buildDirectory`).

- **LOW** — `app/scripts/pdf-z-worda-emulator.sh:3,10-12,14`: `set -u` without `set -e` means a failed `adb` step does not stop the script; if `pidof` returns nothing, `PID` is empty and `:12` forwards `webview_devtools_remote_` (a socket that does not exist), after which `:13` retries for 20 s and fails obscurely; `:14` runs `sudo apt-get install` in the middle of a debugging run. Fix: add `-e`, abort when `PID` is empty, and install `poppler-utils` up front.

- **LOW** — `.github/workflows/android.yml:103`: `gw() { ./gradlew "$@" || { sleep 30; ./gradlew "$@"; }; }` retries every failure, including ones that will never pass (a compile error), which doubles the wall time of a red build; the workflow also declares no `concurrency` group, unlike `quality-gate.yml:22`, so pushes to the same branch pile up. Fix: retry only known-transient tasks and add a `concurrency` block keyed on the ref.

## Summary

- This part is the Capacitor shell, the native plugins, the Gradle/manifest configuration and the build/CI scripts; the business logic itself lives elsewhere and was not audited here.
- The native code is written defensively in places (size caps, hash checks, permission handling) but the guards are applied inconsistently between plugins in the same package.
- The single HIGH problem is `HandoverPlugin.java:77`: backgrounding the app during dictation loses the recording and then blocks the microphone until the user stops it manually — real data loss on a normal action.
- The two most important next problems: `file_paths.xml:4-5` publishes all of external storage and the whole cache directory (staged update APKs and key exports) through the FileProvider, and the only instrumented test asserts the wrong package while no CI job runs it, so none of the native plugin logic has automated coverage.
- CI deserves attention beyond that: the LibreOffice JNI symbol step cannot fail (`pdf-z-worda-emulator.yml:43-44`) and two source comments claim test files that do not exist (`PhotoScale.java:5`, `teksty.js:6`).
- Config drift is minor but real: `allowBackup="true"` ships a credential that cannot be decrypted after restore, `minifyEnabled false` plus an empty ProGuard file reads as configured shrinking, and `UPDATE_PACKAGES_WITHOUT_USER_ACTION` is inert.
- No secrets were found in the read files: signing credentials come from environment variables and the wrapper jar is present.
- Nothing was run against a device; all findings are from reading the files listed above.