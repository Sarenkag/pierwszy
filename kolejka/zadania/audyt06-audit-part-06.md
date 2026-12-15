# Task audyt06 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 6 of 12 and write docs/audyt/czesc-06.md

## Read (only these)
- `app/www/wersja.js`
- `app/www/zdjecia-ui.js`
- `docs/ARCHITECTURE.md`
- `docs/CALENDAR_HANDOFF.md`
- `docs/DESIGN-SYSTEM.md`
- `docs/HANDOVER_HANDOFF.md`
- `docs/KEYS_HANDOFF.md`
- `docs/POWERTRACE_HANDOFF.md`
- `docs/PRODUCT.md`
- `docs/PYTANIA_HANDOFF.md`
- `docs/QUALITY.md`
- `docs/REACTIVE_HANDOFF.md`
- `docs/SETTINGS_HANDOFF.md`
- `docs/ZALEZNOSCI.md`
- `docs/ZASADY.md`
- `docs/podzial-modulow.md`
- `docs/settings-plan.md`
- `docs/settings-progress.md`
- `docs/superpowers/plans/2026-10-31-keys.md`
- `docs/superpowers/plans/2026-10-31-powertrace.md`
- `docs/superpowers/plans/2026-10-31-questions.md`
- `docs/superpowers/plans/2026-11-01-reactive.md`
- `inspekcje/Code.gs.txt`
- `inspekcje/README.md`
- `inspekcje/flush.js`
- `inspekcje/form-ui.css`
- `inspekcje/form-ui.js`
- `inspekcje/i-checklista.js`
- `inspekcje/i-ekrany.js`
- `inspekcje/i-flushing.js`
- `inspekcje/i-formularz.js`

## Change / create
- `docs/audyt/czesc-06.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-06.md`. Start it with the line '# Audit part 6 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-06.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
