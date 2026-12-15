# Audit part 3 of 12

Files read in this part:
- app/www/keys.css
- app/www/keys.js
- app/www/module-adapters.js
- app/www/plan-tb.js
- app/www/pogoda.js
- app/www/powertrace-core.js
- app/www/powertrace-store.js
- app/www/powertrace.css
- app/www/powertrace.js
- app/www/ppm-ui.js
- app/www/ppm.js
- app/www/questions-api.js
- app/www/questions-core.js
- app/www/questions-proposals.js

## Findings

- HIGH — app/www/plan-tb.js:169 (`zmiana()`): the IIFE runs in `'use strict'` with `w = window`, and `(w.requestAnimationFrame || setTimeout)(fn)` calls the function detached from `window`, so `this` is `undefined` and the browser throws `TypeError: Illegal invocation`. `czeka` was set to `true` on line 168 and is only reset inside the callback, so it stays `true` forever; every later `zmiana()` (from `wejdz`, `akcja`, `przesun`, `powieksz`, `stuk`, `anuluj`, dot-save on line 193) returns early and `oest:plan-tb` is never dispatched again. The Plan Tower B screen freezes after the first change. Fix: keep the receiver, e.g. `w.requestAnimationFrame ? w.requestAnimationFrame(fn) : w.setTimeout(fn, 0)`.

- MEDIUM — app/www/keys.js:25 (`open`) and app/www/powertrace.js:15 (`open`): the success path is guarded with `if (ticket!==epoch||owner()!==account) return;`, but the `catch` writes `e.message` into the view root with no such check. A stale failing open (e.g. a fast second navigation) then overwrites the view of a newer, successful open. Fix: guard the catch with the same ticket/owner check before writing.

- MEDIUM — app/www/keys.js:29 and app/www/powertrace.js:31 (import): files up to 200 MB are accepted and then loaded whole with `file.text()` plus JSON parse; on low-end Android that string (UTF-16) plus parsing can exhaust the WebView heap and crash the app mid-import. Fix: lower the cap to a realistic backup size (photos are already compressed) or parse in chunks.

- MEDIUM — app/www/ppm.js:450 (stage update) and app/www/ppm.js:523 (bulk flush of the due/needs maps): `localStorage.setItem` failures are swallowed with `catch (e) {}`, so quota exhaustion silently drops PPM stage progress and due dates with no user feedback (contradicts DATA-002). Fix: surface the failure (message/notify) instead of swallowing it.

- LOW — app/www/keys.js:51 (`saveJSONFile`): the `finally` block always calls `native.cancelExport({session})`, even after `finishExport` already succeeded; if the native plugin throws on an already-finished session, a successfully saved export is reported as failed. Fix: skip `cancelExport` on the success path (or confirm the plugin tolerates cancel-after-finish).

- LOW — app/www/powertrace.js:19,24,31: hardcoded Polish UI strings ('Wszystkie', 'Najpierw budynek', 'Pomieszczenie / lokalizacja', 'Zasilana z:', 'Import: dodano … rozdzielni.') in a file that otherwise localizes via `X()`/`OESTT`, so the Power trace UI is mixed PL/EN in English mode. Fix: wrap these strings in `X()`/`OESTT` like the rest of the file.

- LOW — building list `['Tower A','Tower B','Pavilion']` is duplicated in app/www/powertrace.js:7 (`FLOORS`), :19, :24, :31, app/www/keys.js:17 and validated in app/www/powertrace-core.js:9; adding a building means editing all of them, and import rejects any building missing from the list. Fix: export one constant from powertrace-core and reuse it everywhere.

- LOW — app/www/pogoda.js:24 (`load`): `w.fetch(url)` has no timeout/abort; a hung request keeps `wxLoading` set (cleared only in `.finally`), and every later `load()` returns that same pending promise, so weather stops updating until the network stack gives up. Fix: wrap in `AbortController` with a short timeout (e.g. 10 s) so `.catch` runs and `wxLoading` resets.

- LOW — app/www/questions-proposals.js (`suggestedFor`): the values are free text in mixed formats ("db", "iso 3M", "EFA-INS-001 12M", "Air Handling Units 6M"); nothing in the audited code resolves them to ppm tasks (the only consumer found greps `app/www` as display text), "Showerhead Clean and De-scale" does not match the ppm task name "Showerhead Clean & De-scale" (ppm.js:202), and two ppm tasks share the name "Air Handling Units" (in-house `ahu` ppm.js:203, sub `s-ahu` ppm.js:218). No runtime break, but the suggestions mislead reviewers. Fix: use exact task ids (or exact ppm names) only.

## Summary

Part 3 covers the Keys, Power trace, Plan Tower B, weather, PPM and questions modules. Overall the code is consistent and defensively written (epoch guards, chunked native export, validation in powertrace-core/questions-core), and questions-proposals.js passes `questions-core.proposalPreview` for all 125 items.
Three most important problems:
1. plan-tb.js:169 detached rAF call throws in strict mode and permanently freezes the Plan Tower B screen after the first change (HIGH).
2. keys.js/powertrace.js `open()` error path can overwrite a newer view, and the 200 MB import cap invites an OOM crash (MEDIUM).
3. ppm.js silently swallows localStorage failures, so PPM stage/due state can be lost without feedback (MEDIUM).
No code was changed; `npm --prefix app test` run after this audit: 123 tests, 123 pass, 0 fail.