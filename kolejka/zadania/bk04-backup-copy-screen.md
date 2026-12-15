# Task bk04 (Grzegorz 15/12/2026: Settings, Google Drive and backup become one short Backup tile with separate screens): the Settings backup section gets its own screen

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Dysk.vue`
- `moduly/szkielet/src/ekrany/index.js`
- `moduly/ekrany/ekrany.json`
- `moduly/szkielet/src/ekrany/MojeRaporty.vue`

## Change / create
- `moduly/szkielet/src/ekrany/BackupKopia.vue` (NEW)
- `moduly/szkielet/src/ekrany/Dysk.vue`
- `moduly/szkielet/src/ekrany/index.js`
- `moduly/ekrany/ekrany.json`

## What to do
- The Backup screen (`moduly/szkielet/src/ekrany/Dysk.vue`) shows everything on one long page. Each section moves to its own screen, opened by a button on the Backup screen. This task moves the card "Kopia ustawień" / 'Settings backup' and the note right under it.
- Create `moduly/szkielet/src/ekrany/BackupKopia.vue`: move that `ion-card` from `Dysk.vue` into it without changing its texts, ids or calls. The restore button keeps its Yes/No question. Move with it only the script parts this card uses (refs, functions, imports) and keep the same first comment style as `Dysk.vue`, naming `OESTSettingsUI` as the source of the data. Both screens keep the result note (`wynik`) they need.
- In `Dysk.vue`: delete the moved card and every ref, function and import that only it used, in this same step. Put in its place one `ion-button` with `expand="block"` and `href="#settings/drive/copy"`, with the same title as the card header.
- In `moduly/ekrany/ekrany.json`: add an entry after `settings/drive` with id `settings/drive/copy`, parent `settings/drive`, box `v-settings` and the card header as `pl` and `en`.
- In `moduly/szkielet/src/ekrany/index.js`: import `BackupKopia` like the other screens and add `'settings/drive/copy': BackupKopia` to `EKRANY_VUE`.
- Use only Ionic components already used in `Dysk.vue`. No new dialog, no new style.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
