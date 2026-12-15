# Task bk08 (Grzegorz 15/12/2026: restore reports from the backup by period, kind and file type): the Restore reports screen

Needs bk02, bk03, bk04, bk07.

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Dysk.vue`
- `moduly/szkielet/src/ekrany/index.js`
- `moduly/ekrany/ekrany.json`
- `app/www/settings-ui.js`

## Change / create
- `moduly/szkielet/src/ekrany/BackupRaporty.vue` (NEW)
- `moduly/szkielet/src/ekrany/Dysk.vue`
- `moduly/szkielet/src/ekrany/index.js`
- `moduly/ekrany/ekrany.json`

## What to do
- Create `moduly/szkielet/src/ekrany/BackupRaporty.vue`, Ionic only, in the style of the other Backup screens. Fields: two date inputs 'Od' / 'From' and 'Do' / 'To'; checkboxes in three groups, more than one may be ticked in each: kind (Reactive, PPM), file (PDF, Word), where (Mail firmowy / Work email, Mail prywatny / Private email, Telefon / Phone). One `ion-button` "Wyślij" / 'Send'.
- Send calls `window.OESTSettingsUI.backupRaporty(opcje)` (added in `app/www/settings-ui.js` by task bk07); the screen only passes the ticked values and never touches data. A second press while a run is working reopens the steps window (that rule lives in `moduly/raporty/odtworz.js`). With nothing ticked in a group the button stays disabled and the group shows which choice is missing.
- In `moduly/szkielet/src/ekrany/Dysk.vue` add one `ion-button` `expand="block"` `href="#settings/drive/reports"` "Odtwórz raporty" / 'Restore reports' under the other section buttons.
- In `moduly/ekrany/ekrany.json` add `settings/drive/reports` (parent `settings/drive`, box `v-settings`, pl "Odtwórz raporty", en 'Restore reports').
- In `moduly/szkielet/src/ekrany/index.js` import `BackupRaporty` and add `'settings/drive/reports': BackupRaporty` to `EKRANY_VUE`.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
