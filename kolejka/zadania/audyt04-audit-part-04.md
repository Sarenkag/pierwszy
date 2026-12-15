# Task audyt04 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 4 of 12 and write docs/audyt/czesc-04.md

## Read (only these)
- `app/www/questions-proposals.json`
- `app/www/questions-store.js`
- `app/www/questions-ui.js`
- `app/www/reactive-core.js`
- `app/www/reactive-kreator.js`
- `app/www/reactive-report.js`
- `app/www/reactive-store.js`
- `app/www/reactive-szablony.js`
- `app/www/reactive-tree.js`
- `app/www/reactive-vantify.js`

## Change / create
- `docs/audyt/czesc-04.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-04.md`. Start it with the line '# Audit part 4 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-04.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
