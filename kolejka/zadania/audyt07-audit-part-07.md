# Task audyt07 (Grzegorz 15/12/2026, audit of the whole OEST app, read-only): audit part 7 of 12 and write docs/audyt/czesc-07.md

## Read (only these)
- `inspekcje/i-kolejka.js`
- `inspekcje/i-raport.js`
- `inspekcje/i-rdzen.js`
- `inspekcje/i-serwer.js`
- `inspekcje/i-start.js`
- `inspekcje/i-szkic.js`
- `inspekcje/i-ustawienia.js`
- `inspekcje/i-widoki.js`
- `inspekcje/i-word.js`
- `inspekcje/i-zapis-zdjec.js`
- `inspekcje/i-zbiorcze.js`
- `inspekcje/i-zdjecia.js`
- `inspekcje/index.html`
- `inspekcje/insp.css`
- `inspekcje/kartka.js`
- `inspekcje/kolejka-widok.js`
- `inspekcje/manifest.webmanifest`
- `inspekcje/przywroc.js`
- `inspekcje/pytania.js`
- `inspekcje/rodzaje.js`
- `inspekcje/tytul-etap.js`
- `inspekcje/vantify-klocek.js`
- `inspekcje/widoki.js`
- `moduly/aparat/README.md`
- `moduly/aparat/aparat.js`
- `moduly/bledy/bledy.js`
- `moduly/checkbox/README.md`
- `moduly/checkbox/checkbox.js`

## Change / create
- `docs/audyt/czesc-07.md` (NEW)

## What to do
- Read every file listed under Read. Do not read other files.
- Audit them as described in kolejka/PROJECT-RULES.md: bugs and logic errors, crashes and unhandled errors, security problems, data loss risks, important logic without tests, dead or duplicated code, docs or config that do not match the code, build and CI problems. Skip style comments.
- Write the report to `docs/audyt/czesc-07.md`. Start it with the line '# Audit part 7 of 12', then a list of the files read in this part.
- Then a section '## Findings' with one bullet per finding, HIGH first, then MEDIUM, then LOW. Each bullet: severity, file path with line or function, what is wrong, why it matters, a one-line fix idea.
- End with a section '## Summary' of at most 10 lines: the state of this part of the app and the three most important problems.
- Change no other file. Code files stay exactly as they are.

## Done when
- `docs/audyt/czesc-07.md` exists with the sections '## Findings' and '## Summary'.
- Run before finishing: `npm --prefix app test` (the existing app tests still pass, because no code changed).
