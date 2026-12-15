# Task bk05 (Grzegorz 15/12/2026: restore reports from the backup by period, kind and file type): pure logic to pick reports and pack them into zip parcels

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/raporty/raporty.js`
- `moduly/raporty/przegladarka.js`
- `app/tests/raporty.test.cjs`

## Change / create
- `moduly/raporty/odtworz.js` (NEW)
- `app/tests/backup-odtworz.test.cjs` (NEW)

## What to do
- Create `moduly/raporty/odtworz.js` as a plain module in the same wrapper style as `moduly/raporty/raporty.js` (works in Node for tests and in the page as `window.OESTOdtworz`). It has no network and no DOM. It exports three functions:
- `rodzaj(r)`: returns `'reactive'` when `r.meta.type === 'reactive'` or `r.folder[0] === 'Reactive'` (the same rule as `reactiveR` in `przegladarka.js`), otherwise `'ppm'`.
- `wybierz(lista, o)`: `o = { od, do, reactive, ppm }` with `od` and `do` as day strings `YYYY-MM-DD` and two booleans. Returns the reports whose day (from `r.at`, as local date) is between `od` and `do` inclusive and whose `rodzaj` is ticked. A report without `at` is returned in a separate list `bezDaty` so the caller can name it; the result is `{ wybrane, bezDaty }`.
- `paczki(pliki, max)`: `pliki` is a list of `{ name, bytes }`. Returns a list of parcels, each a list of files, in input order, where the sum of `bytes.length` in a parcel is at most `max`. A single file bigger than `max` gets its own parcel and is listed in `zaDuze`. Result `{ paczki, zaDuze }`. Default `max` is 18 MB (18 * 1048576), because Gmail takes 25 MB per mail and base64 adds a third.
- Create `app/tests/backup-odtworz.test.cjs` with node:test and node:assert, in the style of `app/tests/raporty.test.cjs`: test `rodzaj` for both rules, `wybierz` for the first and last day of the range, a day outside it, an unticked kind and a report without `at`, and `paczki` for an exact fit, a split into two parcels and a file over `max`.
- Do not add the script to any page in this task.

## Done when
- Run before finishing: `npm --prefix app test` (all app tests pass, including the new backup-odtworz tests).
