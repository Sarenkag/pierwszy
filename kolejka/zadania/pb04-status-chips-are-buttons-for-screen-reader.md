# Task pb04 (Grzegorz 22/12/2026: "Jak masz jeszcze jakąś większą paczkę, to włączaj"; review report docs/audyt/przeglad-0712): the Wi-Fi, Drive and photo-folder chips are announced as buttons and work with Enter (finding 3.11)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/czesci/LiniaStanu.vue`
- `moduly/szkielet/src/czesci/Lampka.vue`
- `quality/required-tests.json`

## Change / create
- `moduly/szkielet/src/czesci/LiniaStanu.vue`
- `app/tests/pb04.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
In `LiniaStanu.vue` two `Lampka` chips open a window on click and the photo-folder `ion-chip` (`data-nav="zdjecia"`) opens the Photos screen on click. None of them has a button role or keyboard access, so a screen reader reads them as plain text. `Lampka.vue` passes attributes to its `ion-chip` (`v-bind="$attrs"`).

## What to do
- In `LiniaStanu.vue` add `role="button" tabindex="0"` to both `Lampka` elements and to the `ion-chip` with `data-nav="zdjecia"`. Add `@keydown.enter="emit('okno', 'net')"` to the first `Lampka`, `@keydown.enter="emit('okno', 'drive')"` to the second, and `@keydown.enter="$event.target.click()"` to the `ion-chip`. Add one comment line above `<div class="oest-lampki">`: `<!-- przyciski dla czytnika ekranu i klawiatury (przegląd 07/12/2026, 3.11) -->`. Do not change `Lampka.vue`.
- Create `app/tests/pb04.test.cjs` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). It reads the changed source files as text and checks: `LiniaStanu.vue` contains `role="button"` three times, `tabindex="0"` three times and `@keydown.enter` three times. The test fails on the code before this change.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.

- Do not change any other file. Do not change how anything looks.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pb04.test.cjs` passes.
