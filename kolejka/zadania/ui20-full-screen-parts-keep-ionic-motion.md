# Task ui20 (review of ui13, Grzegorz 22/12/2026: smooth opening only for pop-up windows): full-screen parts keep the Ionic motion

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ionic.js`
- `moduly/szkielet/src/czesci.js` (lines 40-55: `pokaz()` opens full-screen parts with the attribute `data-oest-czesc`)

## Change / create
- `moduly/szkielet/src/ionic.js`

## Background
- ui13 set `modalEnter` / `modalLeave` in the Ionic config, so EVERY `ion-modal` now grows from 0.86 and shrinks back. That includes the full-screen parts opened by `OESTCzesci.pokaz` (camera, photo editor, recording, reading), which are screens, not pop-up windows. Grzegorz allowed the window motion only for pop-up windows.

## What to do
- In `ionic.js`, inside the `modalEnter` and `modalLeave` functions: when the modal element has the attribute `data-oest-czesc`, return the Ionic Material (md) modal motion that these screens had before ui13, built with `createAnimation`: entering = backdrop opacity from 0.01 to `var(--backdrop-opacity)` and `.modal-wrapper` keyframes from opacity 0.01 and `translateY(40px)` to opacity 1 and `translateY(0px)`, easing `cubic-bezier(0.36,0.66,0.04,1)`, 280 ms; leaving = backdrop from `var(--backdrop-opacity)` to 0 and `.modal-wrapper` from opacity 1 and `translateY(0px)` to opacity 0 and `translateY(40px)`, easing `cubic-bezier(0.47,0,0.745,0.715)`, 200 ms. With reduced motion (`[data-settings-motion=reduce]`, already read in `ruch()`) only the opacity changes. Every other modal keeps the window motion from ui13 exactly as it is.
- Write the comment next to the change: full-screen parts are screens, so they keep the Ionic motion; the grow/shrink motion is only for pop-up windows (Grzegorz 22/12/2026).
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
