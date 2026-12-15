# Task bk06 (Grzegorz 15/12/2026: restore reports from the backup by period, kind and file type): the restore run with steps window, parcels, mail and a final list of what failed

Needs bk05.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/raporty/odtworz.js`
- `moduly/raporty/raporty.js`
- `moduly/wysylka/README.md`
- `moduly/szkielet/src/czesci.js`
- `app/tests/backup-odtworz.test.cjs`

## Change / create
- `moduly/raporty/odtworz.js`
- `app/tests/backup-odtworz.test.cjs`

## What to do
- In `moduly/raporty/odtworz.js` add `uruchom(o, deps)`. `o = { od, do, reactive, ppm, pdf, word, firmowy, prywatny, telefon }`. `deps` gives everything from outside, so tests pass fakes: `google()` (returns a promise of true when Drive is signed in), `listaDysku()`, `pobierz(id)` (bytes of one Drive file), `zip(pliki)` (bytes of one zip), `wyslij({ files, toList })`, `adresy()` (returns `{ me, priv }`), `naTelefon(name, bytes)`, `kroki(tytul)` (the steps window from `OESTCzesci.kroki` in `czesci.js`).
- Steps, each one a `krok` in the steps window: check the Google sign-in (not signed in: finish with the error 'Nie zalogowano do Google' / 'Not signed in to Google'); list the reports on Drive; read the date and kind of each from its .json file; pick them with `wybierz`; download the ticked file types (`pdf`, `word`); pack them with `paczki`; deliver every parcel to every ticked target (`firmowy` = `me`, `prywatny` = `priv`, `telefon` = `naTelefon`).
- When no report matches, finish with "Nie znaleziono raportów z tego okresu" / 'No reports found for this period'.
- A report that fails (download error, too big, no date) does not stop the run: the run goes on to the end and the last line of the steps window lists every report that was not done, with the reason.
- A run already in progress is not started again: `uruchom` called during a run only reopens its steps window and returns the same promise.
- Zip file names: `OEST-raporty-<od>-<do>-<n>.zip`. One mail per parcel.
- In `app/tests/backup-odtworz.test.cjs` add tests with fakes: not signed in, nothing found, two parcels to both mails and the phone, one failed download listed at the end while the rest is delivered, and a second call during a run returning the same promise.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass, including the backup-odtworz tests).
