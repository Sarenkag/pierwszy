# Task ui15 (Grzegorz 22/12/2026 "tak" to picture por-wiersz.png): the remaining small buttons 44 px

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/czesci/Pytanie.vue`
- `moduly/szkielet/src/ekrany/Czat.vue`
- `moduly/szkielet/src/ekrany/OpisZdjecia.vue`

## Change / create
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/ekrany/Czat.vue`
- `moduly/szkielet/src/ekrany/OpisZdjecia.vue`

## What to do
- Square buttons on question rows and inspection cards (`ion-button[data-ui~=kwadrat]`, camera, note, photo preview) are 36x36 px: make them 44x44 px. On a 320 px wide screen the row ✓ ✗ – plus three squares must stay in ONE line: take the room from the gaps (square left margin 6 -> 4 px, answer group padding 3 -> 2 px, question row item padding 16 -> 12 px on both sides), never from the 44 px.
- Note bar buttons (`ion-button.oest-ntp-i`: `Napisz`, `Dyktuj`, `Zdjęcie`) 36 -> 44 px high.
- `ion-button.oest-link`: add vertical padding so the tap area is 44 px high; the text stays where it is.
- Czat.vue (`Kopiuj`, `Udostępnij`) and OpisZdjecia.vue (`Kopiuj`): remove `size="small"` so they use the default button size.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
