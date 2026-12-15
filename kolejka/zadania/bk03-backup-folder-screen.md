# Task bk03 (Grzegorz 15/12/2026: Settings, Google Drive and backup become one short Backup tile with separate screens): the Backup folder section gets its own screen

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Dysk.vue`
- `moduly/szkielet/src/ekrany/index.js`
- `moduly/ekrany/ekrany.json`
- `moduly/szkielet/src/ekrany/MojeRaporty.vue`

## Change / create
- `moduly/szkielet/src/ekrany/BackupFolder.vue` (NEW)
- `moduly/szkielet/src/ekrany/Dysk.vue`
- `moduly/szkielet/src/ekrany/index.js`
- `moduly/ekrany/ekrany.json`

## What to do
- The Backup screen (`moduly/szkielet/src/ekrany/Dysk.vue`) shows everything on one long page. Each section moves to its own screen, opened by a button on the Backup screen. This task moves the card 'Folder backupu' / 'Backup folder', the note right under it and the final 'Zapisz ustawienia' / 'Save settings' button, because that button saves only the folder fields.
- Create `moduly/szkielet/src/ekrany/BackupFolder.vue`: move that `ion-card` from `Dysk.vue` into it without changing its texts, ids or calls, together with the leave guard `S.zmiany`. Move with it only the script parts this card uses (refs, functions, imports) and keep the same first comment style as `Dysk.vue`, naming `OESTSettingsUI` as the source of the data. Both screens keep the result note (`wynik`) they need.
- In `Dysk.vue`: delete the moved card and every ref, function and import that only it used, in this same step. Put in its place one `ion-button` with `expand="block"` and `href="#settings/drive/folder"`, with the same title as the card header.
- In `moduly/ekrany/ekrany.json`: add an entry after `settings/drive` with id `settings/drive/folder`, parent `settings/drive`, box `v-settings` and the card header as `pl` and `en`.
- In `moduly/szkielet/src/ekrany/index.js`: import `BackupFolder` like the other screens and add `'settings/drive/folder': BackupFolder` to `EKRANY_VUE`.
- Use only Ionic components already used in `Dysk.vue`. No new dialog, no new style.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
