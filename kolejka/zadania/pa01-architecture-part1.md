# Task pa01 (Grzegorz 22/12/2026: "ok wrzucaj"; code review 07/12/2026, report 1, read-only check): architecture findings 1-5 and 6

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/settings-ui.js`
- `app/www/start-ui.js`
- `app/www/settings-google.js`
- `app/www/index.html`
- `moduly/szkielet/src/ekrany/Konto.vue`
- `app/www/home.js`
- `app/www/handover.js`
- `moduly/wysylka/wysylka.js`
- `inspekcje/i-kolejka.js`
- `inspekcje/i-start.js`
- `app/www/settings-store.js`
- `inspekcje/i-ustawienia.js`
- `quality/jedno-miejsce.json`

## Change / create
- `docs/audyt/przeglad-0712/pa01.md` (NEW)

## Background
On 07/12/2026 a code review (report 1) listed the findings below. The app has changed since then. This task only checks, finding by finding, whether each one is still true in the current code. It changes no code.

## Findings to check
- 1. Logout on the Vue Account screen calls `OESTSettingsUI.kontoWyloguj()`, which clicks the hidden old button `#logoutBtn` in `app/www/index.html`; the real logout code is an inline script in `index.html`; `google.disconnect()` runs twice.
- 2. Google sign-in lives in three places: `start-ui.js` (app login, first initialize), `settings-google.js` (second initialize, Gmail/Drive scopes) and the inline logout script in `index.html`.
- 3. Reactive job data comes from `OESTHandover.repository`, created in `handover.js`, although the Handover screen is a "W budowie" placeholder; `home.js` tiles for Keys, Power trace and Handover go to `soon/...`, yet `index.html` still loads keys*, powertrace* and handover* scripts.
- 4. Report sending has more than one path: besides `OESTSender` (moduly/wysylka), Reactive falls back to the Android share sheet `ReportShare.share`; `quality/jedno-miejsce.json` (`wysylka-raportu`) does not catch it.
- 5. The report queue has two copies of state: `items` in `moduly/wysylka/wysylka.js` and `queue` in `inspekcje/i-kolejka.js`; `pending`/`unconfirmed` are written twice and differ (the module counts only the current account); `i-start.js` deletes old entries and resets statuses itself.
- 6. Inspection settings duplicate My profile: signature, e-mail and site are in `OESTSettings` and again in `insp.cfg`; `bridge` in `settings-store.js` overwrites `insp.cfg` on each profile change; `wysylka.js` reads "Wi-Fi only" from `insp.cfg`.

## What to do
- Open only the files listed under Read. In a large file, find the named function, selector or text inside that file and read that part; line numbers from 07/12 may have moved.
- For each finding write in `docs/audyt/przeglad-0712/pa01.md`, in English, a section `## 1.N` (N = the finding number above) with three lines:
  - `Status:` one of `still present`, `partly fixed`, `fixed`, `cannot tell from these files`;
  - `Evidence:` file and current line number, and what the code does there now;
  - `Left to do:` one sentence, or `nothing`.
- Report only what you see in these files. Mark a guess as a guess. Do not propose new features.
- Start the file with the line `# Review 1 of 07/12/2026: state on the current code`.
- Do NOT change any other file. Do not run any command except the ones under Done when.

## Done when
- `docs/audyt/przeglad-0712/pa01.md` exists and has a section for each of: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6.
- Run before finishing: `npm --prefix app test` (the existing tests still pass, because no code changed).
