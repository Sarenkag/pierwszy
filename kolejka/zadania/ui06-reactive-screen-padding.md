# Task ui06 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): reactive screen padding

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Reactive.vue`
- `moduly/szkielet/src/szkielet.css`

## Change / create
- `moduly/szkielet/src/ekrany/Reactive.vue`

## What to do
- Finding 7 of `docs/audyt/UI-POLISH.md`: the root container of `Reactive.vue` (near line 6) has no padding, so the plain text blocks (near lines 26, 35, 55, 57 and 74) and the empty-state text sit flush against the screen edges, unlike every other screen.
- Give these text blocks the shared `ion-padding` the other screens use, so they line up with the rest of the screen. Lists and cards that already have their own inset keep it. Keep all texts and the order of the blocks.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
