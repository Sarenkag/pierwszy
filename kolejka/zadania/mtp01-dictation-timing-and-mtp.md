# Task mtp01 (Grzegorz 17/12/2026 13:29 "Tak, proszę dodać."): measure dictation time (speech recognition and Gemma) and turn on MTP (speculative decoding) in Gemma

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt`

## Change / create
- `app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt`

## Background
The app uses LiteRT-LM `com.google.ai.edge.litertlm:litertlm-android:0.19.0` (do not change this version). In 0.19.0 `EngineConfig` has the parameter `speculativeDecodingConfig: SpeculativeDecodingConfig? = null`; `SpeculativeDecodingConfig(mode: SpeculativeDecodingMode? = null)`; `enum class SpeculativeDecodingMode { OFF, ON, ADAPTIVE }`, all in package `com.google.ai.edge.litertlm`. `ON` loads the MTP drafter when the engine is initialized. (`ExperimentalFlags.enableSpeculativeDecoding` is deprecated in 0.19.0: do not use it.)

## What to do
1. `MowaPlugin.kt`, method `transcribe`: measure how long the speech recognition takes (from the start of the transcription work until the text is ready) with `android.os.SystemClock.elapsedRealtime()`. Put the time in milliseconds in the result as `out.put("ms", <long>)` next to `"text"`, and write one line to the Android log: `android.util.Log.i("OEST-czas", "mowa ms=<ms> znaki=<text length>")`. Do not change the text, the errors or anything else.
2. `ModelPlugin.kt`, methods `generate` and `chat`: measure the time of the `sendMessage` call the same way. Put it in the result as `out.put("ms", <long>)` next to `"text"`, and log one line `android.util.Log.i("OEST-czas", "gemma generate ms=<ms> znaki=<text length>")` (in `chat` write `gemma chat` instead of `gemma generate`). Do not change anything else in these methods.
3. `ModelPlugin.kt`, function `load(file: File)`: create the engine with `speculativeDecodingConfig = SpeculativeDecodingConfig(SpeculativeDecodingMode.ON)` added to the existing `EngineConfig(...)` (keep every other argument exactly as it is). If `initialize()` throws with this setting, close that engine, write `android.util.Log.w("OEST-czas", "MTP off: <message>")`, and create and initialize the engine again exactly as before this task (without `speculativeDecodingConfig`), so the model still works on a phone or model without MTP. Add the needed imports.
4. Add a one-line Polish comment at each change with "Grzegorz 17/12/2026" (pomiar czasu dyktowania / MTP).
5. Do not change any other file, the screens, the JavaScript, the library version, tests or checks.
6. At the end write one line: what you changed in each of the 2 files.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const s=require('fs').readFileSync('app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt','utf8');if(!/SpeculativeDecodingMode\.ON/.test(s)||/enableSpeculativeDecoding/.test(s)||(s.match(/OEST-czas/g)||[]).length<3)process.exit(1)"` exits 0.
- `node -e "const s=require('fs').readFileSync('app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt','utf8');if(!/OEST-czas/.test(s)||!/put\(\"ms\"/.test(s))process.exit(1)"` exits 0.
