# Task pb01 (Grzegorz 22/12/2026: "Jak masz jeszcze jakąś większą paczkę, to włączaj"; review report docs/audyt/przeglad-0712): the screen reader announces only the sending message of the bottom bar, not the whole bar (finding 3.10)

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/czesci/PasekWysylki.vue`
- `quality/required-tests.json`

## Change / create
- `moduly/szkielet/src/czesci/PasekWysylki.vue`
- `app/tests/pb01.test.cjs (NEW)`
- `quality/required-tests.json`

## Background
The whole bottom bar `div.oest-sbar` has `role="status"`, so every change of any lamp or button inside it is read aloud. Only the message text `span.oest-sbar-t` changes in a way the user must hear.

## What to do
- In `PasekWysylki.vue` remove `role="status"` from the root `div` with `id="oest-pasek-wysylki"`.
- Add `role="status"` to the `span` with `class="oest-sbar-t"`. Change nothing else in the template, script or comments, except one comment line above the template: `<!-- czytnik ekranu: ogłasza tylko tekst stanu wysyłki (role=status na .oest-sbar-t), nie cały pasek (przegląd 07/12/2026, 3.10) -->`.
- Create `app/tests/pb01.test.cjs` (`node:test`, `node:assert/strict`, `node:fs`, `node:path`). It reads the changed source files as text and checks: the tag that contains `id="oest-pasek-wysylki"` has no `role="status"`; the tag that contains `class="oest-sbar-t"` has `role="status"`; `role="status"` occurs exactly once in the file. The test fails on the code before this change.
- Add the new test file to `quality/required-tests.json` in the same form as the other entries.

- Do not change any other file. Do not change how anything looks.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node --test app/tests/pb01.test.cjs` passes.
