# Task gpu01 (Grzegorz 28/12/2026 "Masz moje tak ... co leży odłogiem, leci do kolejki"): run Gemma on the GPU with the CPU as fallback, engine 0.21

## Read (only these)
- kolejka/PROJECT-RULES.md
- app/android/app/build.gradle
- app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt

## Change / create
- app/android/app/build.gradle
- app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt

## Background
Grzegorz approved step 1 of the Gemma audit: raise the LiteRT-LM engine to version 0.21.0 and start Gemma on the phone GPU. If the GPU start fails, the app must start Gemma on the CPU exactly as it does today. The GPU libraries are already declared in AndroidManifest.xml (libOpenCL.so, libvndksupport.so), so the manifest does not change. The first GPU start can take about 25 seconds. The queue cannot build Android here, so the Kotlin must compile on first try: use only names that already appear in ModelPlugin.kt plus `Backend.GPU()`.

## What to do
1. app/android/app/build.gradle: change the line `implementation 'com.google.ai.edge.litertlm:litertlm-android:0.19.0'` to version `0.21.0`. Change nothing else in the file.
2. ModelPlugin.kt, function `load(file)`: today it creates the engine with `backend = Backend.CPU(), visionBackend = Backend.CPU()` and MTP on, and if that fails it closes it and creates a CPU engine without MTP. Keep that whole CPU path unchanged, and put a GPU attempt in front of it:
   - First create `Engine(EngineConfig(modelPath = file.path, backend = Backend.GPU(), visionBackend = Backend.GPU(), cacheDir = context.cacheDir.path))` as `val g = ...` and call `withDeadline { g.initialize() }`, the same way the existing code does for `e`.
   - If it succeeds: set `engine` and `engineFile` the same way as the existing code and return it. Log `android.util.Log.i("OEST-czas", "gemma backend=GPU")`.
   - If it throws (catch `Throwable`): close it inside its own try/catch like the existing code does, log `android.util.Log.w("OEST-czas", "GPU off: ${t.message}")`, then continue to the existing CPU code with no change to it. When the CPU engine is used, log `android.util.Log.i("OEST-czas", "gemma backend=CPU")` before returning.
3. Do not change anything else: MAX_IMAGE, the deadline, `generate`, `chat`, `status`, the plugin methods and their returned fields stay as they are.
4. At each change add a one-line Polish comment, for example `// Gemma na GPU, przy błędzie CPU jak dotąd (Grzegorz 28/12/2026)`.
5. Change no other files. Finish with a one-line summary of what was changed.

## Done when
- `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` passes.
- `node -e "const f=require('fs').readFileSync('app/android/app/build.gradle','utf8');if(!f.includes('litertlm-android:0.21.0'))throw 'ver';if(f.includes('litertlm-android:0.19.0'))throw 'old'"` prints nothing.
- `node -e "const f=require('fs').readFileSync('app/android/app/src/main/java/com/oest/inspekcje/ModelPlugin.kt','utf8');for(const s of ['Backend.GPU()','Backend.CPU()','GPU off:','gemma backend=GPU','gemma backend=CPU','MTP off:','SpeculativeDecodingMode.ON'])if(!f.includes(s))throw s;if(f.indexOf('Backend.GPU()')>f.indexOf('SpeculativeDecodingMode.ON'))throw 'order'"` prints nothing.
