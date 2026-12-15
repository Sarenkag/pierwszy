# Task audyt08 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 8 of 12 and write docs/audyt/czesc-08.md

## Read (only these)
- `moduly/ekrany/ekrany.json`
- `moduly/eksport-vantify/README.md`
- `moduly/eksport-vantify/eksport-vantify.js`
- `moduly/kafelek/README.md`
- `moduly/kafelek/kafelek.js`
- `moduly/klocek/README.md`
- `moduly/klocek/klocek.js`
- `moduly/konto/konto.js`
- `moduly/ladowanie/README.md`
- `moduly/ladowanie/ladowanie.js`
- `moduly/model/README.md`
- `moduly/model/model.js`
- `moduly/narzedzia/narzedzia.js`
- `moduly/notatki/README.md`
- `moduly/notatki/glos.js`
- `moduly/notatki/notatki.js`
- `moduly/nowosci/README.md`
- `moduly/nowosci/nowosci.js`
- `moduly/odczyt/README.md`
- `moduly/odczyt/odczyt.js`
- `moduly/podmien/README.md`
- `moduly/podmien/podmien.js`
- `moduly/pole-email/README.md`
- `moduly/pole-email/pole-email.js`
- `moduly/powrot/powrot.js`
- `moduly/przycisk/README.md`
- `moduly/przycisk/przycisk.js`
- `moduly/raporty/przegladarka.js`
- `moduly/raporty/raporty.js`
- `moduly/synchronizacja/README.md`
- `moduly/synchronizacja/synchronizacja.js`
- `moduly/szkielet/PRZEPIS.md`
- `moduly/szkielet/src/Rama.vue`
- `moduly/szkielet/src/czesci.js`
- `moduly/szkielet/src/czesci/Akcja.stories.js`
- `moduly/szkielet/src/czesci/AkcjeEkranu.stories.js`
- `moduly/szkielet/src/czesci/AkcjeEkranu.vue`
- `moduly/szkielet/src/czesci/Aparat.vue`
- `moduly/szkielet/src/czesci/AparatPunktu.vue`
- `moduly/szkielet/src/czesci/Awatar.vue`
- `moduly/szkielet/src/czesci/DodajZdjecie.vue`
- `moduly/szkielet/src/czesci/Dzwonek.vue`
- `moduly/szkielet/src/czesci/EdytorZdjec.vue`
- `moduly/szkielet/src/czesci/Filtr.stories.js`
- `moduly/szkielet/src/czesci/Filtr.vue`
- `moduly/szkielet/src/czesci/GornyPasek.stories.js`
- `moduly/szkielet/src/czesci/GornyPasek.vue`
- `moduly/szkielet/src/czesci/GrupaPytan.stories.js`
- `moduly/szkielet/src/czesci/GrupaPytan.vue`
- `moduly/szkielet/src/czesci/InfoInspekcji.stories.js`
- `moduly/szkielet/src/czesci/InfoInspekcji.vue`
- `moduly/szkielet/src/czesci/Kafel.stories.js`
- `moduly/szkielet/src/czesci/Kafel.vue`
- `moduly/szkielet/src/czesci/KafelZdjecia.vue`
- `moduly/szkielet/src/czesci/Kafelki.stories.js`

## Change / create
- `docs/audyt/czesc-08.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-08.md`. Start it with the line '# Audit part 8 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-08.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
