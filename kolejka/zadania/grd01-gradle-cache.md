# Task grd01 (Grzegorz 28/12/2026 "Masz moje tak ... co leży odłogiem, leci do kolejki"): add the Gradle cache to the app build

## Read (only these)
- kolejka/PROJECT-RULES.md
- .github/workflows/android.yml

## Change / create
- .github/workflows/android.yml

## Background
Grzegorz approved one change to the app build on GitHub: keep Gradle files between runs (Gradle cache), so the build is about 1 to 2 minutes faster. Every test step stays exactly as it is, including the test run before a release (a version reaches Update only if the tests passed in the same run). This task adds one step and changes nothing else.

## What to do
1. In .github/workflows/android.yml find the step `- uses: actions/setup-java@v4` (with `distribution: temurin` and `java-version: 21`).
2. Right after that step (after the `java-version: 21` line and before the step named `Android SDK 36`), add a new step with the same indentation as the other steps:
   - first line: `      - name: Gradle cache`
   - second line: `        uses: gradle/actions/setup-gradle@v4`
   Put a one-line comment above it: `      # pamięć Gradle między buildami, testy bez zmian (Grzegorz 28/12/2026)`
3. Do not change, move or remove any other line of the file. Keep `--no-daemon`, the retry function, every test step and every `if:` condition exactly as they are.
4. Finish with a one-line summary of what was added.

## Done when
- `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` passes.
- `node -e "const f=require('fs').readFileSync('.github/workflows/android.yml','utf8');if(!f.includes('uses: gradle/actions/setup-gradle@v4'))throw 'cache';if(f.indexOf('setup-gradle')<f.indexOf('setup-java'))throw 'order';if(!f.includes('--no-daemon'))throw 'daemon'"` prints nothing.
