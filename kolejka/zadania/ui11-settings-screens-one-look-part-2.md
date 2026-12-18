# Task ui11 (Grzegorz 16/12/2026: "Zgadzam się na wszystko"): settings screens one look part 2

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `moduly/szkielet/src/ekrany/Profil.vue`
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/ekrany/BackupZdjecia.vue`
- `moduly/szkielet/src/ekrany/Kontakty.vue`
- `moduly/szkielet/src/ekrany/Poczta.vue`
- `moduly/szkielet/src/ekrany/Synchronizacja.vue`

## Change / create
- `moduly/szkielet/src/ekrany/BackupZdjecia.vue`
- `moduly/szkielet/src/ekrany/Kontakty.vue`
- `moduly/szkielet/src/ekrany/Poczta.vue`
- `moduly/szkielet/src/ekrany/Synchronizacja.vue`

## What to do
- Finding 2 of `docs/audyt/UI-POLISH.md`: settings screens use two looks. Plain Ionic cards on some screens, and the `.oest-ekran` glass panels on `Profil.vue`, `Vantify.vue`, `KalendarzGrafik.vue` and `Pytania.vue`. The one look for every settings screen is the `.oest-ekran` one.
- In each of these screens, `BackupZdjecia.vue`, `Kontakty.vue`, `Poczta.vue`, `Synchronizacja.vue`, add the class `oest-ekran` to the root container next to `ion-padding`, exactly as `Profil.vue` line 4 has it (`<div class="ion-padding oest-ekran">`). The shared rules in szkielet.css (`.oest-ekran ion-card`, `ion-item`, `ion-list-header`, `ion-note`, `ion-button`) then give the screen the same look.
- When a screen sets its own inline style or class on a card, item or button that fights the shared `.oest-ekran` look, remove only that local style. Do not change szkielet.css, `Profil.vue` or any other screen.
- Use only Ionic components and the shared classes, sizes and colours in `moduly/szkielet/src/szkielet.css`. Do not write sizes or colours by hand inside a screen.
- Add no animation, transition or movement. Nothing on the screen may jump, shake or change size while the person looks at it; the change is only the new resting look.
- Do not change texts, logic, data or any other screen or file. The change applies to every screen that uses the shared class, through the shared class.
- Do not write visual or layout tests. Do not change any existing test.
- At the end write one line: what you changed and where, or that the problem was already gone and nothing was changed.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
