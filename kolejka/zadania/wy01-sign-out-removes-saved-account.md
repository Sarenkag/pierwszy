# Task wy01 (Grzegorz 23/12/2026 19:07 "Tak, poproszę"): "Sign out" also removes the saved account

Needs dc01.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/settings-ui.js` (line 59, `kontoWyloguj`)
- `moduly/konto/konto.js` (the only owner of the saved account: `OESTKonto.clear()`)
- `app/www/index.html` (lines 353-361: no account opens the screen `start`)
- `app/tests/nap027.test.cjs`

## Change / create
- `app/www/settings-ui.js`
- `app/tests/nap027.test.cjs`

## Background
- `Konto.vue` "Sign out" calls `OESTSettingsUI.kontoWyloguj()`. Today it disconnects Google and clicks the button `logoutBtn` of the old account section, but nothing handles that click and dc01 removes the section. `OESTKonto.clear()` exists and is never called, so the saved account stays on the phone after signing out.

## What to do
- In `settings-ui.js`, in `kontoWyloguj`: keep `if(!canLeave())return;` and `google.disconnect();`. Replace the lookup and click of `logoutBtn` with: `if(w.OESTKonto)w.OESTKonto.clear();` then `if(w.OESTEkrany)w.OESTEkrany.go('start');` (index.html opens `start` when there is no account). Use the existing `OESTKonto.clear()`; do not write a second way to remove the account. Profile, settings, inspections, drafts and the report queue stay untouched.
- In `app/tests/nap027.test.cjs` (this test described the old button and must follow the new behaviour; Grzegorz approved the change): keep the first test (no crash when the modules are missing, now without `OESTKonto` and `OESTEkrany`), and replace the second test with one that gives `OESTKonto.clear` and `OESTEkrany.go` stubs and checks that `kontoWyloguj()` calls `clear` once and `go` once with `'start'`. Keep the test's `'use strict'` header style and `delete global.document` cleanup.
- Do not change texts or other logic. Do not change any other test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where.

## Done when
- `grep -n "logoutBtn" app/www/settings-ui.js` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
