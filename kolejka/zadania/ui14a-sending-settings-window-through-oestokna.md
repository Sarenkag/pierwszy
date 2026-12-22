# Task ui14a (Grzegorz 22/12/2026 19:43, split of ui14): the sending settings window opens through OESTCzesci.okno

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/i-formularz.js` (lines 120-145: the sending settings window)
- `moduly/szkielet/src/ekrany/inspekcja/Wysylka.vue`
- `inspekcje/kartka.js` (lines 19-35: the pattern to copy, a part window with a controller)
- `moduly/szkielet/src/czesci.js` (lines 50-60: `okno(nazwa, kontroler, o)`)

## Change / create
- `moduly/szkielet/src/ekrany/inspekcja/Wysylka.vue`
- `inspekcje/i-formularz.js`

## Background
- Today i-formularz.js builds an `ion-list`, mounts Wysylka.vue into it with `widokInspekcji` and shows it with `OESTPrzycisk.ask({ node: box })`, the old own-made window. After the window closes it reads the checkboxes and the radio group from that DOM. `OESTCzesci.okno` unmounts the part when it closes, so the values must reach i-formularz.js through the controller while the window is open, as in kartka.js.

## What to do
- In `Wysylka.vue`: on each checkbox `@ionChange` call `kontroler.akcja('pole', r.klucz, e.detail.checked)`; on the radio group `@ionChange` call `kontroler.akcja('jak', e.detail.value)`. Keep every existing attribute (`data-sn`, `:disabled.attr`, `name`, `:value`, `:checked`) and the markup as it is.
- In `i-formularz.js`, in the sending settings handler: keep the same `sekcje` data. Remove `document.createElement("ion-list")`, the `widokInspekcji(box, ...)` call and the `OESTPrzycisk.ask({ ... node: box ... })` call. Instead build a controller like kartka.js: `dane` returns `{ sekcje: ... }`, `na` from `window.OESTCzesci.sluchacze(dane)`, `akcja(a, k, v)` stores `'pole'` as `wybor[k] = !!v` and `'jak'` as `wybor.one = String(k) === "1"`. Open it with `window.OESTCzesci.okno("inspekcja/wysylka", ctrl, { wyglad: "", tytul: <same title>, ok: <same ok text>, anuluj: <same cancel text> })`.
- When the result has `ok` true, build `patch` the same as today: every checkbox field that is not blocked gets its starting `wybrane` value, then the values in `wybor` replace them; `patch.one` = `wybor.one` when it was set, otherwise `!!n.one`. Everything after that (`PPM.setNeeds`, `formMode`, `applyNeeds`, `ppmTrack`, `suggestOverall`, `updateFormHint`, `scheduleDraft`) and the `.catch` message stay exactly as they are. When `ok` is not true nothing is saved, as today.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement. Nothing on the screen may jump or shake.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- `grep -n "node: box" inspekcje/i-formularz.js` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
