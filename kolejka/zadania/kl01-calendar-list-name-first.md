# Task kl01 (Grzegorz 26/12/2026 02:08 "Taka drobna lipa nieczytelna lista", screenshot of the calendar screen): the "Konto / kalendarz" lists show the calendar name first

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/calendar-ui.js` (lines 12-23: `opcje`, `listaInspekcji`, `listaGrafiku`)
- `moduly/szkielet/src/ekrany/KalendarzGrafik.vue` (lines 17-19 and 43-45, read only: the two lists show `o.tekst`)

## Change / create
- `app/www/calendar-ui.js`

## Background
- Both lists on the calendar screen (shift calendar `shiftChoice` and inspection calendar `calendarChoice`) get their rows from one function, `opcje` in `calendar-ui.js` line 13: `tekst: c.account + ' · ' + c.name`. Every row starts with the same long account address, so on the Pixel 8 Pro the calendar name is cut to a few letters ("greg...@gmail.com · Bin C...").

## What to do
- Change only `opcje` in `app/www/calendar-ui.js`, so both lists get the fix from this one place:
  - When all calendars in `list` have the same `account` (only one account on the phone), `tekst` is just `c.name`.
  - When there is more than one account, `tekst` is `c.name + ' · ' + c.account` (name first, account after it).
- Keep `id` and `wybrany` as they are. Do not change the Vue file, the labels, the order of the list or anything else.
- Do not change any test. Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where.

## Done when
- `grep -n "c.account+' · '+c.name" app/www/calendar-ui.js` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
