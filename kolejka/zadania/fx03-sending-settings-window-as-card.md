# Task fx03 (CI of PR 298, after ui14a approved by Grzegorz 22/12/2026): the sending settings window keeps its buttons on screen

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/i-formularz.js` (line 142)
- `moduly/szkielet/src/czesci/Okno.vue` (lines 1-60: the `karta` variant and the default variant)
- `moduly/szkielet/src/czesci.js` (line 57-58: `okno` passes the options on)

## Change / create
- `inspekcje/i-formularz.js`

## Background
- ui14a opens the sending settings with `OESTCzesci.okno("inspekcja/wysylka", ctrl, { wyglad: "", ... })`. With an empty `wyglad` and no `karta`, `Okno.vue` uses its default variant (`ion-content` + `ion-footer`) inside the small card modal (`ion-modal.oest-karta`, height from content). The settings are long, so the buttons "Zamknij" and "Zapisz jako domyślne" end up below the screen: CI (raport-ui-check, viewport 412x900, the size of the Pixel 8 Pro) cannot click OK ("element is outside of the viewport").
- The `karta` variant is the one made for this modal: the old app window look (`.oest-ask`), content scrolls inside (`.oest-karta-tresc`, max 60vh) and the two buttons stay at the bottom.

## What to do
- In `inspekcje/i-formularz.js` line 142, in the options of `window.OESTCzesci.okno("inspekcja/wysylka", ...)`, add `karta: true` right after `wyglad: ""`. Change nothing else: same title, button texts, controller and `.then` handling.
- Do not change `Okno.vue`, `czesci.js`, CSS or any test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where.

## Done when
- `grep -n "karta: true" inspekcje/i-formularz.js` shows the line of the sending settings window.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
