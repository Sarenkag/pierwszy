# Task dyk02 (Grzegorz 28/12/2026 "Masz moje tak ... co leży odłogiem, leci do kolejki"): time the missing steps of voice note dictation

## Read (only these)
- kolejka/PROJECT-RULES.md
- app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt
- app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt
- moduly/notatki/notatki.js

## Change / create
- app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt
- app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt
- moduly/notatki/notatki.js

## Background
Grzegorz wants dictation (Polish speech to English sentence) to be faster. The report of task dyk01 found that some steps of the path are not timed, so nobody knows where the time goes. Card mtp01 already logs "mowa ms=", "gemma generate ms=" and "gemma chat ms=" with the log tag OEST-czas. This task only adds more timing lines. Behaviour must not change at all: same results, same errors, same order of calls, models stay loaded as now.

## What to do
1. ModelPlugin.kt, function `generate`: measure how long `eng.createConversation(cfg)` takes (from just before the call to just before `sendMessage` starts), with `android.os.SystemClock.elapsedRealtime()`. After the existing "gemma generate ms=" log line, add `android.util.Log.i("OEST-czas", "gemma conversation ms=$convMs")`. Keep the existing "gemma generate ms=" line and the returned "ms" value exactly as they are.
2. ModelPlugin.kt, function `status`: measure the whole body from start to just before `call.resolve(out)` and log `android.util.Log.i("OEST-czas", "model status ms=$ms")` right before `call.resolve(out)`. Do not change anything else in `status`.
3. MowaPlugin.kt, function `transcribe`: inside `worker.execute`, measure the `open()` call on its own and log `android.util.Log.i("OEST-czas", "mowa open ms=$openMs")` right after the existing "mowa ms=" line. The existing `start`, "mowa ms=" line and returned "ms" must stay exactly as they are (they still include open()).
4. moduly/notatki/notatki.js: give function `transcribe(n, blob)` an optional third parameter `t0` (`function transcribe(n, blob, t0)`). In `addAudio`, take `var t0 = Date.now();` at the start and pass it in the queued call: `transcribe(n, media.blob, t0)`. In `transcribe`, in the last `.then` (the one that sets `n.st = ''` and returns `keep(n)`), when `t0` is set, log `console.info('OEST-czas notatki ms=' + (Date.now() - t0))` after `keep(n)` resolves, and still return the same value as now. The other caller of `transcribe` (around line 104) passes no `t0`, so it logs nothing. Do not add any field to the note object.
5. At each change add a one-line Polish comment, for example `// pomiar czasu dyktowania, brakujące kroki (Grzegorz 28/12/2026)`.
6. Change no other files and no other lines. Finish with a one-line summary of what was added.

## Done when
- `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` passes.
- `node -e "const f=require('fs').readFileSync('app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt','utf8');for(const s of ['gemma conversation ms=','model status ms=','gemma generate ms=','gemma chat ms='])if(!f.includes(s))throw s"` prints nothing.
- `node -e "const f=require('fs').readFileSync('app/android/app/src/main/java/com/oest/inspekcje/MowaPlugin.kt','utf8');for(const s of ['mowa open ms=','mowa ms='])if(!f.includes(s))throw s"` prints nothing.
- `node -e "const f=require('fs').readFileSync('moduly/notatki/notatki.js','utf8');if(!f.includes('OEST-czas notatki ms='))throw 'notatki'"` prints nothing.
