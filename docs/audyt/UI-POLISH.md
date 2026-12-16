# UI polish audit — screens of moduly/szkielet (task uip01, 16/12/2026)

Report only; no code or style file was changed. Every screen in `moduly/szkielet/src/ekrany` listed in the task and `moduly/szkielet/src/szkielet.css` were checked against the UI polish points: spacing/padding, text hierarchy, colour contrast, depth, corner radius, pressed/focus states, loading states, error/empty states, touch targets (44 pt) and consistency with Ionic plus `docs/DESIGN-SYSTEM.md` ("Szkło i poświata"). Findings are grouped by screen, most visible first. No animation proposals.

## szkielet.css (shared — affects every screen)

- szkielet.css:276 — touch target — toolbar icon buttons (`.oest-ikona.in-buttons`, e.g. language, notifications) are 34×34 px, below the 44×44 pt minimum, on every screen — raise to 44×44 px.
- szkielet.css:283 — touch target — the PL|EN switch buttons are 26 px tall inside a 32 px bar, below 44 pt, on every screen — raise `.oest-jezyk` and its buttons to 44 px.
- szkielet.css:649 — touch target — the ✓/✗ answer toggles on inspection rows (`ion-buttons[data-ui~=odpowiedzi] ion-button`) are 32×30 px, the most-tapped control in the app — raise height to 44 px.
- szkielet.css:336 — touch target — filter chips (`.oest-chipy ion-chip`, min-height 32 px) are tappable on every list screen — set min-height 44 px.
- szkielet.css:642 — touch target — square action buttons on the inspection card (`ion-button[data-ui~=kwadrat]`) are 36×36 px — raise to 44 px.
- szkielet.css:134 — touch target — note-bar icon buttons (`.oest-ntp-i`) are 36 px tall — raise to 44 px.
- szkielet.css:468 — touch target — `.oest-link` buttons (used in RaportPodglad.vue:15, Raporty.vue:10, Zdjecia.vue:35) have zero top/bottom padding, so the tap area is only the text line — add vertical padding to reach 44 px.
- szkielet.css:344 — touch target — month calendar cells: 7 equal columns inside 16 px side padding (Kalendarz.vue:10) leave ≈42 px cells on a 360 px-wide phone, below 44 — reduce side padding or gap so cells reach 44 px.
- szkielet.css:256 — pressed state — `.oest-dzien` sets `--background-hover` equal to `--background` and defines no `--background-activated`, so a day tile shows no visible press change — add a distinct activated background.
- szkielet.css:348 — pressed state — `.oest-cd` (calendar day button) has the same problem: hover equals background, no activated style — add a distinct `--background-activated`.
- szkielet.css:287 — corner radius — card-kind elements use four radii: klocek 16 px (287), panel 18 px (369), inspection card 22 px (636), photo tile 10 px (432) — pick one radius per kind of element.
- szkielet.css:89 — spacing — the two dialog families cap content at different heights: 62 vh (`.oest-okno-tresc`, 89) vs 60 vh (`.oest-karta-tresc`, 456) — unify to one value.
- szkielet.css:473 — text hierarchy — recipient address under a checkbox is set at 11.67 px (used in RaportPodglad.vue:18), below readable size — raise to 12–13 px like other small text.

## Start.vue

- Start.vue:7 — consistency with DESIGN-SYSTEM — the splash shows "One East Side Tower" while the approved name is "One Eastside" without "Tower" (the doc lists this as a known divergence) — use "One Eastside".

## Inspekcje.vue

- Inspekcje.vue:7 — spacing — the empty-list note is a bare `ion-item` with no horizontal padding, flush against the screen edge while the button below it (line 8) sits in `.ion-padding` — wrap the note in the same padding.

## Kalendarz.vue

- Kalendarz.vue:27 — spacing — the "no inspections this day" note has the same edge-flush treatment as Inspekcje.vue:7 — wrap it in `.ion-padding`.

## Reactive.vue

- Reactive.vue:6 — spacing — the root container has no padding and bare `<p>`/`<div>` text (lines 26, 35, 55, 57, 74) sits flush against the screen edges, unlike every other screen — put those text blocks in the shared padded container.
- Reactive.vue:26 — error and empty state — an empty history is a bare `<p>` with no styling, unlike the `ion-note` empty states used on other screens — use `ion-note` inside the padded container.
- Reactive.vue:17 — text hierarchy — the "Vantify jobs" group heading is a bare `h2` with browser margins instead of the shared list-header title style — use `ion-list-header.oest-tytul`.

## Zdjecia.vue

- Zdjecia.vue:4 — loading state — while the first `Z.dane()` is pending the whole screen is `v-if="d"`, so the user sees a blank area — show the shared inline spinner (`.oest-inline`) until data arrives.
- Zdjecia.vue:46 — text hierarchy — photo day headers are an inline `<b>` plus a muted span instead of the shared section-title style — use `ion-list-header.oest-tytul`.

## Settings screens (shared consistency)

- Ai.vue:3 — consistency — settings screens split into two looks: plain Ionic cards (Ai.vue:3, BackupFolder.vue:3, BackupKopia.vue:3, BackupRaporty.vue:3, BackupZdjecia.vue:3, Kontakty.vue:3, Poczta.vue:3, Synchronizacja.vue:3, Dysk.vue:3, Konto.vue:3, MojeRaporty.vue:4, OAplikacji.vue:3) versus `.oest-ekran` glass panels (KalendarzGrafik.vue:4, Profil.vue:4, Vantify.vue:3, Pytania.vue:3) — same kind of screen, two visual systems — pick one treatment (the `.oest-ekran` one) for all settings screens.

## MojeRaporty.vue

- MojeRaporty.vue:44 — error state — `lista()` has no `.catch`, so a failed archive read leaves the list silently empty with no message — add a catch that shows the error via `OESTBledy.text` like the other screens do.
- MojeRaporty.vue:13 — spacing — the search input and building select are bare `ion-item`s inside the card, while Zdjecia.vue:14-33 wraps fields in the shared `oest-pole-blok`/`oest-ramka-pola` field style — use the shared field classes.

## Czat.vue

- Czat.vue:51 — loading state — `gotowy` starts `false`, so the "Model nie jest gotowy" card shows while `M.ready()` (line 67) is still pending, flashing a wrong failure state to users whose model is ready (OpisZdjecia.vue:51 defaults the opposite way) — start with an unknown state and show nothing or a spinner until ready resolves.
- Czat.vue:15 — text hierarchy — every message line is rendered as an `<h3>` (bold heading size) — render chat body as normal text.
- Czat.vue:19 — touch target — Kopiuj/Udostępnij are `fill="clear" size="small"` buttons, below 44 pt tap area — use default-size buttons.

## OpisZdjecia.vue

- OpisZdjecia.vue:13 — spacing — the two photo buttons sit in a plain `ion-grid` without `.oest-rowne`, so their heights can differ when a PL/EN label wraps — add `oest-rowne` to the grid.
- OpisZdjecia.vue:35 — text hierarchy — result lines are rendered as `<h3>` (same problem as Czat.vue:15) — use body text.
- OpisZdjecia.vue:39 — touch target — Kopiuj is `fill="clear" size="small"` (same as Czat.vue:19) — use default size.

## Ai.vue

- Ai.vue:126 — loading and error state — `M.panel()` has no `.catch` and no spinner, so a failed read leaves the model card empty and silent — add a catch that sets the error note and show an inline spinner during the first read.
- Ai.vue:123 — consistency with app rules — a glossary entry is removed on one tap with no Yes/No, while PlanTB.vue:109 confirms deletes — confirm before removing.
- Ai.vue:24 — consistency — a typed "⬇" glyph in the button label instead of the shared icon set (also "＋" on line 63) — use `ion-icon` from the existing set.

## Kontakty.vue

- Kontakty.vue:96 — consistency with app rules — person/department removal calls `S.kontaktUsun` with no confirmation at the call site, unlike the delete confirmed with `OESTOkna.pytaj` in PlanTB.vue:109 — ask Yes/No first.
- Kontakty.vue:13 — consistency — 🗑 emoji used as the delete icon (also line 34) instead of the icon set (ZdjeciePodglad.vue:10 uses `trashOutline`) — use the ion icon.
- Kontakty.vue:51 — consistency — ⚙ emoji in the accordion header label — use an `ion-icon`.
- Kontakty.vue:42 — consistency — typed "＋" glyphs in the button labels (also line 43) — use plain text or an icon.

## Poczta.vue

- Poczta.vue:32 — spacing — the accordion content adds `.ion-padding` while the accordion content in Kontakty.vue:53 has none — unify the padding of accordion content.

## Backup screens

- BackupFolder.vue:15 — loading state — the Drive actions (`sprawdz` line 15, `foldery` line 16, `utworz` line 25) await with no disabled/busy state and no spinner, so taps can repeat — disable the button while awaiting, like `zajety` in KalendarzGrafik.vue.
- BackupKopia.vue:9 — loading state — `kopiaPobierz` (9), `kopiaDysk` (10), `otworz` (11) and `odtworz` (30) await with no busy state — disable while awaiting.
- BackupRaporty.vue:39 — error state — the catch shows the raw `e.message` to the user, while DESIGN-SYSTEM UX-029 forbids raw exception codes — route the message through `OESTBledy.text`.

## Synchronizacja.vue

- Synchronizacja.vue:36 — loading state — "Wyślij teraz przez dane mobilne" awaits `S.syncWyslij()` with no disabled/busy state — disable while awaiting.

## Ustawienia.vue

- Ustawienia.vue:24 — consistency — tile icons are sized with the Ionic `size="large"` attribute instead of the shared `--oest-ikona-*` variables declared as the single source in szkielet.css:51 — use the variable.

## WBudowie.vue

- WBudowie.vue:2 — error and empty state — the "in construction" screen renders an empty `ion-list`, i.e. a blank content area — show an explicit "W budowie / Under construction" message.

## Screens checked with no findings beyond the shared ones

Dzial.vue, Glowny.vue, Dysk.vue, BackupZdjecia.vue, Konto.vue, OAplikacji.vue, Profil.vue, KalendarzGrafik.vue, Pytania.vue (chip touch target is the shared szkielet.css:336 finding), Raporty.vue, RaportPodglad.vue (shared szkielet.css:468/473 findings), ZdjeciePodglad.vue.

## The 10 findings that would help most

1. szkielet.css:276 and szkielet.css:283 — the toolbar buttons (icons, PL|EN) on every screen are 26–34 px tall, well below the 44 pt minimum.
2. Settings two-looks finding (Ai.vue:3 group) — one settings screen, two visual systems; pick the `.oest-ekran` treatment everywhere.
3. szkielet.css:649 — the ✓/✗ inspection answer toggles, the most-tapped control in the app, are 30 px tall.
4. szkielet.css:336 — filter chips everywhere are 32 px tall tap targets.
5. Zdjecia.vue:4 — a blank screen while the photo list loads; show the shared spinner.
6. Inspekcje.vue:7 and Kalendarz.vue:27 — empty-list messages flush against the screen edge.
7. Reactive.vue:6 — body text and empty states flush against the screen edges, no padding.
8. Start.vue:7 — "One East Side Tower" instead of the approved "One Eastside".
9. MojeRaporty.vue:44 — a failed report-list load fails silently with an empty list.
10. Kontakty.vue:96 and Ai.vue:123 — deletes run without the Yes/No confirmation the app rules require (pattern exists in PlanTB.vue:109).