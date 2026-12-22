# Task ui14b (Grzegorz 22/12/2026 19:43, split of ui14): the "Open Vantify" form becomes a Vue part

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/www/reactive-vantify.js` (lines 100-135: the form built with `node.innerHTML` and `ask({ node })`)
- `moduly/szkielet/src/czesci.js`
- `moduly/szkielet/src/czesci/PodgladUpdate.vue` (the pattern: inputs inside `ion-item`, values sent with `kontroler.akcja`)
- `inspekcje/kartka.js` (lines 19-35: controller pattern for `OESTCzesci.okno`)

## Change / create
- moduly/szkielet/src/czesci/FormularzVantify.vue (NEW)
- `moduly/szkielet/src/czesci.js`
- `app/www/reactive-vantify.js`

## Background
- reactive-vantify.js line 126 shows Summary, Description, Priority and Job Group in the old own-made window (`ask({ title: 'Open Vantify', node })`) and reads the fields from that DOM after it closes. `OESTOkna.okno` takes only Vue parts and unmounts them on close, so the values must come through the controller.

## What to do
- Create `FormularzVantify.vue` like PodgladUpdate.vue (props `T`, `kontroler`; `uzyjKontrolera`). `kontroler.dane()` gives `{ summary, description, etSummary, etDescription, priorytety: [{ wartosc, tekst }], priorytet, etPriorytet, grupy: [{ wartosc, tekst }], grupa, etGrupa, zdjecia }`. Show: an `ion-item` with `ion-input` (label stacked = etSummary, maxlength 250, value summary); an `ion-item` with `ion-textarea` (label stacked = etDescription, rows 6, auto-grow, value description); when `priorytety.length`, an `ion-item` with `ion-select` (label = etPriorytet, value priorytet, one `ion-select-option` per entry); when `grupy.length`, the same for the job group; then `ion-note` with `zdjecia`. On `ionInput` / `ionChange` call `kontroler.akcja('ustaw', 'summary' | 'description' | 'priorytet' | 'grupa', value)`. No own classes, no `style`, no text written in the part: every label comes from `dane()`.
- In `czesci.js` import FormularzVantify and add it to `CZESCI`.
- In `reactive-vantify.js`: replace the `node` building (`document.createElement('div')` and `node.innerHTML = ...`) and the `ask({ title: 'Open Vantify', node, ... })` call with a controller like kartka.js holding the same starting values (`sum`, `desc`, the priority list with `pick` selected and the same option texts, the job group list with `pickG` selected and the same option texts, the photo line `Zdjęcia przed: N` / `Brak zdjęć` from today's code) and `w.OESTCzesci.okno('FormularzVantify', ctrl, { wyglad: '', tytul: 'Open Vantify', ok: <same ok text>, anuluj: <same cancel text> })`. If the result has no `ok`, return as today. Then take `summary`, `description` (trimmed), `priority`, `jobgroup` from the stored values, and `prioName` / `groupName` as the text of the chosen entry. The code after that stays exactly as it is. Keep the guard line `if (!w.OESTNarzedzia?.esc) ...` as it is.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement. Nothing on the screen may jump or shake.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- `grep -n "node.innerHTML" app/www/reactive-vantify.js` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
