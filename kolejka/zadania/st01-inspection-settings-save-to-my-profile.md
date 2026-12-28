# Task st01 (Grzegorz 25/12/2026 19:18 "zbierz jakieś zadania ... i wrzuć w kolejkę"; chosen from review 1.6 of 07/12/2026): signature, e-mail and Site typed on the inspection page are saved in "Mój profil"

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/i-ustawienia.js`
- `app/www/settings-store.js` (lines 26, 34-50 `validate`, 106-117 `bridge` and `update`)

## Change / create
- `inspekcje/i-ustawienia.js`

## Background
- The same three values live in two places. "Mój profil" (`OESTSettings`, `settings-store.js`) is the owner: on every change `bridge()` writes `insp.cfg`: `insp` = `profile.formSignature` (or first + last name), `email` = `profile.companyEmail`, `site` = `profile.workplace` (when set).
- The "Ustawienia" block on the inspection start screen edits the same keys (`s-insp`, `s-email`, `s-site` in `i-ustawienia.js` `readSettings`) and saves only `insp.cfg`, so the next profile change overwrites what was typed there.

## What to do
- In `inspekcje/i-ustawienia.js` `readSettings`, after the line that reads `cfg.site` and `cfg.insp` and before `save("cfg", cfg)`, add: when `window.OESTSettings` exists, call `OESTSettings.update(function (s) { s.profile.companyEmail = cfg.email; s.profile.workplace = cfg.site; s.profile.formSignature = cfg.insp; })` inside `try`.
- If it throws (for example an e-mail that `validate` refuses), keep the rest of `readSettings` as it is, and instead of the "saved" text put into `setToast` `window.OESTT("Nie zapisano w Mój profil: ", "Not saved in My profile: ") + (window.OESTBledy ? OESTBledy.text(e) : e.message)`, so nothing is lost silently. On success the existing "saved" toast stays.
- Change nothing else: the other fields (`folder`, `pattern`, `scope`, `drivePhotos`, `auto`, `wifiOnly`) stay only in `insp.cfg`. Do not change `settings-store.js`.
- Do not change texts or logic outside `readSettings`. Do not change any test. Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where.

## Done when
- `grep -n "OESTSettings.update" inspekcje/i-ustawienia.js` shows the new call in `readSettings`.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
