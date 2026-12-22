# Task pb02 (Grzegorz 22/12/2026: "Jak masz jeszcze jakąś większą paczkę, to włączaj"; review report docs/audyt/przeglad-0712): a screen reader reads the dialog title as the name of the dialog (finding 3.13, second half)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/czesci/Okno.vue`
- `moduly/szkielet/src/main.js`
- `quality/required-tests.json`

## Change / create
- `moduly/szkielet/src/czesci/Okno.vue`
- `moduly/szkielet/src/main.js`
- `app/tests/pb02.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
Every dialog with its own content opens through `OESTOkna.okno(o)` in `main.js` (`modalController.create({ component: Okno, ... })`). The modal is not linked to its title, so the screen reader announces only "dialog". The title is `<b class="oest-okno-tytul">` (small dialog) or `<ion-title>` (card and full variants) in `Okno.vue`.

## What to do
- `main.js`: directly above the object member `async okno(o) {` there is no module counter yet; add at module level, before the object that contains `okno(o)`, the line `let nrOkna = 0; // id tytułu okienka dla aria-labelledby (przegląd 07/12/2026, 3.13)`. Inside `okno(o)`, before `modalController.create`, add `const idTytulu = 'oest-okno-t' + (++nrOkna);`. In the `create` call pass `idTytulu` in `componentProps` (`{ ...p, T, idTytulu }`) and set `htmlAttributes` to `{ 'aria-labelledby': idTytulu, ...(p.wyglad ? { 'data-oest-okno': p.wyglad } : {}) }`. Keep `cssClass` and everything else as it is.
- `Okno.vue`: add `idTytulu: String` to `defineProps`. Add `:id="idTytulu"` to `<b class="oest-okno-tytul">` and to each of the two `<ion-title>` elements. Change nothing else.
- Create `app/tests/pb02.test.cjs` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). It reads the changed source files as text and checks: `main.js` contains `'aria-labelledby': idTytulu` and `++nrOkna`; `Okno.vue` contains `idTytulu: String` and `:id="idTytulu"` exactly three times, one of them on the `oest-okno-tytul` element. The test fails on the code before this change.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.

- Do not change any other file. Do not change how anything looks.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pb02.test.cjs` passes.
