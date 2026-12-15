# Task bk01 (Grzegorz 15/12/2026: Settings, Google Drive and backup become one short Backup tile with separate screens): the tile and the screen are called Backup

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/settings-ui.js`
- `moduly/ekrany/ekrany.json`

## Change / create
- `app/www/settings-ui.js`
- `moduly/ekrany/ekrany.json`

## What to do
- Grzegorz wants a short name for the settings tile now called "Google Drive i kopia" / "Google Drive & backup".
- In `app/www/settings-ui.js`, in the `titles` object, change the value of the key `drive` from the two old texts to `['Backup','Backup']` (the same word in Polish and English). Leave the key `drive`, its icon in `paths` and the tile subtitle as they are.
- In `moduly/ekrany/ekrany.json`, in the entry with id `settings/drive`, set `pl` and `en` both to `Backup`. Keep the id, the parent, the box and the alias `settings/backup` exactly as they are.
- Change no other text. The key `backup` in `titles` ('Backup i odzyskiwanie') is a different, older entry: leave it as it is.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass).
