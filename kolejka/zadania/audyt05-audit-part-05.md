# Task audyt05 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 5 of 12 and write docs/audyt/czesc-05.md

## Read (only these)
- `app/www/reactive.js`
- `app/www/settings-google.js`
- `app/www/settings-store.js`
- `app/www/settings-ui.js`
- `app/www/settings.css`
- `app/www/start-ui.js`
- `app/www/theme.css`
- `app/www/update.js`
- `app/www/vantify-akcje.js`
- `app/www/vantify-auto.js`
- `app/www/vantify-import.js`
- `app/www/vantify-plan.js`
- `app/www/vantify-rejestr.js`
- `app/www/vantify-sync.js`

## Change / create
- `docs/audyt/czesc-05.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-05.md`. Start it with the line '# Audit part 5 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-05.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
