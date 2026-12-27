# Task tt01 (Grzegorz 27/12/2026 06:37: "optymalizacja testów ... Żaden test ani kontrola nie znika i nie słabnie"; his hint 4: nap026 takes 20.2 s, nap063 10.2 s): two app tests stop waiting for background timers

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/tests/nap026.test.cjs`
- `app/tests/nap063.test.cjs`

## Change / create
- `app/tests/nap026.test.cjs`
- `app/tests/nap063.test.cjs`

## Background
- The tests themselves take about 0.1 s. The files take 20.2 s and 10.2 s because the code under test starts real background timers (`reactive.js`: release of unused photos after 20 s; `vantify-import.js`: revoke of the blob address after 10 s) and the test process waits for them before it ends. The whole `npm --prefix app test` (347 tests, run in parallel by file) waits for the slowest file, so it takes about 21 s instead of about 9.5 s (measured by Claude on a separate copy, outside the queue folder).
- `node:test` mock timers (`t.mock.timers.enable({apis:['setTimeout']})`) are already used in nap063's second test. With them the timers are not real, so nothing is left waiting after the test; they are restored by itself at the end of each test.

## What to do
- In `app/tests/nap026.test.cjs`, for both tests: change `async()=>{` of the test to `async t=>{` and make `t.mock.timers.enable({apis:['setTimeout']});` the first line of the test body. On the first test add after it the comment `/* zegary karty (zwolnienie zdjęć po 20 s) nie trzymają procesu po teście */`.
- In `app/tests/nap063.test.cjs`, in the first test ("... (kotwica z nazwą pliku, klik)"): change `()=>{` to `t=>{` and make `t.mock.timers.enable({apis:['setTimeout']});/* zegar zwolnienia adresu (10 s) nie trzyma procesu po teście */` the first line of the body.
- Change nothing else: every `assert` line, the helpers, test names and the second test of nap063 stay exactly as they are. Do not change any app file.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, and how long `node --test app/tests/nap026.test.cjs app/tests/nap063.test.cjs` took.

## Done when
- `node --test app/tests/nap026.test.cjs app/tests/nap063.test.cjs` passes 4 of 4 in under 2 seconds.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
