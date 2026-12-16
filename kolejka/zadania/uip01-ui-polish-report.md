# Task uip01 (Grzegorz 16/12/2026: report on the look of the app screens, report only): check every screen against a UI polish list

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `docs/DESIGN-SYSTEM.md`
- `moduly/szkielet/src/szkielet.css`
- `moduly/szkielet/src/ekrany/Ai.vue`
- `moduly/szkielet/src/ekrany/BackupFolder.vue`
- `moduly/szkielet/src/ekrany/BackupKopia.vue`
- `moduly/szkielet/src/ekrany/BackupRaporty.vue`
- `moduly/szkielet/src/ekrany/BackupZdjecia.vue`
- `moduly/szkielet/src/ekrany/Czat.vue`
- `moduly/szkielet/src/ekrany/Dysk.vue`
- `moduly/szkielet/src/ekrany/Dzial.vue`
- `moduly/szkielet/src/ekrany/Glowny.vue`
- `moduly/szkielet/src/ekrany/Inspekcje.vue`
- `moduly/szkielet/src/ekrany/Kalendarz.vue`
- `moduly/szkielet/src/ekrany/KalendarzGrafik.vue`
- `moduly/szkielet/src/ekrany/Kontakty.vue`
- `moduly/szkielet/src/ekrany/Konto.vue`
- `moduly/szkielet/src/ekrany/MojeRaporty.vue`
- `moduly/szkielet/src/ekrany/OAplikacji.vue`
- `moduly/szkielet/src/ekrany/OpisZdjecia.vue`
- `moduly/szkielet/src/ekrany/PlanTB.vue`
- `moduly/szkielet/src/ekrany/Poczta.vue`
- `moduly/szkielet/src/ekrany/Profil.vue`
- `moduly/szkielet/src/ekrany/Pytania.vue`
- `moduly/szkielet/src/ekrany/RaportPodglad.vue`
- `moduly/szkielet/src/ekrany/Raporty.vue`
- `moduly/szkielet/src/ekrany/Reactive.vue`
- `moduly/szkielet/src/ekrany/Start.vue`
- `moduly/szkielet/src/ekrany/Synchronizacja.vue`
- `moduly/szkielet/src/ekrany/Ustawienia.vue`
- `moduly/szkielet/src/ekrany/Vantify.vue`
- `moduly/szkielet/src/ekrany/WBudowie.vue`
- `moduly/szkielet/src/ekrany/Zdjecia.vue`
- `moduly/szkielet/src/ekrany/ZdjeciePodglad.vue`

## Change / create
- `docs/audyt/UI-POLISH.md` (NEW)

## What to do
- This is a report only. Do not change any code or style file. Grzegorz picks later what gets fixed.
- Go through each screen file listed above and `moduly/szkielet/src/szkielet.css`, and check them against these points (from the public "UI Polish" checklist by oysteinkrog, the parts that fit a phone and tablet app):
  - spacing and padding: the same gaps and margins for the same kind of element on every screen;
  - text hierarchy: titles, labels and body text use a clear, consistent set of sizes and weights;
  - colour contrast: text and icons readable on their background, including on the glass panels;
  - depth: shadows and glow used the same way for the same kind of element;
  - corner radius: the same radius for the same kind of element;
  - pressed and focus states: every button and tappable row shows it was pressed or focused;
  - loading states: a screen that waits for data shows that it is loading;
  - error and empty states: a failed load or an empty list shows a clear message, not a blank area;
  - touch targets: every tappable element is at least 44 by 44 points;
  - consistency with Ionic components and with the style in `docs/DESIGN-SYSTEM.md` ("Szkło i poświata").
- Do not propose new animations, transitions or anything that moves on its own.
- Write the results into `docs/audyt/UI-POLISH.md`: one line per finding, in the form `file:line — point — what is wrong — smallest fix`, grouped by screen, most visible first. End with a short list of the 10 findings that would help the person most.

## Done when
- `docs/audyt/UI-POLISH.md` exists with findings grouped by screen.
- Run before finishing: `npm --prefix app test` (all app tests pass).
