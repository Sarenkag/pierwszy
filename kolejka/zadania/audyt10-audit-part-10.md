# Task audyt10 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 10 of 12 and write docs/audyt/czesc-10.md

## Read (only these)
- `moduly/szkielet/src/ekrany/inspekcja/Start.vue`
- `moduly/szkielet/src/ekrany/inspekcja/Wysylka.vue`
- `moduly/szkielet/src/ekrany/plan-tb/NowaKropka.vue`
- `moduly/szkielet/src/ekrany/pytania/Baza.vue`
- `moduly/szkielet/src/ekrany/pytania/Edytor.vue`
- `moduly/szkielet/src/ekrany/pytania/Inspekcje.vue`
- `moduly/szkielet/src/ekrany/pytania/Pola.vue`
- `moduly/szkielet/src/ekrany/reactive/Chipy.vue`
- `moduly/szkielet/src/ekrany/reactive/DodajPozycje.vue`
- `moduly/szkielet/src/ekrany/reactive/KartaUrzadzenia.vue`
- `moduly/szkielet/src/ekrany/reactive/Nagrania.vue`
- `moduly/szkielet/src/ekrany/reactive/Pole.vue`
- `moduly/szkielet/src/ekrany/reactive/PrzyciskiListy.vue`
- `moduly/szkielet/src/ekrany/reactive/Wiecej.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaNotatki.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaZamkniecie.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaZdjecia.vue`
- `moduly/szkielet/src/ekrany/reactive/ZakladkaZlecenie.vue`
- `moduly/szkielet/src/ekrany/reactive/Zdjecia.vue`
- `moduly/szkielet/src/ekrany/reactive/Zdjecie.vue`
- `moduly/szkielet/src/ekrany/reactive/ikony.js`
- `moduly/szkielet/src/ionic.js`
- `moduly/szkielet/src/main.js`
- `moduly/szkielet/src/szkielet.css`
- `moduly/wiedza/README.md`
- `moduly/wiedza/wiedza.js`
- `moduly/word-pdf/README.md`
- `moduly/word-pdf/word-pdf.js`
- `moduly/word/README.md`
- `moduly/word/word.js`
- `moduly/wyglad/README.md`
- `moduly/wyglad/wyglad.css`
- `moduly/wyglad/wyglad.js`
- `moduly/wysylka/README.md`
- `moduly/wysylka/wysylka.js`

## Change / create
- `docs/audyt/czesc-10.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-10.md`. Start it with the line '# Audit part 10 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-10.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
