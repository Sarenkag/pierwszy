# Task bk07 (Grzegorz 15/12/2026: restore reports from the backup by period, kind and file type): connect the restore run to the app

Needs bk06, bk09.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/raporty/odtworz.js`
- `app/www/settings-ui.js`
- `app/www/zdjecia-ui.js`
- `moduly/raporty/przegladarka.js`
- `moduly/wysylka/README.md`
- `app/www/index.html`

## Change / create
- `app/www/settings-ui.js`
- `app/www/index.html`

## What to do
- In `app/www/index.html` add `<script src="moduly/raporty/odtworz.js"></script>` right after the line that loads `moduly/raporty/raporty.js`.
- In `app/www/settings-ui.js` add `backupRaporty(opcje)` and export it next to `kopiaPobierz`. It calls `window.OESTOdtworz.uruchom(opcje, deps)` and builds `deps` from what the app already has, with no new library:
- `google`: `OESTGoogle.ready('drive')`, as `app/www/zdjecia-ui.js` does.
- `listaDysku`: `OESTRaporty.listaDysku(drive)` with the same Drive adapter shape that `app/www/zdjecia-ui.js` builds in `drive()`; `pobierz(id)`: the adapter's `download`.
- `zip(pliki)`: `new PizZip()`, `file(name, bytes)` for each file, then `generate({ type: 'uint8array', compression: 'DEFLATE' })` (PizZip is already loaded on this page for `moduly/word`).
- `wyslij({ files, toList })`: `OESTSender.enqueue({ type: 'backup', code: name, name, subject: name, body: name, files, toList, noArchive: true })`, as `moduly/raporty/przegladarka.js` enqueues a report.
- `adresy()`: `OESTSender.recipients({ sp: true, sm: true })`, using `me` for the work email and `priv` for the private one.
- `naTelefon(name, bytes)`: the native `ReportShare.save` call added by task bk09, with the bytes as base64.
- `kroki`: `OESTCzesci.kroki`.
- No logic in this function beyond building `deps`: every rule stays in `moduly/raporty/odtworz.js`.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
