# Task audyt11 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 11 of 12 and write docs/audyt/czesc-11.md

## Read (only these)
- `moduly/wzory/LEGENDA.md`
- `moduly/wzory/wzory.js`
- `moduly/zdjecia/zdjecia.js`
- `moduly/znacznik/README.md`
- `moduly/znacznik/znacznik.js`
- `quality/.gitignore`
- `quality/README.md`
- `quality/baselines/architecture.json`
- `quality/baselines/czcionka-przebieg.json`
- `quality/baselines/ionic.json`
- `quality/baselines/logika.json`
- `quality/baselines/moduly-zasady.json`
- `quality/baselines/pdf-z-docx.json`
- `quality/baselines/pl-en.json`
- `quality/baselines/word-pdf.json`
- `quality/baselines/wstecz-tabela.json`
- `quality/baselines/wtyczki-kontrakt.json`
- `quality/baselines/zasady.json`
- `quality/check-architecture.cjs`
- `quality/check-ratchet.cjs`
- `quality/inwentaryzacja-ppm.md`
- `quality/jedno-miejsce.json`
- `quality/klucz-podpisu.cjs`
- `quality/klucz-podpisu.json`
- `quality/kod.cjs`
- `quality/konsola.cjs`
- `quality/ochrona-main.sh`
- `quality/package.json`
- `quality/required-tests.json`
- `quality/run-gate.cjs`
- `quality/strona-inspekcji.cjs`
- `quality/summarize.cjs`
- `quality/tests/gate.test.cjs`
- `quality/wplyw-slad.cjs`
- `quality/wplyw.cjs`
- `quality/wplyw.json`

## Change / create
- `docs/audyt/czesc-11.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-11.md`. Start it with the line '# Audit part 11 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-11.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
