# Task ui03 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): filter chips 44 px

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`

## Change / create
- `moduly/szkielet/src/szkielet.css`

## What to do
- Finding 4 of `docs/audyt/UI-POLISH.md`: filter chips (`.oest-chipy ion-chip`, near szkielet.css line 336, min-height 32 px) are tapped on every list screen and are below the 44 pt touch minimum.
- Set their min-height to 44 px. Keep the text size, the corner radius and the chip colours.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
