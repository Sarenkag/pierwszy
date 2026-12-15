# Task zr01 (Grzegorz 15/12/2026: fix the code first, then switch on the queue check): one report without a PDF no longer stops the Drive upload of the others

Needs zc11.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/audyt/PROPOZYCJA-ZABEZPIECZEN.md`
- `docs/audyt/WERYFIKACJA.md`
- `moduly/raporty/raporty.js`
- `app/tests/raporty.test.cjs`

## Change / create
- `moduly/raporty/raporty.js`
- `app/tests/kolejka-odpornosc.test.cjs` (NEW)

## What to do
- Finding `moduly/raporty/raporty.js:134` (CONFIRMED): in the Drive upload loop, `if (!r.pdf || !(r.pdf.byteLength || r.pdf.length)) throw Error('REPORT_PDF');` aborts the whole oldest-first loop, so every newer report waits forever behind one report without a PDF.
- Change the loop so that a report without a PDF is skipped, stays on the phone unchanged (still not complete, so a later sync tries it again once it has a PDF), and the loop goes on with the next report.
- The sync result reports the skipped ones, for example `failed: [{ id, name, error: 'REPORT_PDF' }]` next to `sent`, so a screen can show them. Keep every field the result has today.
- Change nothing else in the loop: the account check, the network check, the folder and file naming stay as they are.
- Write `app/tests/kolejka-odpornosc.test.cjs` with the same fake Drive setup that `app/tests/raporty.test.cjs` uses (copy its helper, do not import from the other test file): three reports, the oldest has no PDF; after sync the two others are on Drive, the oldest is not, and the result lists it under `failed`. A second test: after that report gets a PDF, the next sync sends it.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass, the new ones too).
