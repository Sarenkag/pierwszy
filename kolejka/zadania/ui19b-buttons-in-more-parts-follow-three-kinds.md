# Task ui19b (Grzegorz 22/12/2026 15:21 "Tak", same as ui18): parts and screens use the three button kinds

needs: ui18

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/czesci/Notatki.vue`
- `moduly/szkielet/src/czesci/ZakladkiReactive.vue`
- `moduly/szkielet/src/czesci/KafelZdjecia.vue`

## Change / create
- `moduly/szkielet/src/czesci/Notatki.vue`
- `moduly/szkielet/src/czesci/ZakladkiReactive.vue`
- `moduly/szkielet/src/czesci/KafelZdjecia.vue`

## What to do
- These parts still give text buttons `size="small"` (and KafelZdjecia `mode="ios"`), so they come out smaller or different from the three kinds set in ui18. Remove `size="small"` from the text buttons in `Notatki.vue`, `ZakladkiReactive.vue`, `KafelZdjecia.vue` so they follow kind 1 (main) or kind 2 (second) by their `fill`. In KafelZdjecia.vue remove `mode="ios"` and `size="small"` so the tile follows kind 3; keep its `data-ui`.
- Keep every `fill`, `color`, `data-*`, `aria-*` and click handler as it is. If a class used in `Notatki.vue`, `ZakladkiReactive.vue`, `KafelZdjecia.vue` was deleted in ui18, remove it from the markup too, so nothing points to a missing class.
- Do NOT touch the answer toggles in Pytanie.vue or OdczytKartki.vue, the status pill in StatusInspekcji.vue, or the small × and pencil under photo thumbnails in PrzegladZdjec.vue (Grzegorz chose that low bar on 04/12/2026).
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement (the window opening from ui13 stays as it is). Nothing on the screen may jump or shake; the change is only the new resting look.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- `grep -n 'size="small"' moduly/szkielet/src/czesci/Notatki.vue moduly/szkielet/src/czesci/ZakladkiReactive.vue moduly/szkielet/src/czesci/KafelZdjecia.vue` finds nothing.
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
