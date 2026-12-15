# Audit part 5 of 12

Files read in this part:
- app/www/reactive.js
- app/www/settings-google.js
- app/www/settings-store.js
- app/www/settings-ui.js
- app/www/settings.css
- app/www/start-ui.js
- app/www/theme.css
- app/www/update.js
- app/www/vantify-akcje.js
- app/www/vantify-auto.js
- app/www/vantify-import.js
- app/www/vantify-plan.js
- app/www/vantify-rejestr.js
- app/www/vantify-sync.js

## Findings

- MEDIUM — app/www/reactive.js:274 (`photoMedia`): the module-missing guard covers only the save branch. `if(w.OESTZdjecia){try{...save...}catch(e){}}` falls through to `const {blob}=await w.OESTZdjecia.zmniejsz(file,...)` (comment `/* zapas: moduly/zdjecia */`), which dereferences `w.OESTZdjecia` unguarded. If the photo module is absent, the documented "own copy" fallback throws a TypeError inside `addPhoto`/`photo-edit` instead of producing a photo. Fix: guard the fallback too (or rethrow an explicit error) so the absent-module case cannot crash the draft flow.

- MEDIUM — app/www/settings-store.js:92-105 (`get`) vs :34-85 (`validate`): no schema migration, and `get()` can throw for every screen. `version` is pinned to 1 (:25, checked at :38), `get()` merges defaults only for `calendar`, `ai` and `profile` (:94), while `validate` (:40-44) requires every group (`sync`, `reports`, `inspection`, …) to exist with exactly the default key set. Settings stored before a field was added (e.g. `inspection`, `ai.glossary`, `calendar.shiftMarkers`/`shiftCalendarId`, `sync.warnMB`) fail `validate` with `SETTINGS_SCHEMA`/`UNKNOWN_FIELD`, so `get()` throws — and since `update()` (:113) also calls `get()`, nothing can be repaired from the UI; the app stays broken until storage is cleared. Fix: bump the stored version and fill missing groups/keys from `defaults()` (migrate) before `validate` runs.

- MEDIUM — app/www/settings-ui.js:59 (`kontoWyloguj`): unguarded DOM click after an irreversible step. `google.disconnect()` runs first, then `document.getElementById('logoutBtn').click()`; if the Konto screen does not contain `#logoutBtn` at call time (not mounted, renamed, or conditionally rendered), a TypeError is thrown — the app is left disconnected from Google services but not logged out, with no message. Fix: look the button up once, and if missing fall back to an explicit logout action or surface an error instead of throwing after `disconnect()`.

- MEDIUM — app/www/vantify-auto.js:18-19 (`auto`): the 4-hour window is consumed before the sync result is known. `st.at = now; V.state(st)` is persisted, then `V.sync()` runs; an offline start-up, a crash mid-sync, or any failed check burns the whole `EVERY` window, so a later app start (minutes later, with connectivity) is silently skipped and due dates can stay stale up to 4 h. Fix: write `st.at` only after `sync()` reports `ok` (or roll it back in the `catch`).

- LOW — app/www/settings.css:16 vs :30: the compact-density setting cannot take effect for card height. `html body .settings-grid>.settings-card{min-height:157px!important}` (:16, owner-approved equal-height rule) beats `:root[data-settings-density="compact"] .settings-card{min-height:106px;padding:12px;gap:6px}` (:30, no `!important`) for `min-height`; padding and gap still apply, so compact cards shrink partially and the setting silently half-works. Fix: add a compact-specific `!important` override (or drop `!important` at :16 and keep row equality via `grid-auto-rows:1fr`).

- LOW — app/www/settings-google.js:1 vs :31-32, :54, :60: header comment says "Tokens stay in memory", but `connect` and `silent` store `sessions[kind]={token:...}` and call `store.set(sessions)`, which serializes the access tokens into `sessionStorage['oest.gsess']` (:30-32, acknowledged there as surviving screen changes). The header overstates the protection; tokens are readable by any script in the WebView for the tab's lifetime. Fix: correct the header comment to "tokens stay in sessionStorage until the app closes".

- LOW — app/www/update.js:55-56 (`install`): the stuck-download guard can start a second install while the first is still running. `if (busy && Date.now()-busySince>180000) busy=false;` clears the flag after 3 min, but the original `p.install(...)` promise (:68) and its progress listener (:63) are still live; a new tap then begins a parallel download, and both write `setStatus`/`busy` state (interleaved progress, `unsub` races). Fix: keep the in-flight promise and await/ignore it, or tag progress callbacks with the download instance they belong to.

- LOW — app/www/start-ui.js:13-16, :22 (`ready`/`google`): Start-screen login has neither the online mode nor the timeout that the settings login has. `cfg.social.initialize({google:{webClientId}})` omits `mode:'online'` (settings-google.js:17 passes it) and `cfg.social.login` (:22) has no timeout race (settings-google.js:19 fails after 90 s with `GOOGLE_LOGIN_TIMEOUT`). If the Google window never returns, the Start screen hangs on "Logowanie…" with no error and no retry. Fix: mirror settings-google.js (`mode:'online'` + a timeout race around `login`).

- LOW — app/www/vantify-import.js:197 (`udostepnij`): the browser fallback leaks the blob URL. `a.href = URL.createObjectURL(new Blob([json]...)); a.download = name; a.click(); return;` never revokes the object URL, so every "share" without the native plugin keeps the JSON (and the Blob) alive. Fix: revoke the URL after the click (e.g. `setTimeout(function(){URL.revokeObjectURL(a.href);},0)`).

- LOW — app/www/vantify-akcje.js:151 (`run`): hardcoded fallback site id. `var site = a.site || 6324` silently targets site 6324 for every request when a caller omits `site` — including state-changing ops (`close`, `sheet`, `attach`, `update`), so a missing parameter produces wrong-site queries/errors instead of a clear failure. Fix: require `a.site` and throw/return an error when it is absent instead of defaulting to a tenant-specific id.

## Summary

Part 5 covers the Reactive photo path, the shared settings layer (store/UI/Google/CSS), the Start screen, the updater and the six Vantify modules. The Vantify modules are the strongest area: sync is read-only by construction (UNSAFE path filter, GET only), the "Zbadaj" log is privacy-sanitized with an allowlist, and partial job lists are rejected instead of saved. The weak spots are the settings layer, the auto-check and the photo fallback.
Three most important problems:
1. settings-store.js:92-105 `get()` has no migration; stored settings missing fields added later fail the strict `validate` and throw on every screen until storage is cleared (MEDIUM).
2. vantify-auto.js:18-19 `auto()` persists the 4 h timestamp before `sync()`, so an offline start-up burns the whole window and skips later starts (MEDIUM).
3. reactive.js:274 `photoMedia()` guards the save branch but calls `OESTZdjecia.zmniejsz` unguarded in the fallback, crashing when the module is absent (MEDIUM).
No HIGH findings in this part. No code was changed; `npm --prefix app test` run after this audit: 123 tests, 123 pass, 0 fail.