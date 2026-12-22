# Task pb03 (Grzegorz 22/12/2026: "Jak masz jeszcze jakąś większą paczkę, to włączaj"; review report docs/audyt/przeglad-0712): the inspection menu button and the checklist title tell the screen reader if they are open (finding 3.11)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `inspekcje/form-ui.js`
- `moduly/szkielet/src/ekrany/inspekcja/Formularz.vue`
- `quality/required-tests.json`

## Change / create
- `inspekcje/form-ui.js`
- `moduly/szkielet/src/ekrany/inspekcja/Formularz.vue`
- `app/tests/pb03.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
In `form-ui.js` the menu button `kb` (`[data-ui~=kebab]`) only flips `menu.hidden`, at four places (the `kb` click, the document click, the menu click and one line in the reset code near the end that also sets `ovp.hidden`). The checklist title `#ckTitle` is an `ion-grid` that toggles the class `shut` on its panel on click; a screen reader does not know it is a button nor whether the list is open. `ion-button` follows changes of `aria-*` attributes on itself.

## What to do
- `form-ui.js`, right after `var menu = ...`: add `function pokazMenu(v) { menu.hidden = !v; kb.setAttribute("aria-expanded", String(!!v)); } // stan ⋮ dla czytnika ekranu (przegląd 07/12/2026, 3.11)` and call `pokazMenu(false);` once after it. Replace the four writes: `menu.hidden = !menu.hidden` with `pokazMenu(menu.hidden)`, and each `menu.hidden = true` with `pokazMenu(false)`. Reads of `menu.hidden` stay.
- `form-ui.js`, checklist: replace the `ckTitle` click line with: `var ckt = $("ckTitle"); function ckPrzelacz() { ckp.classList.toggle("shut"); ckt.setAttribute("aria-expanded", String(!ckp.classList.contains("shut"))); } ckt.setAttribute("aria-expanded", String(!ckp.classList.contains("shut"))); ckt.addEventListener("click", ckPrzelacz); ckt.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ckPrzelacz(); } });`. Keep the comment above it.
- `Formularz.vue`: on the element with `id="ckTitle"` add `role="button" tabindex="0"`. Change nothing else.
- Create `app/tests/pb03.test.cjs` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). It reads the changed source files as text and checks: `form-ui.js` contains `function pokazMenu(` and `"aria-expanded"` and no `menu.hidden = ` assignment outside `pokazMenu` (count `menu.hidden =` occurrences: exactly one); it contains `ckPrzelacz` and a `keydown` listener on `ckt`; `Formularz.vue` has `role="button"` and `tabindex="0"` on the `id="ckTitle"` element. The test fails on the code before this change.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.

- Do not change any other file. Do not change how anything looks.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pb03.test.cjs` passes.
