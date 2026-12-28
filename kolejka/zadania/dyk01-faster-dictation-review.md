# Task dyk01 (Grzegorz 25/12/2026 19:39 "poszukanie optymalizacji tłumaczenia tego, co ja dyktuję na angielski i tworzenie z tego poprawnego zdania"): review how a Polish voice note becomes an English sentence and list ways to make it faster

Kind: report

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/notatki/glos.js`
- `moduly/notatki/notatki.js`
- `moduly/model/model.js`
- `app/www/module-adapters.js`
- `app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/ModelService.kt`
- `app/android/app/src/main/java/com/oest/inspekcje/Modele.kt`
- `app/android/app/build.gradle`

## Background
The engineer holds the microphone button and speaks Polish. The path in the code today:
1. `glos.js` records a WAV (16 kHz mono) until the button is released.
2. Only after the recording is closed, `notatki.js` (`transcribe`) sends the whole WAV to the `OESTMowa` plugin: `MowaPlugin.kt` turns it into Polish text with Parakeet TDT 0.6B PL (MediaPipe AudioTranscriber, CPU).
3. `notatki.js` (`english(pl, ctx, 'glos')`) then calls `OESTModel.agent('glos', ...)` in `model.js`; `ModelPlugin.kt` (`generate`) runs Gemma 4 E4B (LiteRT-LM 0.19.0, CPU, MTP speculative decoding ON) and returns one or two English sentences. If Gemma fails, ML Kit translates instead.
4. Both engines are loaded when OEST opens and stay in memory until the app is closed. This is Grzegorz's rule (28/11/2026) and must stay.
Both plugins already log times with the tag `OEST-czas` (`mowa ms=`, `gemma generate ms=`). Times on the phone (Pixel 8 Pro) cannot be measured in this task.

## What to do
Write one report in English, Markdown, with these sections in this order:
- `## Current path`: every step from button release to the English text on screen, with file and function for each step, and which steps wait for the step before.
- `## Where the time goes`: for each step, what in the code makes it slow or fast. Look at least at: the whole recording is transcribed only after it ends (no work while speaking); the order of the queue in `notatki.js` (`poKolei`, `idle`); `Backend.CPU()` for Gemma and `Delegate.CPU` for Parakeet; a new conversation for every `generate` call, so the whole fixed instruction text (`COMMON` + the `glos` instruction + the glossary, up to 7900 characters in `system()`) is read again every time; the sampler settings and any missing limit on the answer length; base64 copies of the WAV between JavaScript and Kotlin; the `withDeadline` and worker threads; anything else you find in the files.
- `## Ideas`: a numbered list of concrete changes that could make the path faster or the sentence better. For each idea give: the file and function to change, what to change, the expected gain, the risk (quality, memory, battery, a phone without the feature), and whether it keeps the rule that both models stay loaded from start to exit. Mark each idea as FACT FROM CODE (you can point to the code) or GUESS (depends on the phone or the library and must be measured on the Pixel). Do not suggest replacing Parakeet or Gemma with another model, a newer library version or a cloud service; you may only mention such options in one line at the end.
- `## How to measure`: which `OEST-czas` log lines to compare before and after each idea, and what extra timing line, if any, would be needed.
- `## Summary`: at most 10 lines, the 3 ideas you would try first and why.
Rules: point to file and function for every claim; do not invent library parameters you cannot see in the files; when you are not sure an option exists in LiteRT-LM 0.19.0 or MediaPipe tasks-audio 1.2.3, say so plainly. Change no file.

## Done when
- The report has the sections `## Current path`, `## Where the time goes`, `## Ideas`, `## How to measure` and `## Summary`, and every idea is marked FACT FROM CODE or GUESS.
