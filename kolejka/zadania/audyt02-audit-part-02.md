# Task audyt02 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 2 of 12 and write docs/audyt/czesc-02.md

## Read (only these)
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
- `app/tests/storybook-czesci.test.cjs`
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

## Change / create
- `docs/audyt/czesc-02.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-02.md`. Start it with the line '# Audit part 2 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-02.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
