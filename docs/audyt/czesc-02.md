# Audit part 2 of 12

Files read in this part:

- `app/scripts/wersja.js`
- `app/scripts/wf-srodek.py`
- `app/scripts/wzory-legenda.cjs`
- `app/scripts/wzory_styl.py`
- `app/teksty/ekran-glowny.json`
- `app/teksty/klucze.json`
- `app/teksty/powertrace.json`
- `app/tests/bot-vantify.test.cjs`
- `app/tests/flush.test.cjs`
- `app/tests/model.test.cjs`
- `app/tests/notatki-glos.test.cjs`
- `app/tests/raporty-wysylka.test.cjs`
- `app/tests/raporty.test.cjs`
- `app/tests/report-template.test.cjs`
- `app/tests/synchronizacja.test.cjs`
- `app/tests/wysylka-kolejka.test.cjs`
- `app/tests/zdjecia.test.cjs`
- `app/vite.szkielet.config.mjs`
- `app/www/aktywa.js`
- `app/www/calendar-core.js`
- `app/www/calendar-sync.js`
- `app/www/calendar-ui.js`
- `app/www/config.js`
- `app/www/handover-core.js`
- `app/www/handover.css`
- `app/www/handover.js`
- `app/www/home.css`
- `app/www/home.js`
- `app/www/index.html`
- `app/www/keys-core.js`
- `app/www/keys-store.js`

## Findings

- **MEDIUM** — `app/www/calendar-sync.js:11,15,27` (`read`, `doSync`, `doReadShifts`): `read()` runs `JSON.parse` on `oest.calendar.v1.<owner>` and is called *before* the `try` in both `doSync` (line 15) and `doReadShifts` (line 27), so a single corrupt value makes every sync and every shift read reject before `write()` can ever run; lines 3-6 swallow those rejections (`.catch(()=>{})`) and `calendar-ui.js:10,12` render `e.message`, so the calendar screen shows a raw parse error, inspection export and SMART WORK reading stay dead, and the bad value is never rewritten (no self-healing). Why it matters: the whole calendar feature fails permanently after one bad storage value and the user cannot tell it is a storage problem. Fix: let `read()` catch the parse error and return the default state, so the next successful `write()` repairs the key.

- **MEDIUM** — `app/www/home.js:51` (`photoStats`) and `app/www/home.js:66` (`rxCount`): both chains end in `.catch(function () {})`, so when `OESTZdjecia.list()` or `OESTHandover.repository.get()` fails, `photo` and `rxOpen` keep their previous values and the home screen keeps showing the old pending count, MB used and open-job count as if they were current. Why it matters: DATA-001 requires different states to stay distinct; here a failed read is presented as fresh data. Fix: in the catch mark the tile stale (e.g. `photo.stale = true`) and render "unknown" instead of the previous numbers.

- **MEDIUM** — `app/www/keys-store.js:10` (`merge`): record identity falls back to `out.find(x => x.photos.some(p => p.hash === r.photos[0].hash))`, so two different keys whose first photo shares a hash are treated as one record and the second record's doors and photos are folded into the first (`added` is not incremented, nothing is reported). Why it matters: an import silently loses a record and mixes up door data between keys. Fix: require the hash fallback to agree on `signature(door)` (building/floor/name) before treating two records as the same.

- **LOW** — `app/www/calendar-ui.js:15` (`wykonaj`): the message is built with `t = e => graf ? errText(e.message) : e.message`, so only the shift-calendar actions translate errors; inspection-calendar failures reach the user as raw codes (`ANDROID_CALENDAR_REQUIRED` thrown at line 19, `CALENDAR_NOT_ENABLED` at line 24). Why it matters: the user sees an internal constant instead of a sentence. Fix: always pass the message through `errText`.

- **LOW** — `app/www/handover-core.js:7` (`statistics`): `out[j.status]++` runs on an object that only pre-declares `reported/fixed/outstanding/watch`, and `template()` (line 8) groups jobs by exactly those four statuses, so a job in any other state adds a stray `NaN` key and vanishes from the handover text without any error. Why it matters: a handover report can omit a job and still look complete. Fix: count only the four known statuses and raise an explicit error for anything else.

- **LOW** — `app/www/keys-store.js:18` (`importJSON`): the 200 MB cap is checked, then `JSON.parse(json)` runs unwrapped on the main thread, so a malformed import fails with a raw `SyntaxError` instead of a `KEY_IMPORT_*` code and a large file can freeze the WebView. Why it matters: import failures are not translatable and a big file blocks the UI. Fix: wrap the parse and rethrow a `KEY_IMPORT_*` error, with a size limit that matches a real key export.

- **LOW** — `app/www/home.js:190` (`jezyk`): the catch calls `w.OESTBledy.zapiszJezyk(next)` unguarded, so if `OESTBledy` is not loaded the fallback throws a `TypeError` that hides the original settings-write failure and the language stays unchanged with nothing shown. Why it matters: a failed language switch looks like it worked. Fix: guard with `w.OESTBledy &&` and surface the error otherwise.

- **LOW** — `app/www/home.js:25-26`: `try { p = w.OESTSettings.get().profile || {}; } catch (e) {}` and the same for `OESTKonto.get()` swallow read failures, so a broken settings or account store silently renders the Start screen and default profile. Why it matters: the user is sent to login although the real cause is a failed local read. Fix: keep the fallback but record the error and show it, as `calendar-ui.js:10` does for sync state.

## Summary

- This part covers the home screen, the calendar (inspection export and SMART WORK shifts), keys, handover, the static asset registry, the text files, the version/report scripts and the test suite.
- The read code is largely defensive (size caps, hash checks, owner checks, explicit confirmations); the problems are concentrated in error handling that hides failures rather than in the happy path.
- Most important: `calendar-sync.js:11,15,27` — one corrupt storage value permanently breaks calendar sync and shift reading, and the failure surfaces as a raw JSON parse message.
- Second: `home.js:51,66` — swallowed read failures leave stale counters on the home screen presented as current data.
- Third: `keys-store.js:10` — the import merge can fold two distinct key records into one and report success.
- Test coverage in `app/tests` is strong for reports, photos, the send queue, flushing, the Vantify bot and voice notes; no test file exercises `calendar-*`, `keys-*`, `handover-*` or `home.js`.
- No secrets were found in the read files: `app/www/config.js` holds only the public Google web client id.