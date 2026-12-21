# Task dys07 (Grzegorz 20/12/2026 19:50: "katalog Smart Management Solutions, w nim będzie OST Application czy OST App i tam poukładać tak jak trzeba i żeby aplikacja też zapisywała tak jak trzeba"; part 7 of 10): Drive settings screens follow the new folders and the photos without a Drive limit

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/dysk/dysk.js`
- `app/www/settings-ui.js`
- `moduly/szkielet/src/ekrany/BackupZdjecia.vue`
- `moduly/szkielet/src/ekrany/BackupFolder.vue`
- `moduly/szkielet/src/ekrany/Dysk.vue`

## Change / create
- `app/www/settings-ui.js`
- `moduly/szkielet/src/ekrany/BackupZdjecia.vue`
- `moduly/szkielet/src/ekrany/BackupFolder.vue`
- `moduly/szkielet/src/ekrany/Dysk.vue`

## Background
The settings backup goes to "OEST App/Backup", unless the person chose another folder. The app no longer makes folders in the root of Drive. Photos on Drive have no limit any more (task dys06). Only texts and this logic change; the layout, icons and order stay.

## What to do
- Step 0: if `moduly/dysk/dysk.js` does not contain `OESTDysk`, change nothing and finish with one line `BLOCKED: waits for the earlier dys task`.
- `app/www/settings-ui.js`:
  - `kopiaDysk`: remove the `FOLDER_ID` error for an empty folder. Inside the save step first call `w.OESTDysk.folderKopii(google, s.drive.folderId)`, then `google.backup` with the returned id. After success save `folderId`, `folderName` and `lastBackupAt` together in the one existing `store.update`. The question before saving and the other steps stay.
  - `dyskUtworz`: the new folder is made inside "OEST App": `google.ensureFolder(folderName, await w.OESTDysk.folder(google, 'apka'))` instead of `google.createFolder(folderName)`.
  - `zdjeciaDyskZapisz`: save only `wifiOnly`.
- `moduly/szkielet/src/ekrany/BackupZdjecia.vue`: remove the input `zdDrive` with the Drive limit and the unused import `IonInput`.
- `moduly/szkielet/src/ekrany/BackupFolder.vue`: the suggested name of a new folder becomes `'Backup'`.
- `moduly/szkielet/src/ekrany/Dysk.vue`, three texts, each in Polish and English:
  - reports: the path becomes `Smart Managed Solutions / OEST App / Inspekcje` or `Reactive`, the rest of the sentence stays;
  - photos: the folder becomes `Smart Managed Solutions / OEST App / Zdjęcia`; the sentence about removing the oldest photos becomes `'Zdjęcia zostają na Dysku bez limitu czasu.'` and `'Photos stay on Drive with no time limit.'`;
  - settings backup: `'Kopia ustawień: profil, kontakty, grafik i preferencje w folderze Smart Managed Solutions / OEST App / Backup albo w wybranym poniżej.'` and `'Settings backup: profile, contacts, shifts and preferences in Smart Managed Solutions / OEST App / Backup or in the folder selected below.'`.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const f=require('fs'),r=p=>f.readFileSync(p,'utf8');if(/driveLimitMB/.test(r('app/www/settings-ui.js')+r('moduly/szkielet/src/ekrany/BackupZdjecia.vue'))||/OEST Backup/.test(r('moduly/szkielet/src/ekrany/BackupFolder.vue'))||!/folderKopii/.test(r('app/www/settings-ui.js')))process.exit(1)"` exits 0.
