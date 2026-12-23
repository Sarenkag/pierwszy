# Task fx02 (CI of PR 298; Grzegorz 23/12/2026 dc01 and wy01): sign out keeps the Google SDK logout, dead account code leaves index.html

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/index.html` (line 294 and lines 316-332)
- `app/www/start-ui.js` (lines 1-43, `cfg.social` and `w.OESTStart`)
- `app/www/settings-ui.js` (line 59, `kontoWyloguj`)
- `quality/baselines/logika.json` (entry `LOGIKA|index.html`)

## Change / create
- `app/www/index.html`
- `app/www/start-ui.js`
- `app/www/settings-ui.js`
- `quality/baselines/logika.json`

## Background
- dc01 removed the old section `v-appset`, but `index.html` still runs `$("logoutBtn").addEventListener(...)` (line 319), so the page throws `Cannot read properties of null` on start (CI: formularz-ptaszek-ui-check). That handler was the real sign-out: SDK logout for a Google account (`Social.logout({ provider: "google" })`), `OESTGoogle.disconnect()`, `OESTKonto.clear()`, `OESTEkrany.go("start")`. wy01 moved disconnect, clear and go into `kontoWyloguj`; only the SDK logout is missing.
- `renderAccount()` (line 327) fills `accName`, `accMail`, `accPic` of the removed section and runs only for the screen `appset` (line 294), which no longer exists.

## What to do
- In `start-ui.js` add `function wyloguj()`: read `w.OESTKonto.get()`; when `cfg.social` exists and the account provider is `google`, call `cfg.social.logout({ provider: "google" })` and end it with `.catch(function () {})` plus the comment `// blad-ok: the local logout goes on without the SDK call` (as the old handler did). Add `wyloguj: wyloguj` to `w.OESTStart`. Do not write the word `SocialLogin` anywhere.
- In `settings-ui.js` `kontoWyloguj`: after `google.disconnect();` and before the `OESTKonto.clear()` call add `if(w.OESTStart&&w.OESTStart.wyloguj)w.OESTStart.wyloguj();`. The SDK logout must read the account before it is cleared. Keep the rest of the function as it is.
- In `index.html` remove the whole `$("logoutBtn").addEventListener("click", ...)` block (lines 319-325), the function `renderAccount` (lines 326-331) and the line `if (v === "appset") renderAccount();` (line 294). Keep `function account()` and everything else.
- The baselines count named functions per page and `maks` may only go down. After the change run `node quality/check-architecture.cjs` and in `quality/baselines/logika.json` lower `maks` (and the number in `detail`) of `LOGIKA|index.html` to the count the check now reports (expected: one lower, `renderAccount` is gone). Never raise a number, never touch other entries.
- Do not change texts or other logic. Do not change any test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where.

## Done when
- `grep -n "logoutBtn\|renderAccount\|accPic" app/www/index.html` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
