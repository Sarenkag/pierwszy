# Task dc01 (Grzegorz 23/12/2026 17:47 "Tak, poproszę": remove dead code): remove the old account screen konto-stare

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/ekrany/ekrany.json` (line 35, id `konto-stare`)
- `app/www/index.html` (lines 181-189, section `v-appset`)
- `quality/baselines/ionic.json` (entry `IONIC|ekran|konto-stare`)
- `quality/baselines/wstecz-tabela.json` (entry `nie-otwiera:konto-stare`)
- `app/www/settings-ui.js` (line 59, read only)
- `quality/baselines/zasady.json` (entries for `index.html`)
- `quality/baselines/logika.json` (entry `LOGIKA|index.html`)

## Change / create
- `moduly/ekrany/ekrany.json`
- `app/www/index.html`
- `quality/baselines/ionic.json`
- `quality/baselines/wstecz-tabela.json`
- `quality/baselines/zasady.json`
- `quality/baselines/logika.json`

## Background
- The screen `konto-stare` (section `v-appset`) has no way in: its own note says nothing shows it and the address `appset` leads to `settings/account`. The account screen today is `Konto.vue`.
- `settings-ui.js` line 59 (`kontoWyloguj`) looks for the button `logoutBtn` in this section and clicks it only when it exists; `app/tests/nap027.test.cjs` already covers the case without the button. Do not change `settings-ui.js`.

## What to do
- In `moduly/ekrany/ekrany.json` remove only the object with id `konto-stare`; keep the file valid JSON and every other entry as it is.
- In `app/www/index.html` remove the whole `<section class="view" id="v-appset" hidden> ... </section>` block (lines 181-189) and nothing else.
- In `quality/baselines/ionic.json` remove only the object with id `IONIC|ekran|konto-stare`. In `quality/baselines/wstecz-tabela.json` remove only the object with id `nie-otwiera:konto-stare`. Keep both files valid JSON.
- The baselines count places per file and their `maks` may only go down; a removed place must lower `maks` in the same change. After your change run `node quality/check-architecture.cjs` and, in `quality/baselines/zasady.json` and `quality/baselines/logika.json`, lower `maks` (and the number in `detail`) of every entry for the file you changed to the count the check now reports for it. Never raise a number, never add or remove other entries. Expected from reading the section: `JM|naglowek|index.html` (its `class="top"` header) and `ZNACZNIK|brak|index.html` (the `logoutBtn` button without a data marker) each go down by one; `LOGIKA|index.html` changes only if the check reports a lower count.
- Do not change texts, logic or data of anything that stays. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself. Delete files as plain file deletes, no git.
- At the end write one line: what you removed and where, or that it was already gone and nothing was changed.

## Done when
- `grep -rn "konto-stare\|v-appset" moduly/ekrany app/www/index.html quality/baselines` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
