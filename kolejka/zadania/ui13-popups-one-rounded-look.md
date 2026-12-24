# Task ui13 (Grzegorz 22/12/2026 15:07 and 15:09: "zmieniając style to nie tylko oprawa ale cień pod okienkiem, płynne pojawianie i zwijanie"; "Tak proszę, tam było ładne zaokrąglone okno wyskakujące, powinno działać nie tylko w tych miejscach ale wszędzie"): every pop-up window in one rounded look

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/main.js`
- `moduly/szkielet/src/czesci/Okno.vue`
- `moduly/szkielet/src/czesci/StatusInspekcji.vue`
- `moduly/szkielet/src/czesci/NaglowekInspekcji.vue`
- `moduly/szkielet/src/czesci/PoleDaty.vue`
- `moduly/szkielet/src/ionic.js`
- `moduly/wyglad/wyglad.css` (read only: the motion table, role "okno", lines 24-45 and keyframes wyPop/wyOut near line 125)
- `moduly/przycisk/przycisk.js` (read only: lines 7-13 hold the old rounded window `.oest-ask`, the look Grzegorz wants back)

## Change / create
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/main.js`
- `moduly/szkielet/src/ionic.js`

## What to do
- Today the yes/no questions and messages (`OESTOkna.pytaj`, `OESTOkna.komunikat`, the stage choice in `StatusInspekcji.vue`) are a bare Ionic `ion-alert`: square, buttons are plain upper-case words. The action choice (`OESTOkna.wybor`) is a bare `ion-action-sheet`. Grzegorz approved the look on the picture `por-okno.png` / `por-wybor.png` (right side) and wants it on EVERY pop-up window in the app.
- The target look is the app window that already exists: `ion-modal.oest-karta` and `.oest-okno` in szkielet.css (dark card `#161a34`, 1 px frame, radius 18 px, padding 18 px, title 17 px weight 650, body 15 px, two equal buttons 48 px high side by side: cancel = dark `#222746` with a light frame, confirm = the app gradient, destructive confirm = the red gradient already used by `ion-button.oest-okno-b[data-zle]`, backdrop .55).
- In szkielet.css define these values ONCE as variables next to the other shared sizes (for example `--oest-okno-tlo`, `--oest-okno-ramka`, `--oest-okno-promien`, `--oest-okno-przycisk`), and make the existing `ion-modal.oest-karta`, `ion-modal[data-oest-okno]` and `.oest-okno*` rules read them instead of their written-out values. The look of those windows must not change.
- With the same variables, style from one block in szkielet.css: `ion-alert` (header left, message, buttons as two equal 48 px buttons in a row, one full-width button when there is only OK; radio inputs of the stage choice readable on the dark card), `ion-action-sheet` (rounded card at the bottom, rows at least 48 px, cancel separated by a line, destructive row in red), `ion-popover` (NaglowekInspekcji long-press title) and the date `ion-modal` in PoleDaty.vue (same frame and radius). Use the CSS custom properties and parts Ionic documents for these components; use plain class selectors only where Ionic has no property, all inside this one block.
- In main.js, `OESTOkna.okno` without `wyglad` and without `pelny` today opens a full-screen modal (PlanTB new dot, inspection Details). Make the karta look the default there, so every `OESTOkna.okno` call is a rounded window unless it asks for `wyglad` or `pelny`. Remove the then unused `karta` branch only if nothing else reads it.
- Shadow (Grzegorz 22/12/2026 15:09): every pop-up card gets the soft shadow of the old window, `0 16px 40px rgba(0,0,0,.5)`, defined once as a variable (for example `--oest-okno-cien`) and used by all the windows above, the existing karta windows included.
- Smooth opening and closing (Grzegorz 22/12/2026 15:09, an explicit exception from him to the "no animation" rule for uiNN tasks, for pop-up windows only): every pop-up (ion-alert, ion-action-sheet, ion-popover, ion-modal opened by OESTOkna.okno, the date modal) opens and closes the same way, with the values of the role "okno" in the motion table `moduly/wyglad/wyglad.css`: opening = fade in and grow from 0.86 to 1 (`wyPop`, `--ruch-okno-czas` .22 s, `--ruch-okno-easing`), closing = fade out and shrink to 0.86 (`wyOut`, `--ruch-okno-zamkniecie-czas` .18 s), backdrop fades in .2 s / out .18 s. The action sheet may slide up from the bottom instead of growing, with the same times. Set this ONCE with Ionic's own config keys (alertEnter/alertLeave, actionSheetEnter/actionSheetLeave, modalEnter/modalLeave, popoverEnter/popoverLeave) and Ionic `createAnimation` in `ionic.js`, reading the times from the motion table variables, not from numbers written in the code. No bounce, no overshoot, nothing around the window moves; when the phone asks for reduced motion (`:root[data-settings-motion=reduce]`) the windows appear without movement.
- Every pop-up keeps its behaviour: Back closes it, a backdrop tap is never a yes, the same roles and results.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen or a part.
- Apart from the window opening and closing above, add no animation, transition or movement. Nothing on the screen may jump or shake.
- Do not change texts, logic or data. Do not write visual or layout tests. Do not change any existing test.
- Do not run git or npm install; the queue commits and runs the checks itself.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
